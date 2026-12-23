"""SV5 B (its brief's D10): one answer to a member when a timeout or a lost connection ends a
request, with no database; and, since B-C1 (DM-112), when a deadlock does.

A slice's own transaction answers its own (``test_chat_reads``, ``test_chat_routes_offline``,
``test_notifications_routes_offline`` and, below, F12's mapping). Here: the same error where nothing
of a slice catches it reaches Django's handler for an uncaught error, which answers 503
``provider_unavailable``, retryable; every other uncaught error keeps its 500, not retryable.
"""

from __future__ import annotations

import unittest
from typing import Any

from glow_notifications import contract
from tests.server_support import SecretsDirectory, good_environ, last_json, under_server_settings

ANSWERS = """
import json
from unittest import mock
from django.db import DataError, IntegrityError, InterfaceError, InternalError, OperationalError
from django.db.utils import ProgrammingError
from django.http import JsonResponse
from django.test import Client, override_settings
from django.urls import path
from glow_identity.revocation import RevocationError
from glow_server import answers, urls
from glow_server.identity import ForeignDatabase

SENTINEL = "SYNTHETIC_PRIVATE_VALUE"

def driver(sqlstate):
    cause = Exception(SENTINEL)
    cause.sqlstate = sqlstate
    return cause

ERRORS = {
    "a timeout": (OperationalError(SENTINEL), driver("55P03")),
    "a lost connection": (InterfaceError(SENTINEL), None),
    "an idle transaction ended": (InternalError(SENTINEL), driver("25P03")),
    "a sign-out that timed out": (RevocationError("error:OperationalError"), None),
    "a sign-out whose connection was lost": (RevocationError("error:InterfaceError"), None),
    "another internal error": (InternalError(SENTINEL), driver("XX000")),
    "a sign-out that deadlocked": (RevocationError("deadlock:DeadlockDetected"), None),
    "a sign-out refused": (RevocationError("refused:OperationalError"), None),
    "an integrity error": (IntegrityError(SENTINEL), driver("23505")),
    "a data error": (DataError(SENTINEL), None),
    "a programming error": (ProgrammingError(SENTINEL), None),
    "another database": (ForeignDatabase(SENTINEL), None),
    "any other error": (RuntimeError(SENTINEL), None),
}

def raises(request, name):
    error, cause = ERRORS[name]
    raise error from cause

class module:
    handler400, handler403 = urls.handler400, urls.handler403
    handler404, handler500 = urls.handler404, urls.handler500
    urlpatterns = [*urls.urlpatterns, path("test/raises/<str:name>", raises, name="test_raises")]

client = Client(raise_request_exception=False)
def seen(response):
    body = json.loads(response.content)
    return [response.status_code, body["code"], body["retryable"], sorted(body),
            SENTINEL in response.content.decode(), response["Cache-Control"]]

with override_settings(ROOT_URLCONF=module):
    found = {name: seen(client.get(f"/test/raises/{name}")) for name in ERRORS}

# Where the session is read, before any view of a slice: the door's own authentication.
from allauth.headless.contrib.rest_framework.authentication import JWTTokenAuthentication
routes = [("GET", "/api/v1/profile"), ("POST", "/api/v1/discovery/page"),
          ("GET", "/api/v1/matches"), ("GET", "/api/v1/chat/conversations"),
          ("GET", "/api/v1/notifications"), ("GET", "/api/v1/account/access")]
with mock.patch.object(JWTTokenAuthentication, "authenticate",
                       side_effect=OperationalError(SENTINEL)):
    door = {route: seen(client.generic(method, route)) for method, route in routes}

# SV1's own two steps, each run whole over stand-ins for its reads, with chat's sign-out ended by a
# deadlock: the error they raise is theirs, not one written here.
from types import SimpleNamespace
from uuid import uuid4
from glow_domain.chat import ContactResult
from glow_identity import revocation

chat = mock.Mock()
chat.sign_out.return_value = ContactResult("deadlock", "DeadlockDetected")

def ends(request, name):
    if name == "session":
        revocation.sign_out_current_session(
            SimpleNamespace(session=SimpleNamespace(session_key="synthetic")))
    else:
        revocation.sign_out_account(SimpleNamespace(pk=1))

class steps(module):
    urlpatterns = [path("test/ends/<str:name>", ends, name="test_ends")]

with (override_settings(ROOT_URLCONF=steps),
      mock.patch.multiple(revocation, contact=lambda: chat, UserSession=mock.DEFAULT,
                          require_no_transaction=mock.DEFAULT, AccountSession=mock.DEFAULT,
                          _account_of=lambda user_id: uuid4()) as made):
    made["AccountSession"].objects.filter.return_value.values_list.return_value = [uuid4()]
    ended = {name: seen(client.get(f"/test/ends/{name}")) for name in ("session", "password")}
print(json.dumps([found, door, ended, chat.sign_out.call_count]))
"""


