"""The one guard every sample adapter calls when it is made (the SV5 brief's D4; M09's C-04).

A **sample adapter** is an in-memory stand-in for something the served app gets from outside: the
mail provider, the photo store and its checks, the identity check, chat, push, compatibility and
the in-memory services around them. None may run outside development and test.

``sample_environment`` reads ``GLOW_ENV`` from the process environment itself, at each call. It
takes no argument and reads no Django setting, so nothing a caller or a settings module says can
stand in for the process's own environment. A sample that also takes an ``environment`` argument
keeps its own check on it, and refuses here even when it is given ``"test"``.

This module imports nothing of ``glow_domain``, so every sample can import it without a cycle.
"""

from __future__ import annotations

import os

ENVIRONMENT_NAME = "GLOW_ENV"
SAMPLE_ENVIRONMENTS: tuple[str, ...] = ("development", "test")
# Fixed: it holds no value.
REFUSAL = "Sample adapters run only where GLOW_ENV is development or test."


class SampleRefused(ValueError):
    """A sample adapter outside development and test. Its message is ``REFUSAL``."""


def sample_environment() -> str:
    """``development`` or ``test``, exactly as the process environment names it. Anything else, a
    missing or an empty name included, raises ``SampleRefused``."""
    value = os.environ.get(ENVIRONMENT_NAME)
    if value not in SAMPLE_ENVIRONMENTS:
        raise SampleRefused(REFUSAL)
    return value
