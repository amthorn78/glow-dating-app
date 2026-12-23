"""SV5 C2 (its brief's D12): the worker's chart step and its stand-in, the parts that need no
database. The composed suite of ``proofs/postgres-ordering`` shows the step itself on PostgreSQL.

- the stand-in resolves any birth input with a time, answers alike for one key and one input,
  refuses the key with another, and tells nothing of the birth details;
- the step asks its provider outside both of its transactions, takes the account row first in each,
  and never writes ``unavailable``;
- every lane the worker can name is one the telemetry declares.
"""

from __future__ import annotations

import ast
import dataclasses
import os
import unittest
from datetime import date, time
from pathlib import Path
from unittest import mock

from glow_api import telemetry
from glow_domain.chart_fixtures import FixtureSyntheticChartResolver
from glow_domain.compatibility import FixtureProvenance
from glow_domain.identity import AccountId
from glow_domain.provider_contracts import (
    BirthInput,
    ChartResolution,
    ChartResolutionState,
    ExpectedProviderFailure,
    FailureCode,
    TimePrecision,
)
from glow_domain.provider_fixtures import FixtureChartResolver
from glow_domain.sample_environment import SampleRefused
from tests.server_support import SecretsDirectory, good_environ, under_server_settings

ROOT = Path(__file__).resolve().parents[1]
STATES = ChartResolutionState
BORN = date(1990, 2, 3)
PLACE = "Synthetic Place 7f3a"


def entered(account: str = "account-one", version: str = "1", **changes: object) -> BirthInput:
    given = BirthInput(
        account_id=AccountId(account),
        input_version=version,
        birth_date=BORN,
        local_time=time(4, 13, 27),
        time_precision=TimePrecision.KNOWN,
        place_label=PLACE,
        # What the app sends, always.
        timezone_name=None,
        timezone_provenance=None,
        consent_version="consent.onboarding.v1",
        consent_granted=True,
    )
    return dataclasses.replace(given, **changes)  # type: ignore[arg-type]


class StandInTests(unittest.TestCase):
    def setUp(self) -> None:
        environ = mock.patch.dict(os.environ, {"GLOW_ENV": "test"})
        environ.start()
        self.addCleanup(environ.stop)
        self.resolver = FixtureSyntheticChartResolver("test")

    def test_it_resolves_any_input_with_a_time_and_no_other(self) -> None:
        unknown = entered(local_time=None, time_precision=TimePrecision.UNKNOWN)
        for number, (given, state) in enumerate(
            (
                (entered(), STATES.RESOLVED),
                (entered(time_precision=TimePrecision.APPROXIMATE), STATES.RESOLVED),
                (entered(timezone_name="UTC", timezone_provenance="test"), STATES.RESOLVED),
                (unknown, STATES.AMBIGUOUS),
                (entered(consent_granted=False), STATES.CONSENT_REQUIRED),
            )
        ):
            with self.subTest(number=number):
                answer = self.resolver.resolve(given, "1", f"key-{number}")
                self.assertIs(answer.state, state)
                self.assertEqual(answer.mapping is not None, state is STATES.RESOLVED)
                self.assertEqual((answer.account_id, answer.input_version), (given.account_id, "1"))
        self.assertIs(self.resolver.resolve(entered(), "2", "key-0").state, STATES.STALE)
        # The older sample is set to answer ``ambiguous``, and does. That does not show its rule for
        # an input with no time zone, with which no profile would ever show: its own conformance
        # tests do.
        provenance = FixtureProvenance("set", "adapter", "engine", "contract")
        older = FixtureChartResolver("test", STATES.AMBIGUOUS, provenance)
        self.assertIs(older.resolve(entered(), "1", "key").state, STATES.AMBIGUOUS)

    def test_one_key_has_one_input_and_one_answer(self) -> None:
        first = self.resolver.resolve(entered(), "1", "a-key")
        self.assertEqual(self.resolver.resolve(entered(), "1", "a-key"), first)
        # Another process, with a memory of its own, answers the same.
        again = FixtureSyntheticChartResolver("test").resolve(entered(), "1", "a-key")
        self.assertEqual(again, first)
        with self.assertRaises(ExpectedProviderFailure) as refused:
            self.resolver.resolve(entered(birth_date=date(1990, 2, 4)), "1", "a-key")
        self.assertIs(refused.exception.code, FailureCode.IDEMPOTENCY_CONFLICT)
        self.assertEqual(self.resolver.resolve(entered(), "1", "a-key"), first)

    def test_its_answers_differ_by_account_and_tell_nothing_of_the_input(self) -> None:
        def held(answer: ChartResolution) -> list[str]:
            assert answer.mapping is not None and answer.mapping.engine_reference is not None
            return [
                answer.mapping.engine_reference.value,
                answer.mapping.mapping_version,
                answer.provenance.simulated_engine_version,
                answer.provenance.simulated_engine_contract_version,
            ]

        one = held(self.resolver.resolve(entered(), "1", "one"))
        two = held(self.resolver.resolve(entered("account-two"), "1", "two"))
        for mine, other in zip(one, two, strict=True):
            self.assertNotEqual(mine, other)
            self.assertTrue(mine.startswith("synthetic:"), mine)
        # Another date, time and place of the same account give the same words.
        changed = entered(birth_date=date(1971, 11, 9), local_time=time(23, 1), place_label="Else")
        self.assertEqual(held(self.resolver.resolve(changed, "1", "three")), one)
        shown = repr(self.resolver.resolve(entered(), "1", "one")) + repr(entered())
        for detail in (BORN.isoformat(), "1990", "04:13", "4, 13", PLACE):
            self.assertNotIn(detail, shown)

    def test_it_refuses_outside_development_and_test(self) -> None:
        for value in ("staging", "production", ""):
            with self.subTest(value=value), mock.patch.dict(os.environ, {"GLOW_ENV": value}):
                from glow_server import samples

                with self.assertRaises(SampleRefused):
                    FixtureSyntheticChartResolver("test")
                with mock.patch.dict(samples._made, clear=True), self.assertRaises(SampleRefused):
                    samples.chart_resolver()
                with self.assertRaises(SampleRefused):
                    self.resolver.resolve(entered(), "1", "one")


