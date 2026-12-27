"""One SDK under test (P06.2 Stage B2; DM-16 2.2), one resolved set (P06.2 Stage B2-C1;
DM-17 5.1).

The conformance run executes the Stream adapter on the harness's installed SDK, so the API's
development lock must resolve every package it shares with the harness's ``requirements.lock``
to the same version with the same set of hashes; otherwise the live run vouches for a
different build than the API pins. Stage B2 held ``getstream``, ``httpx`` and ``pyjwt`` (the
token signer used it directly; SV4 A1 retired the signer, and since then no module of the app
imports it: allauth does) to that and only reported the other shared packages, nine of which
had resolved later (``python-dateutil`` a major version later). Since B2-C1 the development
lock is regenerated with the harness's lock as a constraint, and this test holds every shared
package to it, each as a subtest; ``tzdata`` left the development lock in that regeneration,
since only ``python-dateutil`` 3.0.0 required it and 2.9.0.post0 does not. The files are only
read.

SV1 (the identity slice; its brief's D12, DM-45 item 8) adds ``django-allauth[headless]`` to the
development scope only. Its new packages are exactly ``django-allauth``, ``cryptography`` and
what ``cryptography`` requires on CPython 3.14 (``cffi``, which requires ``pycparser``); PyJWT
stays at 2.15.0. P11 moves the pins to the runtime scope when it wires sign-in.

SV5 A2 (its brief's D6; DM-107) adds a third lock, ``requirements-server.lock``: what the composed
server's own process runs on. It is the runtime lock's packages with allauth headless, PyJWT and
the PostgreSQL driver, and it brings no package new to the repository: every package in it is held
here to the version and hashes another lock already pins. The image still installs
``requirements.lock``, which does not change.
"""

import json
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
API_DEV_LOCK = ROOT / "services" / "api" / "requirements-dev.lock"
API_DEV_IN = ROOT / "services" / "api" / "requirements-dev.in"
API_RUNTIME_LOCK = ROOT / "services" / "api" / "requirements.lock"
HARNESS_LOCK = ROOT / "proofs" / "stream-chat" / "requirements.lock"
# The SDK, its HTTP client and the JWT library: the shared packages Stage B2 named; every
# other shared package is held the same way since B2-C1.
SHARED = ("getstream", "httpx", "pyjwt")
PINS = {"getstream": "6.1.0", "pyjwt": "2.15.0"}
# SV1's pins, at the versions read on PyPI on 9 November 2026, and why each is in the lock.
SV1_PINS = {
    "django-allauth": "65.21.1",
    "cryptography": "50.0.2",
    "cffi": "2.1.1",
    "pycparser": "3.12",
    "pyjwt": "2.15.0",
}
SV1_VIA = {
    "django-allauth": {"-r requirements-dev.in"},
    "cryptography": {"pyjwt"},
    "cffi": {"cryptography"},
    "pycparser": {"cffi"},
}

# SV5 A2: the third lock, and the locks whose pins it takes.
API_RUNTIME_IN = ROOT / "services" / "api" / "requirements.in"
API_SERVER_LOCK = ROOT / "services" / "api" / "requirements-server.lock"
API_SERVER_IN = ROOT / "services" / "api" / "requirements-server.in"
PROOF_LOCK = ROOT / "proofs" / "postgres-ordering" / "requirements.lock"
INVENTORY = ROOT / "services" / "api" / "dependency-inventory.json"
# Every package of the server lock, and the lock that pinned it before SV5.
SERVER_PACKAGES = {
    "asgiref": API_RUNTIME_LOCK,
    "django": API_RUNTIME_LOCK,
    "djangorestframework": API_RUNTIME_LOCK,
    "gunicorn": API_RUNTIME_LOCK,
    "sqlparse": API_RUNTIME_LOCK,
    "django-allauth": API_DEV_LOCK,
    "pyjwt": API_DEV_LOCK,
    "cryptography": API_DEV_LOCK,
    "cffi": API_DEV_LOCK,
    "pycparser": API_DEV_LOCK,
    # The driver is in no lock of the API's but this one: the proof pinned it first.
    "psycopg": PROOF_LOCK,
    "psycopg-binary": PROOF_LOCK,
}
SERVER_INPUT = (
    "-r requirements.in",
    "django-allauth[headless]==65.21.1",
    "pyjwt==2.15.0",
    "psycopg[binary]==3.3.6",
)

