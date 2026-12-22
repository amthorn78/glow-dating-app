"""SV1's settings fragment (the SV1 brief's D2, D3, D5 and D8).

What a settings module that serves sign-in adds. It holds no key, password or connection: the
settings module that uses it supplies ``SECRET_KEY``, ``HEADLESS_JWT_PRIVATE_KEY``,
``DATABASES`` (never with ``ATOMIC_REQUESTS``) and ``ALLOWED_HOSTS`` from its own secret
references. The proof's identity settings read the two keys from files generated for one run
(D10); P11 supplies them as secret references. No mail provider, SMTP setting, frontend URL,
social provider, multi-factor authentication, login by code or browser client is configured.

**Its two sample defaults** (the SV5 brief's D4): the fixture mail backend and a local-memory cache.
``settings`` gives them in development and test only, as the process's own ``GLOW_ENV`` says; a
caller that names its own mail backend and its own cache needs neither. Neither setting is ever left
unset: Django would then use its own defaults, an SMTP backend and a local-memory cache.
"""

from __future__ import annotations

import copy
from datetime import timedelta
from typing import Any

from glow_domain.sample_environment import sample_environment

INSTALLED_APPS = [
    "django.contrib.contenttypes",
    "django.contrib.auth",
    "django.contrib.sessions",
    "rest_framework",
    "allauth",
    "allauth.account",
    "allauth.headless",
    # D5: UserSession's primary key is AccountSession.auth_session_ref.
    "allauth.usersessions",
    "glow_persistence.apps.PersistenceDesignConfig",
    "glow_identity.apps.IdentityConfig",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "allauth.account.middleware.AccountMiddleware",
]

# D3: email and password through allauth's own backend; no username login.
AUTHENTICATION_BACKENDS = ["allauth.account.auth_backends.AuthenticationBackend"]

# D3: Django's hashers (its default list, unchanged) and its four validators, minimum 10.
AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {
        "NAME": "django.contrib.auth.password_validation.MinimumLengthValidator",
        "OPTIONS": {"min_length": 10},
    },
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# D4's two sample defaults, given by ``settings`` alone, under the guard.
# The limits use Django's cache: a local-memory cache in the identity suite's proof. The composed
# server names its own (SV5, its brief's D7): Django's database cache, from its loader's table
# (``glow_server.adapters``), so that every server process counts the same limits.
SAMPLE_CACHES: dict[str, Any] = {
    "default": {
        "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
        "LOCATION": "glow-identity",
    }
}
# D8: the mail seam. The fixture backend records each message and has no network code.
SAMPLE_EMAIL_BACKEND = "glow_identity.mail.FixtureEmailBackend"

