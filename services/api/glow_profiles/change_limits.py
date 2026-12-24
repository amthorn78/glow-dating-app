"""The change limits of OD-64 (SV2-L; its brief's D1 to D6; DM-119).

Two people see each other only if each fits the other's "show me" choices, so a member who keeps
changing their own details, and watches who is still shown, can work out other people's choices.
This module bounds that: how many changes a member has left, what counts as one, and the
change-and-revert pattern P07 reviews. The numbers are the setting's, ``profile.change_limits``.

**Where it runs.** The three writers (``operations``' ``set_field``, ``adult_check`` and
``save_birth_input``) ask it in their own transaction, after their own checks and before anything
is written. The sensitive-fields consent's withdrawal asks it nothing: it only has the values left
forgotten, in its own transaction. Support's lift (``staff``) runs here too. Each of them holds the
account row's lock, which is why nothing here takes a lock of its own: two commands of one member
cannot both take the last change. Only the retention sweep writes ``ProfileChange`` without that
lock, and only what a window has already passed.

**What counts** (D1):

- a set of values that differs from the set held, "not stated" included as a value. The first choice
  in a field does not, nor the same values in another order, own words or the display flag, none of
  which reaches a different set;
- not a change the console forces: when the set held would itself be refused today
  (``own_value_refusal``, the writer's own rule for a new choice), replacing it is free, counts
  nothing and writes no row;
- a passing birth date that differs from the one held, and any passing date after a date under 18
  has reset the state. The age state's version tells that reset from an account that never held a
  date: only the age port's transition moves it past the first.

**After a date under 18** (D1; DM-120) the age state holds no date. With no correction counted, the
account may return by itself once, and the date it returns with is a correction. With one counted,
none is left, whatever number the setting holds, so no publication brings the account back
(``corrections_left``). Who may is G-01's question, for P07.

**The window rolls** (D3): a change counts for the field's ``days`` from its own time, by the
database's clock. A birth date's limit has no window. Each window is applied here, whether or not
the sweep has run.

**What is remembered** (D6) is never a value: a digest of the set left, keyed by ``SECRET_KEY`` as
the idempotency digests are, its salt naming the account and the field. It answers one question,
"is this a value they left within the review's days?", which makes the change a return. Each return
at or past the pattern is marked. Nothing else follows from a mark: the member is not told, and no
limit changes.
"""

from __future__ import annotations

import json
from collections.abc import Collection, Mapping, Sequence
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from typing import Any, NoReturn
from uuid import UUID

from django.db.models import F
from django.db.models.functions import Now
from django.utils.crypto import salted_hmac

from glow_domain import profile_fields as pf
from glow_domain import profile_settings as ps
from glow_persistence.models import ProfileChange
from glow_profiles.tx import RATE_LIMITED, Refused

BIRTH_DATE = "birth_date"
SALT_PREFIX = "glow_profiles.change_limits."
# The age state's version while no date was ever held: the row sign-up writes.
FIRST_VERSION = 1

# D3's refusals: one constant code for each field, never built from a name.
GENDER_LIMIT = "change_limit:gender"
ORIENTATION_LIMIT = "change_limit:orientation"
RELATIONSHIP_STATUS_LIMIT = "change_limit:relationship_status"
BIRTH_DATE_LIMIT = "change_limit:birth_date"


@dataclass(frozen=True)
class Change:
    """One counted change, as its row holds it."""

    at: datetime
    counts: bool
    returned: bool
    left_digest: str | None


@dataclass(frozen=True)
class Left:
    """How many changes the writer would allow now and, with none, when it would allow the next."""

    changes: int
    next_at: datetime | None = None


# -- the rules, on what the rows hold -----------------------------------------------------------


def _counted(changes: Sequence[Change], days: int, now: datetime) -> list[datetime]:
    """D3: the times of the changes that count now, the oldest first."""
    since = now - timedelta(days=days)
    return sorted(change.at for change in changes if change.counts and change.at > since)


def left(
    changes: Sequence[Change], limit: Mapping[str, int], now: datetime, *, free: bool = False
) -> Left:
    """What is left of one field's limit. With none left, the next change is possible when fewer
    than ``changes`` counted ones are left in the window, which is right after a publication lowers
    the limit too. ``free`` says that replacing the set held is free (``forced``)."""
    counted = _counted(changes, limit["days"], now)
    over = len(counted) - limit["changes"]
    if over < 0 or free:
        return Left(max(-over, 1))
    return Left(0, counted[over] + timedelta(days=limit["days"]))


def return_and_mark(
    changes: Sequence[Change], chosen: str, review: Mapping[str, int], now: datetime
) -> tuple[bool, bool]:
    """Whether a change to the set whose digest is ``chosen`` is a return, and whether it is marked:
    a return at or past the pattern, which is ``returns`` returns in the field within the review's
    days. A lifted change is still a value left (D7)."""
    since = now - timedelta(days=review["days"])
    recent = [change for change in changes if change.at > since]
    if chosen not in [change.left_digest for change in recent]:
        return False, False
    return True, sum(change.returned for change in recent) + 1 >= review["returns"]


