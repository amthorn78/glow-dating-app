"""The member's current catalog (the SV2 brief's D2, D3 and D11; SV2-S's D1): the four lists, which
may be narrowed, the age range's default and direction, the location's ways and distance choices,
and what each main answer to "looking for" starts a member with, read under their pointers' locks.
Its version is the version numbers of the settings it is built from
(``glow_domain.profile_settings.catalog_version``); a command built from an older catalog is
``stale_version``."""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from typing import Any

from glow_domain import profile_fields as pf
from glow_domain import profile_settings as ps
from glow_profiles import settings_store
from glow_profiles.settings_store import Setting
from glow_profiles.tx import Tx


@dataclass(frozen=True)
class Catalog:
    settings: dict[str, Setting]
    version: str
    lists: dict[str, pf.FieldList]
    # SV2-S (D1): what each main answer to "looking for" starts, by that answer.
    starts: Mapping[str, ps.StartingPoint]

    @property
    def finer(self) -> dict[str, tuple[str, ...]]:
        """Each main answer that the setting names, with its finer ones."""
        return {answer: start.finer_ids for answer, start in self.starts.items()}

    @property
    def age_range(self) -> dict[str, Any]:
        return self.settings[ps.AGE_RANGE].content

    @property
    def location(self) -> dict[str, Any]:
        return self.settings[ps.LOCATION].content


def build(settings: dict[str, Setting]) -> Catalog:
    narrowing = settings[ps.NARROWING].content
    lists = {
        field: ps.field_list(field, settings[name].content, narrowing, settings[name].number)
        for field, name in ps.LIST_SETTINGS.items()
    }
    version = ps.catalog_version({name: settings[name].number for name in ps.CATALOG_SETTINGS})
    starts = ps.starting_points(settings[ps.STARTING_POINTS].content)
    return Catalog(settings, version, lists, starts)


def load(tx: Tx) -> Catalog:
    """The catalog, every pointer it reads locked ``FOR SHARE`` (after the account row lock)."""
    return build(settings_store.read_shared(tx, ps.CATALOG_SETTINGS))


def offered(catalog: Catalog) -> list[tuple[ps.StartingPoint, list[str]]]:
    """The main answers that the list offers now, in the list's order, each with its own finer
    ones, in that order too: of both kinds, the live ones alone (SV2-S's D1). How many of them a
    member can give together is the list's pick limit, and not this function's to say."""
    listed = catalog.lists[pf.LOOKING_FOR]
    live = [value.value_id for value in listed.values if not value.retired]
    return [
        (start, [value for value in live if value in start.finer_ids])
        for start in (catalog.starts[value] for value in live if value in catalog.starts)
    ]


def distance_ids(location: dict[str, Any]) -> list[str]:
    return [choice["id"] for choice in location["distance_choices"]]