Resolved = dict[str, tuple[str, frozenset[str]]]


def resolved(lock: Path) -> Resolved:
    """Each package of a uv ``--generate-hashes`` lock: its version and its hashes."""
    packages: Resolved = {}
    name = version = None
    hashes: set[str] = set()
    for raw in lock.read_text(encoding="utf-8").splitlines():
        line = raw.strip().rstrip("\\").strip()
        pinned = re.fullmatch(r"([A-Za-z0-9_.-]+)==(\S+)", line)
        if pinned:
            if name is not None:
                packages[name] = (str(version), frozenset(hashes))
            name, version, hashes = (
                pinned.group(1).lower().replace("_", "-"),
                pinned.group(2),
                set(),
            )
        elif line.startswith("--hash=") and name is not None:
            hashes.add(line.removeprefix("--hash="))
    if name is not None:
        packages[name] = (str(version), frozenset(hashes))
    return packages


def required_by(lock: Path) -> dict[str, set[str]]:
    """Each package of a uv lock: the requirements its ``# via`` lines name."""
    via: dict[str, set[str]] = {}
    name = None
    reading = False
    for raw in lock.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        pinned = re.fullmatch(r"([A-Za-z0-9_.-]+)==(\S+?)(?: \\)?", line)
        if pinned:
            name, reading = pinned.group(1).lower().replace("_", "-"), False
            via[name] = set()
        elif name and line.startswith("# via"):
            reading = True
            rest = line.removeprefix("# via").strip()
            if rest:
                via[name].add(rest)
        elif name and reading and line.startswith("#   "):
            via[name].add(line.removeprefix("#").strip())
        elif not line.startswith("#"):
            reading = False
    return via


def shared_packages() -> list[str]:
    """Every package both locks resolve."""
    return sorted(set(resolved(API_DEV_LOCK)) & set(resolved(HARNESS_LOCK)))


class DependencyPinTests(unittest.TestCase):
    def test_every_package_the_two_locks_share_matches_the_harness(self) -> None:
        api, harness = resolved(API_DEV_LOCK), resolved(HARNESS_LOCK)
        shared = shared_packages()
        for name in SHARED:
            self.assertIn(name, shared, f"{name} is not in both locks")
        # The SDK's whole resolved set is shared (about 30 packages); a shrunken intersection
        # would mean a lock lost its packages, not that they agree.
        self.assertGreaterEqual(len(shared), 25, shared)
        for name in shared:
            with self.subTest(package=name):
                self.assertEqual(api[name][0], harness[name][0], "version")
                self.assertTrue(api[name][1], "no hashes")
                self.assertEqual(api[name][1], harness[name][1], "hashes")

    def test_the_pins_are_exact_and_in_the_development_scope_only(self) -> None:
        text = API_DEV_IN.read_text(encoding="utf-8")
        for name, version in PINS.items():
            self.assertRegex(text, rf"(?m)^{name}=={re.escape(version)}$")
        runtime = resolved(API_RUNTIME_LOCK)
        for name in SHARED:
            self.assertNotIn(name, runtime, f"{name} must stay out of the runtime lock (P11)")
        self.assertEqual(resolved(API_DEV_LOCK)["getstream"][0], PINS["getstream"])

    def test_sv1_pins_allauth_headless_in_the_development_scope_only(self) -> None:
        text = API_DEV_IN.read_text(encoding="utf-8")
        self.assertRegex(text, r"(?m)^django-allauth\[headless\]==65\.21\.1$")
        dev, runtime = resolved(API_DEV_LOCK), resolved(API_RUNTIME_LOCK)
        for name, version in SV1_PINS.items():
            with self.subTest(package=name):
                self.assertEqual(dev[name][0], version)
                self.assertTrue(dev[name][1], "no hashes")
                self.assertNotIn(name, runtime, f"{name} stays out of the runtime lock (P11)")

    def test_sv1_adds_only_allauths_chain(self) -> None:
        # D12: each new package is in the lock only through allauth's headless extra.
        via = required_by(API_DEV_LOCK)
        for name, expected in SV1_VIA.items():
            with self.subTest(package=name):
                self.assertEqual(via[name], expected)
        self.assertIn("django-allauth", via["pyjwt"])


