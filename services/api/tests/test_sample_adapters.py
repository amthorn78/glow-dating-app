"""SV5 A1 (its brief's D4; M09's C-04): no sample adapter runs outside development and test.

- **The guard** reads ``GLOW_ENV`` from the process environment itself, at each call.
- **Every sample, by name** (``tests.sample_adapters``), refuses when it is made in a process whose
  ``GLOW_ENV`` is missing, empty, ``staging``, ``production`` or ``Test``, whatever its argument and
  the settings say, and is made with ``development`` and ``test``.
- **The list is complete** (``CompletenessTests``, which says how it recognises a sample and what it
  cannot see).
- **Nothing falls back to a sample:** with no ``GLOW_PROFILES_MEDIA_PORTS`` the member routes load,
  each media operation that needs a port answers ``provider_unavailable`` without touching the
  database, and a discovery page shows no photo. Importing the slices makes no sample.
- **The served runtime** names no media port and installs none of the slices.

SV5 A2 (the brief's D3 and D4, with DM-108's AU2; A1's review, R2 and R3):

- **The list is the loader's table's own** (``glow_server.adapters``), and keeps every sample A1's
  list named. The completeness check covers ``glow_server`` too.
- **The table, asked for ``staging`` and ``production``,** gives no sample and none of Django's
  in-process backends (``TableTests``). The composed server never starts there, so the table
  itself is asked.
- **What a caller names itself:** ``glow_server`` gives the identity settings their mail backend and
  cache, and no other module of ``services/api`` passes either.
"""

import ast
import inspect
import os
import subprocess
import sys
import unittest
from pathlib import Path
from typing import Any
from unittest import mock

from glow_domain import sample_environment as guard
from tests import sample_adapters
from tests.test_discovery_offline import under_discovery_settings
from tests.test_profiles_offline import last_json, under_profile_settings
from tests.test_profiles_sealed_runtime import run_python

API_ROOT = Path(__file__).resolve().parents[1]
SLICES = ("glow_identity", "glow_profiles", "glow_discovery", "glow_chat", "glow_notifications")
MESSAGE = "Sample adapters run only where GLOW_ENV is development or test."
# ``None``: the name is missing.
REFUSED: tuple[str | None, ...] = (None, "", "staging", "production", "Test")
ADMITTED = ("development", "test")


def child(code: str, glow_env: str | None) -> subprocess.CompletedProcess[str]:
    """``code`` in a fresh process that has ``GLOW_ENV`` only as given."""
    env = {"PATH": os.environ.get("PATH", "/usr/bin:/bin"), "LANG": "C.UTF-8"}
    if glow_env is not None:
        env["GLOW_ENV"] = glow_env
    return subprocess.run(
        [sys.executable, "-c", code],
        cwd=API_ROOT,
        env=env,
        capture_output=True,
        text=True,
        timeout=120,
        check=False,
    )


class GuardTests(unittest.TestCase):
    def test_it_returns_the_two_names_exactly_and_refuses_anything_else(self) -> None:
        for value in ADMITTED:
            with self.subTest(value=value), mock.patch.dict(os.environ, {"GLOW_ENV": value}):
                self.assertEqual(guard.sample_environment(), value)
        for value in ("", "staging", "production", "Test", "TEST", "test ", "development,test"):
            with self.subTest(value=value), mock.patch.dict(os.environ, {"GLOW_ENV": value}):
                with self.assertRaises(guard.SampleRefused) as refused:
                    guard.sample_environment()
                # The message is fixed: it holds no value.
                self.assertEqual(str(refused.exception), MESSAGE)
        with mock.patch.dict(os.environ):
            del os.environ["GLOW_ENV"]
            with self.assertRaises(guard.SampleRefused):
                guard.sample_environment()

    def test_it_takes_no_argument_and_reads_only_the_process_environment(self) -> None:
        self.assertEqual(list(inspect.signature(guard.sample_environment).parameters), [])
        tree = ast.parse(Path(guard.__file__).read_text(encoding="utf-8"))
        imported = {
            name
            for node in ast.walk(tree)
            if isinstance(node, ast.Import | ast.ImportFrom)
            for name in (
                [node.module] if isinstance(node, ast.ImportFrom) else [a.name for a in node.names]
            )
        }
        self.assertEqual(imported, {"__future__", "os"})

    def test_no_module_sets_the_name_it_reads(self) -> None:
        # The process environment can be changed from inside the process. No module of the API, and
        # none of the proof's settings, writes any name of it but DJANGO_SETTINGS_MODULE.
        proof = API_ROOT.parents[1] / "proofs" / "postgres-ordering" / "glow_ordering_proof"
        written = set()
        for path in [*API_ROOT.glob("glow_*/**/*.py"), API_ROOT / "manage.py", *proof.glob("*.py")]:
            for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
                if isinstance(node, ast.Assign):
                    for target in node.targets:
                        if isinstance(target, ast.Subscript) and "environ" in ast.unparse(
                            target.value
                        ):
                            written.add(ast.unparse(target.slice))
                elif isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute):
                    held = ast.unparse(node.func.value)
                    if node.func.attr == "putenv" or (
                        held.endswith("environ") and node.func.attr in ("setdefault", "update")
                    ):
                        written.add(ast.unparse(node.args[0]))
        self.assertEqual(written, {"'DJANGO_SETTINGS_MODULE'"})


