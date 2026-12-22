"""SV1's identity slice, the parts that need no database (its brief's D2, D3, D5, D7, D8, D9).

Each Django-dependent check runs in a fresh process under ``tests.identity_offline_settings``
(the identity fragment with Django's dummy backend and keys generated for that process). The
identity cases themselves (sign-up, verification, sessions, revocation, at both layers) run on
a disposable PostgreSQL in ``proofs/postgres-ordering``'s identity suite, through the HTTP
endpoints.
"""

import ast
import importlib.util
import json
import os
import subprocess
import sys
import unittest
from datetime import UTC, datetime, timedelta
from pathlib import Path
from uuid import uuid4

from glow_domain.identity import (
    AccountId,
    AgeAssurance,
    AgeAssuranceMethod,
    AgeAssuranceState,
    unknown_age_assurance,
)
from glow_identity import access

API_ROOT = Path(__file__).resolve().parents[1]
REPO_ROOT = API_ROOT.parents[1]
IDENTITY = API_ROOT / "glow_identity"


def contract_runtime():
    spec = importlib.util.spec_from_file_location(
        "glow_contract_runtime", REPO_ROOT / "packages" / "contracts" / "runtime.py"
    )
    assert spec is not None and spec.loader is not None
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def under_identity_settings(code: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, "-c", "import django\ndjango.setup()\n" + code],
        cwd=API_ROOT,
        env={
            "PATH": os.environ.get("PATH", "/usr/bin:/bin"),
            "LANG": "C.UTF-8",
            "GLOW_ENV": "test",
            "DJANGO_SETTINGS_MODULE": "tests.identity_offline_settings",
        },
        capture_output=True,
        text=True,
        timeout=120,
        check=False,
    )


class AccountAccessContractTests(unittest.TestCase):
    """Outcome 5: the builders the view serves validate with the contract's own validator."""

    def test_every_state_validates_as_the_contract_defines_it(self) -> None:
        runtime = contract_runtime()
        account_id = uuid4()
        for state in access.ACCOUNT_STATES:
            for session_state in access.SESSION_STATES:
                with self.subTest(state=state, session_state=session_state):
                    data = access.account_access(account_id, 3, state, session_state)
                    body = access.app_response(data, access.new_request_id())
                    self.assertTrue(runtime.valid("production", "AppResponse", body))
                    self.assertTrue(runtime.valid("production", "AccountAccess", data))
                    self.assertEqual(data["account_id"], str(account_id))

    def test_errors_validate_and_name_no_value(self) -> None:
        runtime = contract_runtime()
        for code in ("unauthenticated", "invalid_request"):
            with self.subTest(code=code):
                body = access.error(code, access.new_request_id())
                self.assertTrue(runtime.valid("production", "Error", body))
                self.assertEqual(set(body), {"contract_version", "request_id", "code", "retryable"})

    def test_a_state_the_contract_does_not_name_is_refused(self) -> None:
        with self.assertRaises(ValueError):
            access.account_access(uuid4(), 1, "verified", "valid")
        with self.assertRaises(ValueError):
            access.account_access(uuid4(), 1, "active", "current")


class AgeAssuranceTests(unittest.TestCase):
    """D9: the age state's type; sign-up records unknown."""

    def test_unknown_has_no_method_and_no_policy_version(self) -> None:
        assurance = unknown_age_assurance(AccountId(str(uuid4())), datetime.now(UTC))
        self.assertIs(assurance.state, AgeAssuranceState.UNKNOWN)
        self.assertIs(assurance.method, AgeAssuranceMethod.NONE)
        self.assertIsNone(assurance.policy_version)

    def test_each_state_names_the_methods_that_may_set_it(self) -> None:
        now, account = datetime.now(UTC), AccountId(str(uuid4()))
        with self.assertRaises(ValueError):
            AgeAssurance(
                account, AgeAssuranceState.UNKNOWN, AgeAssuranceMethod.SELF_DECLARATION, now, None
            )
        with self.assertRaises(ValueError):
            AgeAssurance(
                account,
                AgeAssuranceState.SELF_DECLARED_ADULT,
                AgeAssuranceMethod.NONE,
                now,
                "policy-1",
            )
        with self.assertRaises(ValueError):
            AgeAssurance(
                account, AgeAssuranceState.UNKNOWN, AgeAssuranceMethod.NONE, now, "policy-1"
            )
        with self.assertRaises(ValueError):
            AgeAssurance(
                account,
                AgeAssuranceState.SELF_DECLARED_ADULT,
                AgeAssuranceMethod.SELF_DECLARATION,
                now,
                None,
            )
        with self.assertRaises(ValueError):
            AgeAssurance(
                account,
                AgeAssuranceState.UNKNOWN,
                AgeAssuranceMethod.NONE,
                datetime.now() + timedelta(0),  # naive
                None,
            )
        recorded = AgeAssurance(
            account,
            AgeAssuranceState.SELF_DECLARED_ADULT,
            AgeAssuranceMethod.SELF_DECLARATION,
            now,
            "policy-1",
        )
        self.assertEqual(recorded.policy_version, "policy-1")

    def test_the_type_holds_no_birth_date(self) -> None:
        self.assertEqual(
            set(AgeAssurance.__dataclass_fields__),
            {"account_id", "state", "method", "recorded_at", "policy_version"},
        )


