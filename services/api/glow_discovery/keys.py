"""The cursor's binding (the SV3 brief's D7; DM-60 Q4), the order of recommendations within one
fit (SV3-P's D5), and broader discovery's order for the day (AC3's D2).

**A cursor** names the batch and an offset, with a MAC over the viewer's account, the collection,
the batch and the offset, ``salted_hmac`` under the settings' ``SECRET_KEY`` with a salt of its own
and SHA-256, as ``glow_profiles/idempotency.py`` keys SV2's stored digests: a cursor the server did
not issue to this viewer, for this collection, is refused (with the generic stale response) before
any batch or other member's row is read. It grants nothing: the page still checks the batch's
owner, collection, state, expiry and versions. The MAC is computed here, in Python, and never
enters a statement.

**The order of recommendations within one fit** (SV3-P's D5; DM-122; DM-123). ``order`` gives a
candidate's place: a MAC under ``SECRET_KEY``, with a salt of its own, over the viewer, the UTC day,
whether ``ranking`` is on, the viewer's own ten as they are held, and the candidate. So one set of
priorities has one order for a day:

- asking again shows nothing, where a new draw for each batch would show which people never change
  places, and so where one fit ends and the next begins;
- another set has another order, even where every fit is the same, and so has ``ranking`` off, so no
  page alone is a key to another. Two sets that give the same fits do show, between them, where the
  fits end, and that costs two changes of the ten, which are counted;
- another day has another, so nobody is last for good, and so has another viewer.

It is worked out here, in Python, after the selection. Neither the key nor a digest made with it
enters a statement or a log; the entries keep the places that come of it, and nothing keeps a
digest.

**Left out until the integration** (OD-104; the carried-items file, "Carried to P11B"): what can
change a fit through HDE. That is the viewer's own chart, and HDE's bands and mix, with the cut that
follows them. Neither changes today. Two pages in one order, with different fits, show where the
fits end, so something stands for both here before a real band orders a real member's page.

**Broader discovery's order for the day** (AC3's D2; DM-157, CS3). ``explore_order`` gives a
candidate's place in the collection ``discovery``, which the app calls Explore: a MAC under
``SECRET_KEY`` over the list's name, the viewer, the UTC day and the candidate. So the people a
member has not yet decided on keep their places through every like and pass of a day, each of
which uses its batch up, where a new draw for each batch moved them all. Another day has another
order, and so has another viewer.

- **It has a salt of its own, which names the list,** and its message names the list too. So this
  order and the one of recommendations share no key and no value: in one order, two lists with
  different fits would show where a fit ends (DM-123).
- **It takes nothing of the viewer's priorities,** by which this list does not go: with them in
  it, each save of theirs would move everybody for nothing.

Like the order above, it is worked out in Python after the selection, and neither its key nor a
digest made with it enters a statement, a parameter or a log.

**The selection's own draw** has no key (D6; DM-61 K2): a random value PostgreSQL gives each
candidate (``predicates.TIE_BREAK``). It decides which 100 a batch holds, and nothing else since
AC3-A: with more than 100 people left for a member, each new batch draws others.
"""

from __future__ import annotations

import json
import re
from collections.abc import Mapping
from datetime import date
from uuid import UUID

from django.utils.crypto import constant_time_compare, salted_hmac

from glow_domain.priorities import CATEGORIES, Priority

CURSOR_SALT = "glow_discovery.cursor"
ORDER_SALT = "glow_discovery.order"
# AC3's D2: broader discovery's own, which names the list. It does not begin with the salt above,
# so no reading of salt and key together makes the two one.
EXPLORE_SALT = "glow_discovery.discovery_order"
# The list's name, as the collection has it (``policy.DISCOVERY``), at the head of the message.
EXPLORE_LIST = "discovery"
# What stands for the ten of a member who has set nothing: no list of ten can read as it.
NOTHING_SET = "nothing-set"
# A cursor: the batch's 32 hexadecimal digits, the two-digit offset and the 64-digit MAC, joined
# by dots: 100 characters, the contract's bound and pattern (PageRequest.cursor).
CURSOR = re.compile(r"([0-9a-f]{32})\.([0-9]{2})\.([0-9a-f]{64})")


def _mac(viewer: UUID, collection: str, batch_id: UUID, offset: int) -> str:
    message = f"{viewer}:{collection}:{batch_id}:{offset:02d}"
    return str(salted_hmac(CURSOR_SALT, message, algorithm="sha256").hexdigest())


def cursor(viewer: UUID, collection: str, batch_id: UUID, offset: int) -> str:
    if not 0 <= offset <= 99:
        raise ValueError("offset out of range")
    return f"{batch_id.hex}.{offset:02d}.{_mac(viewer, collection, batch_id, offset)}"


def read_cursor(value: str, viewer: UUID, collection: str) -> tuple[UUID, int] | None:
    """The batch and offset a cursor names, or ``None`` for one not issued to this viewer for this
    collection (forged, another viewer's or another collection's)."""
    found = CURSOR.fullmatch(value)
    if found is None:
        return None
    batch_id, offset = UUID(hex=found.group(1)), int(found.group(2))
    if not constant_time_compare(found.group(3), _mac(viewer, collection, batch_id, offset)):
        return None
    return batch_id, offset


def _held(own: Mapping[str, Priority]) -> object:
    """The viewer's ten in one fixed form: each category's importance, level and number-one mark, in
    HDE's order, or one constant for a member with no row."""
    if not own:
        return NOTHING_SET
    rows = (own.get(category) for category in CATEGORIES)
    return [None if row is None else [row.importance, row.level, row.number_one] for row in rows]


def order(
    viewer: UUID, day: date, ranking: bool, own: Mapping[str, Priority], candidate: UUID
) -> str:
    """A candidate's place within one fit, for this viewer, on this UTC day, with ``ranking`` on or
    off and with these priorities. The message is one JSON list, whose parts mark their own ends, so
    no two different inputs give one message."""
    message = json.dumps(
        [str(viewer), day.isoformat(), ranking, _held(own), str(candidate)], separators=(",", ":")
    )
    return str(salted_hmac(ORDER_SALT, message, algorithm="sha256").hexdigest())


def explore_order(viewer: UUID, day: date, candidate: UUID) -> str:
    """A candidate's place in broader discovery, for this viewer, on this UTC day (AC3's D2). The
    message is one JSON list, whose parts mark their own ends, as ``order``'s is: the list's name,
    the viewer, the day and the candidate, and nothing of the viewer's priorities."""
    message = json.dumps(
        [EXPLORE_LIST, str(viewer), day.isoformat(), str(candidate)], separators=(",", ":")
    )
    return str(salted_hmac(EXPLORE_SALT, message, algorithm="sha256").hexdigest())