class EverySampleTests(unittest.TestCase):
    """Each sample is made in a process of its own environment, under settings that claim ``test``
    and with ``"test"`` as its own argument."""

    def outcomes(self, glow_env: str | None) -> dict[str, str]:
        result = child("from tests import sample_adapters; sample_adapters.main()", glow_env)
        seen = last_json(result)
        self.assertEqual(set(seen), {*sample_adapters.SAMPLES, *sample_adapters.FRAGMENT})
        return seen

    def test_each_refuses_outside_development_and_test(self) -> None:
        for glow_env in REFUSED:
            for name, happened in self.outcomes(glow_env).items():
                with self.subTest(glow_env=glow_env, sample=name):
                    self.assertEqual(happened, f"SampleRefused: {MESSAGE}")

    def test_each_is_made_in_development_and_in_test(self) -> None:
        for glow_env in ADMITTED:
            for name, happened in self.outcomes(glow_env).items():
                with self.subTest(glow_env=glow_env, sample=name):
                    made = name if name in sample_adapters.SAMPLES else "builtins.dict"
                    self.assertEqual(happened, f"made {made}")

    def test_the_fragment_needs_neither_default_where_the_caller_supplies_both(self) -> None:
        # Outside development and test it serves a caller that names its own mail backend and
        # cache, and gives exactly those; it never leaves either unset.
        result = child(
            "import json\n"
            "from glow_identity import conf\n"
            "from tests.sample_adapters import OWN_CACHE, OWN_MAIL\n"
            "given = conf.settings(email_backend=OWN_MAIL, caches=OWN_CACHE)\n"
            "print(json.dumps([given['EMAIL_BACKEND'], given['CACHES'], len(given)]))\n",
            "production",
        )
        seen = last_json(result)
        self.assertEqual(seen[:2], [sample_adapters.OWN_MAIL, sample_adapters.OWN_CACHE])
        from glow_identity import conf

        self.assertEqual(len(conf.settings()), seen[2])

    def test_the_discovery_app_refuses_to_boot_whatever_the_settings_say(self) -> None:
        code = (
            "import django\n"
            "from tests.sample_adapters import claiming_settings\n"
            "claiming_settings(\n"
            "    INSTALLED_APPS=['glow_discovery.apps.DiscoveryConfig'],\n"
            "    GLOW_DISCOVERY_COMPATIBILITY_FIXTURE='explicitly-synthetic-ready',\n"
            ")\n"
            "django.setup()\n"
            "print('booted')\n"
        )
        for glow_env in REFUSED:
            with self.subTest(glow_env=glow_env):
                result = child(code, glow_env)
                self.assertNotEqual(result.returncode, 0)
                self.assertEqual(result.stdout, "")
                self.assertIn(
                    "ImproperlyConfigured: fixture_compatibility_refused",
                    result.stderr.strip().splitlines()[-1],
                )
        for glow_env in ADMITTED:
            with self.subTest(glow_env=glow_env):
                result = child(code, glow_env)
                self.assertEqual(result.stdout, "booted\n", result.stderr)


# -- the list is complete -----------------------------------------------------------------------

# The 25 samples SV5 A1's own list named. The table's list replaced it and keeps each one.
A1_SAMPLES = frozenset(
    {
        "glow_identity.mail.FixtureEmailBackend",
        "glow_domain.identity_verification.FixtureIdentityCheck",
        "glow_profiles.media_fixtures.FixtureStorage",
        "glow_profiles.media_fixtures.FixtureProcessing",
        "glow_profiles.media_fixtures.NoDetector",
        "glow_profiles.media_fixtures.FixtureCheck",
        "glow_profiles.media_fixtures.NoHold",
        "glow_domain.chat_provider_fixtures.FixtureChatProvider",
        "glow_domain.notification_fixtures.FixtureTokenStore",
        "glow_domain.notification_fixtures.FixturePushTransport",
        "glow_domain.notification_fixtures.FixtureNotificationWorld",
        "glow_domain.notifications.NotificationService",
        "glow_domain.compatibility.FixtureCompatibilityProvider",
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
    }
)

# And the one SV5 C2 added: the worker's chart stand-in.
EVERY_SAMPLE = A1_SAMPLES | {"glow_domain.chart_fixtures.FixtureSyntheticChartResolver"}

# The packages of ``services/api`` a slice or a domain service lives in. ``glow_api`` is left out:
# the served runtime's ``fixtures.py`` and its development route are guarded by its own loader,
# which refuses every environment but development and test before it starts.
# SV5 A2 adds ``glow_server``, the composed server's own package (A1's review, R3).
SCANNED = (*SLICES, "glow_domain", "glow_persistence", "glow_server")
# What a stand-in is called here.
SAMPLE_WORDS = (
    "Fixture",
    "Scripted",
    "Sample",
    "Fake",
    "Stub",
    "Dummy",
    "Mock",
    "Memory",
    "Synthetic",
)
GUARD_CALLS = {"sample_environment", "require_fixture_environment"}
# Django's own seams, which a sample can stand in for by subclassing.
DJANGO_SEAMS = ("EmailBackend", "BaseCache", "LocMemCache", "Storage")

