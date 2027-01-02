"""AC3-A, a matched person's page: the parts that need no database (its brief's D2 and D3, and
acceptance check 2).

- **The rule first** (``person._select``): chat's read rule, and then no cause at all, before the
  selection's settings and before the person's row; a refusal there reads nothing else.
- **One refusal** (``person.read``): every reason that a conversation's read can raise, a
  read-only conversation and a person whose card cannot be made all answer what the history read
  answers, in code and ``retryable``, and every ``not_found`` has one body on the route.
- **The card is discovery's own:** by the person's own switches, with the pair's bands and the
  photos after the transaction, and a port that raises answered by its type alone.
- **It looks twice** (C1; DM-159): whatever changes while the bands are asked for or the photos are
  read is refused, shown as it is now, or ``state_conflict`` where what was asked for no longer
  fits; with two looks, and the port asked once. A database that fails at the second look is
  answered as at the first, and never as a refusal (C2).
- **The route:** its actor from SV1's authentication only, its session handed to the rule, ``GET``
  alone, no query string and no body, JSON whatever ``Accept`` says, nothing cached, codes only in
  its log lines, and never inside a caller's transaction.

Each check runs in a fresh process under ``tests.discovery_offline_settings`` (Django's dummy
backend). The cases that need the database (each cause, an unmatch, a block, a deletion, a
stranger's match, each switch, a held photo, the statements' order and the locks) run on a
disposable PostgreSQL in ``proofs/postgres-ordering``'s chat suite (``ac3a.person.*``). All data
is synthetic.
"""

import ast
import json
import unittest
from pathlib import Path
from typing import Any

from tests.test_chat_routes_offline import CONVERSATION_SERVED
from tests.test_discovery_offline import under_discovery_settings
from tests.test_profiles_offline import last_json

API_ROOT = Path(__file__).resolve().parents[1]
DISCOVERY = API_ROOT / "glow_discovery"
CHAT = API_ROOT / "glow_chat"
# Every reason a refusal of this read can carry: the rule's own (``CONVERSATION_SERVED``, which
# ``test_chat_routes_offline`` reads from ``reads._authorize``'s source), a conversation that the
# rule serves read-only, a person whose card cannot be made, and the reasons found before a lock.
REASONS = sorted(
    {
        *CONVERSATION_SERVED,
        "conversation_read_only",
        "person_unavailable",
        "not_a_member",
        "session_missing",
    }
)

# The page's own answer that is none of the history read's (C1; DM-159, CU2), beside the port's: the
# one internal reason where what was asked for between the looks no longer fits the second, and what
# the route answers then.
CHANGED = "card_changed"
CHANGED_SERVED = (409, "state_conflict", True)

