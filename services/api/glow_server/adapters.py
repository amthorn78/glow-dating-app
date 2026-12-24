"""The one table that chooses every adapter of the composed server (the SV5 brief's D3 and D4).

Each slice reaches what the served app will get from outside through a Django setting: a factory's
dotted path (``GLOW_CHAT_TEXT_READER``, ``GLOW_NOTIFICATIONS_TOKEN_STORE``,
``GLOW_NOTIFICATIONS_PUSH_TRANSPORT``, ``GLOW_PROFILES_MEDIA_PORTS``,
``GLOW_PROFILES_CHART_RESOLVER``), a case's name
(``GLOW_DISCOVERY_COMPATIBILITY_FIXTURE``), a backend (``EMAIL_BACKEND``, ``CACHES``) or the chat
provider's name (``GLOW_IDENTITY_CHAT_PROVIDER``). The composed server's settings name none of them
themselves: ``FEATURE_ADAPTERS`` does, and ``select`` reads it.

- **By feature.** A feature that is on takes the adapter the configuration names for it. In
  development and test that is its sample (``fixture``); a planned live adapter has no entry, so it
  is refused as unimplemented (``adapter_unimplemented``); and a sample asked for in any other
  environment is refused by the table itself (``sample_adapter_refused``), before the sample's own
  guard could (``glow_domain.sample_environment``).
- **A feature that is off names no adapter.** Its settings stay unset, and what needs it refuses
  as it does where no factory is named (``provider_unavailable``).
- **Mail cannot be off:** no one can sign up without it, so ``select`` refuses (``mail_required``).
- **The cache is no feature.** It is always Django's database cache, in every environment: never
  the local-memory one, nor any other of Django's in-process backends (D7).
- **The chat provider's name** comes from the chat feature's entry for the environment, whether the
  feature is on or off: a like still makes a match with the feature off, and its rows carry the
  name the provider of that environment will be delivered under (the P11 plan, "The provider name
  at startup").

``SAMPLES`` is every sample adapter of ``services/api``, by feature: those an entry of the table
gives, and the others, which no entry gives and which stay guarded all the same.
``tests/test_sample_adapters.py`` shows each refusing outside development and test, and fails for a
sample it recognises and does not find here.

This module imports no slice and makes nothing: it holds names. The factories are in ``samples``.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass, field
from typing import Any

DEVELOPMENT_AND_TEST = frozenset({"development", "test"})
EVERY_ENVIRONMENT = frozenset({"development", "test", "staging", "production"})

SAMPLE = "fixture"
DISABLED = "disabled"
MAIL = "mail"

# The fixed codes.
MAIL_REQUIRED = "mail_required"
SAMPLE_REFUSED = "sample_adapter_refused"
UNIMPLEMENTED = "adapter_unimplemented"
UNKNOWN_FEATURE = "feature_unknown"
CODES: tuple[str, ...] = (MAIL_REQUIRED, SAMPLE_REFUSED, UNIMPLEMENTED, UNKNOWN_FEATURE)

CACHE_TABLE = "glow_server_cache"
# D7: far above what the limits can fill (``cache``'s docstring gives the arithmetic).
CACHE_MAX_ENTRIES = 1_000_000
CHAT_PROVIDER_SETTING = "GLOW_IDENTITY_CHAT_PROVIDER"


class AdapterRefused(Exception):
    """A choice the table refuses: a fixed code and the feature's variable, never a value."""

    def __init__(self, code: str, name: str) -> None:
        super().__init__(f"{code} ({name})")
        self.code = code
        self.name = name


@dataclass(frozen=True)
class Adapter:
    """One adapter of one feature: where it may be chosen, and the Django settings it fills."""

    name: str
    environments: frozenset[str]
    # A sample adapter: an in-memory stand-in, which D4's guard admits in development and test.
    sample: bool
    # The settings it fills while its feature is on.
    settings: Mapping[str, Any]
    # The settings its environment takes from it whether its feature is on or off.
    always: Mapping[str, Any] = field(default_factory=dict)
    # The classes it gives the server, as each reports itself (``module.Class``).
    gives: tuple[str, ...] = ()