RECORD = "a record or a value: it stands in for no port"
RECORDS_AND_VALUES = {
    "glow_profiles.media_fixtures.FixtureCredential": RECORD,
    "glow_domain.chat_provider_fixtures.FixtureChannel": RECORD,
    "glow_domain.chat_provider_fixtures.FixtureUser": RECORD,
    "glow_domain.chat_provider_fixtures.FixtureCall": RECORD,
    "glow_domain.chat_provider_fixtures.ScheduledFailure": RECORD,
    "glow_domain.chat_provider_fixtures.FixtureProviderOutage": "an error, raised by a sample only",
    "glow_domain.compatibility.FixtureCase": "an enumeration",
    "glow_domain.compatibility.FixtureProvenance": RECORD,
    "glow_domain.compatibility.FixtureCompatibilityResult": RECORD,
    "glow_domain.compatibility.FixtureCacheKey": RECORD,
    "glow_domain.discovery_fixtures.DiscoveryFixture": "a record of samples already made",
    "glow_domain.fixture_coherence.FixtureRevision": "a value: one counter",
    "glow_domain.fixture_coherence.FixtureReadGuard": RECORD,
    "glow_domain.interaction_fixtures.InteractionFixture": (
        "a record of samples already made; ``session`` makes two guarded ones over them"
    ),
    "glow_domain.interactions.FixtureIdentity": RECORD,
    "glow_domain.notification_fixtures.RecordedPush": RECORD,
    "glow_domain.notification_fixtures._Account": RECORD,
    "glow_domain.notification_fixtures._Match": RECORD,
    "glow_domain.notification_fixtures.FixtureClock": "a value: the fixtures' time",
    "glow_domain.notification_fixtures.NotificationFixture": "a record of samples already made",
    "glow_domain.pair_evaluation.FixturePairEvaluation": RECORD,
    "glow_domain.provider_fixtures.FixtureAccountMappingState": RECORD,
    "glow_domain.provider_fixtures.CandidateWork": RECORD,
    "glow_domain.provider_fixtures.CandidateOutcome": RECORD,
    "glow_domain.provider_fixtures.FixtureBatch": RECORD,
    "glow_domain.provider_fixtures._PreparedCandidate": RECORD,
    "glow_domain.sample_environment.SampleRefused": "an error: the guard's own refusal",
}
HELPER = "it does nothing without a guarded sample"
HELPERS = {
    "glow_domain.discovery.FixtureDiscoveryClock": HELPER,
    "glow_domain.discovery.FixtureDiscoveryAuthority": HELPER,
    "glow_domain.interactions.FixtureIdentityRegistry": HELPER,
    "glow_domain.interactions.FixtureInteractionWorker": HELPER,
    "glow_domain.discovery_fixtures.PopulationCompatibilityProvider": (
        "it does nothing without a guarded sample: each answer is a ScriptedCompatibilityProvider's"
    ),
}
DATABASE = "no sample: it reads and writes Glow's own database"
NOT_STAND_INS = {
    "glow_identity.age.OrmAgeAssurance": DATABASE,
    "glow_profiles.identity_verification.OrmIdentityVerification": DATABASE,
    "glow_discovery.eligibility.OrmEligibilityEvidence": DATABASE,
    "glow_discovery.eligibility.OrmPairActionTransaction": DATABASE,
    "glow_chat.contact.OrmContactPersistence": DATABASE,
    "glow_chat.reads.OrmConversationReads": DATABASE,
    "glow_chat.route_reads.RouteConversationReads": DATABASE,
    # SV5 A1's review, R7: it is no reader or writer itself.
    "glow_notifications.delivery._Facts": (
        "no sample: the rows the deliverer already read from Glow's own database under its "
        "locks, answered from memory; it reads and writes nothing itself"
    ),
    "glow_notifications.persistence.OrmNotificationPersistence": DATABASE,
    "glow_domain.chat_provider_stream.StreamChatProvider": (
        "no sample: it calls the real provider through the client it is given"
    ),
    "glow_discovery.apps.DiscoveryConfig": (
        "no sample: the app's configuration, whose boot asks the guard about the setting it reads"
    ),
    "glow_domain.trusted_eligibility.TrustedEligibilityService": (
        "no sample: Glow's own rule over the evidence repository it is given"
    ),
    "glow_identity.reset.GlowResetPasswordView": (
        "no sample: allauth's own HTTP view of the reset route, subclassed (SV5 A2). Its ``get`` "
        "answers a request; it is no repository's, though a port of that one method matches it "
        "outside a ``views`` module"
    ),
    "glow_server.secret_files.FileSecrets": (
        "no sample: the composed server's own secret source, which reads the private files of "
        "the directory it is given"
    ),
}
EXCEPTIONS = {**RECORDS_AND_VALUES, **HELPERS, **NOT_STAND_INS}


def scanned_classes(root: Path = API_ROOT) -> dict[str, ast.ClassDef]:
    """Every class the packages define, at any depth, by module and name."""
    found = {}
    for package in SCANNED:
        for path in sorted((root / package).rglob("*.py")):
            module = ".".join(path.relative_to(root).with_suffix("").parts)
            if ".migrations." in module:
                continue
            for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
                if isinstance(node, ast.ClassDef):
                    found[f"{module}.{node.name}"] = node
    return found


def _bases(node: ast.ClassDef) -> list[str]:
    return [ast.unparse(base).split("[")[0].split(".")[-1] for base in node.bases]


def _methods(node: ast.ClassDef) -> set[str]:
    return {
        child.name
        for child in node.body
        if isinstance(child, ast.FunctionDef | ast.AsyncFunctionDef)
        and not child.name.startswith("__")
    }


def candidates(classes: dict[str, ast.ClassDef]) -> set[str]:
    """What the check takes for a sample adapter, unless ``EXCEPTIONS`` says why it is none. A
    class, no port itself, that meets any one of these:

    - its name holds one of ``SAMPLE_WORDS``, or its module's name holds ``fixture``;
    - it has every method of one of the domain's ports (``Protocol`` classes), whatever it is
      called, which is how ``NoDetector`` and ``NoHold`` are seen (DM-107). An HTTP view's ``get``
      is not a repository's, so a port of that one method is not matched in a ``views`` module;
    - it subclasses one of ``DJANGO_SEAMS``, or a class already taken for a sample;
    - it calls the guard itself.
    """
    ports = {name for name, node in classes.items() if "Protocol" in _bases(node)}
    surfaces = [surface for name in ports if (surface := _methods(classes[name]))]
    taken: set[str] = set()
    for name, node in classes.items():
        if name in ports:
            continue
        module, _, own = name.rpartition(".")
        methods = _methods(node)
        called = {
            ast.unparse(call.func).split(".")[-1]
            for call in ast.walk(node)
            if isinstance(call, ast.Call)
        }
        if (
            any(word in own for word in SAMPLE_WORDS)
            or "fixture" in module.rpartition(".")[2]
            or any(
                surface <= methods and not (surface == {"get"} and module.endswith("views"))
                for surface in surfaces
            )
            or any(base.endswith(DJANGO_SEAMS) for base in _bases(node))
            or called & GUARD_CALLS
        ):
            taken.add(name)
    while True:
        known = {name.rpartition(".")[2] for name in taken}
        more = {
            name
            for name, node in classes.items()
            if name not in taken and name not in ports and known & set(_bases(node))
        }
        if not more:
            return taken
        taken |= more


