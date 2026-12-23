"""The factories of the sample adapters ``adapters.FEATURE_ADAPTERS`` names (the SV5 brief's D3).

A slice asks its factory at each operation (``glow_chat.views.text_reader``,
``glow_notifications.providers``, ``glow_profiles.media.media_ports``,
``glow_profiles.chart.chart_resolver``). The samples keep what they
are given in this process's memory, so each factory here gives **one instance for the whole
process**: a token stored by one request must be there for the next, and the mail a sign-up sends
must be there when its code is read.

Each sample is made on first use, under one lock, and each calls D4's guard when it is made
(``glow_domain.sample_environment``): it reads the process's own ``GLOW_ENV``, so none of these can
be made outside development and test, whatever names it. Nothing here is a default: a feature that
is off never reaches its factory, because the table leaves its setting unset.

**One process only.** Two server processes do not share a sample's memory. The composed server
therefore runs one worker process (``runtime``), and its proof runs the journey in one process.
"""

from __future__ import annotations

import threading
from typing import Any

from glow_domain.sample_environment import sample_environment

_lock = threading.Lock()
_made: dict[str, Any] = {}


def _once(name: str, make: Any) -> Any:
    with _lock:
        if name not in _made:
            _made[name] = make()
        return _made[name]


def chat_provider() -> Any:
    """The chat provider: the history read's text reader and the worker's delivery target.
    Its ``name`` is the one the table gives the writers (``adapters``)."""
    from glow_domain.chat_provider_fixtures import FixtureChatProvider

    return _once("chat", lambda: FixtureChatProvider(sample_environment()))


def token_store() -> Any:
    from glow_domain.notification_fixtures import FixtureTokenStore

    return _once("tokens", lambda: FixtureTokenStore(sample_environment()))


def push_transport() -> Any:
    from glow_domain.notification_fixtures import FixturePushTransport

    return _once("push", lambda: FixturePushTransport(sample_environment()))


def chart_resolver() -> Any:
    """The worker's chart stand-in (``glow_profiles.chart``; D12)."""
    from glow_domain.chart_fixtures import FixtureSyntheticChartResolver

    return _once("chart", lambda: FixtureSyntheticChartResolver(sample_environment()))


def media_ports() -> Any:
    """The sample photo ports, over this process's one store
    (``media_fixtures.default_storage``)."""
    from glow_profiles import media_fixtures

    return _once("media", media_fixtures.default_ports)