FEATURE_ADAPTERS: Mapping[str, tuple[Adapter, ...]] = {
    "compatibility": (
        Adapter(
            SAMPLE,
            DEVELOPMENT_AND_TEST,
            sample=True,
            settings={
                # SV3's D6: the fixture adapter's case, its synthetic "ready" answer.
                "GLOW_DISCOVERY_COMPATIBILITY_FIXTURE": "explicitly-synthetic-ready",
                # SV5's D12: the worker's chart step's stand-in.
                "GLOW_PROFILES_CHART_RESOLVER": "glow_server.samples.chart_resolver",
            },
            gives=(
                "glow_domain.compatibility.FixtureCompatibilityProvider",
                "glow_domain.chart_fixtures.FixtureSyntheticChartResolver",
            ),
        ),
    ),
    "media": (
        Adapter(
            SAMPLE,
            DEVELOPMENT_AND_TEST,
            sample=True,
            settings={"GLOW_PROFILES_MEDIA_PORTS": "glow_server.samples.media_ports"},
            gives=(
                "glow_profiles.media_fixtures.FixtureStorage",
                "glow_profiles.media_fixtures.FixtureProcessing",
                "glow_profiles.media_fixtures.NoDetector",
                "glow_profiles.media_fixtures.FixtureCheck",
                "glow_profiles.media_fixtures.NoHold",
            ),
        ),
    ),
    MAIL: (
        Adapter(
            SAMPLE,
            DEVELOPMENT_AND_TEST,
            sample=True,
            settings={"EMAIL_BACKEND": "glow_identity.mail.FixtureEmailBackend"},
            gives=("glow_identity.mail.FixtureEmailBackend",),
        ),
    ),
    "chat": (
        Adapter(
            SAMPLE,
            DEVELOPMENT_AND_TEST,
            sample=True,
            settings={"GLOW_CHAT_TEXT_READER": "glow_server.samples.chat_provider"},
            # The name the writers store, from the same entry as the provider itself.
            always={CHAT_PROVIDER_SETTING: "fixture"},
            gives=("glow_domain.chat_provider_fixtures.FixtureChatProvider",),
        ),
    ),
    "push": (
        Adapter(
            SAMPLE,
            DEVELOPMENT_AND_TEST,
            sample=True,
            settings={
                "GLOW_NOTIFICATIONS_TOKEN_STORE": "glow_server.samples.token_store",
                "GLOW_NOTIFICATIONS_PUSH_TRANSPORT": "glow_server.samples.push_transport",
            },
            gives=(
                "glow_domain.notification_fixtures.FixtureTokenStore",
                "glow_domain.notification_fixtures.FixturePushTransport",
            ),
        ),
    ),
}

# D7: the one cache, in every environment. Its key function stores a keyed digest of each key.
CACHE = Adapter(
    "database",
    EVERY_ENVIRONMENT,
    sample=False,
    settings={
        "CACHES": {
            "default": {
                "BACKEND": "django.core.cache.backends.db.DatabaseCache",
                "LOCATION": CACHE_TABLE,
                "KEY_FUNCTION": "glow_server.cache.keyed_key",
                "OPTIONS": {"MAX_ENTRIES": CACHE_MAX_ENTRIES},
            }
        }
    },
)

# Django's own in-process backends, which no entry may name (A1's review, R2): each keeps its state
# in one process's memory, or nowhere.
IN_PROCESS_BACKENDS: tuple[str, ...] = ("locmem", "dummy", "console", "filebased")