class CompletenessTests(unittest.TestCase):
    """The list names every sample adapter of ``services/api``'s packages.

    ``candidates`` says how a sample is recognised, from the source alone. **What it cannot see:** a
    stand-in that is no class (a function, a closure, a ``Mock``, a class built by ``type``); one
    whose name says nothing and that has only some of a port's methods, takes them from a base
    outside these packages or answers through ``__getattr__``; one that stands in for something with
    no port here; Django's own in-process backends named by a setting's string, for which the last
    test below reads the strings; and anything outside the packages, such as the proofs' own test
    doubles. It does not check that a class it finds is guarded: ``EverySampleTests`` does, for each
    one the list names.

    **Two more it cannot see** (SV5 A1's review, R3; shown by a test below, so that the limit is a
    fact and not a hope): a class given a port's method by assignment in its body
    (``held = _answer``), which defines no function of that name; and a subclass of a sample
    reached through another name (``from x import FixtureStore as Base``) that has a constructor
    of its own and so never calls its base's guard. Both are read for in review.
    """

    def test_the_list_is_the_tables_and_keeps_every_sample_a1_named(self) -> None:
        # SV5 A2: the table's list took the place of this module's. Nothing A1 named was lost,
        # nothing is named twice, and each has a maker.
        from glow_server import adapters

        self.assertEqual(set(adapters.SAMPLES), EVERY_SAMPLE)
        self.assertEqual(len(adapters.SAMPLES), len(EVERY_SAMPLE))
        self.assertEqual(list(sample_adapters.SAMPLES), list(adapters.SAMPLES))
        given = [
            name
            for entries in adapters.FEATURE_ADAPTERS.values()
            for entry in entries
            for name in entry.gives
        ]
        others = [name for names in adapters.OTHER_SAMPLES.values() for name in names]
        self.assertEqual(sorted([*given, *others]), sorted(EVERY_SAMPLE))
        self.assertEqual(len(given), 11)

    def test_what_the_recogniser_cannot_see(self) -> None:
        port = "class Hold(Protocol):\n    def held(self, a): ...\n"
        sample = "class FixtureStore:\n    def __init__(self):\n        sample_environment()\n"
        unseen = {
            "a method bound by assignment": (
                port + "def _answer(self, a): ...\nclass Quiet:\n    held = _answer\n"
            ),
            "a subclass under another name with a constructor of its own": (
                "from elsewhere import FixtureStore as Base\n"
                "class Quiet(Base):\n    def __init__(self):\n        self.ready = True\n"
            ),
        }
        for blind_spot, source in unseen.items():
            with self.subTest(blind_spot=blind_spot):
                tree = ast.parse(source)
                classes = {
                    f"glow_x.rules.{node.name}": node
                    for node in tree.body
                    if isinstance(node, ast.ClassDef)
                }
                self.assertNotIn("glow_x.rules.Quiet", candidates(classes))
        # Under its base's own name the same subclass is seen.
        tree = ast.parse(
            sample + "class Quiet(FixtureStore):\n    def __init__(self):\n        pass\n"
        )
        classes = {
            f"glow_x.rules.{node.name}": node
            for node in tree.body
            if isinstance(node, ast.ClassDef)
        }
        self.assertIn("glow_x.rules.Quiet", candidates(classes))

    def test_the_check_covers_the_composed_servers_own_package(self) -> None:
        classes = scanned_classes()
        own = sorted(name for name in classes if name.startswith("glow_server."))
        self.assertGreater(len(own), 15)
        for expected in (
            "glow_server.adapters.Adapter",
            "glow_server.secret_files.FileSecrets",
            "glow_server.database.base.DatabaseWrapper",
            "glow_server.answers.JsonAnswersMiddleware",
        ):
            self.assertIn(expected, own)
        # It defines no sample of its own: what it gives are the slices' and the domain's.
        taken = {name for name in candidates(classes) if name.startswith("glow_server.")}
        self.assertEqual(taken, {"glow_server.secret_files.FileSecrets"})
        from glow_server import adapters

        self.assertEqual([n for n in adapters.SAMPLES if n.startswith("glow_server.")], [])

    def test_every_sample_adapter_is_in_the_list(self) -> None:
        found = candidates(scanned_classes())
        self.assertEqual(found - set(EXCEPTIONS) - set(sample_adapters.SAMPLES), set())
        # And the list and the exceptions name nothing that is not there, and nothing twice.
        self.assertEqual(set(sample_adapters.SAMPLES) - found, set())
        self.assertEqual(set(EXCEPTIONS) - found, set())
        self.assertEqual(set(EXCEPTIONS) & set(sample_adapters.SAMPLES), set())

    def test_the_recogniser_finds_a_stand_in_by_each_of_its_signs(self) -> None:
        port = "class Hold(Protocol):\n    def held(self, a): ...\n"
        cases = {
            "a word in its name": "class FakeStore:\n    pass\n",
            "a port's methods under another name": "class Quiet:\n    def held(self, a): ...\n",
            "a Django seam": "class Quiet(BaseEmailBackend):\n    pass\n",
            "the guard's own call": (
                "class Quiet:\n    def __init__(self):\n        sample_environment()\n"
            ),
            "a base already taken": (
                "class FakeStore:\n    pass\nclass Quiet(FakeStore):\n    pass\n"
            ),
        }
        for sign, source in cases.items():
            with self.subTest(sign=sign):
                tree = ast.parse(port + source)
                classes = {
                    f"glow_x.rules.{node.name}": node
                    for node in tree.body
                    if isinstance(node, ast.ClassDef)
                }
                last = list(classes)[-1]
                self.assertIn(last, candidates(classes))
                self.assertNotIn("glow_x.rules.Hold", candidates(classes))
        plain = ast.parse(port + "class Quiet:\n    def holds(self, a): ...\n")
        self.assertEqual(
            candidates(
                {f"glow_x.rules.{n.name}": n for n in plain.body if isinstance(n, ast.ClassDef)}
            ),
            set(),
        )

    def test_djangos_own_stand_ins_are_named_only_by_the_fragments_guarded_default(self) -> None:
        named = set()
        for package in SCANNED:
            for path in sorted((API_ROOT / package).rglob("*.py")):
                for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
                    if (
                        isinstance(node, ast.Constant)
                        and isinstance(node.value, str)
                        and node.value.startswith(
                            ("django.core.mail.backends.", "django.core.cache.backends.")
                        )
                    ):
                        named.add((str(path.relative_to(API_ROOT)), node.value))
        self.assertEqual(
            named,
            {
                ("glow_identity/conf.py", "django.core.cache.backends.locmem.LocMemCache"),
                # SV5 A2 (D7): the composed server's cache, the database one, from the table.
                ("glow_server/adapters.py", "django.core.cache.backends.db.DatabaseCache"),
            },
        )
        # The two samples are given by ``settings`` alone, after the guard.
        tree = ast.parse((API_ROOT / "glow_identity" / "conf.py").read_text(encoding="utf-8"))
        users = {
            node.name
            for node in tree.body
            if isinstance(node, ast.FunctionDef)
            and {"SAMPLE_CACHES", "SAMPLE_EMAIL_BACKEND"}
            & {name.id for name in ast.walk(node) if isinstance(name, ast.Name)}
        }
        self.assertEqual(users, {"settings"})


