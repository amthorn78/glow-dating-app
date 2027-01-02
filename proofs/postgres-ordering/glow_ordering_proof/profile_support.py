"""What the profile cases share (SV2 Stage A; its brief's D12 and acceptance checks 1 to 9, 11
and 12).

It signs members in through SV1's identity routes with the identity suite's own helpers
(``identity_support``, imported unchanged): synthetic members (``@example.invalid``), the fixture
mail's codes, and Django's test client. Then:

- ``ValueLedger``: every member value the run sends that must appear in no output (coordinates,
  birth dates, times and places, own words, sensitive field values) and, since SV2 Stage B, the
  photos' values: grant and delivery references, every object key (the originals' and, since
  correction C2, the variants'), the fixture store's upload credentials' tokens, and the start of
  each object's bytes, their first 24, as their hex and their ``repr``, which any whole print of
  either contains, and, where the bytes are printable ASCII (the fixture's synthetic variant),
  their whole text (``add_bytes``; ``ObservedObjects``; ``ProfileContext.hold_media``; SV2-R's
  correction C1, the carried entry N-c); and, since SV2-L, each digest of a value a member left
  (``ProfileContext.hold_digests``); and, since SV3-P, what a member's priorities, a band and a
  number one look like where code prints them (``ProfileContext.hold_priorities``); and, since
  SV2-S, the same of each main answer's starting points, and the forms of an answer to "looking for"
  and of a set that holds it (``ProfileContext.hold_answers``). It holds them only to show that none
  is ever logged, printed or written; it never prints one.
- ``ProfileContext``: the member routes, each served body checked against its DTO with the
  contract's own schema (``schema_check.check_body``), so an extra field fails; and helpers that
  drive a member to each state through the routes.
- **The test's seeds** (D8, D18): a resolved chart (both resolution states ``resolved``, the
  mapping's ``engine_reference``, ``engine_version``, ``contract_version`` and ``adapter_version``
  each beginning ``fixture:``) and a ``verified`` identity verification (a ``fixture:``
  reference), each written in the case's own setup through the ORM in the disposable database.
  No SV2 code writes either.
- **The photos** (SV2 Stage B; D9, D10): a member's approved photo is made through Stage B's own
  path, never seeded: the grant through the member's route, a small synthetic PNG made here
  (never a real image) put at the grant's key in the fixture store, the store's authenticated
  completion, the system review step and the automated check, which the test drives with its own
  adapter (``DecidingCheck``) in its own setup, since the runtime's check approves nothing. The
  object key is read from the grant's row in the disposable database: no member is given it.
- **The photo check's toggle** (SV2-R; OD-68): ``media.photo_check`` is off at launch, and while
  it is off ``run_check`` approves a photo without the check. ``approved_photo`` drives the check
  with the test's own adapter, so it publishes the toggle on in its setup (``photo_check``), as
  every case that drives the check with its own adapter does (SV2-R's acceptance check 4): each
  earlier case's photo is approved by the check, as before. SV2-R's own cases set the toggle as
  each needs it.
"""

from __future__ import annotations

import json
import re
import secrets
import threading
from collections.abc import Callable, Iterator
from dataclasses import dataclass, field
from datetime import date, timedelta
from typing import Any
from uuid import UUID, uuid4

from glow_ordering_proof.identity_support import (
    CaseFailed,
    Context,
    Member,
    Reply,
    SecretLedger,
    expect,
)

PROFILE = "/api/v1/profile"
COMPLETION = "/api/v1/profile/completion"
VISIBILITY = "/api/v1/profile/visibility"
FIELDS = "/api/v1/profile/fields"
PREFERENCES = "/api/v1/profile/preferences"
FILTERS = "/api/v1/profile/filters"
AREA = "/api/v1/profile/area"
NEAREST = "/api/v1/profile/area/nearest"
CATALOG = "/api/v1/profile/catalog"
LIMITS = "/api/v1/profile/change-limits"
PRIORITIES = "/api/v1/profile/priorities"
STARTING_POINT = "/api/v1/profile/starting-point"
CONSENT = "/api/v1/consent"
SENSITIVE = "/api/v1/consent/sensitive"
ADULT = "/api/v1/eligibility/adult"
BIRTH = "/api/v1/birth-input"
MEDIA = "/api/v1/media"

STAFF = "staff:profile-proof"
# Synthetic test values the suite publishes into the lists (no launch value is changed), to exercise
# the sensitive fields. They stand beside orientation's own nine since SV2-S (OD-114), and are the
# ones used, since the value scans hold them and a real value's name is ordinary text.
ORIENTATION_VALUES = ("fixture-orientation-a", "fixture-orientation-b", "fixture-orientation-c")
RELATIONSHIP_VALUE = "fixture-relationship-z"
NEW_YORK = "35620"
LOS_ANGELES = "31080"
# SV3-P: the ten categories, as the contract names them (its schema is the check of these).
CATEGORIES = (
    "harmony",
    "heat",
    "communication",
    "alignment",
    "comfort",
    "consistency",
    "expansion",
    "creativity",
    "drive",
    "balance",
)
Set = dict[str, dict[str, int | None]]
# SV2-S (OD-114): the main answers to "looking for", and what each starts a member with: the number
# one, at 100, and three more at 75, each at the level 100; the other six at 50, with no level. The
# brief's table (its D1), written here again and read from no code of the app's.
ROMANCE, FRIENDSHIP = "romantic-relationship", "friendship"
WORK, CREATIVE = "professional-connection", "creative-collaboration"
FINER = ("long-term", "short-term", "casual", "figuring-it-out")
STARTS: dict[str, tuple[str, tuple[str, str, str]]] = {
    ROMANCE: ("harmony", ("heat", "comfort", "communication")),
    FRIENDSHIP: ("comfort", ("harmony", "communication", "expansion")),
    WORK: ("alignment", ("drive", "consistency", "communication")),
    CREATIVE: ("creativity", ("expansion", "communication", "drive")),
}


