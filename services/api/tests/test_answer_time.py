"""Answers to a request that Glow cannot serve come within a limit of processor time.

Each place answers before anybody has signed in. One plain request goes first in each process and
is not measured, since a process's first request is slow by itself. Each place is then asked three
times and its quickest answer counts, since a process is busy with itself now and then.
"""

import time
import unittest

from django.test import Client

from tests.server_support import SecretsDirectory, good_environ, last_json, under_server_settings

LIMIT_SECONDS = 0.02
TIMES = 3
FIELDS = 28
FIELD_BYTES = 4094
PREFIX = 'text/x;q="'
ACCEPT = ",".join([PREFIX + ";" * (FIELD_BYTES - len("Accept: ") - len(PREFIX) - 1) + '"'] * FIELDS)
PLACES = (
    ("GET", "/api/v1/account/access"),
    ("GET", "/api/v1/profile"),
    ("POST", "/api/v1/discovery/page"),
    ("POST", "/api/v1/blocks"),
)

MEASURE = """
import json, time
from django.conf import settings
from django.test import Client

client = Client(HTTP_HOST=settings.ALLOWED_HOSTS[0])

def ask(method, path, **headers):
    body = {"data": "{}", "content_type": "application/json"} if method == "POST" else {}
    started = time.process_time()
    status = client.generic(method, path, secure=True, **body, **headers).status_code
    return status, time.process_time() - started

ask(*PLACES[0])
print(json.dumps([
    [ask(method, path, HTTP_ACCEPT=ACCEPT) for _ in range(TIMES)] for method, path in PLACES
]))
"""


class AnswerTimeTests(unittest.TestCase):
    def check(self, place: str, answers: list[tuple[int, float]]) -> None:
        with self.subTest(place=place):
            self.assertEqual([status for status, _ in answers], [406] * TIMES)
            self.assertLess(min(seconds for _, seconds in answers), LIMIT_SECONDS)

    def test_the_composed_server_answers_within_the_limit(self) -> None:
        directory = SecretsDirectory()
        self.addCleanup(directory.close)
        code = f"PLACES = {PLACES!r}\nACCEPT = {ACCEPT!r}\nTIMES = {TIMES}\n" + MEASURE
        places = last_json(under_server_settings(code, good_environ(directory)))
        self.assertEqual(len(places), len(PLACES))
        for (method, path), answers in zip(PLACES, places, strict=True):
            self.check(f"{method} {path}", answers)

    def test_readiness_answers_within_the_limit(self) -> None:
        client = Client()
        client.get("/health/ready")
        answers = []
        for _ in range(TIMES):
            started = time.process_time()
            status = client.get("/health/ready", HTTP_ACCEPT=ACCEPT).status_code
            answers.append((status, time.process_time() - started))
        self.check("GET /health/ready", answers)