# -- no default to a sample ----------------------------------------------------------------------

# Each media operation that needs a port, called with none named. The offline settings use Django's
# dummy database, which raises at any use, so an answer means that nothing was read or written.
NO_PORTS = """
import json
from uuid import uuid4
from django.conf import settings
from django.db import connections
from glow_profiles import media

def ran(*args, **kwargs):
    raise AssertionError("a transaction was started")

media.run = ran
intent = {"operation": "media", "action": "request_upload", "asset_id": None,
          "ordered_asset_ids": [], "meta": {"idempotency_key": "k", "expected_version": 1}}
calls = {
    "request_upload": (uuid4(), intent),
    "record_upload": (object(),),
    "acknowledge_deletion": (object(),),
    "review": (uuid4(),),
    "run_check": (uuid4(),),
    "recheck": (uuid4(),),
    "request_purge": (uuid4(),),
    "delivery_reference": (uuid4(),),
}
found = {}
for name, arguments in calls.items():
    result = getattr(media, name)(*arguments)
    found[name] = [result.outcome, result.code, result.reason, result.data, result.detail,
                   len(result.events), result.ok]
print(json.dumps({
    "named": hasattr(settings, "GLOW_PROFILES_MEDIA_PORTS"),
    "engine": connections["default"].settings_dict["ENGINE"],
    "found": found,
}))
"""

# The member's own route for the one media command that needs a port, with the actor forced.
ROUTES = """
import json, sys
from uuid import uuid4
from django.urls import get_resolver
from rest_framework.test import APIRequestFactory, force_authenticate
from glow_identity.authentication import Actor
from glow_profiles import views

patterns = [str(p.pattern) for p in get_resolver().url_patterns]
actor = Actor(uuid4(), 1, "active", uuid4(), "valid")

class Signed:
    is_authenticated = True

body = {"operation": "media", "action": "request_upload", "asset_id": None,
        "ordered_asset_ids": [], "meta": {"idempotency_key": "no-ports-key",
                                          "expected_version": 1}}
request = APIRequestFactory().post("/api/v1/media", data=json.dumps(body),
                                   content_type="application/json")
force_authenticate(request, user=Signed(), token=actor)
view = get_resolver().resolve("/api/v1/media").func
response = view(request)
response.render()
answer = json.loads(response.content)
print(json.dumps({
    "media": "api/v1/media" in patterns,
    "count": len(patterns),
    "status": response.status_code,
    "code": answer["code"],
    "retryable": answer["retryable"],
    "keys": sorted(answer),
    "fixtures": "glow_profiles.media_fixtures" in sys.modules,
}))
"""

# A discovery page's cards with their photos, where no media port is named.
PAGE = """
import json
from unittest import mock
from uuid import uuid4
from glow_discovery import pages
from glow_profiles.tx import Result

row = {"media_ids": [uuid4(), uuid4()], "account_id": uuid4(),
       "chart": ("resolved", "fixture:chart", 1, 1)}
seen = {}
with mock.patch.object(pages.contract, "card",
                       lambda row, refs, pair: {"refs": refs, "pair": pair}), \\
        mock.patch.object(pages.contract, "page", lambda items, **page: {"items": items}):
    result = pages._with_photos_and_bands(Result("read", data={
        "page": {}, "rows": [row], "viewer": None, "policy": "discovery.1.1.1.1.1.1.1"}))
print(json.dumps([result.outcome, result.data]))
"""

# Imports every module of the five slices in a process with no ``GLOW_ENV``, under settings that
# take the fragment with their own mail backend and cache, and reports each call of the guard and
# each sample alive in the process afterwards.
IMPORTS = """
import gc, importlib, json, pkgutil
from glow_domain import sample_environment as guard

calls = []
def counting():
    calls.append(1)
    return "test"
guard.sample_environment = counting

import django
from django.conf import settings
from glow_discovery import conf as discovery
from glow_identity import conf as identity
from glow_notifications import conf as notifications
from glow_profiles import conf as profiles
from tests.sample_adapters import OWN_CACHE, OWN_MAIL, SAMPLES

fragment = identity.settings(email_backend=OWN_MAIL, caches=OWN_CACHE)
fragment["INSTALLED_APPS"] = [*identity.INSTALLED_APPS, *profiles.INSTALLED_APPS,
                              *discovery.INSTALLED_APPS, *notifications.INSTALLED_APPS]
settings.configure(**fragment, SECRET_KEY="offline-import-check",
                   DATABASES={"default": {"ENGINE": "django.db.backends.dummy"}})
django.setup()
imported = []
for package in SLICES:
    module = importlib.import_module(package)
    imported.append(package)
    for found in pkgutil.walk_packages(module.__path__, package + "."):
        importlib.import_module(found.name)
        imported.append(found.name)
kinds = []
for name in SAMPLES:
    where, _, own = name.rpartition(".")
    kinds.append(getattr(importlib.import_module(where), own))
gc.collect()
alive = sorted({type(o).__qualname__ for o in gc.get_objects() if type(o) in kinds})
print(json.dumps({"imported": imported, "calls": len(calls), "alive": alive,
                  "kinds": len(kinds)}))
"""