def a_set(**given: tuple[int, int | None]) -> Set:
    """A whole set of priorities (SV3-P): each category at 50 with no level, but as given, each as
    its importance and its level."""
    held = {category: given.get(category, (50, None)) for category in CATEGORIES}
    return {name: {"importance": own[0], "level": own[1]} for name, own in held.items()}


def starting_set(answer: str) -> Set:
    """The ten that a main answer starts a member with (SV2-S), as the contract writes them."""
    first, raised = STARTS[answer]
    return a_set(**{first: (100, 100)}, **{category: (75, 100) for category in raised})


__all__ = ["CaseFailed", "expect"]


ISO_DATE = re.compile(r"[0-9]{4}-[0-9]{2}-[0-9]{2}")
ISO_TIME = re.compile(r"[0-9]{2}:[0-9]{2}:[0-9]{2}")
DECIMAL = re.compile(r"-?[0-9]+\.[0-9]{4,}")
# The coarsest precision a coordinate is searched at: three decimals, about 110 metres, finer
# than the state laws' precise geolocation (1,750 or 1,850 feet; the recheck record).
COARSEST_DECIMALS = 3


def forms(value: str) -> tuple[str, ...]:
    """Every form the code could print ``value`` in (C2, finding 5): as sent and as JSON escapes
    it; a date also as Python's ``repr``, compact, numeric, in prose ("29 February 2008") and in
    an HTTP or email date's shape, with a three-letter month, its day in two digits and in one
    ("29 Feb 2008", "5 Jun 1990"; SV3 Stage B, B0: DM-67, DM-71); a time as Python's ``repr``; a
    coordinate also without its sign, and rounded and truncated to every lower precision down to
    three decimals. Forms shorter than five characters are not searched."""
    found = {value, json.dumps(value)[1:-1]}
    if ISO_DATE.fullmatch(value):
        try:
            day = date.fromisoformat(value)
        except ValueError:
            day = None
        if day is not None:
            month = MONTHS[day.month - 1]
            found |= {
                f"date({day.year}, {day.month}, {day.day})",
                f"{day.year:04d}{day.month:02d}{day.day:02d}",
                f"{day.day} {month} {day.year}",
                f"{day.day:02d} {month} {day.year}",
                f"{month} {day.day}, {day.year}",
                f"{day.day:02d}/{day.month:02d}/{day.year}",
                f"{day.month:02d}/{day.day:02d}/{day.year}",
                f"{day.day}.{day.month}.{day.year}",
                # B0 (DM-67, DM-71): an HTTP or email date's shape, the month in three letters.
                f"{day.day:02d} {month[:3]} {day.year}",
                f"{day.day} {month[:3]} {day.year}",
            }
    elif ISO_TIME.fullmatch(value):
        hour, minute, second = (int(part) for part in value.split(":"))
        found.add(f"time({hour}, {minute}, {second})")
    elif DECIMAL.fullmatch(value):
        unsigned = value.lstrip("-")
        decimals = len(unsigned.split(".")[1])
        for text in (value, unsigned):
            found.add(text)
            for places in range(COARSEST_DECIMALS, decimals):
                found.add(f"{float(text):.{places}f}")
                found.add(text[: text.index(".") + 1 + places])
    return tuple(sorted(form for form in found if len(form) >= 5))


# Where a form counts (SV3 Stage A, correction C2; DM-64 T1 to T4). The run's own clock prints
# timestamps, HTTP dates, durations and plan timings into the texts the scans read; a form inside
# one of them is the clock's print, not a member value's. Every other occurrence of every form
# still counts. ``forms`` and what a ledger holds do not change.
# T2: a coordinate's form counts only where it is not preceded by a digit, nor by a digit and a
# colon: a timestamp's seconds (``…:40.712345``) and the end of a longer number no longer match.
COORDINATE_BEFORE = r"(?<![0-9])(?<![0-9]:)"
# T3: a time's form counts only where it is not followed by a fraction of a second (``.`` or ``,``
# and a digit), so a timestamp with its fraction and a logging time no longer match a held birth
# time; and, in the response headers' text alone, not where it is the time of an ``Expires``
# header in that header's own shape, the one Django adds to every response: a line holding only
# the header's name, an HTTP date with a two-digit day, the time and `` GMT``
# (``Expires: Thu, 12 Nov 2026 04:13:27 GMT``). A held time after any other date, and in every
# other text, counts (SV3 Stage B, B0: DM-67, C2's delta re-review's N1; DM-71).
TIME_AFTER = r"(?![.,][0-9])"
EXPIRES = re.compile(
    r"^Expires: (?:Mon|Tue|Wed|Thu|Fri|Sat|Sun), [0-9]{2}"
    r" (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) [0-9]{4}"
    r" ([0-9]{2}:[0-9]{2}:[0-9]{2}) GMT$",
    re.MULTILINE,
)
# A date's eight bare digits count only where no hexadecimal digit stands beside them (DM-125;
# OD-21): a digest's or an identifier's own digits can spell a held date by chance. So guarded, they
# fit nowhere in a digest, and in one place of an identifier, its first eight. A date that code
# prints so, between quotes, spaces or signs, still counts.
BARE_DATE = re.compile(r"[0-9]{8}")
NOT_BESIDE_HEX = (r"(?<![0-9A-Fa-f])", r"(?![0-9A-Fa-f])")
# T4: the timings PostgreSQL writes into an ``EXPLAIN (ANALYZE)`` plan. Only the discovery suite's
# value scan, whose results JSON carries the plans, leaves a match inside one uncounted.
PLAN_TIMING = re.compile(
    r"actual time=[0-9]+\.[0-9]+\.\.[0-9]+\.[0-9]+|(?:Planning|Execution) Time: [0-9]+\.[0-9]+ ms"
)
KINDS = {
    "date": "a date",
    "time": "a time",
    "decimal": "a decimal (a coordinate, an internal point or a distance)",
    "text": "a text value (own words, a place, a sensitive value, a photo's key or reference)",
}


