"""SV5 A2 (its brief's D7; M09's C-13; DM-107's AT6): the shared cache for allauth's limits.

No database here: the key function, the cache as Django builds it from the server's settings, and
the migration's two statements, held to the source of Django's own ``createcachetable`` at the
pinned release. The composed suite shows the rest on a database (``proofs/postgres-ordering``):
the table as that command would make it, a count shared by two server processes, a live count
kept with more than 300 live rows beside it, and no address in any stored key.
"""

from __future__ import annotations

import hashlib
import hmac
import importlib
import inspect
import unittest
from pathlib import Path

from django.test import SimpleTestCase, override_settings

from glow_server import adapters, cache

KEY = "synthetic-secret-key-for-the-cache-tests-0123456789abcdef"
# allauth's own keys, as 65.21.1 writes them: the caller's address in clear, and an unkeyed
# digest of the email address typed (by Glow's adapter, of that address alone; SV5 A2-C1).
ADDRESS = "203.0.113.9"
EMAIL_DIGEST = hashlib.sha256(b"someone@example.invalid").hexdigest()
ALLAUTH_KEYS = (
    f"allauth:rl:allauth.account:login:30/60/ip:ip:{ADDRESS}",
    f"allauth:rl:allauth.account:login_failed:10/60/ip:ip:{ADDRESS}",
    f"allauth:rl:allauth.account:login_failed:5/300.0/key:{EMAIL_DIGEST}",
    f"allauth:rl:allauth.account:login_failed:5/300.0/key:{EMAIL_DIGEST}:lock",
)
# One sign-in attempt, counted by allauth's own limiter under the server's own settings, over a
# stand-in for the cache that keeps the name of every key it is given.
KEYS_WRITTEN = """
import json
from unittest import mock
from django.test import RequestFactory
from allauth.account.adapter import get_adapter
from allauth.core.internal import ratelimit

class Recorder:
    def __init__(self):
        self.keys = set()
    def add(self, key, value, timeout=None):
        self.keys.add(key)
        return True
    def set(self, key, value, timeout=None):
        self.keys.add(key)
    def get(self, key, default=None):
        return default
    def delete(self, key):
        return True

request = RequestFactory().post(
    "/_allauth/app/v1/auth/login", headers={"Host": "127.0.0.1:8443"}, REMOTE_ADDR="203.0.113.9")
recorder = Recorder()
with mock.patch.object(ratelimit, "cache", recorder):
    assert ratelimit.consume(request, app="allauth.account", action="login")
    get_adapter().pre_authenticate(request, email="Someone@example.invalid", password="x")
print(json.dumps(sorted(recorder.keys)))
"""
# Django 5.2.17's command and backend, as the locks install them. A change of either is read
# again before these digests move: the migration is written to be what the command makes.
CREATECACHETABLE_SHA256 = "6dd29fc5fb5f7e3a0a4204897c2049460542c3386a9d49fcf0cbc030f3538adb"
DATABASE_CACHE_SHA256 = "8ebce0cd54b4c2ca3c5d5f415eabb364f4671ccd1dfa520e9ecfdebea3d8cff2"


def digest_of(module: str) -> str:
    source = Path(inspect.getfile(importlib.import_module(module))).read_bytes()
    return hashlib.sha256(source).hexdigest()