class NoDefaultTests(unittest.TestCase):
    def test_every_media_operation_refuses_where_no_port_is_named(self) -> None:
        seen = last_json(under_profile_settings(NO_PORTS))
        self.assertFalse(seen["named"])
        self.assertEqual(seen["engine"], "django.db.backends.dummy")
        for name, answer in seen["found"].items():
            with self.subTest(operation=name):
                self.assertEqual(
                    answer,
                    ["refused", "provider_unavailable", "no_media_ports", None, {}, 0, False],
                )
        # Those are all of them: each function of the module that takes ports asks ``_ports`` and
        # refuses before it does anything else with them.
        tree = ast.parse((API_ROOT / "glow_profiles" / "media.py").read_text(encoding="utf-8"))
        taking = {
            node.name: node
            for node in tree.body
            if isinstance(node, ast.FunctionDef)
            and "ports" in {a.arg for a in [*node.args.args, *node.args.kwonlyargs]}
            and node.name != "_ports"
        }
        self.assertEqual(set(taking), set(seen["found"]))
        for name, node in taking.items():
            with self.subTest(operation=name, check="the first use"):
                lines = [ast.unparse(statement) for statement in node.body]
                asked = lines.index("adapters = _ports(ports)")
                self.assertEqual(lines[asked + 1], "if adapters is None:\n    return _no_ports()")

    def test_the_member_routes_load_and_the_upload_answers_provider_unavailable(self) -> None:
        seen = last_json(under_profile_settings(ROUTES))
        self.assertTrue(seen["media"])
        self.assertGreater(seen["count"], 10)
        self.assertEqual(
            # Not retryable, as chat and F12 answer an adapter nobody configured (SV5's D10).
            [seen["status"], seen["code"], seen["retryable"]],
            [503, "provider_unavailable", False],
        )
        # The contract's error, with no reason in it.
        self.assertEqual(seen["keys"], ["code", "contract_version", "request_id", "retryable"])
        # The routes no longer import the samples.
        self.assertFalse(seen["fixtures"])

    def test_a_discovery_page_shows_no_photo_where_no_port_is_named(self) -> None:
        # Since AC3-A the step that adds the photos adds the pair's bands too, and the same holds
        # of them: where no compatibility port is named, a card says ``unavailable``, and no
        # sample stands in.
        self.assertEqual(
            last_json(under_discovery_settings(PAGE)),
            ["read", {"items": [{"refs": [], "pair": {"status": "unavailable"}}]}],
        )

    def test_a_named_factory_is_asked_at_each_operation_and_makes_one_store(self) -> None:
        seen = last_json(
            under_profile_settings(
                "import json\n"
                "from django.test import override_settings\n"
                "from glow_profiles import media, media_fixtures\n"
                "assert media.media_ports() is None\n"
                "assert media_fixtures._storage is None\n"
                "with override_settings(\n"
                "    GLOW_PROFILES_MEDIA_PORTS='glow_profiles.media_fixtures.default_ports'\n"
                "):\n"
                "    first, second = media.media_ports(), media.media_ports()\n"
                "own = object()\n"
                "print(json.dumps([\n"
                "    first.storage is second.storage is media_fixtures.default_storage(),\n"
                "    first.processing.storage is first.storage,\n"
                "    media._ports(own) is own,\n"
                "    media.media_ports() is None,\n"
                "]))\n"
            )
        )
        self.assertEqual(seen, [True, True, True, True])

    def test_importing_the_slices_makes_no_sample(self) -> None:
        # The guard is replaced by one that counts and admits, so a sample made at import is seen
        # by its call; and by the live objects, so one made with no call is seen too.
        seen = last_json(child(f"SLICES = {SLICES!r}\n" + IMPORTS, None))
        for module in (
            "glow_identity.mail",
            "glow_profiles.media",
            "glow_profiles.media_fixtures",
            "glow_profiles.urls",
            "glow_discovery.pages",
            "glow_chat.delivery",
            "glow_notifications.management.commands",
        ):
            self.assertIn(module, seen["imported"])
        self.assertEqual(seen["kinds"], len(sample_adapters.SAMPLES))
        self.assertEqual(seen["calls"], 0)
        self.assertEqual(seen["alive"], [])


# -- the loader's table --------------------------------------------------------------------------

# Under the composed server's settings: what each factory the table names gives, twice.
FACTORIES = """
import json
from django.conf import settings
from django.core.mail import get_connection
from django.utils.module_loading import import_string
from glow_server import adapters

def kind(made):
    return f"{type(made).__module__}.{type(made).__qualname__}"

found = {}
for feature, entries in adapters.FEATURE_ADAPTERS.items():
    for entry in entries:
        for name, value in entry.settings.items():
            assert getattr(settings, name) == value, name
            if not isinstance(value, str) or not value.startswith("glow_server.samples."):
                continue
            factory = import_string(value)
            first, second = factory(), factory()
            parts = [first]
            if name == "GLOW_PROFILES_MEDIA_PORTS":
                parts = [first.storage, first.processing, first.detection, first.check, first.hold]
            found[name] = {"gives": [kind(part) for part in parts], "one": first is second}
mail = get_connection()
found["EMAIL_BACKEND"] = {"gives": [kind(mail)], "one": None}
print(json.dumps(found))
"""