def kind(value: str) -> str:
    """The kind of value ``forms`` sees, which decides the rule its forms are counted by."""
    if ISO_DATE.fullmatch(value):
        return "date"
    if ISO_TIME.fullmatch(value):
        return "time"
    if DECIMAL.fullmatch(value):
        return "decimal"
    return "text"


@dataclass(frozen=True)
class Matcher:
    """Every form of one value (``forms``), and where each counts by its kind's rule (DM-64 T2,
    T3; a date's bare digits, ``NOT_BESIDE_HEX``): a zero-width search at every position, so that
    overlapping occurrences are all seen."""

    kind: str
    forms: tuple[str, ...]
    pattern: re.Pattern[str]

    @classmethod
    def of(cls, value: str) -> Matcher:
        found = forms(value)
        held = kind(value)
        alternatives = "|".join(
            re.escape(form).join(NOT_BESIDE_HEX)
            if held == "date" and BARE_DATE.fullmatch(form)
            else re.escape(form)
            for form in sorted(found, key=len, reverse=True)
        )
        before, after = "", ""
        if held == "decimal":
            before = COORDINATE_BEFORE
        elif held == "time":
            after = TIME_AFTER
        return cls(held, found, re.compile(f"{before}(?=((?:{alternatives}){after}))"))

    def occurs(self, text: str, *, plan_timings: bool = False, headers: bool = False) -> bool:
        """Whether a form occurs in ``text`` where its rule counts it (and, with
        ``plan_timings``, outside every timing PostgreSQL wrote into a plan, T4). ``headers``
        says ``text`` is the response headers' text, where a time is not counted as an
        ``Expires`` header's own time (T3)."""
        if not any(form in text for form in self.forms):
            return False
        spans = [m.span() for m in PLAN_TIMING.finditer(text)] if plan_timings else []
        if headers and self.kind == "time":
            spans += [m.span(1) for m in EXPIRES.finditer(text)]
        for match in self.pattern.finditer(text):
            start, end = match.start(1), match.end(1)
            if not any(low <= start and end <= high for low, high in spans):
                return True
        return False


MONTHS = (
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
)


class ValueLedger:
    """Member values the run handles that must appear in no output, in any of their forms."""

    def __init__(self) -> None:
        self._values: dict[str, Matcher] = {}
        self._lock = threading.Lock()

    def add(self, value: object) -> None:
        if isinstance(value, float):
            value = repr(value)
        if not isinstance(value, str) or len(value) < 5:
            return
        with self._lock:
            if value not in self._values:
                self._values[value] = Matcher.of(value)

    def add_bytes(self, data: bytes) -> None:
        """SV2 Stage B, correction C2 (the exact-head review's F4): an object's bytes in each form
        the code could print them: the hex of their first 24 bytes, which any print of their hex
        starts with; their ``repr`` up to the end of their first 24 bytes, without the closing
        quote, which any print of their ``repr`` starts with; and, for printable ASCII bytes (the
        fixture's synthetic variant), their text."""
        data = bytes(data)
        start = repr(data[:24])
        for value in (data.hex()[:48], repr(data)[: len(start) - 1]):
            self.add(value)
        if data.isascii() and data.decode("ascii").isprintable():
            self.add(data.decode("ascii"))

    def count(self) -> int:
        with self._lock:
            return len(self._values)

    def found_in(self, text: str, *, plan_timings: bool = False, headers: str = "") -> int:
        """How many distinct values appear in ``text``, or in ``headers`` (the response headers'
        text, read by T3's rule for it), in any of their forms (``forms``): as sent, as JSON
        escapes them (a non-ASCII value in a JSON body), as Python prints a date or a time, a
        date in prose or in an HTTP date's shape, a coordinate at a lower precision; each form
        counted where its kind's rule counts it (``Matcher``; DM-64 T2, T3), and with
        ``plan_timings`` outside a plan's timings (T4). The values are never returned."""
        with self._lock:
            held = tuple(self._values.values())
        return sum(
            1
            for found in held
            if found.occurs(text, plan_timings=plan_timings)
            or found.occurs(headers, plan_timings=plan_timings, headers=True)
        )

    def where(
        self, texts: dict[str, str], *, plan_timings: bool = False, headers: str | None = None
    ) -> list[str]:
        """For each value found, the kind of value and the text it was found in (DM-64 T7), as
        ``"a time in the response headers"``; never the value. ``headers`` names the text that
        is the response headers', which T3's rule for it reads."""
        with self._lock:
            held = tuple(self._values.values())
        found = {
            f"{KINDS[matcher.kind]} in {name}"
            for name, text in texts.items()
            for matcher in held
            if matcher.occurs(text, plan_timings=plan_timings, headers=name == headers)
        }
        return sorted(found)


class ObservedObjects(dict[str, bytes]):
    """The fixture store's objects (SV2 Stage B, correction C2; F4), observed as they are written:
    each key and each object's bytes join the ledger when they are set, so an object written and
    deleted within one case (a variant purged, say) is still held. The store sets every object by
    item (``write``, ``put``, and a case's own setup), never by ``update`` or ``setdefault``."""

    def __init__(self, held: dict[str, bytes], ledger: ValueLedger) -> None:
        super().__init__(held)
        self.ledger = ledger
        for key, data in held.items():
            ledger.add(key)
            ledger.add_bytes(data)

    def __setitem__(self, key: str, data: bytes) -> None:
        self.ledger.add(key)
        self.ledger.add_bytes(data)
        super().__setitem__(key, data)


