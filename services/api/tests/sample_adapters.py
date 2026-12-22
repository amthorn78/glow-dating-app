"""Every sample adapter of ``services/api``, by name, with how to make it (the SV5 brief's D4).

``SAMPLES`` is SV5 A1's own list, until A2's table of adapters replaces it. Each maker is given
``"test"`` wherever a sample takes an environment argument, and plain placeholders for its other
arguments, so that what refuses is the sample's own call of the guard and nothing it was given.
``FRAGMENT`` holds the identity fragment's two sample defaults, each asked for alone.

``main`` runs in a child process, whose ``GLOW_ENV`` the test chooses, under Django settings that
claim every environment name the slices ever read is ``test``: it tries to make each one and prints
what happened.
"""

from __future__ import annotations

import json
from collections.abc import Callable
from datetime import date
from types import SimpleNamespace
from typing import Any
from uuid import uuid4

OWN_MAIL = "django.core.mail.backends.dummy.EmailBackend"
OWN_CACHE = {"default": {"BACKEND": "django.core.cache.backends.dummy.DummyCache"}}


def _compatibility(name: str) -> Any:
    from glow_domain import compatibility as c

    provenance = c.FixtureProvenance(
        fixture_set_version="fixture-set-1",
        adapter_version="fixture:adapter",
        simulated_engine_version="fixture:no-engine",
        simulated_engine_contract_version="fixture:no-contract",
    )
    if name == "provenance":
        return provenance
    return c.FixtureCompatibilityProvider("test", c.FixtureCase.READY_SYNTHETIC, provenance)


def _provider_fixtures(name: str) -> Any:
    from glow_domain import provider_fixtures as p
    from glow_domain.compatibility import FixtureCase
    from glow_domain.identity import AccountId
    from glow_domain.provider_contracts import ChartResolutionState

    provenance = _compatibility("provenance")
    nothing: Any = None
    if name == "FixtureChartResolver":
        return p.FixtureChartResolver("test", ChartResolutionState.PENDING, provenance)
    if name == "ScriptedCompatibilityProvider":
        return p.ScriptedCompatibilityProvider("test", provenance, (FixtureCase.READY_SYNTHETIC,))
    if name == "FixtureEngineLifecycle":
        return p.FixtureEngineLifecycle("test")
    if name == "FixtureMappingUnitOfWork":
        state = p.FixtureAccountMappingState(AccountId("a"), "1", "1", True, False, None)
        return p.FixtureMappingUnitOfWork("test", state)
    return p.FixtureCompatibilityBatchService(
        "test", nothing, nothing, nothing, provenance, nothing
    )


def _discovery(name: str) -> Any:
    from glow_domain import discovery as d
    from glow_domain.eligibility_facts import FixtureEligibilityRepository
    from glow_domain.fixture_coherence import FixtureChartMappingRepository
    from glow_domain.pair_evaluation import FixturePairEvaluationService

    nothing: Any = None
    if name == "FixtureChartMappingRepository":
        return FixtureChartMappingRepository(environment="test")
    if name == "FixtureEligibilityRepository":
        return FixtureEligibilityRepository(date.today, environment="test")
    if name == "FixtureDiscoverySource":
        return d.FixtureDiscoverySource(date.today, environment="test")
    if name == "FixturePairEvaluationService":
        return FixturePairEvaluationService("test", nothing, nothing, nothing)
    source: Any = object()
    batch: Any = SimpleNamespace(eligibility=SimpleNamespace(repository=source))
    return d.FixtureDiscoveryService(
        environment="test", source=source, batch=batch, authority=nothing, clock=nothing
    )


def _interactions(name: str) -> Any:
    from glow_domain import interactions as i

    nothing: Any = None
    if name == "FixtureInteractionRepository":
        return i.FixtureInteractionRepository(environment="test")
    discovery: Any = SimpleNamespace(consumption=None)
    return i.FixtureInteractionService(
        environment="test", discovery=discovery, registry=nothing, repository=nothing
    )