def forced(field: str, held: list[str], current: pf.FieldList) -> bool:
    """D1: whether the set held would itself be refused today, by the rule the writer applies to a
    new choice: the console retired one of its values, or lowered the pick limit below it."""
    return pf.own_value_refusal(field, held, current) is not None


def digest(account_id: UUID, field: str, values: Collection[str]) -> str:
    """D6: the keyed digest of a set of values, the same whatever their order. It cannot be
    reproduced without the key, and one set left by two members, or in two fields, gives two."""
    text = json.dumps(sorted(set(values)), separators=(",", ":"), ensure_ascii=False)
    keyed = salted_hmac(f"{SALT_PREFIX}{account_id}.{field}", text, algorithm="sha256")
    return str(keyed.hexdigest())


# -- what is left (D4), asked by the writers and by the member's own read -----------------------


def _changes(account_id: UUID, field: str) -> list[Change]:
    rows = ProfileChange.objects.filter(account_id=account_id, field=field)
    return [
        Change(*row) for row in rows.values_list("changed_at", "counts", "returned", "left_digest")
    ]


def field_left(
    account_id: UUID,
    field: str,
    held: list[str] | None,
    current: pf.FieldList,
    limits: Mapping[str, Any],
    now: datetime,
) -> Left:
    """What the writer would allow in ``field`` now, given the set held (``None`` before a first
    choice) and the field's current list."""
    free = held is not None and forced(field, held, current)
    return left(_changes(account_id, field), limits["fields"][field], now, free=free)


def corrections_left(account_id: UUID, age: Any, limits: Mapping[str, Any]) -> int:
    """How many corrections of the birth date are left: the setting's number until a first date is
    held, and none while ``age``, the account's age state, holds no date and a correction counts,
    whatever that number is (D1; DM-120). No window: only support's lift frees one."""
    used = sum(change.counts for change in _changes(account_id, BIRTH_DATE))
    if used and (age is None or age.birth_date is None):
        return 0
    return max(0, int(limits["birth_date"]["corrections"]) - used)


# -- the writers' side: refuse, or count --------------------------------------------------------


def _refuse(field: str) -> NoReturn:
    if field == pf.GENDER:
        raise Refused(RATE_LIMITED, GENDER_LIMIT)
    if field == pf.ORIENTATION:
        raise Refused(RATE_LIMITED, ORIENTATION_LIMIT)
    raise Refused(RATE_LIMITED, RELATIONSHIP_STATUS_LIMIT)


def count_change(
    account_id: UUID,
    field: str,
    held: list[str] | None,
    chosen: list[str],
    current: pf.FieldList,
    limits: Mapping[str, Any],
    now: datetime,
) -> None:
    """One field's save, before it writes anything: nothing for what is not a change (D1), a
    refusal with none left (D3), and otherwise the change's row (D6)."""
    if field not in ps.LIMITED_FIELDS or held is None or set(chosen) == set(held):
        return
    if field_left(account_id, field, held, current, limits, now).changes == 0:
        _refuse(field)
    if forced(field, held, current):
        return
    returned, marked = return_and_mark(
        _changes(account_id, field), digest(account_id, field, chosen), limits["review"], now
    )
    ProfileChange.objects.create(
        account_id=account_id,
        field=field,
        changed_at=now,
        returned=returned,
        marked=marked,
        left_digest=digest(account_id, field, held),
    )


def count_correction(
    account_id: UUID, age: Any, entered: date, limits: Mapping[str, Any], now: datetime
) -> None:
    """A passing birth date at either writer, before it writes anything: nothing for the first date
    or the one held, a refusal with no correction left, and otherwise the correction's row, which
    holds nothing of either date."""
    if int(age.version) == FIRST_VERSION or age.birth_date == entered:
        return
    if corrections_left(account_id, age, limits) == 0:
        raise Refused(RATE_LIMITED, BIRTH_DATE_LIMIT)
    ProfileChange.objects.create(account_id=account_id, field=BIRTH_DATE, changed_at=now)


# -- support's lift (D7) ------------------------------------------------------------------------


def lift(account_id: UUID, field: str, limits: Mapping[str, Any], now: datetime) -> bool:
    """The changes counted so far in one field, or the birth date's corrections, stop counting.
    Whether any did: with none that counts now, nothing is written. What makes a return, and the
    marks, stay as they are."""
    changes = _changes(account_id, field)
    if field == BIRTH_DATE:
        counting = any(change.counts for change in changes)
    else:
        counting = bool(_counted(changes, limits["fields"][field]["days"], now))
    if counting:
        ProfileChange.objects.filter(account_id=account_id, field=field, counts=True).update(
            counts=False, version=F("version") + 1, updated_at=Now()
        )
    return counting


# -- the consent's withdrawal (D5) --------------------------------------------------------------


def forget_values_left(account_id: UUID) -> None:
    """D5: the sensitive-fields consent's withdrawal erases what is remembered of the values left in
    its two fields. The times of the changes and the marks stay: otherwise withdrawing and
    accepting again would give new changes each time, or clear a pattern already seen."""
    ProfileChange.objects.filter(
        account_id=account_id, field__in=pf.SENSITIVE_FIELDS, left_digest__isnull=False
    ).update(left_digest=None, version=F("version") + 1, updated_at=Now())