@dataclass
class ProfileContext:
    identity: Context
    values: ValueLedger
    # Every body a member route served, for the content checks (no coordinate, no distance).
    served: list[dict[str, Any]] = field(default_factory=list)
    # Every response's headers, as text, for the value scan (D5: no coordinate in a header).
    headers: list[str] = field(default_factory=list)
    # Every command that committed, by actor and key, so that every stored idempotency digest
    # can be checked against its own command (C2, finding 6).
    intents: dict[tuple[str, str], dict[str, Any]] = field(default_factory=dict)
    _keys: Iterator[int] = field(default_factory=lambda: iter(range(1, 10_000_000)))

    @property
    def ledger(self) -> SecretLedger:
        return self.identity.ledger

    # -- members and requests ---------------------------------------------------------------

    def member(self) -> Member:
        return self.identity.member()

    def key(self) -> str:
        return f"k{next(self._keys)}"

    def call(
        self,
        member: Member,
        method: str,
        path: str,
        body: dict[str, Any] | None = None,
        *,
        bearer: str | None | bool = True,
        headers: dict[str, str] | None = None,
        content_type: str | None = None,
    ) -> Reply:
        # As SV1's device sends a request (``identity_support.Device.call``), keeping the
        # response, so that its headers are read too. No profile route returns a credential.
        token = member.device.access if bearer is True else (bearer or None)
        sent = dict(headers or {})
        if token:
            sent["Authorization"] = f"Bearer {token}"
        response = member.device.client.generic(
            method,
            path,
            data=b"" if body is None else _json(body),
            content_type=content_type or "application/json",
            headers=sent,
        )
        reply = Reply(response.status_code, _parsed(response))
        if method == "POST" and reply.status == 200 and body is not None:
            self.remember(member.account_id, body)
        self.headers.append("\n".join(f"{name}: {value}" for name, value in response.items()))
        if reply.body is not None:
            self.served.append(reply.body)
        return reply

    def remember(self, account_id: UUID, intent: dict[str, Any]) -> None:
        """A command that committed (through a route, or called directly by a case): the first
        intent under its actor and key is the one its record binds."""
        key = (intent.get("meta") or {}).get("idempotency_key")
        if isinstance(key, str):
            self.intents.setdefault((str(account_id), key), intent)

    @staticmethod
    def data(reply: Reply, kind: str, what: str) -> dict[str, Any]:
        """The reply's data, after the body is checked against the contract (D17)."""
        from glow_ordering_proof.schema_check import check_body

        expect(reply.status == 200, f"{what}: answers 200")
        expect(not check_body("AppResponse", reply.body), f"{what}: the body is its DTO")
        data = (reply.body or {}).get("data")
        expect(isinstance(data, dict) and data.get("kind") == kind, f"{what}: is {kind}")
        assert isinstance(data, dict)
        return data

    @staticmethod
    def refused(reply: Reply, status: int, code: str, what: str) -> None:
        from glow_ordering_proof.schema_check import check_body

        expect(reply.status == status, f"{what}: answers {status}")
        expect(not check_body("Error", reply.body), f"{what}: the body is the contract's Error")
        expect((reply.body or {}).get("code") == code, f"{what}: the code is {code}")

    # -- reads --------------------------------------------------------------------------------

    def catalog(self, member: Member) -> dict[str, Any]:
        return self.data(self.call(member, "GET", CATALOG), "profile_catalog", "the catalog")

    def get(self, member: Member, path: str, kind: str) -> dict[str, Any]:
        return self.data(self.call(member, "GET", path), kind, f"GET {path}")

    def limits(self, member: Member) -> dict[str, Any]:
        """What the member has left of each change limit (SV2-L's D4)."""
        return self.get(member, LIMITS, "own_change_limits")

    def starting_point(self, member: Member) -> dict[str, Any]:
        """What is still as Glow set it when the member first answered (SV2-S's D3)."""
        return self.get(member, STARTING_POINT, "own_starting_point")

    def own_priorities(self, member: Member) -> dict[str, Any]:
        """The member's own discovery priorities (SV3-P's D7)."""
        return self.get(member, PRIORITIES, "own_priorities")

    # -- commands through the routes --------------------------------------------------------

    def command(self, member: Member, path: str, body: dict[str, Any]) -> Reply:
        return self.call(member, "POST", path, body)

    def meta(self, expected: int) -> dict[str, Any]:
        return {"idempotency_key": self.key(), "expected_version": expected}

    def accept_onboarding(self, member: Member) -> dict[str, Any]:
        current = self.get(member, CONSENT, "onboarding")
        version = self.catalog(member)["consents"]["onboarding"]["policy_version"]
        body = {
            "operation": "consent",
            "meta": self.meta(current["version"]),
            "policy_version": version,
            "decision": "accepted",
        }
        return self.data(self.command(member, CONSENT, body), "onboarding", "consent accepted")

    def withdraw_onboarding(self, member: Member) -> Reply:
        current = self.get(member, CONSENT, "onboarding")
        version = self.catalog(member)["consents"]["onboarding"]["policy_version"]
        return self.command(
            member,
            CONSENT,
            {
                "operation": "consent",
                "meta": self.meta(current["version"]),
                "policy_version": version,
                "decision": "withdrawn",
            },
        )

    def sensitive(self, member: Member, decision: str) -> Reply:
        """The sensitive-fields consent's own command. A withdrawal erases the digests of its two
        fields, so every digest stored is held first (SV2-L C1): every suite withdraws here."""
        if decision == "withdrawn":
            self.hold_digests()
        current = self.get(member, SENSITIVE, "sensitive_consent")
        version = self.catalog(member)["consents"]["sensitive_profile"]["policy_version"]
        return self.command(
            member,
            SENSITIVE,
            {
                "operation": "sensitive_consent",
                "meta": self.meta(current["version"]),
                "policy_version": version,
                "decision": decision,
            },
        )

    def adult(self, member: Member, birth_date: str) -> Reply:
        current = self.get(member, ADULT, "own_age_state")
        self.values.add(birth_date)
        return self.command(
            member,
            ADULT,
            {
                "operation": "adult_check",
                "meta": self.meta(current["version"]),
                "birth_date": birth_date,
            },
        )

    def birth_input(
        self,
        member: Member,
        birth_date: str,
        *,
        local_time: str | None = "04:13:27",
        precision: str = "known",
        expected: int | None = None,
        place: str | None = None,
    ) -> Reply:
        return self.command(
            member,
            BIRTH,
            self.birth_body(
                member,
                birth_date,
                local_time=local_time,
                precision=precision,
                expected=expected,
                place=place,
            ),
        )

    def birth_body(
        self,
        member: Member,
        birth_date: str,
        *,
        local_time: str | None = "04:13:27",
        precision: str = "known",
        expected: int | None = None,
        place: str | None = None,
    ) -> dict[str, Any]:
        """A birth input command's body, with a new key; its values go to the ledger."""
        if expected is None:
            current = self.call(member, "GET", BIRTH)
            expected = (
                0
                if current.status == 404
                else self.data(current, "birth_input", "the birth input")["version"]
            )
        place = place or f"Synthetic Place {secrets.token_hex(3)}"
        for value in (birth_date, local_time, place):
            self.values.add(value)
        return {
            "operation": "birth_input",
            "meta": self.meta(expected),
            "input": {
                "birth_date": birth_date,
                "local_time": local_time,
                "time_precision": precision,
                "place_label": place,
                "timezone_name": None,
                "timezone_provenance": None,
            },
        }

    def profile(self, member: Member, summary: str = "A synthetic member.") -> Reply:
        current = self.call(member, "GET", PROFILE)
        expected = (
            0 if current.status == 404 else self.data(current, "own_profile", "profile")["version"]
        )
        return self.command(
            member,
            PROFILE,
            {
                "operation": "profile",
                "meta": self.meta(expected),
                "display_name": "Synthetic Member",
                "summary": summary,
            },
        )

    def field(
        self,
        member: Member,
        name: str,
        values: list[str],
        *,
        own_words: str | None = None,
        shown: bool | None = None,
        expected: int | None = None,
        policy_version: str | None = None,
    ) -> Reply:
        if expected is None:
            expected = self.get(member, FIELDS, "own_profile_fields")[name]["version"]
        if policy_version is None:
            policy_version = self.catalog(member)["policy_version"]
        if own_words is not None:
            self.values.add(own_words)
        if name == "looking_for":
            self.hold_answers(values)
        return self.command(
            member,
            FIELDS,
            {
                "operation": "profile_field",
                "meta": self.meta(expected),
                "policy_version": policy_version,
                "field": name,
                "value_ids": values,
                "own_words": own_words,
                "shown": (name == "looking_for") if shown is None else shown,
            },
        )

    def sets(self, member: Member, sets: dict[str, list[str]]) -> Reply:
        chosen = sets.get("looking_for", ["all"])
        if chosen != ["all"]:
            self.hold_answers(chosen)
        current = self.get(member, PREFERENCES, "own_preferences")
        return self.command(
            member,
            PREFERENCES,
            {
                "operation": "preferences",
                "meta": self.meta(current["version"]),
                "policy_version": self.catalog(member)["policy_version"],
                "selections": [
                    {"dimension": name, "accepted_option_ids": sets.get(name, ["all"])}
                    for name in ("gender", "orientation", "looking_for", "relationship_status")
                ],
            },
        )

    def area(self, member: Member, area_id: str) -> Reply:
        current = self.get(member, PROFILE, "own_profile")
        return self.command(
            member,
            AREA,
            {"operation": "area", "meta": self.meta(current["version"]), "area_id": area_id},
        )

    # -- composite states -------------------------------------------------------------------

    def adult_date(self, years: int = 30) -> str:
        today = db_today()
        try:
            born = today.replace(year=today.year - years)
        except ValueError:
            born = today.replace(year=today.year - years, day=28)
        return (born - timedelta(days=37)).isoformat()

    def ready_member(self, *, birth_date: str | None = None, photo: bool = True) -> Member:
        """A member with every requirement but the seeded ones and the completing edit: onboarding
        consent, the adult check, a birth input, a profile, a gender, "looking for", an area and
        (SV2 Stage B, D9) an approved photo, through Stage B's own path, unless ``photo`` is
        false.

        They look for romance, and for something lasting beside it. **They hold no priorities:** the
        ones that the answer gave them (SV2-S) are cleared, by the command, which uses no change. So
        they are the member "with nothing set" that the cases before SV2-S speak of.
        ``started_member`` keeps them."""
        member = self.started_member((ROMANCE, "long-term"), birth_date=birth_date, photo=photo)
        self.data(self.prioritize(member, None), "own_priorities", "the priorities cleared")
        return member

    def started_member(
        self,
        answers: tuple[str, ...] = (ROMANCE,),
        *,
        birth_date: str | None = None,
        photo: bool = True,
    ) -> Member:
        """SV2-S: ``ready_member`` as sign-up leaves one, with the priorities and the "looking for"
        set that their first answer gave them."""
        member = self.member()
        born = birth_date or self.adult_date()
        self.accept_onboarding(member)
        self.data(self.adult(member, born), "own_age_state", "the adult check")
        self.data(self.birth_input(member, born), "birth_input", "the birth input")
        self.data(self.profile(member), "own_profile", "the profile")
        self.data(self.field(member, "gender", ["woman"]), "own_profile_fields", "gender")
        self.data(
            self.field(member, "looking_for", list(answers)), "own_profile_fields", "looking for"
        )
        self.data(self.area(member, NEW_YORK), "own_area", "the area")
        if photo:
            self.approved_photo(member)
        return member

    def visible_member(self, *, birth_date: str | None = None) -> Member:
        """A ``visible`` member: ``ready_member``, the two seeds, then the completing edit."""
        member = self.ready_member(birth_date=birth_date)
        seed_chart(member.account_id)
        seed_verified(member.account_id)
        done = self.data(self.profile(member), "own_profile", "the completing edit")
        expect(done["visibility"] == "visible", "the completing edit makes the profile visible")
        return member

    def shown_member(self, *answers: str) -> Member:
        """SV2-S: a ``visible`` member as sign-up leaves one (``started_member``)."""
        member = self.started_member(answers or (ROMANCE,))
        seed_chart(member.account_id)
        done = self.data(self.profile(member), "own_profile", "the completing edit")
        expect(done["visibility"] == "visible", "the completing edit makes the profile visible")
        return member

    def remove_photos(self, member: Member) -> None:
        """Take a visible profile out of sight by its owner's own hand: every photo removed. (Until
        SV2-S the cases cleared the words, which no longer hides anybody.) ``approved_photo`` brings
        it back."""
        for photo in self.media(member)["items"]:
            if photo["state"] == "approved":
                intent = self.media_intent(member, "remove", asset_id=photo["asset_id"])
                reply = self.command(member, MEDIA, intent)
                expect(reply.status == 200, "a photo removed")

    def missing(self, member: Member) -> list[str]:
        return list(self.get(member, COMPLETION, "own_completion")["missing"])

    # -- photos (SV2 Stage B; D10) ------------------------------------------------------------

    def watch_store(self) -> None:
        """Observe the fixture store's objects (``ObservedObjects``; C2, F4), once per run."""
        from glow_profiles.media_fixtures import default_storage

        storage = default_storage()
        if not isinstance(storage.objects, ObservedObjects):
            storage.objects = ObservedObjects(storage.objects, self.values)

    def hold_media(self) -> None:
        """SV2 Stage B, correction C2 (the exact-head review's F4), after each case: every object
        key the run made, the original's and each variant's, from their rows and the fixture
        store; every grant reference; every upload credential the store issued, its key and its
        token; every delivery reference and the key it was issued for; and every object's bytes
        still in the store (``ObservedObjects`` holds the rest as they are written)."""
        from glow_persistence.models import MediaObject, MediaUploadGrant
        from glow_profiles.media_fixtures import default_storage

        storage = default_storage()
        for key in MediaObject.objects.values_list("key", flat=True):
            self.values.add(key)
        for key, reference in MediaUploadGrant.objects.values_list("object_key", "grant_ref"):
            self.values.add(key)
            self.values.add(reference)
        for credential in list(storage.credentials.values()):
            self.values.add(credential.key)
            self.values.add(credential.token)
        for reference, key in list(storage.references.items()):
            self.values.add(reference)
            self.values.add(key)
        for key, data in list(storage.objects.items()):
            self.values.add(key)
            self.values.add_bytes(data)

    def hold_digests(self) -> None:
        """SV2-L, after each case and before each withdrawal (``sensitive``): every digest of a
        value left that the counted changes hold. A case that has one swept holds it first."""
        from glow_persistence.models import ProfileChange

        rows = ProfileChange.objects.filter(left_digest__isnull=False)
        for digest in rows.values_list("left_digest", flat=True):
            self.values.add(digest)

    def hold_priorities(self, number_one: str | None, chosen: Set | None) -> None:
        """SV3-P: each form the code could print a set in that ordinary text cannot hold: a
        category with its two numbers as JSON, as Python prints the request's dictionary, the
        domain's own type and the row the selection brings; the number one beside its name; and a
        band. A bare number, a category's name alone and a fit cannot be told from other text."""
        from glow_domain.priorities import Band, Priority

        for band in Band:
            self.values.add(repr(band))
        for text in (json.dumps({"number_one": number_one}), repr({"number_one": number_one})):
            if number_one is not None:
                self.values.add(text[1:-1])
        for category, own in (chosen or {}).items():
            first = category == number_one
            held = Priority(own["importance"] or 0, own["level"], first)
            row = [held.importance, held.level, first]
            for text in (
                json.dumps({category: own}),
                json.dumps({category: own}, separators=(",", ":")),
                repr({category: own}),
                repr({category: held}),
                json.dumps({category: row}),
                repr({category: row}),
            ):
                self.values.add(text[1:-1])

    def hold_answers(self, answers: list[str]) -> None:
        """SV2-S: each form the code could print an answer to "looking for", or a set for it that a
        member chose (``sets``), in that ordinary text cannot hold: the list of values, as JSON and
        as Python prints it; each value beside the names the rows and the read give it, as JSON with
        a space and without; the starting answer's column; and each main answer's ten, as
        ``hold_priorities`` holds a set. A single value's bare name cannot be told from other text:
        the settings, the catalog and these cases' own words have it; and nor can "all"."""
        for text in (
            json.dumps(answers),
            json.dumps(answers, separators=(",", ":")),
            repr(answers),
        ):
            self.values.add(text)
        for value in answers:
            for name in ("value_id", "starting_answer", "priorities_from"):
                self.values.add(json.dumps({name: value})[1:-1])
                self.values.add(json.dumps({name: value}, separators=(",", ":"))[1:-1])
                self.values.add(repr({name: value})[1:-1])
                self.values.add(f"{name}={value!r}")
            if value in STARTS:
                self.hold_priorities(STARTS[value][0], starting_set(value))

    def priorities_body(
        self,
        member: Member,
        number_one: str | None,
        chosen: Set | None = None,
        *,
        expected: int | None = None,
    ) -> dict[str, Any]:
        """SV3-P's command, with a new key; what it holds goes to the ledger. A number one alone
        gives a whole set with it, and ``None`` clears."""
        if number_one is not None and chosen is None:
            chosen = a_set()
        self.hold_priorities(number_one, chosen)
        if expected is None:
            expected = int(self.own_priorities(member)["version"])
        return {
            "operation": "priorities",
            "meta": self.meta(expected),
            "number_one": number_one,
            "priorities": chosen,
        }

    def prioritize(
        self,
        member: Member,
        number_one: str | None,
        chosen: Set | None = None,
        *,
        expected: int | None = None,
    ) -> Reply:
        body = self.priorities_body(member, number_one, chosen, expected=expected)
        return self.command(member, PRIORITIES, body)

    def media(self, member: Member) -> dict[str, Any]:
        return self.get(member, MEDIA, "media_collection")

    def media_intent(
        self,
        member: Member,
        action: str,
        *,
        asset_id: str | None = None,
        ordered: tuple[str, ...] | list[str] = (),
        expected: int | None = None,
    ) -> dict[str, Any]:
        if expected is None:
            if action == "remove":
                expected = self.get(member, f"{MEDIA}/{asset_id}", "media")["version"]
            else:
                expected = self.media(member)["version"]
        return {
            "operation": "media",
            "meta": self.meta(expected),
            "asset_id": asset_id,
            "action": action,
            "ordered_asset_ids": list(ordered),
        }

    def request_upload(self, member: Member) -> dict[str, Any]:
        reply = self.command(member, MEDIA, self.media_intent(member, "request_upload"))
        grant = self.data(reply, "media_upload_grant", "the upload grant")
        self.values.add(grant["grant_ref"])
        self.values.add(grant_key(grant["asset_id"]))
        return grant

    def put_photo(self, asset_id: str, data: bytes | None = None, **kwargs: Any) -> Any:
        """The client's upload at the grant's key, and the store's completion event for it."""
        from glow_profiles.media_fixtures import default_storage

        data = synthetic_png() if data is None else data
        self.values.add(data.hex()[:48])
        return default_storage().put(grant_key(asset_id), data, **kwargs)

    def uploaded_photo(self, member: Member) -> str:
        """A photo through quarantine: the grant, the upload and its adopted completion."""
        from glow_profiles import media

        grant = self.request_upload(member)
        result = media.record_upload(self.put_photo(grant["asset_id"]))
        expect(result.outcome == "applied", "the completion is adopted")
        return str(grant["asset_id"])

    def approved_photo(self, member: Member) -> str:
        """An approved photo through Stage B's own path: quarantine, the system review step and
        G-02's seam, then the test's own check approving it, with the photo check's toggle
        published on in its setup (SV2-R; OD-68)."""
        from glow_profiles import media

        self.photo_check(True)
        asset_id = self.uploaded_photo(member)
        expect(media.review(UUID(asset_id)).outcome == "applied", "the review step ran")
        approved = media.run_check(UUID(asset_id), ports=test_ports(check=DecidingCheck()))
        expect(approved.outcome == "applied", "the test's check approved the photo")
        lifecycle = self.get(member, f"{MEDIA}/{asset_id}", "media")
        expect(lifecycle["state"] == "approved", "the photo is approved")
        self.values.add(lifecycle["approved_delivery_ref"])
        return asset_id

    def photo_check(self, enabled: bool) -> None:
        """SV2-R (OD-68): the photo check's toggle, published as staff will, in the state asked
        for, unless it is already in it."""
        from glow_domain import profile_settings as ps
        from glow_profiles import settings_store

        current = settings_store.read_unlocked(ps.PHOTO_CHECK).content
        if current["enabled"] is not enabled:
            result = self.publish(ps.PHOTO_CHECK, {"enabled": enabled})
            expect(result.outcome == "applied", "the photo check's toggle is published")

    # -- staff (no route; P07's console calls these) ------------------------------------------

    @staticmethod
    def publish(name: str, content: Any) -> Any:
        from glow_profiles import staff

        return staff.publish_setting(
            name, content, staff_subject=STAFF, reason="SV2-proof", request_id=uuid4()
        )

    def ensure_test_lists(self) -> None:
        """The suite's synthetic orientation and relationship values, published once through the
        settings store, so the sensitive fields can be exercised."""
        import copy

        from glow_domain import profile_settings as ps
        from glow_profiles import settings_store

        for name, wanted in (
            (ps.ORIENTATION_LIST, ORIENTATION_VALUES),
            (ps.RELATIONSHIP_LIST, (RELATIONSHIP_VALUE,)),
        ):
            current = settings_store.read_unlocked(name)
            have = {value["id"] for value in current.content["values"]}
            missing = [value for value in wanted if value not in have]
            if missing:
                content = copy.deepcopy(current.content)
                content["values"] += [
                    {"id": value, "label": f"Fixture value {index}", "retired": False}
                    for index, value in enumerate(missing, start=1)
                ]
                result = self.publish(name, content)
                expect(result.outcome == "applied", f"the suite's test values publish in {name}")
        for value in (*ORIENTATION_VALUES, RELATIONSHIP_VALUE):
            self.values.add(value)


