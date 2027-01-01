"""What the selection reads, and SV3 Stage A's fixed rules (the SV3 brief's D3, D5 to D7 and D19).

- **The settings the selection reads** (``SELECTION_SETTINGS``), each pointer locked ``FOR SHARE``
  in the transaction's first ``read_shared`` call, in name order (D19): ``consent.onboarding`` (its
  current version is CONSENT's, D3), ``discovery.priorities`` (SV3-P's D4: whether the member's fit
  orders recommendations, and whether the zero rule hides), ``discovery.recommended`` (AC3's D2:
  how many of the people drawn for it Recommended holds), ``discovery.resurfacing`` (D7's
  consumption and D12: off, a pass excludes for good; on, a pass decided at least ``waiting_days``
  before the transaction's clock excludes no longer, so its candidate is selected again; Stage B),
  ``profile.age_range`` (the direction, D4), ``profile.location`` (the distance choices, D5) and
  ``profile.narrowing`` (a field members may not narrow reads as keeping all, D4).
- **The batch's policy version** (Q3) is their version numbers, in that order: a publication of any
  of them changes it, so every batch built under the earlier version is stale.
- **Undo** (D12; Stage B) reads ``discovery.undo`` alone (``UNDO_SETTINGS``): off, a pass cannot
  be withdrawn; on, the actor's most recent pass can be, within ``waiting_days`` of it.
- **The accepted age states** (D3, ADULT) are code, not a setting: ``self_declared_adult`` only.
  P09.2 adds the store-signal states here (and to SV2's completion, Q18).
- **The bounds** (D7): at most 100 candidates drawn for a batch, 50 per page, and a batch's
  lifetime of 30 minutes (a code constant, DM-60 item 6). **Recommended is short** (AC3's D2;
  DM-157): of the people drawn and asked for, its batch keeps the first ``size`` by the member's
  fit, 20 at launch, so that broader discovery, which leaves out whoever stands in it, has the
  rest. The setting's own limits keep ``size`` within the draw.
- **The compatibility port** (D6): only the fixture adapter, and only where the settings module
  selects it (``GLOW_DISCOVERY_COMPATIBILITY_FIXTURE``): the proof's discovery and chat settings,
  and, since SV5, the composed server's, from its table of adapters (``glow_server.adapters``). The
  served runtime selects none; the app's boot refuses a fixture provider outside development and
  test (PF01 section 5), as the process's own ``GLOW_ENV`` says and no setting can
  (``glow_domain.sample_environment``; the SV5 brief's D4). Its ready results carry ten made-up
  bands a pair (SV3-P's D6), from which ``pages`` works out the member's fit. A card
  serves its pair's bands (AC3-A), and no fit is served. No band or fit is stored or logged.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from typing import Any

from glow_domain import profile_fields as pf
from glow_domain import profile_settings as ps
from glow_domain.compatibility import (
    FixtureCase,
    FixtureCompatibilityProvider,
    FixtureProvenance,
)
from glow_domain.sample_environment import SampleRefused, sample_environment

# D3 (ADULT; G-01; the recheck record): the accepted age states. Code, not a setting.
ACCEPTED_AGE_STATES: tuple[str, ...] = ("self_declared_adult",)

# D7 (Q3) and D19: the settings the selection reads, in name order.
SELECTION_SETTINGS: tuple[str, ...] = (
    ps.ONBOARDING_CONSENT,
    ps.PRIORITIES,
    ps.RECOMMENDED,
    ps.RESURFACING,
    ps.AGE_RANGE,
    ps.LOCATION,
    ps.NARROWING,
)
assert list(SELECTION_SETTINGS) == sorted(SELECTION_SETTINGS)
# D12 (Stage B): what undo reads.
UNDO_SETTINGS: tuple[str, ...] = (ps.UNDO,)

RECOMMENDATIONS = "recommendations"
DISCOVERY = "discovery"
COLLECTIONS: tuple[str, ...] = (RECOMMENDATIONS, DISCOVERY)

# D7: the bounds. ``BATCH_LIMIT`` is how many a batch draws; AC3's D2 has the setting say how many
# of them Recommended keeps, never more than were drawn.
BATCH_LIMIT = 100
PAGE_MAX = 50
assert ps.RECOMMENDED_SIZE[1] <= BATCH_LIMIT
BATCH_LIFETIME = timedelta(minutes=30)

# D6: the port's selection, read from the settings module at each page.
FIXTURE_SETTING = "GLOW_DISCOVERY_COMPATIBILITY_FIXTURE"
PROVENANCE = FixtureProvenance(
    fixture_set_version="sv3-discovery-fixture-1",
    adapter_version="fixture:sv3-discovery",
    simulated_engine_version="fixture:no-engine",
    simulated_engine_contract_version="fixture:no-contract",
)


def policy_version(numbers: Mapping[str, int]) -> str:
    """The batch's policy version (Q3): the selection's settings' version numbers, in order."""
    return "discovery." + ".".join(str(int(numbers[name])) for name in SELECTION_SETTINGS)