class StepTests(unittest.TestCase):
    def tree(self) -> ast.Module:
        return ast.parse((ROOT / "glow_profiles" / "chart.py").read_text(encoding="utf-8"))

    def test_the_call_is_outside_both_transactions_and_each_begins_with_the_account(self) -> None:
        step = next(
            node
            for node in self.tree().body
            if isinstance(node, ast.FunctionDef) and node.name == "resolve_chart"
        )
        bodies = {node.name: node for node in step.body if isinstance(node, ast.FunctionDef)}
        self.assertEqual(set(bodies), {"read", "accept"})
        self.assertEqual(ast.unparse(bodies["read"].body[0]), "read_account_shared(tx, account_id)")
        self.assertEqual(ast.unparse(bodies["accept"].body[0]), "lock_account(tx, account_id)")
        for name, body in bodies.items():
            with self.subTest(body=name):
                self.assertNotIn("adapter", ast.unparse(body))
                self.assertIn("_to_ask_about(", ast.unparse(body))
        text = ast.unparse(step)
        order = [
            text.index(part)
            for part in ("run(read)", "adapter.resolve(", "usable_connection()", "run(accept")
        ]
        self.assertEqual(order, sorted(order))

    def test_nothing_writes_unavailable(self) -> None:
        written = {
            node.value
            for node in ast.walk(self.tree())
            if isinstance(node, ast.Constant) and isinstance(node.value, str)
        }
        self.assertLess({"resolved", "ambiguous", "unsupported"}, written)
        self.assertNotIn("unavailable", written)

    def test_with_no_resolver_named_nothing_is_read(self) -> None:
        directory = SecretsDirectory()
        self.addCleanup(directory.close)
        result = under_server_settings(
            """
from unittest import mock
from uuid import uuid4
from django.conf import settings
from glow_profiles import chart
from glow_server import samples

assert chart.chart_resolver() is samples.chart_resolver() is chart.chart_resolver()
for named in (None,"",7):
    with (mock.patch.object(settings,"GLOW_PROFILES_CHART_RESOLVER",named),
          mock.patch.object(chart,"BirthInput") as rows):
        done=chart.resolve_chart(uuid4())
        assert (done.outcome,done.reason)==("refused",chart.NO_CHART_RESOLVER)
        assert not rows.mock_calls
""",
            good_environ(directory),
        )
        self.assertEqual(result.returncode, 0, result.stderr)


class LaneTests(unittest.TestCase):
    def test_every_lane_the_worker_names_is_declared(self) -> None:
        # An undeclared one would raise at its first warning, and end the worker.
        directory = SecretsDirectory()
        self.addCleanup(directory.close)
        tree = ast.parse((ROOT / "glow_server" / "worker.py").read_text(encoding="utf-8"))
        named = {
            node.args[0].value
            for node in ast.walk(tree)
            if isinstance(node, ast.Call)
            and ast.unparse(node.func) in ("self._lane", "self._deliver")
            and isinstance(node.args[0], ast.Constant)
        }
        self.assertIn("chart", named)
        self.assertLessEqual(named, telemetry._enums["lane"])
        result = under_server_settings(
            """
from glow_api import telemetry
from glow_server import diagnostics,registry,worker
lanes=set(registry.OWNERS.values())|set(worker.PHOTO_STEPS)
assert registry.OWNERS[("glow-profiles-1","birth_input_submitted")]=="chart"
assert lanes<=telemetry._enums["lane"],lanes-telemetry._enums["lane"]
for lane in lanes:
    diagnostics.warning("step_failed",lane=lane)
""",
            good_environ(directory),
        )
        self.assertEqual(result.returncode, 0, result.stderr)


if __name__ == "__main__":
    unittest.main()