# -- photos (SV2 Stage B): the test's own adapters and synthetic PNGs -----------------------


def synthetic_png(width: int = 2, height: int = 2, *, shade: int = 128) -> bytes:
    """A small synthetic PNG made in the test (never a real image): one grey shade, no metadata."""
    import struct
    import zlib

    def chunk(kind: bytes, body: bytes) -> bytes:
        crc = zlib.crc32(kind + body) & 0xFFFFFFFF
        return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", crc)

    header = struct.pack(">IIBBBBB", width, height, 8, 0, 0, 0, 0)
    rows = b"".join(b"\x00" + bytes([shade]) * width for _ in range(height))
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", header)
        + chunk(b"IDAT", zlib.compress(rows))
        + chunk(b"IEND", b"")
    )


class DecidingCheck:
    """The test's automated check (D10: a test drives the check in its own setup): approves, or
    rejects with ``reason``, and records each asset it was asked about."""

    def __init__(self, decision: str = "approve", reason: str = "") -> None:
        self.decision, self.reason = decision, reason
        self.asked: list[UUID] = []

    def decide(self, asset_id: UUID, variant_key: str | None) -> Any:
        from glow_domain import media as md

        self.asked.append(asset_id)
        return md.CheckDecision(self.decision, self.reason)


class RecordingHold:
    """The test's hold port: holds the assets named, and records every asset it was asked about."""

    def __init__(self, held: set[UUID] | None = None) -> None:
        self.held_assets = set(held or ())
        self.asked: list[UUID] = []

    def held(self, asset_id: UUID) -> bool:
        self.asked.append(asset_id)
        return asset_id in self.held_assets