def _chat_and_push(name: str) -> Any:
    from datetime import UTC, datetime

    from glow_domain import notification_fixtures as n
    from glow_domain.chat_provider_fixtures import FixtureChatProvider
    from glow_domain.notifications import NotificationService

    nothing: Any = None
    if name == "FixtureChatProvider":
        return FixtureChatProvider("test")
    if name == "FixtureTokenStore":
        return n.FixtureTokenStore("test")
    if name == "FixturePushTransport":
        return n.FixturePushTransport("test")
    if name == "FixtureNotificationWorld":
        return n.FixtureNotificationWorld("test", lambda: datetime.now(UTC))
    return NotificationService(
        environment="test",
        sessions=nothing,
        facts=nothing,
        tokens=nothing,
        transport=nothing,
        clock=lambda: datetime.now(UTC),
    )


def _identity(name: str) -> Any:
    if name == "FixtureIdentityCheck":
        from glow_domain.identity_verification import FixtureIdentityCheck

        return FixtureIdentityCheck()
    from glow_identity.mail import FixtureEmailBackend

    return FixtureEmailBackend()


def _media(name: str) -> Any:
    from glow_profiles import media_fixtures

    made: Callable[..., Any] = getattr(media_fixtures, name)
    # Processing is given no store, so its own call of the guard is what refuses.
    return made(None) if name == "FixtureProcessing" else made()


def _maker(make: Callable[[str], Any], name: str) -> Callable[[], Any]:
    return lambda: make(name)


# ``module.Class``, as the class itself reports it, and how to make one.
SAMPLES: dict[str, Callable[[], Any]] = {
    f"{module}.{name}": _maker(make, name)
    for module, make, names in (
        ("glow_identity.mail", _identity, ("FixtureEmailBackend",)),
        ("glow_domain.identity_verification", _identity, ("FixtureIdentityCheck",)),
        (
            "glow_profiles.media_fixtures",
            _media,
            ("FixtureStorage", "FixtureProcessing", "NoDetector", "FixtureCheck", "NoHold"),
        ),
        ("glow_domain.chat_provider_fixtures", _chat_and_push, ("FixtureChatProvider",)),
        (
            "glow_domain.notification_fixtures",
            _chat_and_push,
            ("FixtureTokenStore", "FixturePushTransport", "FixtureNotificationWorld"),
        ),
        ("glow_domain.notifications", _chat_and_push, ("NotificationService",)),
        ("glow_domain.compatibility", _compatibility, ("FixtureCompatibilityProvider",)),
        (
            "glow_domain.provider_fixtures",
            _provider_fixtures,
            (
                "FixtureChartResolver",
                "ScriptedCompatibilityProvider",
                "FixtureEngineLifecycle",
                "FixtureMappingUnitOfWork",
                "FixtureCompatibilityBatchService",
            ),
        ),
        ("glow_domain.fixture_coherence", _discovery, ("FixtureChartMappingRepository",)),
        ("glow_domain.eligibility_facts", _discovery, ("FixtureEligibilityRepository",)),
        ("glow_domain.pair_evaluation", _discovery, ("FixturePairEvaluationService",)),
        (
            "glow_domain.discovery",
            _discovery,
            ("FixtureDiscoverySource", "FixtureDiscoveryService"),
        ),
        (
            "glow_domain.interactions",
            _interactions,
            ("FixtureInteractionRepository", "FixtureInteractionService"),
        ),
    )
    for name in names
}


def _fragment(**own: Any) -> Any:
    from glow_identity import conf

    return conf.settings(**own)


# The identity fragment's two sample defaults: each asked for while the caller supplies the other,
# then both.
FRAGMENT: dict[str, Callable[[], Any]] = {
    "the fragment's mail backend": lambda: _fragment(caches=OWN_CACHE),
    "the fragment's cache": lambda: _fragment(email_backend=OWN_MAIL),
    "the fragment's mail backend and cache": lambda: _fragment(),
}


def outcome(make: Callable[[], Any]) -> str:
    """``made <class>``, or the refusal's type and message."""
    try:
        made = make()
    except Exception as exc:  # noqa: BLE001 - the test reads which error refused
        return f"{type(exc).__name__}: {exc}"
    return f"made {type(made).__module__}.{type(made).__qualname__}"


def claiming_settings(**extra: Any) -> None:
    """Django settings that say ``test`` under each name a slice reads or once read."""
    from django.conf import settings

    settings.configure(
        GLOW_ENV="test",
        ENVIRONMENT="test",
        GLOW_DISCOVERY_ENVIRONMENT="test",
        SECRET_KEY=uuid4().hex,
        **extra,
    )


def main() -> None:
    claiming_settings()
    print(json.dumps({name: outcome(make) for name, make in {**SAMPLES, **FRAGMENT}.items()}))