# The samples of ``services/api`` that no entry of the table gives: P05's fixture compositions, the
# identity check's (set aside by OD-68) and P06.3's in-memory service. Each calls D4's guard when it
# is made, as the samples above do.
OTHER_SAMPLES: Mapping[str, tuple[str, ...]] = {
    "compatibility": (
        "glow_domain.provider_fixtures.FixtureChartResolver",
        "glow_domain.provider_fixtures.ScriptedCompatibilityProvider",
        "glow_domain.provider_fixtures.FixtureEngineLifecycle",
        "glow_domain.provider_fixtures.FixtureMappingUnitOfWork",
        "glow_domain.provider_fixtures.FixtureCompatibilityBatchService",
        "glow_domain.fixture_coherence.FixtureChartMappingRepository",
        "glow_domain.eligibility_facts.FixtureEligibilityRepository",
        "glow_domain.pair_evaluation.FixturePairEvaluationService",
        "glow_domain.discovery.FixtureDiscoverySource",
        "glow_domain.discovery.FixtureDiscoveryService",
        "glow_domain.interactions.FixtureInteractionRepository",
        "glow_domain.interactions.FixtureInteractionService",
    ),
    "identity_check": ("glow_domain.identity_verification.FixtureIdentityCheck",),
    "push": (
        "glow_domain.notification_fixtures.FixtureNotificationWorld",
        "glow_domain.notifications.NotificationService",
    ),
}


def samples() -> tuple[str, ...]:
    """Every sample adapter of ``services/api``: what the table's entries give, then the others."""
    given = [
        name
        for adapters in FEATURE_ADAPTERS.values()
        for adapter in adapters
        if adapter.sample
        for name in adapter.gives
    ]
    return (*given, *(name for names in OTHER_SAMPLES.values() for name in names))


SAMPLES: tuple[str, ...] = samples()


def variable(feature: str) -> str:
    """The variable that names a feature's adapter (``glow_api.configuration_profiles``)."""
    if feature == "compatibility":
        return "GLOW_COMPATIBILITY_PROVIDER"
    return f"GLOW_{feature.upper()}_ADAPTER"


def switch(feature: str) -> str:
    """The variable that turns a feature on or off."""
    return f"GLOW_FEATURE_{feature.upper()}"


def adapter_for(environment: str, feature: str, name: str) -> Adapter:
    """The table's entry for a feature's adapter in an environment, or a refusal."""
    if feature not in FEATURE_ADAPTERS:
        raise AdapterRefused(UNKNOWN_FEATURE, switch(feature))
    for adapter in FEATURE_ADAPTERS[feature]:
        if adapter.name != name:
            continue
        if environment not in adapter.environments:
            raise AdapterRefused(
                SAMPLE_REFUSED if adapter.sample else UNIMPLEMENTED, variable(feature)
            )
        return adapter
    # A planned live adapter, or any other name: there is nothing to give.
    raise AdapterRefused(UNIMPLEMENTED, variable(feature))


@dataclass(frozen=True)
class Selection:
    """What the table gives one process: the settings to fill, and what is on and off."""

    settings: Mapping[str, Any]
    # Each feature that is on, with its adapter's name.
    on: Mapping[str, str]
    # Each feature of the table that is off, in the table's order.
    off: tuple[str, ...]


def select(environment: str, chosen: Mapping[str, str]) -> Selection:
    """The settings for an environment and its features' choices.

    ``chosen`` gives each feature's adapter name, ``disabled`` (or no entry) for a feature that is
    off. Anything the table cannot give is refused, never replaced by a default.
    """
    for feature in chosen:
        if feature not in FEATURE_ADAPTERS and chosen[feature] != DISABLED:
            # Monitoring and billing have no adapter here; turning one on is refused.
            raise AdapterRefused(UNIMPLEMENTED, variable(feature))
    settings: dict[str, Any] = {}
    on: dict[str, str] = {}
    off: list[str] = []
    for feature, adapters in FEATURE_ADAPTERS.items():
        name = chosen.get(feature, DISABLED)
        for adapter in adapters:
            if environment in adapter.environments:
                settings.update(adapter.always)
                break
        if name == DISABLED:
            off.append(feature)
            continue
        adapter = adapter_for(environment, feature, name)
        settings.update(adapter.settings)
        on[feature] = adapter.name
    if MAIL not in on:
        raise AdapterRefused(MAIL_REQUIRED, switch(MAIL))
    settings.update(CACHE.settings)
    return Selection(settings, on, tuple(off))