@dataclass(frozen=True)
class Selection:
    """The policy one transaction's selection applies, read from its settings as locked, with the
    server's UTC date (D4) and clock read after the locks."""

    version: str
    onboarding_consent: str
    narrowable: Mapping[str, bool]
    both_ways: bool
    # D5: each distance choice the location setting offers, and its miles (None: anywhere).
    distance_miles: Mapping[str, int | None]
    today: date
    # D12 (Stage B): with resurfacing on, the instant at or before which a pass was decided for it
    # to exclude no longer (the transaction's clock less ``waiting_days``); ``None`` while off, so
    # every pass excludes.
    resurfaced_before: datetime | None = None
    # SV3-P's D4: whether the member's fit orders recommendations, and whether a category at 0
    # hides, both ways, the people whose number one it is.
    ranking: bool = True
    zero_rule: bool = True
    # AC3's D2: how many of the people drawn for it Recommended holds.
    recommended: int = ps.LAUNCH_DEFAULTS[ps.RECOMMENDED]["size"]


def resurfaced_before(content: Mapping[str, Any], now: datetime | None) -> datetime | None:
    """D12: ``discovery.resurfacing``'s cutoff, or ``None`` while it is off (or with no clock)."""
    if now is None or content.get("enabled") is not True:
        return None
    return now - timedelta(days=int(content["waiting_days"]))


def selection(settings: Mapping[str, Any], today: date, now: datetime | None = None) -> Selection:
    """The ``Selection`` from the ``settings_store.Setting`` of each of ``SELECTION_SETTINGS``,
    with the server's UTC date and, for resurfacing (D12), the transaction's clock."""
    narrowing = settings[ps.NARROWING].content["narrowable"]
    location = settings[ps.LOCATION].content
    return Selection(
        version=policy_version({name: settings[name].number for name in SELECTION_SETTINGS}),
        onboarding_consent=str(settings[ps.ONBOARDING_CONSENT].policy_version),
        narrowable={field: narrowing.get(field) is True for field in pf.FIELDS},
        both_ways=settings[ps.AGE_RANGE].content["direction"] == "both_ways",
        distance_miles={
            str(choice["id"]): (None if choice["miles"] is None else int(choice["miles"]))
            for choice in location["distance_choices"]
        },
        today=today,
        resurfaced_before=resurfaced_before(settings[ps.RESURFACING].content, now),
        ranking=settings[ps.PRIORITIES].content["ranking"] is True,
        zero_rule=settings[ps.PRIORITIES].content["zero_rule"] is True,
        recommended=int(settings[ps.RECOMMENDED].content["size"]),
    )


def undo_window(content: Mapping[str, Any]) -> timedelta | None:
    """D12: how long after a pass ``discovery.undo`` lets it be withdrawn, or ``None`` while it is
    off."""
    if content.get("enabled") is not True:
        return None
    return timedelta(days=int(content["waiting_days"]))


# -- the compatibility port (D6) ------------------------------------------------------------


def require_fixture_environment() -> None:
    """The boot's refusal (PF01 section 5): a fixture provider outside development and test."""
    from django.conf import settings
    from django.core.exceptions import ImproperlyConfigured

    if getattr(settings, FIXTURE_SETTING, None) is None:
        return
    try:
        sample_environment()
    except SampleRefused:
        raise ImproperlyConfigured("fixture_compatibility_refused") from None


def compatibility_port() -> FixtureCompatibilityProvider | None:
    """The port the settings module selects: the fixture adapter with its configured case, or
    none (the served runtime's, and any settings module's that names none)."""
    from django.conf import settings

    case = getattr(settings, FIXTURE_SETTING, None)
    if case is None:
        return None
    return FixtureCompatibilityProvider(sample_environment(), FixtureCase(case), PROVENANCE)