# Under the composed server's settings with every feature but mail off, and the guard replaced by
# one that counts: the server boots, announces and answers, and no sample is made or asked for.
FEATURES_OFF = """
import gc, importlib, json
from glow_domain import sample_environment as guard

calls = []
def counting():
    calls.append(1)
    return "test"
guard.sample_environment = counting

import django
django.setup()
from django.test import Client
from glow_server import adapters, samples, start
off = start.announce()
client = Client(raise_request_exception=False)
statuses = [client.get(path).status_code for path in ("/health/live", "/api/v1/profile")]
kinds = []
for name in adapters.SAMPLES:
    where, _, own = name.rpartition(".")
    kinds.append(getattr(importlib.import_module(where), own))
gc.collect()
alive = sorted({type(o).__qualname__ for o in gc.get_objects() if type(o) in kinds})
print(json.dumps({"off": list(off), "statuses": statuses, "calls": len(calls), "alive": alive,
                  "made": sorted(samples._made)}))
"""


def _strings(value: Any) -> list[str]:
    """Every string in a settings value, at any depth, keys included."""
    if isinstance(value, str):
        return [value]
    if isinstance(value, dict):
        return [text for pair in value.items() for part in pair for text in _strings(part)]
    if isinstance(value, list | tuple):
        return [text for part in value for text in _strings(part)]
    return []