class WaitingHold(RecordingHold):
    """AC3-A C1: the test's hold port, which holds no asset and calls ``during`` each time that it
    is asked, before it answers: so a read of a photo can wait there. ``delivery_reference`` asks
    it inside its own transaction, which holds the photo's owner's account ``FOR SHARE``."""

    def __init__(self, during: Callable[[], None]) -> None:
        super().__init__()
        self.during = during

    def held(self, asset_id: UUID) -> bool:
        answer = super().held(asset_id)
        self.during()
        return answer


class RecordingDetector:
    """G-02's seam as SV2 configures it (no detector), recording the key it was given."""

    def __init__(self) -> None:
        self.given: list[tuple[UUID, str]] = []

    def inspect(self, asset_id: UUID, key: str) -> Any:
        from glow_domain import media as md

        self.given.append((asset_id, key))
        return md.Detection("review", md.NO_DETECTOR)


class RecordingProcessing:
    """The fixture's processing, recording the key it was asked to process."""

    def __init__(self, storage: Any) -> None:
        from glow_profiles.media_fixtures import FixtureProcessing

        self.inner = FixtureProcessing(storage)
        self.asked: list[str] = []

    def process(self, original_key: str, *args: Any) -> Any:
        self.asked.append(original_key)
        return self.inner.process(original_key, *args)