# Every setting but ``EMAIL_BACKEND`` and ``CACHES``: read it through ``settings`` only, which adds
# them.
_SETTINGS: dict[str, Any] = {
    "INSTALLED_APPS": INSTALLED_APPS,
    "MIDDLEWARE": MIDDLEWARE,
    "AUTHENTICATION_BACKENDS": AUTHENTICATION_BACKENDS,
    "AUTH_PASSWORD_VALIDATORS": AUTH_PASSWORD_VALIDATORS,
    "AUTH_USER_MODEL": "auth.User",
    "ROOT_URLCONF": "glow_identity.urls",
    "DEFAULT_AUTO_FIELD": "django.db.models.BigAutoField",
    "USE_TZ": True,
    "TIME_ZONE": "UTC",
    "LANGUAGE_CODE": "en-us",
    "USE_I18N": False,
    "DEBUG": False,
    "APPEND_SLASH": False,
    "DATA_UPLOAD_MAX_MEMORY_SIZE": 16_384,
    "SECURE_CONTENT_TYPE_NOSNIFF": True,
    # D2: the database session store, whose expiry D2 aligns with AccountSession.expires_at.
    "SESSION_ENGINE": "django.contrib.sessions.backends.db",
    # D3 (correction C2, DM-48): allauth's rate limits keep their defaults, except
    # change_password, 5 per 300 seconds per account. At account/password/change a wrong current
    # password is checked by check_password alone and consumes no login_failed, so allauth's
    # default 5/m/user would give a holder of a live session key or access token five times the
    # sign-in form's budget there. Every signed-in request there counts, whatever its outcome, a
    # member's own included: 5 guesses per 300 seconds there, besides the 5 the sign-in form and
    # auth/reauthenticate share through login_failed, 10 in all. The override merges into
    # allauth's defaults.
    "ACCOUNT_RATE_LIMITS": {"change_password": "5/300s/user"},
    "DEFAULT_FROM_EMAIL": "Glow <no-reply@example.invalid>",
    # -- allauth's account app (D3, D4, D5, D8) --
    "ACCOUNT_ADAPTER": "glow_identity.adapter.GlowAccountAdapter",
    "ACCOUNT_LOGIN_METHODS": {"email"},
    "ACCOUNT_SIGNUP_FIELDS": ["email*", "password1*"],
    "ACCOUNT_UNIQUE_EMAIL": True,
    "ACCOUNT_EMAIL_VERIFICATION": "mandatory",
    "ACCOUNT_EMAIL_VERIFICATION_BY_CODE_ENABLED": True,
    "ACCOUNT_PASSWORD_RESET_BY_CODE_ENABLED": True,
    # D3: no mail to an address that has no account; the unknown-account mail builds a link,
    # which raises in headless-only mode.
    "ACCOUNT_EMAIL_UNKNOWN_ACCOUNTS": False,
    "ACCOUNT_PREVENT_ENUMERATION": True,
    # D3: one address per account; the new one is verified by code before it replaces the old.
    "ACCOUNT_CHANGE_EMAIL": True,
    # D3 (correction C1, DM-47): changing, removing or marking an address primary needs a
    # reauthentication by password within the last 300 seconds (allauth's default
    # ACCOUNT_REAUTHENTICATION_TIMEOUT), in the same session; a sign-in does not count.
    "ACCOUNT_REAUTHENTICATION_REQUIRED": True,
    # D8: the account-change notices, for every member (G-04, UST-16).
    "ACCOUNT_EMAIL_NOTIFICATIONS": True,
    # D5 and D6: a password change ends every session, the current one included.
    "ACCOUNT_LOGOUT_ON_PASSWORD_CHANGE": True,
    # D3: off in SV1.
    "ACCOUNT_LOGIN_BY_CODE_ENABLED": False,
    # -- allauth headless (D2, D3) --
    "HEADLESS_ONLY": True,
    "HEADLESS_CLIENTS": ("app",),
    "HEADLESS_SERVE_SPECIFICATION": False,
    "HEADLESS_TOKEN_STRATEGY": "glow_identity.strategy.GlowJWTTokenStrategy",
    "HEADLESS_JWT_ALGORITHM": "RS256",
    "HEADLESS_JWT_ACCESS_TOKEN_EXPIRES_IN": 300,
    "HEADLESS_JWT_REFRESH_TOKEN_EXPIRES_IN": 30 * 24 * 60 * 60,
    "HEADLESS_JWT_STATEFUL_VALIDATION_ENABLED": True,
    "HEADLESS_JWT_ROTATE_REFRESH_TOKEN": True,
    # -- allauth usersessions (D5, D6) --
    "USERSESSIONS_ADAPTER": "glow_identity.sessions.GlowUserSessionsAdapter",
    "USERSESSIONS_TRACK_ACTIVITY": False,
    # -- the one Glow route (D7) --
    "REST_FRAMEWORK": {
        "DEFAULT_AUTHENTICATION_CLASSES": [],
        "DEFAULT_PERMISSION_CLASSES": ["rest_framework.permissions.IsAuthenticated"],
        "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
        "DEFAULT_PARSER_CLASSES": ["rest_framework.parsers.JSONParser"],
        "UNAUTHENTICATED_USER": None,
        "UNAUTHENTICATED_TOKEN": None,
    },
    # -- Glow's own (D2, D6) --
    # The AccountSession's lifetime from sign-in, an absolute limit (no operation extends it);
    # Nathan decides the members' limit before P11 serves sign-in.
    "GLOW_IDENTITY_SESSION_LIFETIME": timedelta(days=30),
    # The provider name glow_chat's adapter is built with; its session and account operations
    # do not use it. The composed server takes the name from the chat entry of its loader's table
    # (SV5, its brief's D3), which also gives the provider itself.
    "GLOW_IDENTITY_CHAT_PROVIDER": "fixture",
}


def settings(
    *, email_backend: str | None = None, caches: dict[str, Any] | None = None
) -> dict[str, Any]:
    """A copy of the fragment, for a settings module's ``globals().update(...)``. The caller's own
    mail backend and cache go in as given; for each it does not give, the sample default does, and
    then only in development and test (``sample_environment`` refuses anything else)."""
    if email_backend is None or caches is None:
        sample_environment()
    copied: dict[str, Any] = {
        "EMAIL_BACKEND": SAMPLE_EMAIL_BACKEND if email_backend is None else email_backend,
        "CACHES": copy.deepcopy(SAMPLE_CACHES if caches is None else caches),
    }
    for name, value in _SETTINGS.items():
        if isinstance(value, list):
            value = list(value)
        elif isinstance(value, dict):
            value = {k: (list(v) if isinstance(v, list) else v) for k, v in value.items()}
        copied[name] = value
    return copied
