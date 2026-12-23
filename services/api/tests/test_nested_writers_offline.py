"""SV5 B-C1 (DM-112): what a chat writer nested in a slice's transaction answers, with no database.

SV2's and SV3's commands call ``glow_chat``'s writers inside their own transaction. A writer turns
a database error into a result, so the slice's own mapping never sees the error: the three places
that judge that result answer it instead. Here each of the three is called with every kind of
result a writer gives:

- ``glow_profiles.operations._chat_checked`` (consent, pause and resume);
- ``glow_discovery.interactions._checked`` (unmatch, block and unblock);
- the check of the match a like makes, in ``glow_discovery.interactions.interact`` itself, run
  whole over stand-ins for its reads and writes.

A timeout, a lost connection and a deadlock are ``provider_unavailable``, which both slices' views
answer as retryable (the composed suite shows that through the routes, on a lock really held). Every
other answer is as it was, and nothing but ``applied`` makes a match.
"""

from __future__ import annotations

import unittest

from tests.test_discovery_offline import under_discovery_settings
from tests.test_profiles_offline import last_json

RESULTS = """
import json
from types import SimpleNamespace
from unittest import mock
from uuid import UUID, uuid4
from glow_discovery import interactions
from glow_domain.chat import ContactResult
from glow_domain.chat_projections import DATABASE_UNAVAILABLE
from glow_profiles import operations
from glow_profiles.tx import Refused, Result, Tx

RESULTS = {
    "applied": ContactResult("applied", match_id=uuid4()),
    "no change": ContactResult("no_change", "already_unmatched"),
    "a refusal": ContactResult("refused", "blocked"),
    "a missing row": ContactResult("refused", "match_missing"),
    "a deadlock": ContactResult("deadlock", "DeadlockDetected"),
    "an integrity error": ContactResult("error", "IntegrityError:UniqueViolation"),
    "another error": ContactResult("error", "DataError"),
    **{name: ContactResult("error", name) for name in sorted(DATABASE_UNAVAILABLE)},
}
ACTOR, TARGET = UUID(int=1), UUID(int=2)

def checked(function, result):
    try:
        return ["returned", function(result) is result]
    except Refused as refused:
        return [refused.code, refused.reason]

def like(result):
    # The like's own body, to its answer: only the transaction, the reads and the writes around the
    # check are stand-ins, and the target has liked the actor.
    def run(body, probe=None):
        try:
            return body(Tx(None, None, None))
        except Refused as refused:
            return Result("refused", refused.code, refused.reason)

    rows = mock.MagicMock()
    rows.objects.filter.return_value.first.return_value = None
    rows.objects.filter.return_value.exists.return_value = True
    rows.objects.create.return_value = SimpleNamespace(id=uuid4(), version=1)
    writer = mock.Mock(activate_reciprocal=mock.Mock(return_value=result))
    intent = {"action": "like", "target_profile_id": str(uuid4()),
              "meta": {"idempotency_key": "synthetic-key-1", "expected_version": 0}}
    with mock.patch.multiple(
        interactions, run=run, DirectionalInteraction=rows, chat=lambda: writer,
        _account_of_profile=lambda profile: TARGET, _lock_pair=mock.DEFAULT, clock=mock.DEFAULT,
        pages=mock.DEFAULT, _batch_names=mock.DEFAULT, _eligible=mock.DEFAULT,
        RecommendationBatch=mock.DEFAULT, OutboxEvent=mock.DEFAULT, _store=mock.DEFAULT,
        _interaction_projection=mock.DEFAULT, _answer=lambda *args, **kwargs: Result("applied"),
    ) as made, mock.patch.object(interactions.idempotency, "decide",
                                 return_value=interactions.idempotency.NEW):
        out = interactions.interact(ACTOR, intent)
    writer.activate_reciprocal.assert_called_once_with(ACTOR, TARGET)
    return [out.outcome, out.code, out.reason,
            made["OutboxEvent"].objects.create.call_count, made["_store"].call_count]

print(json.dumps({
    "unavailable": sorted(DATABASE_UNAVAILABLE),
    "_chat_checked": {n: checked(operations._chat_checked, r) for n, r in RESULTS.items()},
    "_checked": {n: checked(interactions._checked, r) for n, r in RESULTS.items()},
    "the like": {n: like(r) for n, r in RESULTS.items()},
}))
"""

# What each result but the timeouts' becomes in the two functions; and the like's, where it differs.
CHECKED = {
    "applied": ["returned", True],
    "no change": ["returned", True],
    "a refusal": ["state_conflict", "chat:blocked"],
    "a missing row": ["not_found", "chat:match_missing"],
    "a deadlock": ["provider_unavailable", "chat_deadlock:DeadlockDetected"],
    "an integrity error": ["state_conflict", "chat_error:IntegrityError:UniqueViolation"],
    "another error": ["state_conflict", "chat_error:DataError"],
}
LIKE = {
    **CHECKED,
    # No change makes no match, and a missing row is the like's own conflict, as before.
    "no change": ["state_conflict", "chat:already_unmatched"],
    "a missing row": ["state_conflict", "chat:match_missing"],
}


class NestedWriterTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.seen = last_json(under_discovery_settings(RESULTS))
        cls.unavailable = {
            name: ["provider_unavailable", f"chat_error:{name}"] for name in cls.seen["unavailable"]
        }

    def test_the_names_are_the_three_a_timeout_or_a_lost_connection_has(self) -> None:
        self.assertEqual(
            self.seen["unavailable"], ["InterfaceError", "InternalError", "OperationalError"]
        )

    def test_both_functions_answer_each_kind_of_result(self) -> None:
        for name in ("_chat_checked", "_checked"):
            with self.subTest(function=name):
                self.assertEqual(self.seen[name], {**CHECKED, **self.unavailable})

    def test_the_like_makes_a_match_only_when_applied_and_answers_each_other_kind(self) -> None:
        found = dict(self.seen["the like"])
        # The match's notification event and the command's record, each written once.
        self.assertEqual(found.pop("applied"), ["applied", "", "", 1, 1])
        wanted = {**LIKE, **self.unavailable}
        del wanted["applied"]
        # And with any other result, neither is written.
        self.assertEqual(found, {name: ["refused", *a, 0, 0] for name, a in wanted.items()})


if __name__ == "__main__":
    unittest.main()