class KeyFunctionTests(SimpleTestCase):
    databases: set[str] = set()

    @override_settings(SECRET_KEY=KEY)
    def test_the_stored_key_is_a_keyed_digest_of_the_whole_key(self) -> None:
        for key in ALLAUTH_KEYS:
            with self.subTest(key=key[:40]):
                stored = cache.keyed_key(key, "", 1)
                self.assertRegex(stored, r"^[0-9a-f]{64}$")
                expected = hmac.new(
                    KEY.encode(), cache.LABEL + b"\x00" + f":1:{key}".encode(), hashlib.sha256
                ).hexdigest()
                self.assertEqual(stored, expected)
                # Neither the address nor the email's digest reaches the table.
                self.assertNotIn(ADDRESS, stored)
                self.assertNotIn(EMAIL_DIGEST, stored)
                self.assertNotIn("allauth", stored)
        self.assertEqual(len({cache.keyed_key(key, "", 1) for key in ALLAUTH_KEYS}), 4)

    def test_the_sample_keys_are_the_ones_allauth_writes_for_a_sign_in(self) -> None:
        from tests import server_support

        directory = server_support.SecretsDirectory()
        self.addCleanup(directory.close)
        result = server_support.under_server_settings(
            KEYS_WRITTEN, server_support.good_environ(directory)
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        # Three counts, each with its lock; the samples hold the three and one of the locks.
        counts = ALLAUTH_KEYS[:3]
        self.assertEqual(
            server_support.last_json(result),
            sorted([*counts, *(f"{key}:lock" for key in counts)]),
        )
        self.assertEqual(ALLAUTH_KEYS[3], f"{counts[2]}:lock")

    @override_settings(SECRET_KEY=KEY)
    def test_the_key_the_prefix_and_the_version_each_change_it(self) -> None:
        base = cache.keyed_key("k", "", 1)
        self.assertEqual(base, cache.keyed_key("k", "", 1))
        self.assertNotEqual(base, cache.keyed_key("k2", "", 1))
        self.assertNotEqual(base, cache.keyed_key("k", "p", 1))
        self.assertNotEqual(base, cache.keyed_key("k", "", 2))
        # The parts cannot be moved from one to the next.
        self.assertNotEqual(cache.keyed_key("b:c", "a", 1), cache.keyed_key("c", "a:b", 1))

    def test_it_is_keyed_with_the_secret_key(self) -> None:
        with override_settings(SECRET_KEY=KEY):
            one = cache.keyed_key(ALLAUTH_KEYS[0], "", 1)
        with override_settings(SECRET_KEY=KEY + "x"):
            other = cache.keyed_key(ALLAUTH_KEYS[0], "", 1)
        self.assertNotEqual(one, other)
        # Not the plain key, and not an unkeyed digest of it.
        plain = f":1:{ALLAUTH_KEYS[0]}"
        self.assertNotEqual(one, hashlib.sha256(plain.encode()).hexdigest())
        self.assertNotEqual(one, plain)


class CacheSettingsTests(SimpleTestCase):
    databases: set[str] = set()

    def settings_of_the_table(self) -> dict[str, object]:
        (default,) = adapters.CACHE.settings["CACHES"].values()
        return dict(default)

    def test_the_table_gives_djangos_database_cache_in_every_environment(self) -> None:
        settings = self.settings_of_the_table()
        self.assertEqual(settings["BACKEND"], "django.core.cache.backends.db.DatabaseCache")
        self.assertEqual(settings["LOCATION"], "glow_server_cache")
        self.assertEqual(adapters.CACHE.environments, adapters.EVERY_ENVIRONMENT)
        self.assertFalse(adapters.CACHE.sample)
        for backend in adapters.IN_PROCESS_BACKENDS:
            self.assertNotIn(backend, str(settings["BACKEND"]))

    def test_django_builds_it_with_the_raised_cap_and_the_keyed_key(self) -> None:
        from django.core.cache.backends.db import DatabaseCache

        settings = self.settings_of_the_table()
        built = DatabaseCache(settings["LOCATION"], settings)
        self.assertEqual(built._table, "glow_server_cache")
        # Django's default is 300, at which a caller with a few addresses could clear a count.
        self.assertEqual(built._max_entries, 1_000_000)
        self.assertGreater(built._max_entries, 300 * 1000)
        self.assertEqual(DatabaseCache("t", {})._max_entries, 300)
        # Expired rows first, then a third of the rest: Django's own cull, unchanged.
        self.assertEqual(built._cull_frequency, 3)
        self.assertIs(built.key_func, cache.keyed_key)
        with override_settings(SECRET_KEY=KEY):
            stored = built.make_key(ALLAUTH_KEYS[0])
        self.assertRegex(stored, r"^[0-9a-f]{64}$")
        self.assertNotIn(ADDRESS, stored)


class MigrationTests(unittest.TestCase):
    def migration(self) -> object:
        return importlib.import_module("glow_server.migrations.0001_shared_cache")

    def test_the_statements_are_createcachetables_for_postgresql(self) -> None:
        migration = self.migration()
        self.assertEqual(migration.TABLE, adapters.CACHE_TABLE)  # type: ignore[attr-defined]
        self.assertEqual(
            migration.CREATE_TABLE,  # type: ignore[attr-defined]
            'CREATE TABLE "glow_server_cache" (\n'
            '    "cache_key" varchar(255) NOT NULL PRIMARY KEY,\n'
            '    "value" text NOT NULL,\n'
            '    "expires" timestamp with time zone NOT NULL\n'
            ");",
        )
        self.assertEqual(
            migration.CREATE_INDEX,  # type: ignore[attr-defined]
            'CREATE INDEX "glow_server_cache_expires" ON "glow_server_cache" ("expires");',
        )

    def test_the_migration_runs_those_two_statements_and_nothing_else(self) -> None:
        from django.db import migrations

        migration = self.migration()
        (operation,) = migration.Migration.operations  # type: ignore[attr-defined]
        self.assertIsInstance(operation, migrations.RunSQL)
        self.assertEqual(
            operation.sql,
            [migration.CREATE_TABLE, migration.CREATE_INDEX],  # type: ignore[attr-defined]
        )
        self.assertEqual(operation.reverse_sql, ['DROP TABLE "glow_server_cache";'])
        self.assertEqual(migration.Migration.dependencies, [])  # type: ignore[attr-defined]
        # It is this package's only migration, and no model of the app stands beside it.
        from tests.server_support import API_ROOT

        names = sorted(p.name for p in (API_ROOT / "glow_server" / "migrations").glob("*.py"))
        self.assertEqual(names, ["0001_shared_cache.py", "__init__.py"])
        self.assertFalse((API_ROOT / "glow_server" / "models.py").exists())

    def test_djangos_command_and_backend_are_the_ones_that_were_read(self) -> None:
        self.assertEqual(
            digest_of("django.core.management.commands.createcachetable"), CREATECACHETABLE_SHA256
        )
        self.assertEqual(digest_of("django.core.cache.backends.db"), DATABASE_CACHE_SHA256)

    def test_the_commands_own_source_makes_these_columns(self) -> None:
        # The three fields the command declares, read from its source, are the three columns of
        # the migration's statement, in order, with the one index it adds.
        command = Path(
            inspect.getfile(
                importlib.import_module("django.core.management.commands.createcachetable")
            )
        ).read_text(encoding="utf-8")
        for line in (
            'name="cache_key", max_length=255, unique=True, primary_key=True',
            'models.TextField(name="value"),',
            'models.DateTimeField(name="expires", db_index=True),',
            '"CREATE %sINDEX %s ON %s (%s);"',
            'qn("%s_%s" % (tablename, f.name)),',
        ):
            with self.subTest(line=line):
                self.assertIn(line, command)
        statement = self.migration().CREATE_TABLE  # type: ignore[attr-defined]
        columns = [line.split()[0].strip('"') for line in statement.splitlines()[1:-1]]
        self.assertEqual(columns, ["cache_key", "value", "expires"])


if __name__ == "__main__":
    unittest.main()