def test_ports(
    *, check: Any = None, hold: Any = None, detection: Any = None, processing: Any = None
) -> Any:
    """The sample ports the suites' settings name (``GLOW_PROFILES_MEDIA_PORTS``; the SV5 brief's
    D4), over this process's store, with the test's own adapters in their place."""
    from glow_domain import media as md
    from glow_profiles.media_fixtures import default_ports, default_storage

    base = default_ports()
    return md.MediaPorts(
        storage=default_storage(),
        processing=processing or base.processing,
        detection=detection or base.detection,
        check=check or base.check,
        hold=hold or base.hold,
    )


def grant_key(asset_id: str | UUID) -> str:
    """The original's object key, from the grant's row (the test's setup; no member is given it)."""
    from glow_persistence.models import MediaUploadGrant

    return str(MediaUploadGrant.objects.get(asset_id=asset_id).object_key)


def _json(body: dict[str, Any]) -> bytes:
    return json.dumps(body).encode("utf-8")


def _parsed(response: Any) -> dict[str, Any] | None:
    if not response.get("Content-Type", "").startswith("application/json"):
        return None
    try:
        value = json.loads(response.content.decode("utf-8"))
    except ValueError:
        return None
    return value if isinstance(value, dict) else None


def db_today() -> date:
    from django.db import connection

    with connection.cursor() as cursor:
        cursor.execute("SELECT (clock_timestamp() AT TIME ZONE 'UTC')::date")
        value = cursor.fetchone()[0]
    assert isinstance(value, date)
    return value