PERSON = r"""
import dataclasses, json, logging, sys
from datetime import UTC, date, datetime
from types import SimpleNamespace
from unittest import mock
from uuid import UUID, uuid4
sys.path.insert(0, "../../packages/contracts")
from django.test import override_settings
from rest_framework.permissions import IsAuthenticated
from rest_framework.test import APIRequestFactory, force_authenticate
from glow_chat import contract as chat_contract
from glow_chat.contact import _Refused
from glow_discovery import contract, pages, person, person_views, policy, predicates
from glow_domain import profile_settings as ps
from glow_domain.compatibility import FixtureCase
from glow_identity.authentication import Actor, GlowActorAuthentication
from glow_profiles.tx import Refused as SettingRefused
from runtime import valid

REASONS = __REASONS__
records = []
class Capture(logging.Handler):
    def emit(self, record):
        records.append([record.name, record.getMessage()])
root = logging.getLogger()
root.addHandler(Capture(level=logging.DEBUG))
root.setLevel(logging.DEBUG)

SESSION, MATCH, READER, OTHER = uuid4(), uuid4(), UUID(int=1), UUID(int=2)
PROFILE = str(uuid4())
SECRET = "a-synthetic-message-that-must-not-leave"
FIELDS = {
    "gender": {"value_ids": ["woman"], "own_words": "Synthetic words", "shown": False},
    "orientation": {"value_ids": ["queer"], "own_words": None, "shown": True},
    "looking_for": {"value_ids": ["friendship"], "own_words": None, "shown": True},
    "relationship_status": {"value_ids": ["single"], "own_words": None, "shown": False},
}
def row(**changed):
    given = {
        "account_id": OTHER, "profile_id": PROFILE, "display_name": "Synthetic Member",
        "bio": "A synthetic member.", "age": 30, "area_name": "Synthetic Area",
        "eligibility_version": 1, "preferences_version": 1, "blocks_version": 1,
        "fields": FIELDS, "media_ids": [], "adult": True,
        "chart_state": "resolved", "chart_reference": "fixture:2", "chart_version": 1,
        "chart_birth": 1,
        "own_state": "resolved", "own_reference": "fixture:1", "own_version": 1, "own_birth": 1,
    }
    given.update(changed)
    return tuple(given[name] for name in predicates.PERSON_NAMES)

selection = policy.Selection(
    version="discovery.1.1.1.1.1.1.1", onboarding_consent="consent.onboarding.v1",
    narrowable={}, both_ways=True, distance_miles={"anywhere": None}, today=date(2027, 1, 1))

class Cursor:
    def __init__(self, found, steps):
        self.found, self.steps, self.sent = found, steps, []
    def execute(self, sql, params=None):
        self.steps.append("statement")
        self.sent.append([sql == predicates.PERSON, dict(params or {})])
    def fetchone(self):
        return self.found

def select(found=None, rule=None, settings=None):
    # ``_select`` with chat's rule and the settings' read replaced by recorders.
    steps, pointers = [], []
    cursor = Cursor(row() if found is None else found, steps)
    def authorize(given_cursor, probe, session_id, match_id):
        steps.append("rule")
        pointers.append([str(session_id) == str(SESSION), str(match_id) == str(MATCH),
                         given_cursor is cursor])
        if rule is not None:
            raise rule
        return READER, OTHER
    def chosen(tx):
        steps.append("settings")
        pointers.append(list(tx.pointers))
        pointers.append(tx.cursor is cursor)
        if settings is not None:
            raise settings
        return selection
    with mock.patch.object(person, "authorize_open", authorize), \
            mock.patch.object(person.pages, "_selection", chosen):
        try:
            value = person._select(cursor, None, SESSION, MATCH)
            refused = None
        except _Refused as error:
            value, refused = None, error.reason
        except Exception as error:
            value, refused = None, "raised:" + type(error).__name__
    return value, refused, steps, pointers, cursor.sent

cases = {}
value, refused, steps, pointers, sent = select()
cases["whole"] = {
    "steps": steps, "refused": refused, "rule given": pointers[0], "held": pointers[1],
    "one cursor": pointers[2],
    "statement": [sent[0][0], str(sent[0][1].get("person")) == str(OTHER),
                  str(sent[0][1].get("viewer")) == str(READER)],
    "row": sorted(value["row"]), "details": value["row"]["details"],
    "viewer": [value["viewer"].account_id.value == str(READER),
               value["viewer"].engine_reference.value],
    "policy": value["policy"],
    "history sorts first": all(ps.HISTORY < name for name in policy.SELECTION_SETTINGS),
}
# The rule refuses: nothing else is read, and its reason is the refusal's.
for reason in ("match_not_active", "blocked", "conversation_hidden", "conversation_read_only",
               "not_a_member", "session_expired"):
    _, refused, steps, _, sent = select(rule=_Refused(reason))
    cases[f"rule:{reason}"] = [refused, steps, len(sent)]
# A setting that cannot be resolved refuses as the rule's own does, before the person is read.
_, refused, steps, _, sent = select(
    settings=SettingRefused("policy_unresolved", "setting_unresolved"))
cases["setting"] = [refused, steps, len(sent)]
# A person whose card cannot be made.
unusable = {
    "no row": None, "not adult": row(adult=False), "adult unknown": row(adult=None),
    "no age": row(age=None), "under 18": row(age=17), "over 150": row(age=151),
    "a blank name": row(display_name="   "), "no name": row(display_name=""),
    "a name of 81": row(display_name="a" * 81), "blank words": row(bio=" \n "),
    "words of 501": row(bio="a" * 501),
    "no looking for": row(fields={"gender": FIELDS["gender"]}),
    "looking for nothing": row(fields={**FIELDS, "looking_for": {
        "value_ids": [], "own_words": None, "shown": True}}),
}
class Nobody(Cursor):
    def fetchone(self):
        return None
cases["unusable"] = {}
for name, found in unusable.items():
    if found is None:
        steps = []
        cursor = Nobody(None, steps)
        with mock.patch.object(person, "authorize_open", lambda *a: (READER, OTHER)), \
                mock.patch.object(person.pages, "_selection", lambda tx: selection):
            try:
                person._select(cursor, None, SESSION, MATCH)
                refused = None
            except _Refused as error:
                refused = error.reason
    else:
        _, refused, _, _, _ = select(found=found)
    cases["unusable"][name] = refused
# Usable at each edge: the ages at both ends, no words, a name of 80.
cases["usable"] = {name: select(found=found)[1] for name, found in {
    "18": row(age=18), "150": row(age=150), "no words": row(bio=""),
    "a name of 80": row(display_name="a" * 80)}.items()}

# -- the read: one refusal, and the photos and the bands after the transaction ----------------
inside = []
asked = []
class Port:
    def __init__(self, case="explicitly-synthetic-ready", error=None):
        self.inner = policy.FixtureCompatibilityProvider("test", FixtureCase(case),
                                                         policy.PROVENANCE)
        self.error = error
    def evaluate_pair(self, request):
        asked.append([bool(inside), request.viewer.account_id.value,
                      request.candidate.account_id.value, request.eligibility_policy_version])
        if self.error is not None:
            raise self.error
        return self.inner.evaluate_pair(request)
photographed = []
def photos(given):
    photographed.append(bool(inside))
    return ["delivery-0123456789abcdef0123456789abcdef"]

def read(outcome=None, reason="", port=None, found=None):
    del asked[:], photographed[:]
    def run(body, probe):
        if outcome is not None:
            return None, outcome, reason, None
        inside.append(1)
        try:
            with mock.patch.object(person, "authorize_open", lambda *a: (READER, OTHER)), \
                    mock.patch.object(person.pages, "_selection", lambda tx: selection):
                value = body(Cursor(row() if found is None else found, []), probe)
        finally:
            inside.pop()
        return value, "ok", "", None
    with mock.patch.object(person, "_run", run), \
            mock.patch.object(policy, "compatibility_port", lambda: port), \
            mock.patch.object(person.pages, "photos", photos):
        return person.read(SESSION, MATCH)

def envelope(data):
    return {"contract_version": "gapp-api-v1", "request_id": str(uuid4()), "data": data}
served = read(port=Port())
cases["served"] = {
    "kind": served.data["kind"], "match": served.data["match_id"] == str(MATCH),
    "keys": sorted(served.data), "card": sorted(served.data["person"]),
    "valid": valid("production", "MatchedPerson", served.data),
    "in the envelope": valid("production", "AppResponse", envelope(served.data)),
    "details": served.data["person"]["details"],
    "compatibility": [served.data["person"]["compatibility"]["status"],
                      served.data["person"]["compatibility"]["source"],
                      len(served.data["person"]["compatibility"]["bands"])],
    "asked": [[a[0], a[1] == str(READER), a[2] == str(OTHER), a[3]] for a in asked],
    "photographed": list(photographed),
    "refs": served.data["person"]["media_delivery_refs"],
    "code": served.code,
}
for case in ("pending-chart", "engine-unavailable", "unsupported-contract"):
    cases[f"pair:{case}"] = read(port=Port(case)).data["person"]["compatibility"]
cases["pair:no port"] = read(port=None).data["person"]["compatibility"]
cases["pair:no chart"] = [
    read(port=Port(), found=row(chart_state=None, chart_version=None)).data["person"][
        "compatibility"], len(asked)]
cases["pair:no chart of the reader's"] = [
    read(port=Port(), found=row(own_state=None, own_version=None)).data["person"][
        "compatibility"], len(asked)]
raised = read(port=Port(error=RuntimeError(SECRET)))
cases["raised"] = [raised.data, raised.code, raised.retryable, raised.reason,
                   SECRET in repr(raised), list(photographed)]
# Every refusal is the history read's, in code and ``retryable``.
cases["refusals"] = {}
for reason in REASONS:
    found = read(outcome="refused", reason=reason)
    cases["refusals"][reason] = [
        found.data, [found.code, found.retryable],
        list(chat_contract.read_error("refused", reason, conversation=True)), found.reason,
        len(asked), len(photographed)]
cases["failures"] = {}
FAILURES = (("deadlock", "DeadlockDetected"), ("error", "OperationalError"),
            ("error", "InterfaceError"), ("error", "transaction_open"),
            ("error", "PointerOrderError"))
for outcome, reason in FAILURES:
    found = read(outcome=outcome, reason=reason)
    cases["failures"][reason] = [
        [found.code, found.retryable],
        list(chat_contract.read_error(outcome, reason, conversation=True))]

# -- the two looks (C1; DM-159) -----------------------------------------------------------------
# Everything that a look reads, as it stands now: a change is made to it at one of the two moments.
PHOTOS = [UUID(int=11), UUID(int=12)]
def twice(moment, change, *, port="explicitly-synthetic-ready", error=None):
    now = {"rule": None, "row": {"media_ids": list(PHOTOS)}, "selection": selection,
           "failure": None}
    steps = []
    def rule(*given):
        steps.append("look")
        if now["rule"] is not None:
            raise _Refused(now["rule"])
        return READER, OTHER
    def at(name):
        steps.append(name)
        if moment == name:
            change(now)
    class Changing(Port):
        def evaluate_pair(self, request):
            answer = super().evaluate_pair(request)
            at("bands")
            return answer
    def run(body, probe):
        if now["failure"] is not None:
            steps.append("look")
            return None, *now["failure"], None
        try:
            return body(Cursor(row(**now["row"]), []), probe), "ok", "", None
        except _Refused as refused:
            return None, "refused", refused.reason, None
    def photos(given):
        refs = ["delivery-%032x" % photo.int for photo in given["media_ids"]]
        at("photos")
        return refs
    given = None if port is None else Changing(port, error)
    del asked[:]
    with mock.patch.object(person, "_run", run), \
            mock.patch.object(person, "authorize_open", rule), \
            mock.patch.object(person.pages, "_selection", lambda tx: now["selection"]), \
            mock.patch.object(policy, "compatibility_port", lambda: given), \
            mock.patch.object(person.pages, "photos", photos):
        found = person.read(SESSION, MATCH)
    return {"data": found.data, "code": found.code, "retryable": found.retryable,
            "reason": found.reason, "steps": steps, "asked": len(asked)}

def sets(**changed):
    return lambda now: now["row"].update(changed)
def refuses(reason):
    return lambda now: now.update(rule=reason)
def fails(outcome, reason):
    return lambda now: now.update(failure=(outcome, reason))
off = {**FIELDS, "orientation": {**FIELDS["orientation"], "shown": False}}
CHANGES = {
    **{f"refused:{reason}": refuses(reason) for reason in REASONS
       if reason != person.PERSON_UNAVAILABLE},
    **{f"failed:{reason}": fails(outcome, reason) for outcome, reason in FAILURES},
    "not shown:adult": sets(adult=False), "not shown:age": sets(age=151),
    "nothing": lambda now: None,
    "shown:name": sets(display_name="Another Synthetic Name"),
    "shown:words": sets(bio="Other synthetic words."),
    "shown:switch": sets(fields=off),
    "changed:the reader's chart": sets(own_version=2, own_birth=2),
    "changed:the reader's chart is gone": sets(own_state=None, own_version=None),
    "changed:the person's chart": sets(chart_reference="fixture:3", chart_version=2),
    "changed:the person's birth details": sets(chart_birth=2),
    "changed:the settings": lambda now: now.update(
        selection=dataclasses.replace(selection, version="discovery.2.1.1.1.1.1.1")),
    "changed:a photo is gone": sets(media_ids=PHOTOS[:1]),
    "changed:a photo more": sets(media_ids=[*PHOTOS, UUID(int=13)]),
    "changed:the photos' order": sets(media_ids=PHOTOS[::-1]),
}
cases["twice"] = {moment: {name: twice(moment, change) for name, change in CHANGES.items()}
                  for moment in ("bands", "photos")}
# The second look follows whatever the bands are, and not a port that raises.
cases["twice without bands"] = {
    str(port): [twice("photos", change, port=port) for change in
                (refuses("blocked"), sets(chart_version=2), lambda now: None)]
    for port in ("pending-chart", "engine-unavailable", "unsupported-contract", None)}
cases["twice and raised"] = twice("photos", refuses("blocked"), error=RuntimeError(SECRET))
cases["changed reason"] = person.CARD_CHANGED
conflict = cases["twice"]["bands"]["changed:the settings"]
conflict = person.Answer(**{name: conflict[name] for name in
                            ("data", "code", "retryable", "reason")})

# -- the route ---------------------------------------------------------------------------------
actor = Actor(uuid4(), 1, "active", uuid4(), "valid")
OTHER_SESSION = "5e6f7081-92a3-4b4c-8d6e-7f8091a2b3c4"
VALUES = (str(MATCH), OTHER_SESSION, str(actor.account_id), str(actor.session_id), PROFILE, SECRET)
class Signed:
    is_authenticated = True
factory = APIRequestFactory()
calls = []
answers = {"now": person.Answer(data=served.data)}
def fake_read(session_id, match_id, *, probe=None):
    calls.append([str(session_id), str(match_id)])
    return answers["now"]
def send(*, method="get", path="/x", body="", signed=True, headers=None):
    request = factory.generic(method.upper(), path, data=body, content_type="application/json",
                              **dict(headers or {}))
    if signed:
        force_authenticate(request, user=Signed(), token=actor)
    response = person_views.MatchedPersonView.as_view()(request, match_id=MATCH)
    response.render()
    text = response.content.decode("utf-8")
    body = json.loads(text)
    return {
        "status": response.status_code, "cache": response.get("Cache-Control"),
        "challenge": response.get("WWW-Authenticate"),
        "type": response.get("Content-Type"), "body": body, "code": body.get("code"),
        "retryable": body.get("retryable"), "kind": (body.get("data") or {}).get("kind"),
        "valid": valid("production", "AppResponse" if "data" in body else "Error", body),
        "echo": any(value in text for value in VALUES
                    if "data" not in body or value not in (str(MATCH), PROFILE)),
    }
route = {}
with mock.patch.object(person, "read", fake_read):
    route["served"] = send()
    route["calls"] = list(calls)
    route["header"] = send(headers={"HTTP_X_SESSION_TOKEN": OTHER_SESSION})
    route["html"] = send(headers={"HTTP_ACCEPT": "text/html"})
    route["query"] = send(path="/x?match=" + str(MATCH))
    route["format"] = send(path="/x?format=xml")
    route["format_unsigned"] = send(path="/x?format=xml", signed=False)
    route["body"] = send(body=json.dumps({"match_id": str(MATCH)}))
    route["post"] = send(method="post")
    route["put"] = send(method="put")
    route["delete"] = send(method="delete")
    route["unsigned"] = send(signed=False)
    before = len(calls)
    route["refused"] = {}
    for reason in REASONS:
        code, retryable = chat_contract.read_error("refused", reason, conversation=True)
        answers["now"] = person.Answer(code=code, retryable=retryable, reason=reason)
        route["refused"][reason] = send()
    for name, answer in {
        "deadlock": person.Answer(code="state_conflict", retryable=True, reason="DeadlockDetected"),
        "outage": person.Answer(code="provider_unavailable", retryable=True,
                                reason="OperationalError"),
        "port": person.Answer(code="provider_unavailable", retryable=True, reason="RuntimeError"),
        "no code": person.Answer(reason="unknown"),
        "changed": conflict,
    }.items():
        answers["now"] = answer
        route[name] = send()
    route["all calls are the actor's"] = all(
        call == [str(actor.session_id), str(MATCH)] for call in calls) and len(calls) > before
callback = person_views.MatchedPersonView.as_view()
cases["route"] = route
cases["structure"] = {
    "non_atomic": sorted(getattr(callback, "_non_atomic_requests", [])),
    "methods": person_views.MatchedPersonView.http_method_names,
    "signed in by": person_views.MatchedPersonView.authentication_classes
    == [GlowActorAuthentication],
    "and nobody else": person_views.MatchedPersonView.permission_classes == [IsAuthenticated],
    "records": records,
    "record_echo": any(value in line for _, line in records for value in VALUES),
}
print(json.dumps(cases))
"""


