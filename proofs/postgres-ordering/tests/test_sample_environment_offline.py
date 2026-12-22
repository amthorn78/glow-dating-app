"""SV5 A1 (its brief's D4) in the proof: each suite runs its samples only where the process's own
``GLOW_ENV`` is ``development`` or ``test``.

- The four suites' settings modules that take SV1's fragment load in no other process, whatever
  else they are given, and name the sample media ports themselves.
- The Foundation workflow gives ``GLOW_ENV=test`` to every command of the proofs that makes a
  sample, and to no other. In the database jobs the name is inside the command's own ``env -i``,
  which drops the job's environment; the Stream proof's ``checks/run_plan.py`` has it before the
  command, with no ``env -i`` (SV5 A1's review, R7).
- SV5 A2: the composed suite's job is the sixth database job. Its settings are the composed
  server's own, which load through the server's loader in development and test only
  (``tests/test_composed_offline.py``); one of its commands runs under the server's own settings,
  with the interpreter of the server's own environment.
"""

from __future__ import annotations

import importlib
import os
import re
import sys
import unittest
from typing import Any

from tests.test_chat_offline import GOOD as CHAT_GOOD
from tests.test_discovery_offline import GOOD as DISCOVERY_GOOD
from tests.test_identity_offline import API_ROOT, KeyFiles, workflow_steps
from tests.test_identity_offline import GOOD as IDENTITY_GOOD
from tests.test_profile_offline import GOOD as PROFILE_GOOD

if str(API_ROOT) not in sys.path:
    sys.path.insert(0, str(API_ROOT))

NAME = "GLOW_ENV"
SAMPLE_PORTS = "glow_profiles.media_fixtures.default_ports"
SUITES = {
    "identity": IDENTITY_GOOD,
    "profile": PROFILE_GOOD,
    "discovery": DISCOVERY_GOOD,
    "chat": CHAT_GOOD,
}
DATABASE_JOBS = ("ordering", "identity", "profile", "discovery", "chat", "composed")
SETTINGS = "DJANGO_SETTINGS_MODULE=glow_ordering_proof."
# SV5 A2: the composed server's own settings, which its job's second dbshell refusal runs under.
SERVER_SETTINGS = "DJANGO_SETTINGS_MODULE=glow_server."
SERVER_PYTHON = '"$SERVER_PYTHON" '
OFFLINE_TESTS = "python -m unittest discover -s tests"
RUN_PLAN = "python checks/run_plan.py"


class SettingsRefuseOutsideTestTests(unittest.TestCase):
    def setUp(self) -> None:
        self.files = KeyFiles()

    def tearDown(self) -> None:
        self.files.close()

    def import_settings(self, suite: str, environ: dict[str, str]) -> Any:
        name = f"glow_ordering_proof.{suite}_settings"
        saved = dict(os.environ)
        sys.modules.pop(name, None)
        try:
            os.environ.clear()
            os.environ.update(environ)
            return importlib.import_module(name)
        finally:
            os.environ.clear()
            os.environ.update(saved)
            sys.modules.pop(name, None)

    def test_the_settings_refuse_any_other_environment(self) -> None:
        from glow_domain.sample_environment import SampleRefused

        for suite, good in SUITES.items():
            given = {**good, **self.files.environ()}
            for value in (None, "", "staging", "production", "Test"):
                environ = {k: v for k, v in given.items() if k != NAME}
                if value is not None:
                    environ[NAME] = value
                with self.subTest(suite=suite, value=value):
                    with self.assertRaises(SampleRefused):
                        self.import_settings(suite, environ)
            with self.subTest(suite=suite, value="development"):
                self.import_settings(suite, {**given, NAME: "development"})

    def test_each_suite_that_serves_photos_names_the_sample_ports_itself(self) -> None:
        for suite, good in SUITES.items():
            settings = self.import_settings(suite, {**good, **self.files.environ()})
            named = getattr(settings, "GLOW_PROFILES_MEDIA_PORTS", None)
            with self.subTest(suite=suite):
                self.assertEqual(named, None if suite == "identity" else SAMPLE_PORTS)
                # No settings module says which environment this is.
                self.assertEqual(
                    [n for n in vars(settings) if n.isupper() and "ENV" in n], [], "a setting"
                )


def commands(job: str) -> list[str]:
    """Every command line of the job's scripts, a continued line joined to its next."""
    joined = "\n".join(workflow_steps(job)).replace("\\\n", " ")
    return [re.sub(r"\s+", " ", line).strip() for line in joined.splitlines()]


class WorkflowEnvironmentTests(unittest.TestCase):
    def test_every_proof_command_that_makes_a_sample_has_the_name_and_no_other_does(self) -> None:
        counted = {}
        for job in (*(f"database-{suite}" for suite in DATABASE_JOBS), "proof"):
            need, have = [], []
            for line in commands(job):
                if line.startswith("#"):
                    continue
                if (
                    SETTINGS in line
                    or SERVER_SETTINGS in line
                    or OFFLINE_TESTS in line
                    or RUN_PLAN in line
                ):
                    need.append(line)
                if f"{NAME}=" in line:
                    have.append(line)
            with self.subTest(job=job):
                self.assertEqual(need, have)
                for line in need:
                    # In the command's own environment: after ``env -i``, which drops the job's,
                    # and before the program it runs.
                    self.assertEqual(line.count(f"{NAME}=test "), 1, line)
                    before, after = line.split(f"{NAME}=test ")
                    self.assertNotIn("python ", before)
                    self.assertTrue(
                        "python " in after
                        or SERVER_PYTHON in after
                        or '"$@"' in after
                        or '"${@:2}"' in after
                    )
                    self.assertNotIn(SERVER_PYTHON, before)
                    if RUN_PLAN not in line:
                        self.assertIn("env -i ", before)
            counted[job] = len(need)
        # Five in each suite's job: the offline tests, dbshell's refusal, the migrations with the
        # decoy's marker and the run's own, the suite and the refused second run. The ordering job
        # runs its two migrations as two commands. The composed job shows dbshell refused twice,
        # under the composed settings and under the server's own.
        self.assertEqual(
            counted,
            {
                "database-ordering": 6,
                "database-identity": 5,
                "database-profile": 5,
                "database-discovery": 5,
                "database-chat": 5,
                "database-composed": 6,
                "proof": 2,
            },
        )


if __name__ == "__main__":
    unittest.main()