def years_ago(years: int, *, days: int = 0) -> str:
    today = db_today()
    try:
        then = today.replace(year=today.year - years)
    except ValueError:
        # On a 29 February, someone born on 1 March of a common year is still a year younger. So the
        # date is 28 February's: the last on which one born then is ``years`` old today.
        then = today.replace(year=today.year - years, day=28)
    return (then + timedelta(days=days)).isoformat()


# -- the test's seeds (D8, D18): test data in the disposable database, never app code ---------


def seed_chart(account_id: UUID) -> None:
    from glow_persistence.models import BirthInput, EngineIdentity

    current = BirthInput.objects.filter(account_id=account_id).order_by("-version").first()
    expect(current is not None, "the member has a birth input to seed a chart for")
    assert current is not None
    current.state = "resolved"
    current.save(update_fields=["state", "updated_at"])
    tag = secrets.token_hex(4)
    EngineIdentity.objects.update_or_create(
        account_id=account_id,
        defaults={
            "birth_input": current,
            "state": "resolved",
            "engine_reference": f"fixture:engine-reference-{tag}",
            "engine_version": "fixture:engine-version",
            "contract_version": "fixture:contract-version",
            "adapter_version": "fixture:adapter-version",
        },
    )


def seed_verified(account_id: UUID) -> None:
    from django.utils import timezone
    from glow_persistence.models import IdentityVerification

    IdentityVerification.objects.update_or_create(
        account_id=account_id,
        defaults={
            "state": "verified",
            "method": "automated_check",
            "provider_reference": f"fixture:verification-{secrets.token_hex(4)}",
            "staff_subject": None,
            "reason": None,
            "decided_at": timezone.now(),
        },
    )