class ServerLockTests(unittest.TestCase):
    """SV5 A2 (its brief's D6): the composed server's own lock."""

    def test_it_holds_exactly_the_packages_named_and_none_new_to_the_repository(self) -> None:
        self.assertEqual(set(resolved(API_SERVER_LOCK)), set(SERVER_PACKAGES))

    def test_every_package_is_at_the_version_and_hashes_already_pinned(self) -> None:
        server = resolved(API_SERVER_LOCK)
        every = {lock: resolved(lock) for lock in (API_RUNTIME_LOCK, API_DEV_LOCK, PROOF_LOCK)}
        for name, first in SERVER_PACKAGES.items():
            with self.subTest(package=name):
                version, hashes = server[name]
                self.assertTrue(hashes, "no hashes")
                self.assertEqual((version, hashes), every[first][name])
                # And as every other lock that has the package pins it.
                held = [lock for lock, packages in every.items() if name in packages]
                self.assertIn(first, held)
                for lock in held:
                    self.assertEqual((version, hashes), every[lock][name], lock.name)

    def test_it_is_the_runtime_lock_and_three_requirements_more(self) -> None:
        runtime, server = resolved(API_RUNTIME_LOCK), resolved(API_SERVER_LOCK)
        for name, pin in runtime.items():
            with self.subTest(package=name):
                self.assertEqual(server[name], pin)
        lines = tuple(
            line
            for line in API_SERVER_IN.read_text(encoding="utf-8").splitlines()
            if line and not line.startswith("#")
        )
        self.assertEqual(lines, SERVER_INPUT)
        # Each added package is there for one of the three, or for what one of them requires.
        via = required_by(API_SERVER_LOCK)
        self.assertIn("-r requirements-server.in", via["django-allauth"])
        self.assertIn("-r requirements-server.in", via["pyjwt"])
        self.assertIn("-r requirements-server.in", via["psycopg"])
        self.assertIn("psycopg", via["psycopg-binary"])
        # psycopg asks for typing-extensions only below Python 3.13, nothing else here does (M10).
        self.assertNotIn("typing-extensions", via)
        self.assertIn("pyjwt", via["cryptography"])
        self.assertIn("cryptography", via["cffi"])
        self.assertIn("cffi", via["pycparser"])

    def test_the_runtime_and_development_locks_do_not_take_the_driver(self) -> None:
        for lock in (API_RUNTIME_LOCK, API_DEV_LOCK):
            with self.subTest(lock=lock.name):
                packages = resolved(lock)
                self.assertNotIn("psycopg", packages)
                self.assertNotIn("psycopg-binary", packages)
        # The runtime's input is unchanged by SV5: the server's input only refers to it.
        runtime_input = API_RUNTIME_IN.read_text(encoding="utf-8")
        for word in ("allauth", "pyjwt", "psycopg"):
            self.assertNotIn(word, runtime_input.lower())

    def test_the_inventory_records_the_lock_and_the_drivers_licence(self) -> None:
        inventory = json.loads(INVENTORY.read_text(encoding="utf-8"))
        # The interpreter that its metadata was read on is the pinned one (M10).
        pinned = (ROOT / "services" / "api" / ".python-version").read_text(encoding="utf-8")
        self.assertEqual(inventory["python"], pinned.strip())
        recorded = {
            package["name"].lower().replace("_", "-"): package for package in inventory["packages"]
        }
        server, runtime = resolved(API_SERVER_LOCK), resolved(API_RUNTIME_LOCK)
        for name, (version, _) in server.items():
            with self.subTest(package=name):
                self.assertEqual(recorded[name]["version"], version)
                self.assertEqual(
                    recorded[name]["scope"], "runtime" if name in runtime else "server"
                )
        # No other package is recorded in the server's scope, and the scope is explained.
        self.assertEqual(
            {name for name, package in recorded.items() if package["scope"] == "server"},
            set(server) - set(runtime),
        )
        self.assertEqual(set(inventory["scopes"]), {"runtime", "server", "development"})
        # psycopg and its binary package: LGPL-3.0-only by their own metadata, and said so.
        for name in ("psycopg", "psycopg-binary"):
            with self.subTest(package=name):
                self.assertEqual(recorded[name]["license_expression"], "LGPL-3.0-only")
                self.assertIn("LGPL-3.0-only", recorded[name]["note"])
                self.assertIn("unmodified", recorded[name]["note"])
        self.assertEqual(
            [name for name, package in recorded.items() if "LGPL" in json.dumps(package)],
            ["psycopg", "psycopg-binary"],
        )


if __name__ == "__main__":
    unittest.main()