class SettingsFragmentTests(unittest.TestCase):
    """D2, D3, D5 and D8: the fragment's values, as the brief states them."""

    def test_the_briefed_values(self) -> None:
        from glow_identity import conf

        settings = conf.settings()
        expected = {
            "ACCOUNT_LOGIN_METHODS": {"email"},
            "ACCOUNT_SIGNUP_FIELDS": ["email*", "password1*"],
            "ACCOUNT_UNIQUE_EMAIL": True,
            "ACCOUNT_EMAIL_VERIFICATION": "mandatory",
            "ACCOUNT_EMAIL_VERIFICATION_BY_CODE_ENABLED": True,
            "ACCOUNT_PASSWORD_RESET_BY_CODE_ENABLED": True,
            "ACCOUNT_EMAIL_UNKNOWN_ACCOUNTS": False,
            "ACCOUNT_PREVENT_ENUMERATION": True,
            "ACCOUNT_CHANGE_EMAIL": True,
            "ACCOUNT_REAUTHENTICATION_REQUIRED": True,
            "ACCOUNT_EMAIL_NOTIFICATIONS": True,
            "ACCOUNT_LOGOUT_ON_PASSWORD_CHANGE": True,
            "ACCOUNT_LOGIN_BY_CODE_ENABLED": False,
            # D3 (correction C2, DM-48): the one rate limit SV1 changes.
            "ACCOUNT_RATE_LIMITS": {"change_password": "5/300s/user"},
            "HEADLESS_ONLY": True,
            "HEADLESS_CLIENTS": ("app",),
            "HEADLESS_SERVE_SPECIFICATION": False,
            "HEADLESS_TOKEN_STRATEGY": "glow_identity.strategy.GlowJWTTokenStrategy",
            "HEADLESS_JWT_ALGORITHM": "RS256",
            "HEADLESS_JWT_ACCESS_TOKEN_EXPIRES_IN": 300,
            "HEADLESS_JWT_REFRESH_TOKEN_EXPIRES_IN": 2_592_000,
            "HEADLESS_JWT_STATEFUL_VALIDATION_ENABLED": True,
            "HEADLESS_JWT_ROTATE_REFRESH_TOKEN": True,
            "USERSESSIONS_ADAPTER": "glow_identity.sessions.GlowUserSessionsAdapter",
            "USERSESSIONS_TRACK_ACTIVITY": False,
            "EMAIL_BACKEND": "glow_identity.mail.FixtureEmailBackend",
            "SESSION_ENGINE": "django.contrib.sessions.backends.db",
            "GLOW_IDENTITY_SESSION_LIFETIME": timedelta(days=30),
        }
        for name, value in expected.items():
            with self.subTest(setting=name):
                self.assertEqual(settings[name], value)
        validators = {
            entry["NAME"].rsplit(".", 1)[1] for entry in settings["AUTH_PASSWORD_VALIDATORS"]
        }
        self.assertEqual(
            validators,
            {
                "UserAttributeSimilarityValidator",
                "MinimumLengthValidator",
                "CommonPasswordValidator",
                "NumericPasswordValidator",
            },
        )
        minimum = settings["AUTH_PASSWORD_VALIDATORS"][1]
        self.assertEqual(minimum["OPTIONS"], {"min_length": 10})
        self.assertNotIn("PASSWORD_HASHERS", settings)  # Django's own list (D3)
        # D3 (correction C1): allauth's default window, 300 seconds, is not overridden.
        self.assertNotIn("ACCOUNT_REAUTHENTICATION_TIMEOUT", settings)

    def test_the_password_change_limit_merges_into_allauths_defaults(self) -> None:
        # D3 (correction C2, DM-48): allauth resolves change_password as 5 per 300 seconds per
        # account, and every other limit keeps allauth's own default, read from the installed
        # release with the override taken away.
        result = under_identity_settings(
            "from django.test import override_settings\n"
            "from allauth.account import app_settings as account\n"
            "from allauth.core.internal.ratelimit import parse_rates\n"
            "resolved = dict(account.RATE_LIMITS)\n"
            "with override_settings(ACCOUNT_RATE_LIMITS={}):\n"
            "    defaults = dict(account.RATE_LIMITS)\n"
            "assert defaults['change_password'] == '5/m/user', defaults['change_password']\n"
            "assert resolved['change_password'] == '5/300s/user', resolved['change_password']\n"
            "rate, = parse_rates(resolved['change_password'])\n"
            "assert (rate.amount, rate.duration, rate.per) == (5, 300, 'user'), rate\n"
            "assert set(resolved) == set(defaults), sorted(set(resolved) ^ set(defaults))\n"
            "changed = sorted(k for k in defaults if resolved[k] != defaults[k])\n"
            "assert changed == ['change_password'], changed\n"
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_the_fragment_holds_no_key_password_connection_or_provider(self) -> None:
        from glow_identity import conf

        settings = conf.settings()
        for name in settings:
            with self.subTest(setting=name):
                self.assertNotIn(name, ("SECRET_KEY", "HEADLESS_JWT_PRIVATE_KEY", "DATABASES"))
                self.assertFalse(name.startswith("EMAIL_HOST"), name)
                self.assertNotIn("FRONTEND_URLS", name)
                self.assertFalse(name.startswith("SOCIALACCOUNT"), name)
                self.assertFalse(name.startswith("MFA_"), name)
        for app in ("allauth.socialaccount", "allauth.mfa"):
            self.assertNotIn(app, settings["INSTALLED_APPS"])

    def test_a_copy_is_independent(self) -> None:
        from glow_identity import conf

        copied = conf.settings()
        copied["INSTALLED_APPS"].append("not.an.app")
        self.assertNotIn("not.an.app", conf.settings()["INSTALLED_APPS"])


class IdentityUnderItsSettingsTests(unittest.TestCase):
    """The parts that need Django's registry, each in a fresh process."""

    def run_checks(self, code: str) -> None:
        result = under_identity_settings(code)
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_the_routes_are_allauths_app_routes_and_one_glow_route(self) -> None:
        result = under_identity_settings(
            "import json\n"
            "from django.urls import get_resolver, resolve\n"
            "def walk(ps, prefix=''):\n"
            "    for p in ps:\n"
            "        if hasattr(p, 'url_patterns'):\n"
            "            yield from walk(p.url_patterns, prefix + str(p.pattern))\n"
            "        else:\n"
            "            yield prefix + str(p.pattern)\n"
            "match = resolve('/_allauth/app/v1/auth/password/reset')\n"
            "view = match.func.view_class\n"
            "print(json.dumps({'routes': sorted(walk(get_resolver().url_patterns)),\n"
            "    'reset': [match.view_name, view.__module__, view.__qualname__]}))\n"
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        seen = json.loads(result.stdout.strip().splitlines()[-1])
        routes = seen["routes"]
        met = [r.removeprefix("_allauth/app/v1/") for r in routes if r.startswith("_allauth/")]
        self.assertTrue(all(r.startswith("_allauth/app/v1/") for r in routes if "allauth" in r))
        # SV5 A2 (its brief's D8): Glow's own view of the reset route stands before allauth's
        # include, which still names the path. So the walk meets that path twice, and no other;
        # the first pattern that matches is Glow's, and it is the one Django resolves.
        self.assertEqual(sorted(r for r in set(met) if met.count(r) > 1), ["auth/password/reset"])
        self.assertEqual(met.count("auth/password/reset"), 2)
        self.assertEqual(
            seen["reset"],
            ["glow_reset_password", "glow_identity.reset", "GlowResetPasswordView"],
        )
        app = sorted(set(met))
        self.assertEqual(
            sorted(app),
            sorted(
                [
                    "account/email",
                    "account/password/change",
                    "account/phone",
                    "auth/code/confirm",
                    "auth/email/verify",
                    "auth/email/verify/resend",
                    "auth/login",
                    "auth/password/request",
                    "auth/password/reset",
                    "auth/phone/verify",
                    "auth/phone/verify/resend",
                    "auth/reauthenticate",
                    "auth/session",
                    "auth/sessions",
                    "auth/signup",
                    "config",
                    "tokens/refresh",
                ]
            ),
        )
        self.assertEqual(
            [r for r in routes if not r.startswith("_allauth/")], ["api/v1/account/access"]
        )

    def test_every_message_is_glows_plain_text_with_no_link(self) -> None:
        self.run_checks(
            "from glow_identity import messages\n"
            "context = {'code': 'BCDF-GHJK', 'timestamp': 'now', 'ip': '203.0.113.9',\n"
            "    'user_agent': 'agent/1', 'from_email': 'old@example.invalid',\n"
            "    'to_email': 'new@example.invalid', 'deleted_email': 'gone@example.invalid',\n"
            "    'signup_url': 'https://x.invalid/s', 'password_reset_url': 'https://x.invalid/r'}\n"
            "for prefix in sorted(messages.WORDED):\n"
            "    m = messages.render(prefix, context)\n"
            "    text = (m.subject + '\\n' + m.body)\n"
            "    low = text.lower()\n"
            "    assert '\\n' not in m.subject, prefix\n"
            "    assert 'glow' in low, prefix\n"
            "    for bad in ('http', '://', 'www.', 'href', '<', 'allauth', 'django',\n"
            "                'example.invalid', '203.0.113.9', 'agent/1'):\n"
            "        assert bad not in low, (prefix, bad)\n"
            "    if 'code' in prefix or 'confirmation' in prefix:\n"
            "        assert 'BCDF-GHJK' in m.body, prefix\n"
            "    else:\n"
            "        assert 'BCDF-GHJK' not in m.body, prefix\n"
            "verify = messages.render('account/email/email_confirmation', context)\n"
            "assert '15 minutes' in verify.body\n"
            "reset = messages.render('account/email/password_reset_code', context)\n"
            "assert '3 minutes' in reset.body\n"
            "for refused in ('account/email/unknown_account', 'account/email/password_reset_key',\n"
            "                'account/email/login_code', 'not/a/message'):\n"
            "    try:\n"
            "        messages.render(refused, context)\n"
            "    except messages.UnwordedMessage:\n"
            "        pass\n"
            "    else:\n"
            "        raise AssertionError(refused)\n"
            "try:\n"
            "    messages.render('account/email/password_reset_code', {})\n"
            "except messages.UnwordedMessage:\n"
            "    pass\n"
            "else:\n"
            "    raise AssertionError('a code message without its code')\n"
        )

    def test_glow_words_every_account_mail_sv1_can_send(self) -> None:
        # Each of allauth's account mails at the pinned release is worded by Glow, or is one SV1
        # cannot send: the unknown-account mail (off), the reset link (codes only), the login
        # code (off), the two base templates, and email_confirm, which no code path sends.
        self.run_checks(
            "from pathlib import Path\n"
            "import allauth\n"
            "from glow_identity import messages\n"
            "root = Path(allauth.__file__).parent / 'templates'\n"
            "allauths = {str(p.relative_to(root)).removesuffix('_subject.txt')\n"
            "    for p in (root / 'account' / 'email').glob('*_subject.txt')}\n"
            "assert messages.WORDED <= allauths, sorted(messages.WORDED - allauths)\n"
            "never = {'account/email/unknown_account', 'account/email/password_reset_key',\n"
            "    'account/email/login_code', 'account/email/base_message',\n"
            "    'account/email/base_notification', 'account/email/email_confirm'}\n"
            "unworded = allauths - messages.WORDED\n"
            "assert unworded <= never, sorted(unworded - never)\n"
        )

    def test_the_fixture_backend_records_and_opens_no_connection(self) -> None:
        self.run_checks(
            "import socket\n"
            "from unittest import mock\n"
            "from django.core import mail as django_mail\n"
            "from django.core.mail import EmailMessage, EmailMultiAlternatives\n"
            "from glow_identity import mail\n"
            "net = AssertionError('network')\n"
            "blocked = mock.patch.object(socket.socket, 'connect', side_effect=net)\n"
            "with blocked, mock.patch('socket.create_connection', side_effect=net):\n"
            "    sent = EmailMessage('s', 'b', 'Glow <no-reply@example.invalid>',\n"
            "        ['someone@example.invalid']).send()\n"
            "    assert sent == 1\n"
            "    assert mail.outbox()[-1].to == ('someone@example.invalid',)\n"
            "    for message in (\n"
            "        EmailMessage('s', 'b', 'f@example.invalid', ['a@example.invalid'],\n"
            "            cc=['c@example.invalid']),\n"
            "        EmailMultiAlternatives('s', 'b', 'f@example.invalid', ['a@example.invalid'],\n"
            "            alternatives=[('<p>b</p>', 'text/html')]),\n"
            "    ):\n"
            "        try:\n"
            "            message.send()\n"
            "        except mail.RefusedMessage:\n"
            "            pass\n"
            "        else:\n"
            "            raise AssertionError('not refused')\n"
            "    html = EmailMessage('s', '<p>b</p>', 'f@example.invalid', ['a@example.invalid'])\n"
            "    html.content_subtype = 'html'\n"
            "    try:\n"
            "        html.send()\n"
            "    except mail.RefusedMessage:\n"
            "        pass\n"
            "    else:\n"
            "        raise AssertionError('html not refused')\n"
            "assert len(mail.outbox()) == 1\n"
            "mail.clear()\n"
            "assert mail.outbox() == ()\n"
            "from django.conf import settings\n"
            "assert settings.EMAIL_BACKEND == 'glow_identity.mail.FixtureEmailBackend'\n"
        )

    def test_the_username_is_opaque(self) -> None:
        self.run_checks(
            "import re\n"
            "from django.contrib.auth.validators import UnicodeUsernameValidator\n"
            "from glow_identity.adapter import opaque_username\n"
            "names = {opaque_username() for _ in range(50)}\n"
            "assert len(names) == 50\n"
            "for name in names:\n"
            "    assert re.fullmatch(r'g[0-9a-f]{32}', name), name\n"
            "    UnicodeUsernameValidator()(name)\n"
            "    assert len(name) <= 150\n"
        )

    def test_the_replay_check_reads_no_session_before_allauths_own_checks(self) -> None:
        # D2 with DM-46's N2: a refresh token is a replay only after allauth's own checks, its
        # signature first. A forged, unsigned, expired or wrong-type token is refused before
        # any session is looked up (here, any database access fails the run); a validly signed
        # refresh token goes on to the session lookup.
        self.run_checks(
            "import time\n"
            "import jwt\n"
            "from cryptography.hazmat.primitives.asymmetric import rsa\n"
            "from allauth.headless.tokens.strategies.jwt import internal\n"
            "from glow_persistence.static_check import no_database_access\n"
            "from glow_identity.strategy import replayed_session_key\n"
            "sid = internal.session_key_to_sid('k' * 32)\n"
            "now = int(time.time())\n"
            "claims = {'iat': now, 'exp': now + 600, 'sid': sid, 'jti': 'j',\n"
            "    'token_use': 'refresh', 'sub': '1'}\n"
            "other = rsa.generate_private_key(public_exponent=65537, key_size=2048)\n"
            "forged = jwt.encode(claims, other, algorithm='RS256')\n"
            "unsigned = jwt.encode(claims, '', algorithm='none')\n"
            "expired, _ = internal.create_token('refresh', sub='1', sid=sid, expires_in=-60)\n"
            "access, _ = internal.create_token('access', sub='1', sid=sid, expires_in=600)\n"
            "with no_database_access():\n"
            "    for token in (forged, unsigned, expired, access, 'not-a-token'):\n"
            "        assert replayed_session_key(token) is None\n"
            "    valid, _ = internal.create_token('refresh', sub='1', sid=sid, expires_in=600)\n"
            "    try:\n"
            "        replayed_session_key(valid)\n"
            "    except Exception as exc:  # the dummy backend: the lookup reached the database\n"
            "        assert type(exc).__name__ in ('AssertionError', 'ImproperlyConfigured'), exc\n"
            "    else:\n"
            "        raise AssertionError('a valid token goes on to the session lookup')\n"
        )

    def test_the_strategy_and_adapters_are_allauths_own_with_glows_additions(self) -> None:
        self.run_checks(
            "from allauth.account.adapter import DefaultAccountAdapter\n"
            "from allauth.headless import app_settings as headless\n"
            "from allauth.headless.tokens.strategies.jwt import JWTTokenStrategy\n"
            "from allauth.usersessions.adapter import DefaultUserSessionsAdapter, get_adapter\n"
            "from allauth.account.adapter import get_adapter as get_account_adapter\n"
            "from glow_identity.adapter import GlowAccountAdapter\n"
            "from glow_identity.sessions import GlowUserSessionsAdapter\n"
            "from glow_identity.strategy import GlowJWTTokenStrategy\n"
            "assert isinstance(headless.TOKEN_STRATEGY, GlowJWTTokenStrategy)\n"
            "assert issubclass(GlowJWTTokenStrategy, JWTTokenStrategy)\n"
            "added = {name for name in vars(GlowJWTTokenStrategy) if not name.startswith('_')}\n"
            "assert added == {'refresh_token'}, added\n"
            "assert isinstance(get_adapter(), GlowUserSessionsAdapter)\n"
            "assert issubclass(GlowUserSessionsAdapter, DefaultUserSessionsAdapter)\n"
            "assert isinstance(get_account_adapter(), GlowAccountAdapter)\n"
            "assert issubclass(GlowAccountAdapter, DefaultAccountAdapter)\n"
            "assert not get_account_adapter()._has_phone_impl\n"
        )

    def test_an_address_change_needs_a_recent_reauthentication(self) -> None:
        # D3 (correction C1, DM-47): the setting is on, the window is allauth's 300 seconds, and
        # Glow's adapter leaves allauth's reauthentication and its password check alone, so a
        # wrong password at auth/reauthenticate consumes the sign-in form's login_failed limit.
        self.run_checks(
            "from allauth.account import app_settings as account\n"
            "from allauth.account.adapter import get_adapter\n"
            "from glow_identity.adapter import GlowAccountAdapter\n"
            "assert account.REAUTHENTICATION_REQUIRED is True\n"
            "assert account.REAUTHENTICATION_TIMEOUT == 300\n"
            "assert get_adapter().is_reauthentication_required(app='allauth.account') is True\n"
            "kept = ('reauthenticate', 'authenticate', 'pre_authenticate',\n"
            "        'is_reauthentication_required')\n"
            "overridden = [name for name in kept if name in vars(GlowAccountAdapter)]\n"
            "assert not overridden, overridden\n"
        )


# allauth 65.21.1, the pinned release: the sha256 of each method's own source text.
ALLAUTH_REPLACED = {
    # The two methods Glow's subclasses replace (``glow_identity.reset``).
    ("headless/account/views.py", "ResetPasswordView", "get"): (
        "4d1970351e27782f153f1e0749ae36e213364eddf4fbc17a3bfa95cbfa81f640"
    ),
    ("headless/account/inputs.py", "ResetPasswordInput", "clean"): (
        "425ad4ab1480f1ba38095e6e1b1cdf578e89afc1e81dcc2fba8e32495c0a77f9"
    ),
}
ALLAUTH_RELIED_ON = {
    # What the replacements rely on, unchanged: which pending reset there is, what it is given,
    # which error counts an attempt, and how a code is compared.
    ("headless/account/views.py", "ResetPasswordView", "handle"): (
        "39fe77347adfaa5ccab670d8a9caaad695d57e9c61d5b32a2ebd155f911869d6"
    ),
    ("headless/account/views.py", "ResetPasswordView", "get_input_kwargs"): (
        "58eecf93d39b433eb1a4b6a93033c63a35109396e218a5459598f04b6f97ee05"
    ),
    ("headless/account/views.py", "ResetPasswordView", "handle_invalid_input"): (
        "5e28f6b000f84c59062dd1626e37b7cb374743a9e3b198689561c792206d14be"
    ),
    ("headless/account/inputs.py", "ResetPasswordKeyInput", "_clean_key_code"): (
        "5cd7dd16481f1376afc86e487a5cf0b5790bd019806269b5a0a1487f0d570fa5"
    ),
}

# The reset route's input, with no database: allauth's own beside Glow's, for a pending reset that
# has a user and for one that has none, with each kind of code and of new password. Each answer
# is the input's errors, as the route would list them.
RESET_INPUTS = """
import json
from django.contrib.auth import get_user_model
from allauth.headless.account.inputs import ResetPasswordInput
from glow_identity.reset import GlowResetPasswordInput

ADDRESS = "member.synthetic@example.invalid"
member = get_user_model()(username="g" + "0" * 32, email=ADDRESS)
CODE = "BCDF-GHJK"
codes = {"wrong": "CDFG-HJKL", "empty": "", "missing": None, "not ascii": "Ünïcödé-ß",
         "very long": "B" * 5000, "right": CODE}
passwords = {"good": "Synthetic-" + "q7Zp" * 5, "too short": "abc", "all digits": "8301945627",
             "common": "password123", "the address itself": ADDRESS, "empty": "",
             "missing": None, "a number": 12345, "a list": ["a", "b"]}

def errors(kind, key, password, user):
    data = {}
    if key is not None:
        data["key"] = key
    if password is not None:
        data["password"] = password
    form = kind(data, code=CODE if user is not None else "", user=user)
    form.is_valid()
    return {field: [error["code"] for error in found.get_json_data()]
            for field, found in form.errors.items()}

found = {}
for name, kind in (("allauth", ResetPasswordInput), ("glow", GlowResetPasswordInput)):
    for code_name, key in codes.items():
        for password_name, password in passwords.items():
            found[f"{name}|{code_name}|{password_name}"] = [
                errors(kind, key, password, member), errors(kind, key, password, None)]
print(json.dumps(found))
"""

# The reset route's ``get``, with no database and no session: a stand-in for the pending reset,
# which records what the view does with it, and the two answers replaced by their names.
RESET_GET = """
import json
from unittest import mock
from django.test import RequestFactory
from allauth.headless.account.views import ResetPasswordView
from glow_identity import reset

CODE = "BCDF-GHJK"

class Pending:
    def __init__(self, user):
        self.user = user
        self.code = CODE if user is not None else ""
        self.attempts = 0
        self.confirmed = 0
    def record_invalid_attempt(self):
        self.attempts += 1
        return True
    def confirm_code(self):
        self.confirmed += 1

def answered(kind, user, key):
    view = kind()
    view.process = Pending(user)
    headers = {} if key is None else {reset.KEY_HEADER: key}
    request = RequestFactory().get("/_allauth/app/v1/auth/password/reset", headers=headers)
    view.request = request
    def refused(request, input=None, **kwargs):
        return ["errors", {field: [e["code"] for e in found.get_json_data()]
                           for field, found in input.errors.items()}]
    def accepted(request, user):
        return ["key accepted", user]
    module = "glow_identity.reset" if kind is reset.GlowResetPasswordView else (
        "allauth.headless.account.views")
    try:
        with mock.patch(module + ".ErrorResponse", refused), \\
                mock.patch(module + ".response.PasswordResetKeyResponse", accepted):
            answer = view.get(request)
    except Exception as exc:
        answer = ["raised", type(exc).__name__]
    return [answer, view.process.attempts, view.process.confirmed]

found = {}
for name, kind in (("allauth", ResetPasswordView), ("glow", reset.GlowResetPasswordView)):
    for who, user in (("member", "a member"), ("nobody", None)):
        for code_name, key in (("wrong", "CDFG-HJKL"), ("empty", ""), ("missing", None),
                               ("not ascii", "Ünïcödé-ß".encode().decode("latin-1")),
                               ("very long", "B" * 5000), ("right", CODE)):
            found[f"{name}|{who}|{code_name}"] = answered(kind, user, key)
print(json.dumps(found))
"""


class ResetRouteTests(unittest.TestCase):
    """SV5 A2 (its brief's D8; A1's review, R1; DM-108's AU1): while a reset is pending,
    ``auth/password/reset`` answers an address with no active account as it answers a member's.
    Here, with no database: the two allauth methods Glow replaces, pinned; and each replacement
    beside allauth's own, which shows what it changes. The identity suite shows the route itself,
    for an unknown, a suspended and a member's address (``reset.answers_every_address_alike``)."""

    CODES = ("wrong", "empty", "missing", "not ascii", "very long")
    WEAK = ("too short", "all digits", "common", "the address itself")

    @staticmethod
    def method_source(path: str, owner: str, name: str) -> str:
        root = Path(importlib.util.find_spec("allauth").submodule_search_locations[0])  # type: ignore[union-attr, index]
        source = (root / path).read_text(encoding="utf-8")
        for node in ast.parse(source).body:
            if isinstance(node, ast.ClassDef) and node.name == owner:
                for child in node.body:
                    if isinstance(child, ast.FunctionDef) and child.name == name:
                        return str(ast.get_source_segment(source, child))
        raise AssertionError(f"allauth has no {owner}.{name}")

    def test_the_allauth_methods_replaced_and_relied_on_are_the_ones_that_were_read(self) -> None:
        import hashlib

        for (path, owner, name), digest in {**ALLAUTH_REPLACED, **ALLAUTH_RELIED_ON}.items():
            with self.subTest(method=f"{owner}.{name}"):
                source = self.method_source(path, owner, name)
                self.assertEqual(hashlib.sha256(source.encode("utf-8")).hexdigest(), digest)

    def test_glows_subclasses_replace_exactly_those_two_methods(self) -> None:
        result = under_identity_settings(
            "import json\n"
            "from allauth.headless.account.inputs import ResetPasswordInput\n"
            "from allauth.headless.account.views import ResetPasswordView\n"
            "from glow_identity import reset\n"
            "import inspect\n"
            "own = lambda kind: sorted(n for n, v in vars(kind).items() if inspect.isfunction(v))\n"
            "print(json.dumps([own(reset.GlowResetPasswordView),\n"
            "    own(reset.GlowResetPasswordInput),\n"
            "    reset.GlowResetPasswordView.__mro__[1] is ResetPasswordView,\n"
            "    reset.GlowResetPasswordInput.__mro__[1] is ResetPasswordInput,\n"
            "    reset.GlowResetPasswordView.input_class is reset.GlowResetPasswordInput,\n"
            "    reset.GlowResetPasswordView.handle is ResetPasswordView.handle,\n"
            "    reset.GlowResetPasswordView.post is ResetPasswordView.post]))\n"
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        seen = json.loads(result.stdout.strip().splitlines()[-1])
        # The functions each class defines itself; everything else is allauth's.
        self.assertEqual(seen, [["get"], ["clean"], True, True, True, True, True])
        self.assertEqual({name for _, _, name in ALLAUTH_REPLACED}, {"get", "clean"})

    def inputs(self) -> dict[str, list[dict[str, list[str]]]]:
        result = under_identity_settings(RESET_INPUTS)
        self.assertEqual(result.returncode, 0, result.stderr)
        found: dict[str, list[dict[str, list[str]]]] = json.loads(
            result.stdout.strip().splitlines()[-1]
        )
        return found

    def test_post_with_a_bad_code_answers_a_member_and_anyone_else_alike(self) -> None:
        found = self.inputs()
        passwords = ("good", *self.WEAK, "empty", "missing", "a number", "a list")
        for code in self.CODES:
            for password in passwords:
                with self.subTest(code=code, password=password):
                    member, nobody = found[f"glow|{code}|{password}"]
                    # The same errors whoever the address belongs to, and an error of the code.
                    self.assertEqual(member, nobody)
                    self.assertIn("key", member)
                    # Nothing of the password's own faults: only that one is required.
                    self.assertLessEqual(set(member.get("password", [])), {"required"})

    def test_allauths_own_input_tells_them_apart_which_is_what_the_fix_closes(self) -> None:
        # The control: with any bad code and a password the rules refuse, allauth's own input
        # lists the password's faults for a member and not for anyone else.
        found = self.inputs()
        for code in self.CODES:
            for password in self.WEAK:
                with self.subTest(code=code, password=password):
                    member, nobody = found[f"allauth|{code}|{password}"]
                    self.assertNotEqual(member, nobody)
                    self.assertTrue(member["password"])
                    self.assertNotIn("password", nobody)

    def test_with_the_right_code_a_member_is_still_told_what_is_wrong_with_a_password(self) -> None:
        found = self.inputs()
        for password in self.WEAK:
            with self.subTest(password=password):
                member, _ = found[f"glow|right|{password}"]
                self.assertNotIn("key", member)
                self.assertTrue(member["password"])
                # As allauth's own input tells them.
                self.assertEqual(member, found[f"allauth|right|{password}"][0])
        self.assertEqual(found["glow|right|good"][0], {})
        self.assertEqual(found["glow|right|empty"][0], {"password": ["required"]})

    def gets(self) -> dict[str, list[object]]:
        result = under_identity_settings(RESET_GET)
        self.assertEqual(result.returncode, 0, result.stderr)
        found: dict[str, list[object]] = json.loads(result.stdout.strip().splitlines()[-1])
        return found

    def test_get_checks_the_code_and_counts_the_attempt_with_or_without_a_user(self) -> None:
        found = self.gets()
        for code in self.CODES:
            with self.subTest(code=code):
                member, nobody = found[f"glow|member|{code}"], found[f"glow|nobody|{code}"]
                # The same answer, one attempt counted for each, and nothing confirmed.
                self.assertEqual(member, nobody)
                answer, attempts, confirmed = member
                self.assertEqual((attempts, confirmed), (1, 0))
                expected = "required" if code in ("empty", "missing") else "incorrect_code"
                self.assertEqual(answer, ["errors", {"key": [expected]}])
        # The right code: accepted for the member; with no user, no code is right.
        self.assertEqual(found["glow|member|right"], [["key accepted", "a member"], 0, 1])
        self.assertEqual(
            found["glow|nobody|right"], [["errors", {"key": ["incorrect_code"]}], 1, 0]
        )

    def test_allauths_own_get_fails_and_counts_nothing_where_there_is_no_user(self) -> None:
        # The control: what 65.21.1 does on its own, which the fix replaces.
        found = self.gets()
        for code in ("wrong", "not ascii", "very long", "right"):
            with self.subTest(code=code):
                self.assertEqual(
                    found[f"allauth|nobody|{code}"], [["raised", "AttributeError"], 0, 0]
                )
        for code in ("empty", "missing"):
            with self.subTest(code=code):
                # Refused, but never counted: the fourth request is never a 409.
                self.assertEqual(
                    found[f"allauth|nobody|{code}"], [["errors", {"key": ["required"]}], 0, 0]
                )
        self.assertEqual(
            found["allauth|member|wrong"], [["errors", {"key": ["incorrect_code"]}], 1, 0]
        )


# The methods Glow's adapter replaces for the count of an address's failed sign-ins, its key (SV5
# A2-C1) and what a reset clears (SV5 A2-C2), and the two that take their key from it, unchanged
# (``glow_identity.adapter``).
LOGIN_KEY_REPLACED = {
    "_get_login_attempts_cache_key": (
        "c6624cbc81a7fb6e804936d031caa521180effef14876125a212a83434b3fed7"
    ),
    "_delete_login_attempts_cached_email": (
        "0dffc284a41d8bcaee7d4f7586062ef83e8e479a8de200c083e60df2a216e2b9"
    ),
}
LOGIN_KEY_RELIED_ON = {
    "pre_authenticate": "e70584ff314afb04623a5026779ec3704f8242e0fd7f1ff809c308ff506a5027",
    "_rollback_login_failed_rl_usage": (
        "a1346ed551ddf8ab865c6c476586961390c1e32375e6b7b7ed297976983863c6"
    ),
}

# The count itself, with no database: allauth's own adapter beside Glow's, over allauth's own
# limiter and the fragment's in-memory cache. Every attempt has a network address of its own, so
# the limit of one network address is never what refuses. The extra allowed names are this
# script's alone.
LOGIN_KEYS = """
import itertools
import json
from django.core.cache import cache
from django.core.exceptions import ValidationError
from django.test import RequestFactory, override_settings
from allauth.account.adapter import DefaultAccountAdapter, get_adapter
from glow_identity.adapter import GlowAccountAdapter

ADDRESS = "Member.Synthetic@example.invalid"
HOSTS = {"the name": "testserver", "a port": "testserver:8443",
         "a port above 65535": "testserver:70000", "a port with leading zeros": "testserver:0080",
         "capital letters": "TestServer", "a dot at the end": "testserver.",
         "another allowed name": "glow.example.invalid",
         "that name with a port": "glow.example.invalid:8443", "an IPv6 name": "[::1]"}
numbers = itertools.count(1)

def request(host):
    n = next(numbers)
    return RequestFactory().post("/_allauth/app/v1/auth/login", headers={"Host": host},
                                 REMOTE_ADDR=f"198.51.{n // 250}.{1 + n % 250}")

def checked(adapter, host):
    try:
        adapter.pre_authenticate(request(host), email=ADDRESS, password="Synthetic-wrong")
    except ValidationError as refused:
        return refused.code
    return "checked"

def spend(adapter):
    cache.clear()
    return [checked(adapter, HOSTS["the name"]) for _ in range(5)]

found = {"glow is the adapter": type(get_adapter()) is GlowAccountAdapter}
CREDENTIALS = {"email and username": {"email": ADDRESS, "username": "G0a", "password": "x"},
               "username": {"username": "G0a", "password": "x"}, "neither": {"password": "x"}}
with override_settings(ALLOWED_HOSTS=["testserver", "glow.example.invalid", "[::1]"]):
    for name, adapter in (("allauth", DefaultAccountAdapter()), ("glow", GlowAccountAdapter())):
        key = adapter._get_login_attempts_cache_key
        seen = found[name] = {
            "keys": {kind: key(request(host), email=ADDRESS) for kind, host in HOSTS.items()},
            "logins": {kind: key(request("testserver"), **given)
                       for kind, given in CREDENTIALS.items()}}
        seen["five"] = spend(adapter)
        seen["sixth"] = {kind: checked(adapter, host) for kind, host in HOSTS.items()}
        seen["cleared"] = {}
        for kind, host in HOSTS.items():
            spend(adapter)
            adapter._delete_login_attempts_cached_email(request(host), email=ADDRESS)
            seen["cleared"][kind] = checked(adapter, HOSTS["the name"])
        cache.clear()
        seen["of 60"] = sum(
            checked(adapter, f"testserver:{8000 + n}") == "checked" for n in range(60))
        # One network address (SV5 A2-C2): five failures at the caller's own address and five at
        # others, a reset of the caller's own, then one more at another address, and the count at
        # the caller's own from elsewhere.
        cache.clear()
        def from_one(email, ip="203.0.113.9"):
            sent = RequestFactory().post("/_allauth/app/v1/auth/login", REMOTE_ADDR=ip)
            try:
                adapter.pre_authenticate(sent, email=email, password="Synthetic-wrong")
            except ValidationError as refused:
                return refused.code
            return "checked"
        tried = [ADDRESS] * 5 + [f"other{n}@example.invalid" for n in range(5)]
        seen["ten from one"] = [from_one(email) for email in tried]
        seen["eleventh"] = from_one("other9@example.invalid")
        seen["own from elsewhere"] = from_one(ADDRESS, "203.0.113.10")
        sent = RequestFactory().post("/_allauth/app/v1/auth/password/reset",
                                     REMOTE_ADDR="203.0.113.9")
        adapter._delete_login_attempts_cached_email(sent, email=ADDRESS)
        seen["eleventh after a reset"] = from_one("other9@example.invalid")
        seen["own from elsewhere after a reset"] = from_one(ADDRESS, "203.0.113.10")
print(json.dumps(found))
"""


class LoginAttemptsKeyTests(unittest.TestCase):
    """SV5 A2-C1 (DM-109's AV3): one address's failed sign-ins are one count, however the caller
    writes the host. Here, with no database: the allauth methods Glow replaces and the two that
    rely on them, pinned; and Glow's beside allauth's own, the control. The identity suite shows it
    over the routes (``ratelimit.one_count_however_the_host_is_written``), and the composed suite
    across two server processes."""

    found: dict[str, dict[str, dict[str, str]]]

    @classmethod
    def setUpClass(cls) -> None:
        super().setUpClass()
        result = under_identity_settings(LOGIN_KEYS)
        if result.returncode != 0:
            raise AssertionError(result.stderr)
        cls.found = json.loads(result.stdout.strip().splitlines()[-1])

    def test_the_allauth_methods_replaced_and_relied_on_are_the_ones_that_were_read(self) -> None:
        import hashlib

        for name, digest in {**LOGIN_KEY_REPLACED, **LOGIN_KEY_RELIED_ON}.items():
            with self.subTest(method=name):
                source = ResetRouteTests.method_source(
                    "account/adapter.py", "DefaultAccountAdapter", name
                )
                self.assertEqual(hashlib.sha256(source.encode("utf-8")).hexdigest(), digest)

    def test_glows_adapter_replaces_the_key_and_none_of_what_relies_on_it(self) -> None:
        self.assertTrue(self.found["glow is the adapter"])
        (adapter,) = (
            node
            for node in ast.parse((IDENTITY / "adapter.py").read_text(encoding="utf-8")).body
            if isinstance(node, ast.ClassDef) and node.name == "GlowAccountAdapter"
        )
        own = {node.name for node in adapter.body if isinstance(node, ast.FunctionDef)}
        self.assertLessEqual(set(LOGIN_KEY_REPLACED), own)
        self.assertFalse(set(LOGIN_KEY_RELIED_ON) & own)

    def test_the_key_is_the_address_in_lower_case_however_the_host_is_written(self) -> None:
        keys = self.found["glow"]["keys"]
        self.assertEqual(len(keys), 9)
        self.assertEqual(set(keys.values()), {"member.synthetic@example.invalid"})
        # The control: allauth's own has a key for each way of writing it.
        self.assertEqual(len(set(self.found["allauth"]["keys"].values())), 9)

    def test_the_login_is_the_one_allauth_chooses(self) -> None:
        logins = self.found["glow"]["logins"]
        self.assertEqual(
            logins,
            {
                "email and username": "member.synthetic@example.invalid",
                "username": "g0a",
                "neither": "",
            },
        )
        self.assertEqual(
            self.found["allauth"]["logins"],
            {kind: f"testserver:{login}" for kind, login in logins.items()},
        )

    def test_five_failures_under_one_host_refuse_the_next_under_every_other(self) -> None:
        glow, allauth = self.found["glow"], self.found["allauth"]
        self.assertEqual(glow["five"], ["checked"] * 5)
        self.assertEqual(set(glow["sixth"].values()), {"too_many_login_attempts"})
        self.assertEqual(glow["of 60"], 5)
        # The control: allauth's own refuses the sixth only where the five were made, and checks
        # every one of 60 passwords sent each with a port of its own.
        self.assertEqual(allauth["five"], ["checked"] * 5)
        self.assertEqual(
            [kind for kind, answer in allauth["sixth"].items() if answer != "checked"],
            ["the name"],
        )
        self.assertEqual(allauth["of 60"], 60)

    def test_a_reset_under_any_host_clears_the_count(self) -> None:
        self.assertEqual(set(self.found["glow"]["cleared"].values()), {"checked"})
        # The control: allauth's own clears only the count of the host the reset was made under.
        cleared = self.found["allauth"]["cleared"]
        self.assertEqual(
            [kind for kind, answer in cleared.items() if answer == "checked"], ["the name"]
        )

    def test_a_reset_leaves_the_network_addresss_count(self) -> None:
        # SV5 A2-C2: whoever resets an account of their own goes on from the ten failures their
        # network address has spent; the account's own count is cleared, as before.
        for name in ("glow", "allauth"):
            with self.subTest(adapter=name):
                seen = self.found[name]
                self.assertEqual(seen["ten from one"], ["checked"] * 10)
                self.assertEqual(seen["eleventh"], "too_many_login_attempts")
                self.assertEqual(seen["own from elsewhere"], "too_many_login_attempts")
                self.assertEqual(seen["own from elsewhere after a reset"], "checked")
        self.assertEqual(self.found["glow"]["eleventh after a reset"], "too_many_login_attempts")
        # The control: allauth's own clears both, and the eleventh password is checked.
        self.assertEqual(self.found["allauth"]["eleventh after a reset"], "checked")


class StaticGuardTests(unittest.TestCase):
    """Source checks behind D5, D6 and acceptance check 12; the proof shows the behavior."""

    def module(self, name: str) -> ast.Module:
        return ast.parse((IDENTITY / f"{name}.py").read_text(encoding="utf-8"))

    @staticmethod
    def code_of(path: Path) -> str:
        """A module's code with its docstrings and comments left out."""
        tree = ast.parse(path.read_text(encoding="utf-8"))
        for node in ast.walk(tree):
            body = getattr(node, "body", None)
            if (
                isinstance(body, list)
                and body
                and isinstance(body[0], ast.Expr)
                and isinstance(body[0].value, ast.Constant)
                and isinstance(body[0].value.value, str)
            ):
                body[0] = ast.Pass()
        return ast.unparse(tree)

    def test_the_actor_takes_the_session_from_the_tokens_own_sid(self) -> None:
        code = self.code_of(IDENTITY / "authentication.py")
        self.assertIn("session_key_from_sid", code)
        self.assertIn("JWTTokenAuthentication", code)
        for forbidden in (
            "session-token",
            "Session-Token",
            "SESSION_TOKEN",
            "get_session_token",
            "request.data",
            "request.headers",
            "request.META",
            # Correction C2 (F-5): the query, the form body, the cookies and the session key.
            "request.query_params",
            "request.GET",
            "request.POST",
            "request.COOKIES",
            "session_token",
        ):
            with self.subTest(forbidden=forbidden):
                self.assertNotIn(forbidden, code)

    def test_the_actor_is_built_from_the_user_and_the_validated_payload_only(self) -> None:
        # Correction C2 (F-5): actor_for is called once, with exactly ``user, payload``.
        calls = [
            node
            for node in ast.walk(self.module("authentication"))
            if isinstance(node, ast.Call)
            and isinstance(node.func, ast.Name)
            and node.func.id == "actor_for"
        ]
        self.assertEqual(len(calls), 1)
        self.assertEqual([ast.unparse(argument) for argument in calls[0].args], ["user", "payload"])
        self.assertEqual(calls[0].keywords, [])

    def test_the_request_reaches_only_allauths_authentication(self) -> None:
        # Correction C2 (DM-48 C2.7): on the module's syntax tree, authentication.py's code uses
        # ``request`` only as the parameter of ``authenticate`` and ``authenticate_header``, and
        # as the argument it passes to allauth's JWTTokenAuthentication methods of the same
        # names. Any other use (an attribute, getattr, another call, an alias) fails.
        tree = self.module("authentication")
        parents = {child: node for node in ast.walk(tree) for child in ast.iter_child_nodes(node)}

        def enclosing_function(node: ast.AST) -> str | None:
            while node in parents:
                node = parents[node]
                if isinstance(node, ast.FunctionDef | ast.AsyncFunctionDef):
                    return node.name
            return None

        def passed_to_allauth(name: ast.Name) -> bool:
            call = parents.get(name)
            if not (isinstance(call, ast.Call) and call.args == [name] and not call.keywords):
                return False
            method = call.func
            return (
                isinstance(method, ast.Attribute)
                and method.attr == enclosing_function(name)
                and isinstance(method.value, ast.Call)
                and ast.unparse(method.value) == "JWTTokenAuthentication()"
            )

        allowed = {"authenticate", "authenticate_header"}
        parameters: list[str] = []
        arguments: list[str] = []
        for node in ast.walk(tree):
            if isinstance(node, ast.arg) and node.arg == "request":
                function = enclosing_function(node)
                with self.subTest(parameter_in=function, line=node.lineno):
                    self.assertIn(function, allowed)
                parameters.append(str(function))
            elif isinstance(node, ast.Name) and node.id == "request":
                with self.subTest(use=ast.unparse(parents.get(node, node)), line=node.lineno):
                    self.assertIsInstance(node.ctx, ast.Load)
                    self.assertTrue(passed_to_allauth(node))
                arguments.append(str(enclosing_function(node)))
            elif isinstance(node, ast.Attribute) and node.attr == "request":
                with self.subTest(attribute=ast.unparse(node), line=node.lineno):
                    self.fail("no attribute named request")
        self.assertEqual(sorted(parameters), sorted(allowed))
        self.assertEqual(sorted(arguments), sorted(allowed))

    def test_every_revocation_entry_refuses_an_open_transaction(self) -> None:
        guarded = {
            "mark_verified",
            "open_sign_in_session",
            "sign_out_current_session",
            "sign_out_account",
            "end_user_session",
            "end_replayed_session",
            "expire_found",
            "_revoke_account",
        }
        found = set()
        for node in self.module("revocation").body:
            if isinstance(node, ast.FunctionDef) and node.name in guarded:
                body = (
                    node.body[1:]
                    if isinstance(node.body[0], ast.Expr)
                    and isinstance(node.body[0].value, ast.Constant)
                    else node.body
                )
                first = body[0]
                with self.subTest(function=node.name):
                    self.assertIsInstance(first, ast.Expr)
                    self.assertIsInstance(first.value, ast.Call)
                    self.assertEqual(ast.unparse(first.value), "require_no_transaction()")
                found.add(node.name)
        self.assertEqual(found, guarded)

    def test_no_log_line_carries_a_value(self) -> None:
        # Acceptance check 12, at the source: a log call's arguments after its message are an
        # outcome or a reason code only, never a key, token, code, password or address.
        for path in sorted(IDENTITY.glob("*.py")):
            tree = ast.parse(path.read_text(encoding="utf-8"))
            for node in ast.walk(tree):
                if (
                    isinstance(node, ast.Call)
                    and isinstance(node.func, ast.Attribute)
                    and isinstance(node.func.value, ast.Name)
                    and node.func.value.id == "logger"
                ):
                    with self.subTest(module=path.name, line=node.lineno):
                        self.assertIsInstance(node.args[0], ast.Constant)
                        for argument in node.args[1:]:
                            self.assertIn(
                                ast.unparse(argument),
                                {"reason", "outcome.outcome", "retried.outcome", "result.reason"},
                            )
                        self.assertFalse(node.keywords)

    def test_no_atomic_requests(self) -> None:
        for path in sorted(IDENTITY.glob("*.py")):
            with self.subTest(module=path.name):
                self.assertNotIn("ATOMIC_REQUESTS", self.code_of(path))


if __name__ == "__main__":
    unittest.main()