class UncaughtTests(unittest.TestCase):
    TIMED_OUT = (
        "a timeout",
        "a lost connection",
        "an idle transaction ended",
        "a sign-out that timed out",
        "a sign-out whose connection was lost",
        # B-C1 (DM-112): a repeat completes it, as SV1 has it, so it is not final.
        "a sign-out that deadlocked",
    )
    KEYS = ["code", "contract_version", "request_id", "retryable"]

    def setUp(self) -> None:
        directory = SecretsDirectory()
        self.addCleanup(directory.close)
        self.found, self.door, self.ended, self.sign_outs = last_json(
            under_server_settings(ANSWERS, good_environ(directory))
        )

    def test_a_timeout_or_a_lost_connection_is_retryable_and_nothing_else_is(self) -> None:
        self.assertEqual(len(self.found), 13)
        for name, answer in self.found.items():
            wanted: list[Any] = (
                [503, "provider_unavailable", True]
                if name in self.TIMED_OUT
                else [500, "provider_unavailable", False]
            )
            with self.subTest(error=name):
                self.assertEqual(answer, [*wanted, self.KEYS, False, "no-store"])

    def test_the_read_of_the_session_answers_so_on_every_slices_route(self) -> None:
        self.assertEqual(len(self.door), 6)
        for route, answer in self.door.items():
            with self.subTest(route=route):
                self.assertEqual(
                    answer, [503, "provider_unavailable", True, self.KEYS, False, "no-store"]
                )

    def test_a_final_revocation_error_stays_final(self) -> None:
        directory = SecretsDirectory()
        self.addCleanup(directory.close)
        extra = ANSWERS.replace(
            "ERRORS = {",
            'ERRORS = {"final": (RevocationError("error:IntegrityError:UniqueViolation"), None),',
        )
        answers = last_json(under_server_settings(extra, good_environ(directory)))[0]
        self.assertEqual(
            answers["final"], [500, "provider_unavailable", False, self.KEYS, False, "no-store"]
        )

    def test_a_sessions_and_a_password_changes_deadlock_are_retryable(self) -> None:
        # B-C1 (DM-112): a sign-out ends one session, a password's change or reset each session of
        # the account; both raise what chat's own sign-out answered.
        self.assertEqual(self.sign_outs, 2)
        self.assertEqual(sorted(self.ended), ["password", "session"])
        for step, answer in self.ended.items():
            with self.subTest(step=step):
                self.assertEqual(
                    answer, [503, "provider_unavailable", True, self.KEYS, False, "no-store"]
                )


class NotificationMappingTests(unittest.TestCase):
    def test_f12_answers_a_timeout_as_chat_does_and_keeps_its_other_answers(self) -> None:
        from glow_domain.chat_projections import error_for

        for reason in ("OperationalError", "InterfaceError", "InternalError"):
            with self.subTest(reason=reason):
                self.assertEqual(contract.refusal("error", reason), ("provider_unavailable", True))
        for outcome, reason, wanted in (
            ("deadlock", "DeadlockDetected", ("state_conflict", True)),
            ("error", "IntegrityError:UniqueViolation", ("state_conflict", False)),
            ("error", "transaction_open", ("state_conflict", False)),
            ("error", "DataError", ("state_conflict", False)),
        ):
            with self.subTest(outcome=outcome, reason=reason):
                self.assertEqual(contract.refusal(outcome, reason), wanted)
                self.assertEqual(error_for(outcome, reason), wanted)
        # An adapter nobody configured is not a timeout: no repeat helps.
        self.assertEqual(
            contract.refusal("refused", contract.NO_TOKEN_STORE), ("provider_unavailable", False)
        )


if __name__ == "__main__":
    unittest.main()