def parsed(path: Path) -> ast.Module:
    return ast.parse(path.read_text(encoding="utf-8"))


class MatchedPersonTests(unittest.TestCase):
    seen: dict[str, Any] = {}

    @classmethod
    def setUpClass(cls) -> None:
        script = PERSON.replace("__REASONS__", json.dumps(REASONS))
        cls.seen = last_json(under_discovery_settings(script))

    # -- the rule first ---------------------------------------------------------------------

    def test_the_rule_decides_before_the_settings_and_before_the_person_is_read(self) -> None:
        whole = self.seen["whole"]
        self.assertIsNone(whole["refused"])
        self.assertEqual(whole["steps"], ["rule", "settings", "statement"])
        # The rule is handed the actor's session and the path's match, on the read's own cursor.
        self.assertEqual(whole["rule given"], [True, True, True])
        # ``chat.history`` is known to be held when the selection's pointers are taken, and sorts
        # before each of them (SV2's D19).
        self.assertEqual(whole["held"], ["chat.history"])
        self.assertTrue(whole["history sorts first"])
        self.assertTrue(whole["one cursor"])
        self.assertEqual(whole["statement"], [True, True, True])
        self.assertEqual(whole["viewer"], [True, "fixture:1"])
        self.assertEqual(whole["policy"], "discovery.1.1.1.1.1.1.1")

    def test_a_refusal_of_the_rule_reads_nothing_else(self) -> None:
        for reason in (
            "match_not_active",
            "blocked",
            "conversation_hidden",
            "conversation_read_only",
            "not_a_member",
            "session_expired",
        ):
            with self.subTest(reason=reason):
                self.assertEqual(self.seen[f"rule:{reason}"], [reason, ["rule"], 0])
        # A setting that cannot be resolved: after the rule, and before the person's row.
        self.assertEqual(self.seen["setting"], ["setting_unresolved", ["rule", "settings"], 0])

    def test_the_card_is_by_the_persons_own_switches(self) -> None:
        details = self.seen["whole"]["details"]
        # Gender's and relationship status's switches are off: neither shows, own words included.
        self.assertIsNone(details["gender"])
        self.assertIsNone(details["relationship_status"])
        self.assertEqual(details["orientation"], {"value_ids": ["queer"], "own_words": None})
        self.assertEqual(details["looking_for"], ["friendship"])
        self.assertEqual(details["area_name"], "Synthetic Area")
        self.assertEqual(self.seen["served"]["details"], details)

    def test_a_person_whose_card_cannot_be_made_answers_the_one_refusal(self) -> None:
        unusable = self.seen["unusable"]
        self.assertEqual(len(unusable), 13)
        for name, refused in unusable.items():
            with self.subTest(person=name):
                self.assertEqual(refused, "person_unavailable")
        for name, refused in self.seen["usable"].items():
            with self.subTest(person=name):
                self.assertIsNone(refused)

    # -- the read -----------------------------------------------------------------------------

    def test_the_answer_is_the_matchs_id_and_the_card_in_one_piece(self) -> None:
        served = self.seen["served"]
        self.assertEqual(served["kind"], "matched_person")
        self.assertTrue(served["match"])
        self.assertEqual(served["keys"], ["kind", "match_id", "person"])
        self.assertEqual(
            served["card"],
            [
                "age",
                "compatibility",
                "details",
                "display_name",
                "media_delivery_refs",
                "profile_id",
                "summary",
            ],
        )
        self.assertTrue(served["valid"])
        self.assertTrue(served["in the envelope"])
        self.assertEqual(served["code"], "")

    def test_the_photos_and_the_bands_come_after_the_transaction(self) -> None:
        served = self.seen["served"]
        self.assertEqual(served["compatibility"], ["ready", "fixture", 10])
        # One pair, asked for once, outside the transaction, with the selection's version.
        self.assertEqual(served["asked"], [[False, True, True, "discovery.1.1.1.1.1.1.1"]])
        self.assertEqual(served["photographed"], [False])
        self.assertEqual(served["refs"], ["delivery-0123456789abcdef0123456789abcdef"])
        for case, state in (
            ("pending-chart", "pending"),
            ("engine-unavailable", "unavailable"),
            ("unsupported-contract", "unsupported"),
            ("no port", "unavailable"),
        ):
            with self.subTest(case=case):
                self.assertEqual(self.seen[f"pair:{case}"], {"status": state})
        # A missing chart, the person's or the reader's own: pending, with no call.
        self.assertEqual(self.seen["pair:no chart"], [{"status": "pending"}, 0])
        self.assertEqual(self.seen["pair:no chart of the reader's"], [{"status": "pending"}, 0])

    def test_a_port_that_raises_is_provider_unavailable_by_its_type_alone(self) -> None:
        data, code, retryable, reason, leaked, photographed = self.seen["raised"]
        self.assertEqual(
            (data, code, retryable, reason), (None, "provider_unavailable", True, "RuntimeError")
        )
        self.assertFalse(leaked)
        # Nothing of the person is read further once the pair cannot be said.
        self.assertEqual(photographed, [])

    def test_every_refusal_is_the_history_reads(self) -> None:
        refusals = self.seen["refusals"]
        self.assertEqual(sorted(refusals), REASONS)
        for reason, (data, answered, history, logged, asked, photographed) in refusals.items():
            with self.subTest(reason=reason):
                self.assertIsNone(data)
                self.assertEqual(answered, history)
                # The reason goes to the log alone, as the code it is.
                self.assertEqual(logged, reason)
                # A refused read asks the port nothing and reads no photo.
                self.assertEqual((asked, photographed), (0, 0))
        # Every one about the conversation or the person is ``not_found``: a stranger's match,
        # an ended one, each hidden cause, a read-only one and a person with no card.
        not_found = {
            reason for reason, found in refusals.items() if found[1] == ["not_found", False]
        }
        self.assertEqual(
            not_found,
            set(REASONS) - {"accountsession_missing", "session_missing"},
        )
        for reason in ("accountsession_missing", "session_missing"):
            self.assertEqual(refusals[reason][1], ["unauthenticated", False])
        # What the history read's own table pins for the rule, this read answers too.
        for reason, expected in CONVERSATION_SERVED.items():
            with self.subTest(pinned=reason):
                self.assertEqual(refusals[reason][1], list(expected))
        for reason, (answered, history) in self.seen["failures"].items():
            with self.subTest(failure=reason):
                self.assertEqual(answered, history)
        self.assertEqual(self.seen["failures"]["DeadlockDetected"][0], ["state_conflict", True])
        self.assertEqual(
            self.seen["failures"]["OperationalError"][0], ["provider_unavailable", True]
        )

    # -- the two looks (C1; DM-159, CU1 to CU4) -----------------------------------------------

    def after(self, kind: str) -> list[tuple[str, dict[str, Any]]]:
        """The answers after each change of one kind, at both moments, each after CU1's order
        whatever changed: the second look is the last step, and the port is asked once."""
        found = [
            (name, answer)
            for answers in self.seen["twice"].values()
            for name, answer in answers.items()
            if name.startswith(kind)
        ]
        self.assertGreaterEqual(len(found), 2)
        for name, answer in found:
            with self.subTest(change=name):
                self.assertEqual(answer["steps"], ["look", "bands", "photos", "look"])
                self.assertEqual(answer["asked"], 1)
        return found

    def test_what_refuses_meanwhile_refuses_as_the_first_look_does(self) -> None:
        refusals = self.seen["refusals"]
        for name, answer in self.after("refused:"):
            with self.subTest(change=name):
                reason = name.partition(":")[2]
                self.assertIsNone(answer["data"])
                self.assertEqual([answer["code"], answer["retryable"]], refusals[reason][2])
                self.assertEqual(answer["reason"], reason)
        # An age that is no longer accepted: the person has no card any more.
        for name, answer in self.after("not shown:"):
            with self.subTest(change=name):
                self.assertIsNone(answer["data"])
                self.assertEqual(
                    (answer["code"], answer["retryable"], answer["reason"]),
                    ("not_found", False, "person_unavailable"),
                )

    def test_a_database_that_fails_at_the_second_look_answers_as_at_the_first(self) -> None:
        # C2: every failure that is tried at the first look, in both moments. None of them is a
        # refusal: the person may still be there, so it is never ``not_found``.
        first = self.seen["failures"]
        found = self.after("failed:")
        self.assertEqual(
            sorted(name.partition(":")[2] for name, _ in found), sorted([*first, *first])
        )
        for name, answer in found:
            with self.subTest(change=name):
                reason = name.partition(":")[2]
                self.assertEqual([answer["code"], answer["retryable"]], first[reason][0])
                self.assertNotEqual(answer["code"], "not_found")
                # Its own reason, and nothing of the person whom the first look had found.
                self.assertEqual((answer["data"], answer["reason"]), (None, reason))

    def test_what_is_shown_is_the_second_looks(self) -> None:
        before = self.seen["twice"]["bands"]["nothing"]["data"]["person"]
        self.assertEqual(before["compatibility"]["status"], "ready")
        self.assertEqual(before["media_delivery_refs"], [f"delivery-{n:032x}" for n in (11, 12)])
        self.assertIsNotNone(before["details"]["orientation"])
        for name, answer in self.after("nothing"):
            with self.subTest(change=name):
                self.assertEqual(answer["data"]["person"], before)
        now: dict[str, dict[str, Any]] = {
            "shown:name": {**before, "display_name": "Another Synthetic Name"},
            "shown:words": {**before, "summary": "Other synthetic words."},
            "shown:switch": {**before, "details": {**before["details"], "orientation": None}},
        }
        for name, answer in self.after("shown:"):
            with self.subTest(change=name):
                self.assertIsNotNone(answer["data"])
                self.assertEqual(answer["data"]["person"], now[name])

    def test_what_was_asked_for_has_to_fit_the_second_look(self) -> None:
        # CU2's four: either chart, the settings' version, and the photos' IDs in their order.
        # One answer for all of them, which says neither what changed nor whose.
        for name, answer in self.after("changed:"):
            with self.subTest(change=name):
                self.assertEqual(
                    (answer["data"], answer["code"], answer["retryable"], answer["reason"]),
                    (None, "state_conflict", True, CHANGED),
                )
        self.assertEqual(self.seen["changed reason"], CHANGED)
        self.assertNotIn(CHANGED, REASONS)
        found = self.served("changed")
        self.assertEqual((found["status"], found["code"], found["retryable"]), CHANGED_SERVED)
        self.assertEqual((found["valid"], found["echo"]), (True, False))
        self.assertEqual((found["cache"], found["challenge"]), ("no-store", None))

    def test_the_second_look_follows_whatever_the_bands_are_but_a_port_that_raises(self) -> None:
        for port, (refused, changed, given) in self.seen["twice without bands"].items():
            with self.subTest(port=port):
                self.assertEqual((refused["data"], refused["code"]), (None, "not_found"))
                self.assertEqual((changed["data"], changed["reason"]), (None, CHANGED))
                self.assertNotEqual(given["data"]["person"]["compatibility"]["status"], "ready")
                for answer in (refused, changed, given):
                    self.assertEqual(answer["steps"].count("look"), 2)
                    self.assertEqual(answer["steps"][-2:], ["photos", "look"])
        raised = self.seen["twice and raised"]
        self.assertEqual(
            (raised["code"], raised["reason"], raised["steps"]),
            ("provider_unavailable", "RuntimeError", ["look"]),
        )

    # -- the route ----------------------------------------------------------------------------

    def served(self, name: str) -> dict[str, Any]:
        found = self.seen["route"][name]
        assert isinstance(found, dict)
        return found

    def test_the_route_answers_the_actors_own_read_and_caches_nothing(self) -> None:
        for name in ("served", "header", "html"):
            with self.subTest(request=name):
                found = self.served(name)
                self.assertEqual(
                    (found["status"], found["kind"], found["valid"], found["echo"]),
                    (200, "matched_person", True, False),
                )
                self.assertEqual(found["cache"], "no-store")
                self.assertEqual(found["type"], "application/json")
                self.assertIsNone(found["challenge"])
        # The session is the authentication's, whatever a header names.
        self.assertTrue(self.seen["route"]["all calls are the actor's"])
        self.assertEqual(len(self.seen["route"]["calls"]), 1)

    def test_the_route_refuses_what_is_not_its_request(self) -> None:
        for name, status, code in (
            ("query", 400, "invalid_request"),
            ("format", 400, "invalid_request"),
            ("body", 400, "invalid_request"),
            ("post", 405, "invalid_request"),
            ("put", 405, "invalid_request"),
            ("delete", 405, "invalid_request"),
            ("unsigned", 401, "unauthenticated"),
            ("format_unsigned", 401, "unauthenticated"),
        ):
            with self.subTest(request=name):
                found = self.served(name)
                self.assertEqual(
                    (found["status"], found["code"], found["valid"], found["echo"]),
                    (status, code, True, False),
                )
                self.assertEqual(found["cache"], "no-store")
                self.assertEqual(found["challenge"], "Bearer" if status == 401 else None)

    def test_every_not_found_has_one_body_whatever_the_cause(self) -> None:
        refused = self.seen["route"]["refused"]
        self.assertEqual(sorted(refused), REASONS)
        bodies = set()
        for reason, found in refused.items():
            with self.subTest(reason=reason):
                self.assertTrue(found["valid"])
                self.assertFalse(found["echo"])
                self.assertEqual(found["cache"], "no-store")
                if reason in ("accountsession_missing", "session_missing"):
                    self.assertEqual((found["status"], found["code"]), (401, "unauthenticated"))
                    self.assertEqual(found["challenge"], "Bearer")
                    continue
                self.assertEqual(
                    (found["status"], found["code"], found["retryable"]),
                    (404, "not_found", False),
                )
                self.assertIsNone(found["challenge"])
                body = {k: v for k, v in found["body"].items() if k != "request_id"}
                bodies.add(json.dumps(body, sort_keys=True))
        # A stranger's match, an ended one, each cause, a read-only one, a session ended in the
        # locks and a person with no card: one body.
        self.assertEqual(len(bodies), 1)
        for name, status, code, retryable in (
            ("deadlock", 409, "state_conflict", True),
            ("outage", 503, "provider_unavailable", True),
            ("port", 503, "provider_unavailable", True),
            ("no code", 503, "provider_unavailable", False),
        ):
            with self.subTest(answer=name):
                found = self.served(name)
                self.assertEqual(
                    (found["status"], found["code"], found["retryable"], found["valid"]),
                    (status, code, retryable, True),
                )

    def test_the_route_logs_codes_only_and_runs_in_no_callers_transaction(self) -> None:
        structure = self.seen["structure"]
        self.assertEqual(structure["non_atomic"], ["default"])
        self.assertEqual(structure["methods"], ["get"])
        # C1 (AC3-A's review, finding 13), as chat's routes hold it: SV1's authentication alone,
        # and nobody who is not signed in.
        self.assertTrue(structure["signed in by"])
        self.assertTrue(structure["and nobody else"])
        self.assertFalse(structure["record_echo"])
        lines = [
            line for name, line in structure["records"] if name == "glow_discovery.person_views"
        ]
        self.assertGreaterEqual(len(lines), len(REASONS))
        for line in lines:
            with self.subTest(line=line):
                self.assertRegex(line, r"^person route refused: [A-Za-z_]+$")

    # -- the structure ----------------------------------------------------------------------

    def test_the_source_takes_the_rule_first_and_the_person_last(self) -> None:
        tree = parsed(DISCOVERY / "person.py")
        functions = {n.name: n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)}
        select = functions["_select"]
        first = next(item for item in select.body if not isinstance(item, ast.Expr))
        self.assertEqual(
            ast.unparse(first),
            "reader_id, person_id = authorize_open(cursor, probe, session_id, match_id)",
        )
        called = [ast.unparse(n.func) for n in ast.walk(select) if isinstance(n, ast.Call)]
        lines = {
            name: [
                n.lineno
                for n in ast.walk(select)
                if isinstance(n, ast.Call) and ast.unparse(n.func) == name
            ]
            for name in ("authorize_open", "pages._selection", "cursor.execute")
        }
        for name, at in lines.items():
            with self.subTest(call=name):
                self.assertEqual(len(at), 1)
        self.assertLess(lines["authorize_open"][0], lines["pages._selection"][0])
        self.assertLess(lines["pages._selection"][0], lines["cursor.execute"][0])
        # Neither the photos nor the port inside the transaction.
        for word in ("pages.photos", "pages.bands", "policy.compatibility_port"):
            self.assertNotIn(word, called)
        # C1 (DM-159, CU1): the look, the bands, the photos, the whole look again, and then
        # nothing that is asked for outside.
        calls = [n for n in ast.walk(functions["read"]) if isinstance(n, ast.Call)]
        calls.sort(key=lambda call: (call.lineno, call.col_offset))
        outside = ("_run", "pages.", "media.", "policy.")
        steps = [ast.unparse(call.func) for call in calls]
        self.assertEqual(
            [name for name in steps if name.startswith(outside) and name != "pages.failed"],
            ["_run", "pages.bands", "pages.photos", "_run"],
        )
        # Only the two internal reasons of its own, each a constant that names no value.
        raised = sorted(
            ast.unparse(n.args[0])
            for n in ast.walk(tree)
            if isinstance(n, ast.Call) and ast.unparse(n.func) == "_Refused"
        )
        self.assertEqual(raised, ["PERSON_UNAVAILABLE", "PERSON_UNAVAILABLE", "refused.reason"])
        # Chat's rule, and then no cause at all, in chat's own module.
        route_reads = parsed(CHAT / "route_reads.py")
        rule = next(
            n
            for n in route_reads.body
            if isinstance(n, ast.FunctionDef) and n.name == "authorize_open"
        )
        statements = [item for item in rule.body if not isinstance(item, ast.Expr)]
        self.assertEqual(
            [ast.unparse(item) for item in statements],
            [
                "members = OrmConversationReads._authorize(cursor, probe, session_id, match_id)",
                "if _causes(members.actor_id, members.other_id,"
                " _state_of(cursor, members.other_id)):\n"
                "    raise _Refused(CONVERSATION_READ_ONLY)",
                "return (members.actor_id, members.other_id)",
            ],
        )

    def test_the_statement_is_the_cards_own_and_asks_no_predicate(self) -> None:
        seen = last_json(
            under_discovery_settings(
                "import json\nfrom glow_discovery import predicates as p\n"
                "flat = ' '.join(p.PERSON.split())\n"
                "tail = flat[flat.rindex('SELECT c.account_id'):]\n"
                "print(json.dumps({'tail': tail,\n"
                "  'card': ' '.join(p.CARD.split()), 'names': list(p.PERSON_NAMES),\n"
                "  'card_names': list(p.CARD_NAMES),\n"
                "  'predicates': [name for name, text in (('eligible', p.eligible()),\n"
                "      ('unconsumed', p.unconsumed()), ('viewer_accepts', p.viewer_accepts()),\n"
                "      ('candidate_accepts', p.candidate_accepts())) if text in p.PERSON],\n"
                "  'locks': [w for w in ('FOR SHARE', 'FOR UPDATE', 'FOR NO KEY')\n"
                "            if w in p.PERSON.upper()]}))"
            )
        )
        # What is selected: the card's columns, ADULT, and the two chart mappings. Nothing else.
        tail = seen["tail"].replace(" ,", ",")
        self.assertTrue(tail.startswith("SELECT " + seen["card"] + ", c.adult, chart.state,"))
        self.assertIn(
            "chart.birth_version, own.state, own.engine_reference, own.version,"
            " own.birth_version FROM c CROSS JOIN v",
            tail,
        )
        self.assertEqual(
            seen["names"],
            [
                *seen["card_names"],
                "adult",
                "chart_state",
                "chart_reference",
                "chart_version",
                "chart_birth",
                "own_state",
                "own_reference",
                "own_version",
                "own_birth",
            ],
        )
        # Of the final select, what stands before its FROM: no private column.
        selected = tail[: tail.index(" FROM c CROSS JOIN v")]
        for word in ("birth_date", "latitude", "longitude", "lat,", "lon,", "area_id", "miles"):
            with self.subTest(word=word):
                self.assertNotIn(word, selected)
        # A match that stands is not judged again by what each would now be shown.
        self.assertEqual(seen["predicates"], [])
        self.assertEqual(seen["locks"], [])


if __name__ == "__main__":
    unittest.main()