class TableTests(unittest.TestCase):
    """SV5 A2 (the brief's D3 and D4, with DM-108's AU2; A1's review, R2): the loader's table.

    The composed server starts in development and test only, so a test of the server could not
    show what the table gives anywhere else. The table itself is asked."""

    ELSEWHERE = ("staging", "production")

    def setUp(self) -> None:
        from glow_server import adapters

        self.adapters = adapters

    def test_asked_for_staging_or_production_it_gives_no_sample(self) -> None:
        adapters = self.adapters
        for environment in self.ELSEWHERE:
            for feature, entries in adapters.FEATURE_ADAPTERS.items():
                with self.subTest(environment=environment, feature=feature):
                    # Each entry by its name, and the samples' name whatever the entries are.
                    for name in {*(entry.name for entry in entries), adapters.SAMPLE}:
                        with self.assertRaises(adapters.AdapterRefused) as refused:
                            adapters.adapter_for(environment, feature, name)
                        self.assertEqual(refused.exception.code, "sample_adapter_refused")
                        self.assertEqual(refused.exception.name, adapters.variable(feature))
                        with self.assertRaises(adapters.AdapterRefused):
                            adapters.select(
                                environment, {adapters.MAIL: adapters.SAMPLE, feature: name}
                            )
                    # No entry of the feature is given there at all.
                    self.assertEqual(
                        [entry.name for entry in entries if environment in entry.environments], []
                    )
            # With nothing asked for, the table gives nothing: mail has no adapter there.
            with self.subTest(environment=environment, asked="nothing"):
                with self.assertRaises(adapters.AdapterRefused) as refused:
                    adapters.select(environment, {})
                self.assertEqual(refused.exception.code, "mail_required")

    def test_what_it_gives_there_names_no_sample_and_no_in_process_backend(self) -> None:
        adapters = self.adapters
        self.assertEqual(adapters.IN_PROCESS_BACKENDS, ("locmem", "dummy", "console", "filebased"))
        every = [
            *(entry for entries in adapters.FEATURE_ADAPTERS.values() for entry in entries),
            adapters.CACHE,
        ]
        for environment in self.ELSEWHERE:
            given = [entry for entry in every if environment in entry.environments]
            # Only the cache: Django's database cache.
            self.assertEqual(given, [adapters.CACHE])
            for entry in given:
                with self.subTest(environment=environment, adapter=entry.name):
                    self.assertFalse(entry.sample)
                    self.assertEqual(entry.gives, ())
                    for text in _strings({**entry.settings, **entry.always}):
                        self.assertNotIn("glow_server.samples", text)
                        self.assertNotIn("fixture", text.lower())
                        self.assertNotIn(text, adapters.SAMPLES)
                        for backend in adapters.IN_PROCESS_BACKENDS:
                            self.assertNotIn(f".{backend}.", text)

    def test_no_entry_names_an_in_process_backend_in_any_environment(self) -> None:
        adapters = self.adapters
        every = [
            *(entry for entries in adapters.FEATURE_ADAPTERS.values() for entry in entries),
            adapters.CACHE,
        ]
        for entry in every:
            for text in _strings({**entry.settings, **entry.always}):
                with self.subTest(adapter=entry.name, text=text):
                    for backend in adapters.IN_PROCESS_BACKENDS:
                        self.assertNotIn(f"django.core.cache.backends.{backend}", text)
                        self.assertNotIn(f"django.core.mail.backends.{backend}", text)

    def test_every_sample_entry_is_for_development_and_test_alone(self) -> None:
        adapters = self.adapters
        for feature, entries in adapters.FEATURE_ADAPTERS.items():
            for entry in entries:
                with self.subTest(feature=feature, adapter=entry.name):
                    named = _strings({**entry.settings, **entry.always})
                    is_sample = (
                        bool(set(entry.gives) & set(adapters.SAMPLES))
                        or any("glow_server.samples" in text for text in named)
                        or any("fixture" in text.lower() for text in named)
                        or entry.name == adapters.SAMPLE
                    )
                    self.assertEqual(entry.sample, is_sample)
                    if entry.sample:
                        self.assertEqual(entry.environments, frozenset({"development", "test"}))
                        self.assertTrue(entry.gives)
                        self.assertLessEqual(set(entry.gives), set(adapters.SAMPLES))

    def test_each_factory_the_table_names_gives_the_samples_its_entry_says(self) -> None:
        from tests.server_support import SecretsDirectory, good_environ, under_server_settings

        directory = SecretsDirectory()
        self.addCleanup(directory.close)
        seen = last_json(under_server_settings(FACTORIES, good_environ(directory)))
        adapters = self.adapters
        by_setting = {
            name: entry
            for entries in adapters.FEATURE_ADAPTERS.values()
            for entry in entries
            for name in entry.settings
        }
        self.assertEqual(
            set(seen),
            {
                "GLOW_CHAT_TEXT_READER",
                "GLOW_NOTIFICATIONS_TOKEN_STORE",
                "GLOW_NOTIFICATIONS_PUSH_TRANSPORT",
                "GLOW_PROFILES_MEDIA_PORTS",
                "GLOW_PROFILES_CHART_RESOLVER",
                "EMAIL_BACKEND",
            },
        )
        made = []
        for name, found in seen.items():
            with self.subTest(setting=name):
                self.assertLessEqual(set(found["gives"]), set(by_setting[name].gives))
                # One instance for the whole process, where the slice asks at each operation.
                self.assertIn(found["one"], (True, None))
                made.extend(found["gives"])
        # Between them the factories give every sample the entries name, but the compatibility
        # provider, which the discovery app makes from the case the table names.
        given = {
            name
            for entries in adapters.FEATURE_ADAPTERS.values()
            for e in entries
            for name in e.gives
        }
        self.assertEqual(
            given - set(made), {"glow_domain.compatibility.FixtureCompatibilityProvider"}
        )
        from glow_domain.compatibility import FixtureCase

        (compatibility,) = adapters.FEATURE_ADAPTERS["compatibility"]
        self.assertEqual(
            FixtureCase(compatibility.settings["GLOW_DISCOVERY_COMPATIBILITY_FIXTURE"]),
            FixtureCase.READY_SYNTHETIC,
        )

    def test_a_factory_refuses_outside_development_and_test_whoever_names_it(self) -> None:
        # The table refuses first; a factory named some other way is still its sample's guard's.
        code = (
            "import json\n"
            "from glow_server import samples\n"
            "from tests.sample_adapters import outcome\n"
            "print(json.dumps({name: outcome(getattr(samples, name)) for name in\n"
            "    ('chat_provider', 'token_store', 'push_transport', 'media_ports')}))\n"
        )
        for glow_env in REFUSED:
            with self.subTest(glow_env=glow_env):
                for name, happened in last_json(child(code, glow_env)).items():
                    self.assertEqual(happened, f"SampleRefused: {MESSAGE}", name)

    def test_a_server_with_its_features_off_makes_no_sample(self) -> None:
        from tests.server_support import SecretsDirectory, good_environ, run_python

        directory = SecretsDirectory()
        self.addCleanup(directory.close)
        environ = good_environ(
            directory,
            GLOW_FEATURE_MEDIA=None,
            GLOW_FEATURE_CHAT=None,
            GLOW_FEATURE_PUSH=None,
            GLOW_FEATURE_COMPATIBILITY="false",
            GLOW_COMPATIBILITY_PROVIDER="disabled",
        )
        seen = last_json(run_python(FEATURES_OFF, environ))
        self.assertEqual(seen["off"], ["compatibility", "media", "chat", "push"])
        self.assertEqual(seen["statuses"], [200, 401])
        self.assertEqual(seen["calls"], 0)
        self.assertEqual(seen["alive"], [])
        self.assertEqual(seen["made"], [])

    def test_only_the_composed_server_names_the_identity_settings_mail_and_cache(self) -> None:
        # What a caller names itself (A1's review, R2): the two arguments of the identity
        # fragment's ``settings``. No module of ``services/api``'s packages passes either but the
        # composed server's settings, which take both from the table.
        passing = set()
        for path in [*API_ROOT.glob("glow_*/**/*.py"), API_ROOT / "manage.py"]:
            for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
                if isinstance(node, ast.Call):
                    for keyword in node.keywords:
                        if keyword.arg in ("email_backend", "caches"):
                            passing.add(
                                (
                                    str(path.relative_to(API_ROOT)),
                                    keyword.arg,
                                    ast.unparse(keyword.value),
                                )
                            )
        self.assertEqual(
            passing,
            {
                ("glow_server/settings.py", "email_backend", "_adapters.pop('EMAIL_BACKEND')"),
                ("glow_server/settings.py", "caches", "_adapters.pop('CACHES')"),
            },
        )
        # And the server's settings name no backend themselves: no string of the module is one.
        source = (API_ROOT / "glow_server" / "settings.py").read_text(encoding="utf-8")
        for node in ast.walk(ast.parse(source)):
            if isinstance(node, ast.Constant) and isinstance(node.value, str):
                self.assertNotIn("django.core.mail.backends", node.value)
                self.assertNotIn("django.core.cache.backends", node.value)
                self.assertNotIn("glow_server.samples", node.value)


class ServedRuntimeTests(unittest.TestCase):
    def test_the_served_runtime_names_no_media_port_and_installs_no_slice(self) -> None:
        seen: Any = last_json(
            run_python(
                "import json, sys\n"
                "import django\n"
                "django.setup()\n"
                "import glow_api.urls, glow_api.wsgi\n"
                "from django.conf import settings\n"
                "print(json.dumps({\n"
                "    'ports': getattr(settings, 'GLOW_PROFILES_MEDIA_PORTS', None),\n"
                "    'installed': list(settings.INSTALLED_APPS),\n"
                f"    'slices': sorted(n for n in sys.modules if n.split('.')[0] in {SLICES!r}),\n"
                "    'samples': sorted(n for n in sys.modules if n.startswith('glow_domain')\n"
                "                      and 'fixture' in n),\n"
                "}))\n"
            )
        )
        self.assertIsNone(seen["ports"])
        self.assertEqual(seen["installed"], ["rest_framework"])
        self.assertEqual(seen["slices"], [])
        self.assertEqual(seen["samples"], [])
        for path in sorted((API_ROOT / "glow_api").glob("*.py")):
            with self.subTest(module=path.name):
                self.assertNotIn("MEDIA_PORTS", path.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
