"""The profile suite's offline checks (SV2 Stage A; its brief's D12 and acceptance check 12).

No database: the profile settings' refusals and values; the job's secret check of the suite's
output and the upload gate; the workflow's SV2 steps; the case plan; the schema check against the
shared corpus; the value ledger; and the commands' refusals of each other's settings. The cases
themselves run in their own suite's job, "Database proof checks (profile)", on its own disposable
database.
"""

from __future__ import annotations

import ast
import contextlib
import hashlib
import importlib
import io
import json
import os
import re
import secrets
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from typing import Any
from unittest import mock

from cryptography.hazmat.primitives.asymmetric import rsa

from glow_ordering_proof import __main__ as commands
from glow_ordering_proof import (
    environment,
    identity_environment,
    profile_cases,
    profile_scan,
    profile_support,
    schema_check,
    starting_cases,
)
from glow_ordering_proof.profile_support import ObservedObjects, ValueLedger, synthetic_png
from tests.fakes import FakeConnection
from tests.test_identity_offline import (
    KeyFiles,
    credentials_prelude,
    job_databases,
    job_secret_files,
    pem,
    script_lines,
    workflow_job,
    workflow_step,
    writers,
)

REPO_ROOT = Path(__file__).resolve().parents[3]
API_ROOT = REPO_ROOT / "services" / "api"
PROOF_ROOT = REPO_ROOT / "proofs" / "postgres-ordering"
PROFILE_SETTINGS = "glow_ordering_proof.profile_settings"
JOB = "database-profile"  # the profile suite's own job (SV4 A0)


GOOD = {
    environment.HOST: "127.0.0.1",
    environment.PORT: "5433",
    environment.NAME: "glow_profile_proof",
    environment.USER: "glow_proof",
    environment.PASSFILE: "/tmp/example/passfile",
    environment.MARKER: secrets.token_hex(16),
    "PATH": "/x",
    "HOME": "/h",
    "LANG": "C.UTF-8",
    # The SV5 brief's D4: the identity fragment's sample defaults need the process's own name.
    "GLOW_ENV": "test",
}


class ProfileSettingsModuleTests(unittest.TestCase):
    """The profile settings refuse at import, as the proof's settings do, and then take SV1's
    fragment, SV2's app and the suite's own two keys from their files."""

    def setUp(self) -> None:
        self.files = KeyFiles()

    def tearDown(self) -> None:
        self.files.close()

    def import_settings(self, environ: dict[str, str]) -> Any:
        saved = dict(os.environ)
        sys.modules.pop(PROFILE_SETTINGS, None)
        try:
            os.environ.clear()
            os.environ.update(environ)
            return importlib.import_module(PROFILE_SETTINGS)
        finally:
            os.environ.clear()
            os.environ.update(saved)
            sys.modules.pop(PROFILE_SETTINGS, None)

    def test_the_settings_load_with_the_proof_variables_and_the_key_files(self) -> None:
        settings = self.import_settings({**GOOD, **self.files.environ()})
        self.assertEqual(settings.SECRET_KEY, self.files.secret_key)
        self.assertEqual(settings.HEADLESS_JWT_PRIVATE_KEY, self.files.jwt_key)
        self.assertEqual(settings.INSTALLED_APPS[-1], "glow_ordering_proof.apps.ProofConfig")
        for app in (
            "allauth.account",
            "allauth.headless",
            "glow_identity.apps.IdentityConfig",
            "glow_persistence.apps.PersistenceDesignConfig",
            "glow_profiles.apps.ProfilesConfig",
        ):
            self.assertIn(app, settings.INSTALLED_APPS)
        self.assertEqual(settings.ROOT_URLCONF, "glow_ordering_proof.profile_urls")
        database = settings.DATABASES["default"]
        # Two helpers refuse a transaction the caller opened (glow_chat's and SV1's).
        self.assertIs(database["ATOMIC_REQUESTS"], False)
        self.assertEqual(database["NAME"], "glow_profile_proof")
        self.assertNotIn("PASSWORD", database)
        from psycopg import IsolationLevel

        self.assertIs(database["OPTIONS"]["isolation_level"], IsolationLevel.READ_COMMITTED)
        self.assertEqual(settings.ALLOWED_HOSTS, ["testserver"])
        self.assertEqual(settings.LOGGING["root"], {"level": "DEBUG", "handlers": []})
        self.assertNotEqual(settings.SECRET_KEY, identity_environment.PLACEHOLDER_SECRET_KEY)

    def test_the_settings_refuse_what_the_proofs_settings_refuse(self) -> None:
        files = self.files.environ()
        with self.assertRaises(environment.RefusedEnvironment):
            self.import_settings({**GOOD, **files, "PGPASSWORD": "x"})
        with self.assertRaises(environment.RefusedEnvironment):
            self.import_settings({**GOOD, **files, "DATABASE_URL": "postgres://x"})
        with self.assertRaises(environment.RefusedEnvironment):
            self.import_settings({**GOOD, **files, "GEO_API_KEY": "x"})
        with self.assertRaises(environment.RefusedConnection):
            self.import_settings({**GOOD, **files, environment.HOST: "db.example.internal"})
        bad_marker = {**GOOD, **files}
        bad_marker[environment.MARKER] = "short"
        with self.assertRaises(environment.RefusedConnection):
            self.import_settings(bad_marker)

    def test_the_settings_refuse_a_missing_key_file(self) -> None:
        for name in identity_environment.IDENTITY_NAMES:
            with self.subTest(name=name):
                environ = {**GOOD, **self.files.environ()}
                del environ[name]
                with self.assertRaises(identity_environment.RefusedSecret):
                    self.import_settings(environ)

    def test_the_settings_never_import_the_api_settings(self) -> None:
        for name in ("profile_settings.py", "profile_urls.py"):
            path = REPO_ROOT / "proofs/postgres-ordering/glow_ordering_proof" / name
            imported: list[str] = []
            for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
                if isinstance(node, ast.Import):
                    imported.extend(alias.name for alias in node.names)
                elif isinstance(node, ast.ImportFrom) and node.module:
                    imported.append(node.module)
            for module in imported:
                with self.subTest(module=name, imported=module):
                    self.assertFalse(module.startswith("glow_api"), module)
                    self.assertNotIn("static_settings", module)


# The suite's own result lines, as ``profile_suite.run`` prints them.
SUITE_LINES = {
    "profile secret scan: clean": (
        "profile secret scan: clean (1040 secrets held; 0 found in 650 log records, 112 writes"
        " and the results JSON)"
    ),
    "profile value scan: clean": (
        "profile value scan: clean (133 member values held: coordinates, birth dates, times and"
        " places, own words, sensitive values, photo keys, references, credentials and bytes,"
        " digests of values left; 0 found in the same output)"
    ),
}


class ProfileJobDirectory:
    """A job directory as the profile job's credentials step writes it: every secret file it
    writes, read from the workflow (SV4 A0, D2), with synthetic values only."""

    def __init__(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.root = Path(self.directory.name)
        files = job_secret_files(JOB)
        keys = sorted(name for name in files if name.endswith(".pem"))
        self.values: dict[str, str] = {}
        for name in sorted(files - {profile_scan.PASSFILE, *keys}):
            self.values[name] = secrets.token_hex(24)
            self.write(name, self.values[name] + "\n")
        self.role_password = secrets.token_hex(24)
        self.write(
            profile_scan.PASSFILE,
            "".join(
                f"127.0.0.1:5433:{database}:glow_proof:{self.role_password}\n"
                for database in job_databases(JOB)
            ),
        )
        self.pem_lines: list[str] = []
        for name in keys:
            text = pem(rsa.generate_private_key(public_exponent=65537, key_size=2048))
            self.write(name, text)
            self.pem_lines.append(
                [line for line in text.splitlines() if not line.startswith("---")][3]
            )
        self.log = self.write("profile.log", "[profile] PASS a.case\n")
        self.results = self.root / "profile-results.json"
        self.results.write_text(json.dumps({"cases": [{"detail": "ok"}]}), encoding="utf-8")

    def write(self, name: str, text: str) -> Path:
        path = self.root / name
        path.write_text(text, encoding="ascii")
        path.chmod(0o600)
        return path

    def clean_log(self, extra: str = "", clean: tuple[str, ...] = profile_scan.SUITE_CLEAN) -> None:
        lines = "".join(f"{SUITE_LINES[line]}\n" for line in clean)
        self.write("profile.log", "[profile] PASS a.case\n" + extra + lines)

    def every_value(self) -> list[str]:
        return [*self.values.values(), self.role_password, *self.pem_lines]

    def run(self) -> tuple[int, str]:
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            status = profile_scan.main([str(self.root), str(self.log), str(self.results)])
        return status, out.getvalue()

    def close(self) -> None:
        self.directory.cleanup()


class ProfileScanTests(unittest.TestCase):
    """The job's check finds any of its own secrets in the profile suite's log or results JSON,
    requires both of the suite's own clean scans, and leaves nothing to upload after a refusal."""

    def setUp(self) -> None:
        self.job = ProfileJobDirectory()

    def tearDown(self) -> None:
        self.job.close()

    def assert_no_value_printed(self, printed: str) -> None:
        for value in self.job.every_value():
            self.assertNotIn(value, printed)

    def test_the_values_are_every_secret_file_of_the_job(self) -> None:
        # SV4 A0 (D2): the check lists every secret file its own job writes (its keys, its
        # marker, the decoy database's marker, the passwords), and no other.
        self.assertEqual(
            set(profile_scan.VALUE_FILES),
            {"profile-secret-key", "profile-marker", "identity-marker", "superuser-password"},
        )
        self.assertEqual(set(profile_scan.KEY_FILES), {"profile-jwt-key.pem"})
        self.assertEqual(
            {*profile_scan.VALUE_FILES, profile_scan.PASSFILE, *profile_scan.KEY_FILES},
            job_secret_files(JOB),
        )
        values = profile_scan.job_values(self.job.root)
        for value in self.job.every_value():
            self.assertIn(value, values)
        self.assertNotIn("", values)
        self.assertFalse(any(value.startswith("-----") for value in values))

    def test_clean_output_passes_and_keeps_the_json(self) -> None:
        self.job.clean_log()
        status, printed = self.job.run()
        self.assertEqual(status, profile_scan.PASSED, printed)
        self.assertTrue(self.job.results.exists())
        self.assertIn("found in the profile results JSON: 0", printed)

    def test_a_value_in_the_json_only_is_refused_and_the_json_removed(self) -> None:
        self.job.clean_log()
        for value in self.job.every_value():
            with self.subTest(value=len(value)):
                self.job.results.write_text(
                    json.dumps({"server": {"planted": value}}), encoding="utf-8"
                )
                status, printed = self.job.run()
                self.assertEqual(status, profile_scan.REFUSED)
                self.assertFalse(self.job.results.exists())
                # The role's password is in the passfile three times, so it counts three times.
                self.assertRegex(printed, r"found in the profile results JSON: [13]\n")
                self.assertIn("removed; nothing to upload", printed)
                self.assert_no_value_printed(printed)

    def test_a_value_escaped_by_json_is_found(self) -> None:
        self.job.clean_log()
        value = self.job.values["profile-marker"]
        escaped = "".join(f"\\u{ord(c):04x}" for c in value)
        self.job.results.write_text('{"detail": "' + escaped + '"}', encoding="utf-8")
        status, printed = self.job.run()
        self.assertEqual(status, profile_scan.REFUSED)
        self.assertFalse(self.job.results.exists())

    def test_a_value_in_the_log_is_refused_and_the_json_removed(self) -> None:
        self.job.clean_log(extra=self.job.values["profile-secret-key"] + "\n")
        status, printed = self.job.run()
        self.assertEqual(status, profile_scan.REFUSED)
        self.assertFalse(self.job.results.exists())
        self.assertIn("found in the profile suite's output: 1", printed)
        self.assert_no_value_printed(printed)

    def test_each_of_the_suites_clean_scans_is_required(self) -> None:
        for only in profile_scan.SUITE_CLEAN:
            with self.subTest(only=only):
                self.job.results.write_text("{}", encoding="utf-8")
                self.job.clean_log(clean=(only,))
                status, printed = self.job.run()
                self.assertEqual(status, profile_scan.REFUSED)
                self.assertFalse(self.job.results.exists())
                self.assertIn("reported clean: False", printed)

    def test_the_verdict_reads_the_suites_own_result_lines(self) -> None:
        # C2 (finding 15): "clean" anywhere else in the log is not the suite's verdict.
        found_secret = (
            "profile secret scan: FOUND (1040 secrets held; 1 found in 650 log records, 112"
            " writes and the results JSON)"
        )
        found_value = (
            "profile value scan: FOUND (133 member values held: coordinates, birth dates, times"
            " and places, own words, sensitive values, photo keys, references, credentials and"
            " bytes, digests of values left; 2 found in the same output)"
        )
        logs = {
            "a FOUND line, with clean words in a case's detail": (
                "[profile] PASS a.case: profile secret scan: clean, profile value scan: clean\n"
                + found_secret
                + "\n"
                + SUITE_LINES["profile value scan: clean"]
                + "\n"
            ),
            "a value FOUND line": SUITE_LINES["profile secret scan: clean"] + "\n" + found_value,
            "a clean line that found some": SUITE_LINES["profile secret scan: clean"].replace(
                "0 found", "3 found"
            )
            + "\n"
            + SUITE_LINES["profile value scan: clean"],
            "a clean line twice": "\n".join(
                (*SUITE_LINES.values(), SUITE_LINES["profile value scan: clean"])
            ),
            "a clean line not at a line's start": "x " + "\nx ".join(SUITE_LINES.values()),
        }
        for what, log in logs.items():
            with self.subTest(log=what):
                self.job.results.write_text("{}", encoding="utf-8")
                self.job.write("profile.log", "[profile] PASS a.case\n" + log + "\n")
                status, printed = self.job.run()
                self.assertEqual(status, profile_scan.REFUSED)
                self.assertIn("reported clean: False", printed)
                self.assertFalse(self.job.results.exists())

    def test_an_absent_json_is_nothing_to_upload(self) -> None:
        self.job.clean_log()
        self.job.results.unlink()
        status, printed = self.job.run()
        self.assertEqual(status, profile_scan.REFUSED)
        self.assertIn("absent: nothing to scan or upload", printed)

    def test_a_suite_that_held_or_read_nothing_is_refused(self) -> None:
        # SV2-L (DM-116, BC10), as the composed scan has it: a clean line about nothing shows
        # nothing.
        whole = "".join(f"{line}\n" for line in SUITE_LINES.values())
        for held in ("1040 secrets", "650 log records", "112 writes", "133 member values"):
            with self.subTest(nothing=held):
                self.assertEqual(whole.count(held), 1)
                self.job.results.write_text("{}", encoding="utf-8")
                none = f"0 {held.split(' ', 1)[1]}"
                self.job.write("profile.log", whole.replace(held, none))
                status, printed = self.job.run()
                self.assertEqual(status, profile_scan.REFUSED)
                self.assertIn("reported clean: False", printed)
                self.assertFalse(self.job.results.exists())
        self.job.results.write_text("{}", encoding="utf-8")
        self.job.write("profile.log", whole)
        self.assertEqual(self.job.run()[0], profile_scan.PASSED)

    def test_an_unreadable_secret_file_is_refused(self) -> None:
        for name in ("profile-secret-key", "profile-jwt-key.pem", profile_scan.PASSFILE):
            with self.subTest(name=name):
                job = ProfileJobDirectory()
                try:
                    job.clean_log()
                    (job.root / name).unlink()
                    status, printed = job.run()
                    self.assertEqual(status, profile_scan.REFUSED)
                    self.assertFalse(job.results.exists())
                    self.assertIn("could not run", printed)
                finally:
                    job.close()

    def test_the_module_imports_only_the_standard_library_and_the_identity_check(self) -> None:
        tree = ast.parse(Path(profile_scan.__file__).read_text(encoding="utf-8"))
        imported: set[str] = set()
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                imported.update(alias.name for alias in node.names)
            elif isinstance(node, ast.ImportFrom) and node.module:
                imported.add(node.module)
        self.assertLessEqual(
            imported,
            {
                "__future__",
                "collections.abc",
                "dataclasses",
                "pathlib",
                "re",
                "sys",
                "glow_ordering_proof.identity_scan",
            },
        )


class ProfileWorkflowTests(unittest.TestCase):
    """The profile suite's job's steps (Database proof checks (profile), since SV4 A0), read as
    the job runs them."""

    def test_the_credentials_step_makes_its_database_the_decoy_and_its_own_keys(self) -> None:
        step = workflow_step(JOB, "Generate the disposable database's credentials")
        for line in (
            'echo "::add-mask::$profile_marker"',
            'echo "::add-mask::$identity_marker"',
            'echo "::add-mask::$profile_secret_key"',
            'printf \'%s\\n\' "$profile_marker" > "$dir/profile-marker"',
            'printf \'%s\\n\' "$identity_marker" > "$dir/identity-marker"',
            'printf \'%s\\n\' "$profile_secret_key" > "$dir/profile-secret-key"',
            "python - \"$dir/profile-jwt-key.pem\" <<'PYTHON'",
        ):
            with self.subTest(line=line):
                self.assertIn(line, step)
        self.assertIn("CREATE DATABASE glow_profile_proof OWNER glow_proof;", step)
        self.assertIn("COMMENT ON DATABASE glow_profile_proof IS 'glow-ordering-proof:%s';", step)
        # AG1: the decoy, in this job's PostgreSQL, carries the identity database's name and a
        # marker of its own; the passfile names only the profile database.
        self.assertIn("CREATE DATABASE glow_identity_proof OWNER glow_proof;", step)
        self.assertIn("COMMENT ON DATABASE glow_identity_proof IS 'glow-ordering-proof:%s';", step)
        self.assertEqual(job_databases(JOB), ["glow_profile_proof"])
        self.assertIn('test "$profile_marker" != "$identity_marker"', step)
        # Each key is generated, never copied: one key per path, in a loop.
        self.assertEqual(step.count("for path in sys.argv[1:]:"), 1)
        # No other suite's key, marker or settings is in this job.
        job = "\n".join(workflow_job(JOB))
        for other in ("identity-secret-key", "identity-jwt-key.pem", "discovery", "wrong_marker"):
            with self.subTest(other=other):
                self.assertNotIn(other, job)
        # SV4 A0-C1 (the exact-head review's F2): every value, both passwords among them, is
        # masked once it is generated and before any line that can print or write.
        lines = script_lines(step.split("        run: |\n", 1)[1])
        self.assertEqual(lines[0], "set +x")
        values = [
            "superuser_password",
            "role_password",
            "profile_marker",
            "identity_marker",
            "profile_secret_key",
        ]
        events = credentials_prelude(step)
        self.assertEqual([name for kind, name in events if kind == "generated"], values)
        self.assertEqual([name for kind, name in events if kind == "masked"], values)
        for name in values:
            with self.subTest(name=name):
                self.assertLess(events.index(("generated", name)), events.index(("masked", name)))
                self.assertEqual(len(re.findall(rf"^ *{name}=", step, flags=re.MULTILINE)), 1)
        self.assertEqual(step.count("::add-mask::"), len(values))
        # SV4 A0-C1 (F1): the profile database's comment takes the profile marker, and the
        # decoy's the decoy's, in exactly this argument list; each marker file is written once,
        # from its own database's marker.
        role = (
            "printf \"CREATE ROLE glow_proof LOGIN PASSWORD '%s' NOSUPERUSER NOCREATEDB"
            " NOCREATEROLE;\\n"
            "CREATE DATABASE glow_profile_proof OWNER glow_proof;\\n"
            "COMMENT ON DATABASE glow_profile_proof IS 'glow-ordering-proof:%s';\\n"
            "CREATE DATABASE glow_identity_proof OWNER glow_proof;\\n"
            "COMMENT ON DATABASE glow_identity_proof IS 'glow-ordering-proof:%s';\\n\""
            ' "$role_password" "$profile_marker" "$identity_marker" > "$dir/create-role.sql"'
        )
        self.assertEqual(writers(step, "create-role.sql"), [role])
        distinct = (
            'test "$profile_marker" != "$identity_marker"'
            ' || { echo "the markers are not distinct; refusing"; exit 1; }'
        )
        self.assertLess(lines.index(distinct), lines.index(role))
        self.assertEqual(
            writers(step, "profile-marker"),
            ['printf \'%s\\n\' "$profile_marker" > "$dir/profile-marker"'],
        )
        self.assertEqual(
            writers(step, "identity-marker"),
            ['printf \'%s\\n\' "$identity_marker" > "$dir/identity-marker"'],
        )

    def test_the_migrations_step_refuses_the_decoys_marker_first(self) -> None:
        step = workflow_step(
            JOB, "SV2: show the profile database refuses the decoy database's marker"
        )
        # SV4 A0-C1 (the exact-head review's F1): the function reads the marker file it is named,
        # and the refused migrate is named the decoy's (identity-marker), before the profile
        # database's own.
        self.assertIn("        shell: bash\n", step)
        lines = script_lines(step)
        self.assertEqual(step.count("PROOF_DB_MARKER="), 1)
        self.assertIn(
            'PROOF_DB_PASSFILE="$DIR/passfile" PROOF_DB_MARKER="$(cat "$DIR/$1")" \\', lines
        )
        self.assertIn(
            "PROOF_DB_HOST=127.0.0.1 PROOF_DB_PORT=5433 PROOF_DB_NAME=glow_profile_proof"
            " PROOF_DB_USER=glow_proof \\",
            lines,
        )
        refused_line = (
            "profile identity-marker python -m django migrate --verbosity 1"
            ' > "$DIR/profile-wrong-marker.log" 2>&1'
        )
        migrate_line = "profile profile-marker python -m django migrate --verbosity 1"
        self.assertEqual(
            [line for line in lines if "python -m django migrate" in line],
            [refused_line, migrate_line],
        )
        # F2: the decoy's existence and distinctness, the counts and their comparison, the
        # refusal, and the step's failure, each a whole line, in order, before the migrations.
        sequence = [
            "docker exec \"$CONTAINER\" psql -X -q -At -F ' ' -v ON_ERROR_STOP=1 -U postgres"
            ' -d glow_profile_proof -c "$1"',
            'decoy=$(in_profile_db "SELECT count(*) FROM pg_catalog.pg_database WHERE datname ='
            " 'glow_identity_proof' AND starts_with(shobj_description(oid, 'pg_database'),"
            " 'glow-ordering-proof:')\")",
            'distinct=$(in_profile_db "SELECT shobj_description((SELECT oid FROM'
            " pg_catalog.pg_database WHERE datname = 'glow_identity_proof'), 'pg_database') IS"
            " DISTINCT FROM shobj_description((SELECT oid FROM pg_catalog.pg_database WHERE"
            " datname = 'glow_profile_proof'), 'pg_database')\")",
            'if [ "$decoy" != 1 ] || [ "$distinct" != t ]; then echo "FAIL: the decoy database'
            ' or its own marker is missing"; exit 1; fi',
            'in_profile_db "$per_schema" > "$DIR/profile-relations-before.txt"',
            'outside_before=$(in_profile_db "$outside_pg")',
            "set +e",
            refused_line,
            "status=$?",
            "set -e",
            'in_profile_db "$per_schema" > "$DIR/profile-relations-after.txt"',
            'outside_after=$(in_profile_db "$outside_pg")',
            "no_ledger=$(in_profile_db \"SELECT to_regclass('public.django_migrations') IS NULL\")",
            "refusal=$(grep -m 1 -F 'RefusedDatabase: refusing this database'"
            ' "$DIR/profile-wrong-marker.log" || true)',
            "fail=0",
            'if [ "$status" -eq 0 ]; then echo "FAIL: migrate with another database\'s marker'
            ' exited 0"; fail=1; fi',
            'if [ -n "$refusal" ]; then',
            'echo "FAIL: the refusal message is missing (diagnostics withheld)"; fail=1',
            'cmp -s "$DIR/profile-relations-before.txt" "$DIR/profile-relations-after.txt" \\',
            '|| { echo "FAIL: a schema\'s relation count changed"; fail=1; }',
            'if [ "$outside_before" != 0 ] || [ "$outside_after" != 0 ]; then',
            'echo "FAIL: a relation exists outside information_schema and the pg_ schemas"; fail=1',
            'if [ "$no_ledger" != t ]; then echo "FAIL: django_migrations exists"; fail=1; fi',
            'test "$fail" = 0',
            migrate_line,
            "profile profile-marker python -m django makemigrations --check --dry-run",
        ]
        self.assertEqual([line for line in sequence if line not in lines], [])
        at = [lines.index(line) for line in sequence]
        self.assertEqual(at, sorted(at))
        cmp = sequence.index('|| { echo "FAIL: a schema\'s relation count changed"; fail=1; }')
        self.assertEqual(at[cmp], at[cmp - 1] + 1)
        self.assertEqual(lines.count("set +e"), 1)
        self.assertEqual(lines.count("set -e"), 1)
        decoy = step.index("datname = 'glow_identity_proof'")
        before = step.index('in_profile_db "$per_schema" > "$DIR/profile-relations-before.txt"')
        refused = step.index("profile identity-marker python -m django migrate --verbosity 1")
        after = step.index('in_profile_db "$per_schema" > "$DIR/profile-relations-after.txt"')
        migrate = step.index("profile profile-marker python -m django migrate --verbosity 1")
        self.assertTrue(decoy < before < refused < after < migrate)
        for line in (
            "grep -m 1 -F 'RefusedDatabase: refusing this database'",
            'cmp -s "$DIR/profile-relations-before.txt" "$DIR/profile-relations-after.txt"',
            "SELECT to_regclass('public.django_migrations') IS NULL",
            "-U postgres -d glow_profile_proof",
            'test "$fail" = 0',
        ):
            with self.subTest(line=line):
                self.assertIn(line, step)
        self.assertLess(step.index('test "$fail" = 0'), migrate)
        self.assertIn(
            "profile profile-marker python -m django makemigrations --check --dry-run", step
        )
        self.assertIn('PROOF_IDENTITY_SECRET_KEY_FILE="$DIR/profile-secret-key"', step)
        self.assertIn('PROOF_IDENTITY_JWT_KEY_FILE="$DIR/profile-jwt-key.pem"', step)
        self.assertIn("DJANGO_SETTINGS_MODULE=glow_ordering_proof.profile_settings", step)

    def test_the_dbshell_step_requires_a_failed_exit_and_the_refusal(self) -> None:
        # SV4 A0-C1 (the exact-head review's F2): the dbshell step fails unless dbshell exits
        # non-zero with the marker's refusal, under the profile settings and the profile marker.
        step = workflow_step(JOB, "SV2: show that dbshell is refused")
        self.assertIn("        shell: bash\n", step)
        lines = script_lines(step)
        sequence = [
            "set +e",
            'env -i PATH="$PATH" HOME="$HOME" LANG=C.UTF-8 \\',
            "PROOF_DB_HOST=127.0.0.1 PROOF_DB_PORT=5433 PROOF_DB_NAME=glow_profile_proof"
            " PROOF_DB_USER=glow_proof \\",
            'PROOF_DB_PASSFILE="$DIR/passfile" PROOF_DB_MARKER="$(cat "$DIR/profile-marker")" \\',
            'PROOF_IDENTITY_SECRET_KEY_FILE="$DIR/profile-secret-key" \\',
            'PROOF_IDENTITY_JWT_KEY_FILE="$DIR/profile-jwt-key.pem" \\',
            "DJANGO_SETTINGS_MODULE=glow_ordering_proof.profile_settings \\",
            'python -m django dbshell < /dev/null > "$DIR/profile-dbshell.log" 2>&1',
            "status=$?",
            "set -e",
            "refusal=$(grep -m 1 -F 'RefusedDatabase: refusing dbshell'"
            ' "$DIR/profile-dbshell.log" || true)',
            'rm -f "$DIR/profile-dbshell.log"',
            'echo "profile dbshell exit status: $status"',
            'if [ "$status" -eq 0 ]; then echo "FAIL: dbshell exited 0"; exit 1; fi',
            'if [ -z "$refusal" ]; then echo "FAIL: the dbshell refusal is missing'
            ' (diagnostics withheld)"; exit 1; fi',
            'echo "refusal: $refusal"',
        ]
        self.assertEqual([line for line in sequence if line not in lines], [])
        at = [lines.index(line) for line in sequence]
        self.assertEqual(at, sorted(at))
        self.assertEqual(at[8], at[7] + 1)  # the exit status is the dbshell command's

    def test_the_suite_step_runs_the_check_and_sets_the_output_only_on_a_pass(self) -> None:
        step = workflow_step(JOB, "SV2: run the profile suite")
        self.assertIn("        id: profile\n", step)
        self.assertIn(
            'python -m glow_ordering_proof.profile_scan "$DIR" "$DIR/profile.log"'
            " .work/profile-results.json",
            step,
        )
        passed = step.index('if [ "$scan" -eq 0 ]; then')
        withheld = step.index("else", passed)
        output = step.index('echo "scan=passed" >> "$GITHUB_OUTPUT"')
        self.assertTrue(passed < output < withheld)
        self.assertEqual(step.count("scan=passed"), 1)
        self.assertIn('echo "profile phase: $((finished - started)) s', step)

    def test_after_a_failed_check_the_step_prints_counts_only(self) -> None:
        step = workflow_step(JOB, "SV2: run the profile suite")
        lines = step.splitlines()
        start = lines.index('          if [ "$scan" -eq 0 ]; then')
        withheld = lines.index("          else", start)
        end = lines.index("          fi", withheld)
        branch = "\n".join(line[10:] for line in lines[withheld + 1 : end])
        log = [
            "[profile] PASS settings.case (1, D2) 0.1 s: every launch default reads",
            "[profile] PASS other.case (5, D5) 0.2 s: a detail line",
            "[profile] FAIL failed.case (12) 0.3 s: FAILED: a reason",
            "[profile] cases: 2/3 passed in 0.6 s",
            "profile secret scan: FOUND (9 secrets held; 1 found in 3 log records)",
            "profile value scan: clean (4 member values held)",
            "PROFILE VERDICT: FAIL",
            "an unexpected line of output",
        ]
        with tempfile.TemporaryDirectory() as directory:
            (Path(directory) / "profile.log").write_text("\n".join(log) + "\n", encoding="utf-8")
            result = subprocess.run(
                ["bash", "-c", "set -e\n" + branch],
                env={"PATH": os.environ.get("PATH", "/usr/bin:/bin"), "DIR": directory},
                capture_output=True,
                text=True,
                timeout=30,
                check=False,
            )
        self.assertEqual(result.returncode, 0, result.stderr)
        printed = result.stdout + result.stderr
        for line in log:
            with self.subTest(line=line):
                self.assertNotIn(line, printed)
        for fragment in ("[profile]", "settings.case", "failed.case", "VERDICT"):
            self.assertNotIn(fragment, printed)
        self.assertIn("counts only, never a line of the suite's output", printed)
        self.assertIn("lines in the suite's output: 8", printed)
        self.assertIn("case lines: 2 passed, 1 failed", printed)

    def test_the_second_run_step_counts_rows_and_requires_the_refusal(self) -> None:
        step = workflow_step(JOB, "SV2: show that a second profile run on the used database")
        self.assertIn("-d glow_profile_proof", step)
        for table in (
            "auth_user",
            "glow_persistence_appaccount",
            "glow_persistence_profile",
            "glow_persistence_settingversion",
            "glow_persistence_outboxevent",
            "glow_persistence_idempotencyrecord",
        ):
            with self.subTest(table=table):
                self.assertIn(f"FROM {table})", step)
        self.assertIn("grep -m 1 -F 'refusing a used database'", step)
        self.assertIn('if [ "$before" != "$after" ]; then', step)

    def test_the_upload_waits_for_the_check(self) -> None:
        step = workflow_step(JOB, "SV2: save the profile suite's results JSON")
        self.assertIn(
            "        if: ${{ always() && steps.profile.outputs.scan == 'passed' }}\n", step
        )
        self.assertNotIn("if: always()\n", step)
        self.assertIn("name: sv2-profile-results", step)
        self.assertIn("path: proofs/postgres-ordering/.work/profile-results.json", step)


class ProfilePlanTests(unittest.TestCase):
    def test_the_plan_covers_every_acceptance_check(self) -> None:
        plan = profile_cases.plan()
        self.assertEqual(len(plan), len(set(plan)))
        covered = {check for entry in profile_cases.CASES for check in entry.checks}
        # Stage A's checks, 1 to 9, 11 and 12, and SV2 Stage B's, 10 (the photos) and 13 (one
        # pointer order).
        for check in (str(n) for n in range(1, 14)):
            with self.subTest(check=check):
                self.assertIn(check, covered)
        for decision in (
            "D2",
            "D3",
            "D4",
            "D5",
            "D6",
            "D7",
            "D8",
            "D9",
            "D10",
            "D17",
            "D18",
            "D19",
        ):
            with self.subTest(decision=decision):
                self.assertIn(decision, covered)
        stage_b = [
            entry
            for entry in profile_cases.CASES
            if entry.case_id.split(".")[0]
            in (
                "media",
                "pointers",
            )
        ]
        # Stage B's eleven, correction C1's three (DM-58 item 9: the purge in any account
        # state, and every other photo step refusing an inactive owner), and correction C2's
        # hold stopping the check's approval (F1).
        self.assertEqual(len(stage_b), 15)
        # Correction C2's two (F1 and F5), each under its own name.
        plan = profile_cases.plan()
        self.assertIn("media.a_hold_stops_the_checks_approval", plan)
        self.assertIn("constraints.malformed_media_writes_are_refused", plan)
        self.assertTrue(
            all("10" in e.checks or "13" in e.checks or "12" in e.checks for e in stage_b)
        )

    def test_the_case_count_is_pinned(self) -> None:
        # C2 (finding 15): 47 cases after C1, and C2's six; SV2 Stage B's eleven (DM-57 section 5:
        # the count changes with Stage B's cases); Stage B's correction C1's three (DM-58 item 9);
        # Stage B's correction C2's two (the exact-head review's F1 and F5). Re-pinned by SV2-R
        # (its brief, "Earlier tests"; DM-93 ZZ4): its eight, named below; by SV2-L: its fourteen,
        # named below too; by SV3-P: its seven, named below; by SV2-L2: its ten, named below; and by
        # SV2-S: its thirteen, one of them its correction C1's, named below. Its first, the seed's,
        # is second in the plan, since it needs a database in which nobody has answered yet, and
        # the rest are the last.
        self.assertEqual(profile_cases.CASE_COUNT, 121)
        self.assertEqual(len(profile_cases.plan()), profile_cases.CASE_COUNT)
        self.assertEqual(profile_cases.plan()[1:2], SV2S_CASES[:1])
        self.assertEqual(profile_cases.plan()[70:78], SV2R_CASES)
        self.assertEqual(profile_cases.plan()[78:92], SV2L_CASES)
        self.assertEqual(profile_cases.plan()[92:99], SV3P_CASES)
        self.assertEqual(profile_cases.plan()[99:109], SV2L2_CASES)
        self.assertEqual(profile_cases.plan()[109:], SV2S_CASES[1:])

    def test_sv2rs_own_cases_name_its_checks(self) -> None:
        # SV2-R (its brief, "Earlier tests"; DM-93 ZZ4, as SV3's correction B-C1's B_C1_CASES):
        # SV2-R's own cases, by name, each under its own prefix and naming at least one of
        # SV2-R's checks as "SV2-R <n>", which the plan test cannot read as one of SV2's; and each
        # of SV2-R's checks 1, 3 to 6 and 9 named by a case of the plan.
        entries = {entry.case_id: entry for entry in profile_cases.CASES}
        named: set[str] = set()
        for case_id in SV2R_CASES:
            with self.subTest(case=case_id):
                self.assertTrue(case_id.startswith("sv2r."))
                checks = [check for check in entries[case_id].checks if check in SV2R_CHECKS]
                self.assertTrue(checks, "names at least one of SV2-R's checks")
                named.update(checks)
                # None of SV2's own check numbers: an SV2-R case never stands in for SV2's.
                self.assertFalse(
                    {check for check in entries[case_id].checks if check.isdigit()},
                    "no SV2 check number",
                )
        covered = {check for entry in profile_cases.CASES for check in entry.checks}
        for number in ("1", "3", "4", "5", "6", "9"):
            with self.subTest(sv2r_check=number):
                self.assertIn(f"SV2-R {number}", covered)
        self.assertLessEqual(named, SV2R_CHECKS)
        # Only SV2-R's own cases take its prefix, and none is in the Stage B list's prefixes.
        self.assertEqual(
            tuple(case_id for case_id in profile_cases.plan() if case_id.startswith("sv2r.")),
            SV2R_CASES,
        )

    def test_sv2ls_own_cases_name_its_checks(self) -> None:
        # SV2-L (its brief's acceptance checks), as SV2-R's: its own cases, by name, each under its
        # own prefix, naming at least one of its checks as "SV2-L <n>" and none of SV2's; and each
        # check that needs this database, 1 to 9 and 12, named by a case. Check 10, the sweep's
        # step, is the composed suite's, and 11 is every suite's.
        entries = {entry.case_id: entry for entry in profile_cases.CASES}
        named: set[str] = set()
        for case_id in SV2L_CASES:
            with self.subTest(case=case_id):
                self.assertTrue(case_id.startswith("sv2l."))
                checks = {check for check in entries[case_id].checks if check in SV2L_CHECKS}
                self.assertTrue(checks, "names at least one of SV2-L's checks")
                named |= checks
                self.assertFalse(
                    {check for check in entries[case_id].checks if check.isdigit()},
                    "no SV2 check number",
                )
        self.assertEqual(named, SV2L_CHECKS)
        self.assertEqual(
            tuple(case_id for case_id in profile_cases.plan() if case_id.startswith("sv2l.")),
            SV2L_CASES,
        )

    def test_sv3ps_own_cases_name_its_checks(self) -> None:
        # SV3-P's own cases, by name, each under its own prefix, naming at least one of its brief's
        # acceptance checks as "SV3-P <n>" and none of SV2's; and each check that this suite holds,
        # 5 to 7 and 10, named by a case. The rest are the discovery and the composed suites'.
        entries = {entry.case_id: entry for entry in profile_cases.CASES}
        named: set[str] = set()
        for case_id in SV3P_CASES:
            with self.subTest(case=case_id):
                self.assertTrue(case_id.startswith("sv3p."))
                checks = {check for check in entries[case_id].checks if check.startswith("SV3-P ")}
                self.assertTrue(checks, "names at least one of SV3-P's checks")
                named |= checks
                self.assertFalse(
                    {check for check in entries[case_id].checks if check.isdigit()},
                    "no SV2 check number",
                )
        self.assertEqual(named, {"SV3-P 5", "SV3-P 6", "SV3-P 7", "SV3-P 10"})
        self.assertEqual(
            tuple(case_id for case_id in profile_cases.plan() if case_id.startswith("sv3p.")),
            SV3P_CASES,
        )

    def test_sv2l2s_own_cases_name_its_checks(self) -> None:
        # SV2-L2 (its brief's acceptance checks), as SV2-L's: its own cases, by name, each under its
        # own prefix, naming at least one of its checks as "SV2-L2 <n>" and none of SV2's or
        # SV2-L's; and each check that needs this database, 1 to 10, named by a case. Check 11, the
        # worker's step, is the composed suite's, and 12 is every suite's.
        entries = {entry.case_id: entry for entry in profile_cases.CASES}
        named: set[str] = set()
        for case_id in SV2L2_CASES:
            with self.subTest(case=case_id):
                self.assertTrue(case_id.startswith("sv2l2."))
                checks = {c for c in entries[case_id].checks if c.startswith("SV2-L2 ")}
                self.assertTrue(checks, "names at least one of SV2-L2's checks")
                named |= checks
                self.assertFalse(
                    {c for c in entries[case_id].checks if c.isdigit() or c.startswith("SV2-L ")},
                    "no check number of SV2's or SV2-L's",
                )
        self.assertEqual(named, {f"SV2-L2 {number}" for number in range(1, 11)})
        self.assertEqual(
            tuple(case_id for case_id in profile_cases.plan() if case_id.startswith("sv2l2.")),
            SV2L2_CASES,
        )

    def test_sv2ss_own_cases_name_its_checks(self) -> None:
        # SV2-S (its brief's acceptance checks), as SV2-L's: its own cases, by name, each under its
        # own prefix, naming at least one of its checks as "SV2-S <n>" and none of SV2's; and each
        # check that this suite holds, 1 to 3, 5 to 12 and 14, named by a case. Check 4, and the
        # card of check 10, are the discovery suite's, and 13 is the composed suite's.
        entries = {entry.case_id: entry for entry in profile_cases.CASES}
        named: set[str] = set()
        for case_id in SV2S_CASES:
            with self.subTest(case=case_id):
                self.assertTrue(case_id.startswith("sv2s."))
                checks = {c for c in entries[case_id].checks if c.startswith("SV2-S ")}
                self.assertTrue(checks, "names at least one of SV2-S's checks")
                named |= checks
                self.assertFalse(
                    {c for c in entries[case_id].checks if c.isdigit()}, "no SV2 check number"
                )
        self.assertEqual(named, {f"SV2-S {n}" for n in range(1, 15) if n not in (4, 13)})
        self.assertEqual(
            tuple(case_id for case_id in profile_cases.plan() if case_id.startswith("sv2s.")),
            SV2S_CASES,
        )

    def test_sv2ss_labels_are_literal_text(self) -> None:
        # As C3's rule for ``profile_cases`` (finding 3), and stricter: no name at all is put into
        # the label of a check, so no failure line can hold a member's value.
        for module in ("starting_cases.py", "starting_discovery_cases.py"):
            tree = ast.parse((PROOF_ROOT / "glow_ordering_proof" / module).read_text("utf-8"))
            labels = 0
            for node in ast.walk(tree):
                if not isinstance(node, ast.Call):
                    continue
                name = node.func.attr if isinstance(node.func, ast.Attribute) else ""
                name = node.func.id if isinstance(node.func, ast.Name) else name
                at = LABEL_ARGUMENT.get(name)
                if at is None or len(node.args) <= at:
                    continue
                with self.subTest(module=module, line=node.lineno):
                    self.assertEqual(label_parts(node.args[at]), [])
                labels += 1
            self.assertGreater(labels, 20)

    def test_an_answer_and_its_start_are_seen_in_each_form_the_code_could_print(self) -> None:
        # SV2-S: what the value scans hold of an answer (``ProfileContext.hold_answers``) meets each
        # print of it, of a set that holds it and of what it starts, and not the names alone, which
        # the settings, the catalog and the cases' own words have.
        context = profile_support.ProfileContext(mock.Mock(), profile_support.ValueLedger())
        answer = [profile_support.FRIENDSHIP, "casual"]
        with mock.patch.object(sys, "path", [str(API_ROOT), *sys.path]):
            from glow_domain import profile_settings as ps

            context.hold_answers(answer)
            start = ps.starting_points(ps.SIGN_UP_SEED[ps.STARTING_POINTS])[answer[0]]
        for text in (
            json.dumps({"value_ids": answer}),
            json.dumps({"accepted_option_ids": answer}, separators=(",", ":")),
            repr({"field": "looking_for", "value_ids": answer}),
            json.dumps({"priorities_from": answer[0]}),
            repr({"starting_answer": answer[0]}),
            f"Preferences(starting_answer={answer[0]!r})",
            repr({"value_id": answer[1]}),
            json.dumps({"value_id": answer[1], "position": 0}, separators=(",", ":")),
            repr(start),
            json.dumps({"number_one": "comfort", "priorities": None}),
            json.dumps(profile_support.starting_set(answer[0])),
        ):
            with self.subTest(text=text[:40]):
                self.assertGreater(context.values.found_in(text), 0)
        for ordinary in (
            "profile route refused: field:no_main_answer",
            "Two people who look for friendship, or for something casual, see each other.",
            json.dumps({"id": "friendship", "label": "Friendship", "retired": False}),
        ):
            with self.subTest(text=ordinary[:24]):
                self.assertEqual(context.values.found_in(ordinary), 0)

    def test_a_looking_for_set_that_a_member_chose_is_held_and_everyone_is_not(self) -> None:
        # SV2-S's correction C2 (DM-133): ``sets`` holds one as an answer is held. "All" is ordinary
        # text, and a save that names no "looking for" set sends just that.
        chosen = [profile_support.WORK, "casual"]
        for sets, seen in (
            ({"looking_for": chosen}, True),
            ({"looking_for": ["all"]}, False),
            ({"gender": ["man"]}, False),
        ):
            context = profile_support.ProfileContext(mock.Mock(), profile_support.ValueLedger())
            with (
                mock.patch.object(sys, "path", [str(API_ROOT), *sys.path]),
                mock.patch.multiple(
                    context,
                    get=lambda *a: {"version": 1},
                    catalog=lambda *a: {"policy_version": "a catalog"},
                    command=lambda member, path, body: body,
                ),
            ):
                body: Any = context.sets(mock.Mock(), sets)
            sent = {e["dimension"]: e["accepted_option_ids"] for e in body["selections"]}
            with self.subTest(sets=sets):
                self.assertEqual(sent["looking_for"], sets.get("looking_for", ["all"]))
                for text in (
                    json.dumps({"accepted_option_ids": chosen}),
                    json.dumps({"value_id": chosen[0]}, separators=(",", ":")),
                ):
                    self.assertEqual(context.values.found_in(text) > 0, seen)
                self.assertEqual(context.values.found_in(json.dumps(["all"])), 0)

    def test_what_leaves_is_looked_for_in_every_event_and_log_line(self) -> None:
        # SV2-S's correction C2 (DM-133, BT3): the check of the case on what leaves the server.
        # The names are written here again: one left out of the check's own is not seen.
        context = profile_support.ProfileContext(mock.Mock(), profile_support.ValueLedger())
        with mock.patch.object(sys, "path", [str(API_ROOT), *sys.path]):
            context.hold_answers([profile_support.CREATIVE])
        kinds = ("profile_field_changed", "preferences_changed")
        rows = [{"event_type": kind, "dedup_key": f"{kind}:a-row:2"} for kind in kinds]
        lines = ["profile route refused: field:no_main_answer", "GET /api/v1/profile 200"]

        def told(events: list[dict[str, str]], log: list[str]) -> list[str]:
            return starting_cases.told_in(context.values, events, log)

        self.assertEqual(told(rows, lines), [])
        for word in (
            "creative-collaboration",
            "friendship",
            "romantic-relationship",
            "casual",
            "show_me_saved",
            "looking_for_follows",
            "starting_answer",
            json.dumps({"number_one": "creativity"}),
        ):
            with self.subTest(word=word):
                for place in (0, 1):
                    for column in rows[place]:
                        copies = [dict(row) for row in rows]
                        copies[place][column] += f":{word}"
                        self.assertEqual(told(copies, lines), [f"event {place}"])
                self.assertEqual(told(rows, [*lines, f"a line: {word}"]), ["the log"])

    def test_a_set_of_priorities_is_seen_in_each_form_the_code_could_print(self) -> None:
        # SV3-P: what the value scans hold of a set (``ProfileContext.hold_priorities``) meets each
        # print of it, and of a band, and not the words and numbers of ordinary text.
        chosen = profile_support.a_set(heat=(80, 95))
        context = profile_support.ProfileContext(mock.Mock(), profile_support.ValueLedger())
        with mock.patch.object(sys, "path", [str(API_ROOT), *sys.path]):
            from glow_domain.priorities import CATEGORIES, Band, Priority

            context.hold_priorities("heat", chosen)
        held = {name: Priority(50, None, False) for name in CATEGORIES}
        held["heat"] = Priority(80, 95, True)
        row = {"heat": [80, 95, True]}
        for text in (
            json.dumps({"number_one": "heat", "priorities": None}),
            repr({"number_one": "heat"}),
            json.dumps(chosen),
            json.dumps(chosen, separators=(",", ":")),
            repr(chosen),
            repr(held),
            json.dumps(row),
            repr(row),
            repr((("harmony", Band.GLOW),)),
        ):
            with self.subTest(text=text[:24]):
                self.assertGreater(context.values.found_in(f"a log line: {text}"), 0)
        for ordinary in (
            "profile route refused: priorities:number_one_below_another",
            "Members put heat first; the balance of 80 and 95 is harmony, and the drive goes on.",
        ):
            with self.subTest(text=ordinary[:24]):
                self.assertEqual(context.values.found_in(ordinary), 0)

    def test_the_expected_routes_are_the_api_routes(self) -> None:
        # Read from services/api's URL configuration as text, without importing it.
        tree = ast.parse((API_ROOT / "glow_profiles" / "urls.py").read_text(encoding="utf-8"))
        declared = {
            node.args[0].value
            for node in ast.walk(tree)
            if isinstance(node, ast.Call)
            and isinstance(node.func, ast.Name)
            and node.func.id == "path"
            and isinstance(node.args[0], ast.Constant)
        }
        self.assertEqual(declared, set(profile_cases.EXPECTED_PROFILE_ROUTES))


# SV2-R's own cases (its brief, "Earlier tests"; DM-93 ZZ4), in the plan's order, and its
# acceptance checks as its cases name them, in a form SV2's plan test cannot read as SV2's.
SV2R_CASES = (
    "sv2r.a_profile_completes_without_identity_verification",
    "sv2r.the_staff_approval_meets_nothing",
    "sv2r.toggle_off_approves_without_the_check",
    "sv2r.toggle_on_the_check_decides_as_before",
    "sv2r.the_recheck",
    "sv2r.toggle_off_again_approves_under_its_reason",
    "sv2r.the_toggle_is_a_setting",
    "sv2r.locks_serialize_on_the_toggles_pointer",
)
SV2R_CHECKS = frozenset(f"SV2-R {number}" for number in range(1, 13))
# SV2-L's own cases, in the plan's order, and those of its acceptance checks that this suite holds.
SV2L_CASES = (
    "sv2l.two_changes_pass_and_the_third_waits_for_the_window",
    "sv2l.what_is_not_a_change_is_never_counted_or_refused",
    "sv2l.a_change_the_console_forces_is_free",
    "sv2l.two_commands_at_once_take_one_change",
    "sv2l.a_birth_date_has_one_correction_across_both_writers",
    "sv2l.a_date_under_18_is_judged_before_the_limit",
    "sv2l.a_withdrawal_is_never_refused_and_leaves_no_digest",
    "sv2l.a_publication_applies_at_once_within_the_fixed_limits",
    "sv2l.support_lifts_one_limit_and_no_other",
    "sv2l.two_returns_within_90_days_mark_a_change",
    "sv2l.a_digest_is_keyed_and_leaves_its_table_in_no_answer",
    "sv2l.a_replay_answers_as_before_with_none_left",
    "sv2l.the_read_says_what_the_next_command_meets",
    "sv2l.malformed_direct_writes_are_refused",
)
SV2L_CHECKS = frozenset(f"SV2-L {number}" for number in (*range(1, 10), 12))
# SV3-P's own cases in this suite, in the plan's order.
SV3P_CASES = (
    "sv3p.a_whole_set_is_saved_read_and_cleared",
    "sv3p.each_malformed_set_is_refused_with_nothing_written",
    "sv3p.the_limit_counts_a_utc_day_and_never_holds_a_clearing",
    "sv3p.two_saves_at_once_take_the_last_change",
    "sv3p.the_settings_reversal_is_refused_once_a_later_version_exists",
    "sv3p.a_publication_applies_at_once_within_the_fixed_limits",
    "sv3p.malformed_direct_writes_are_refused",
)
# SV2-L2's own cases, in the plan's order.
SV2L2_CASES = (
    "sv2l2.the_details_held_given_again_change_nothing",
    "sv2l2.each_of_the_six_takes_the_one_correction",
    "sv2l2.a_date_corrected_first_and_the_details_after_it_are_one",
    "sv2l2.where_no_chart_came_out_other_details_are_free",
    "sv2l2.a_return_after_a_date_under_18_takes_one_and_no_more",
    "sv2l2.support_gives_one_correction_back_for_any_of_the_six",
    "sv2l2.two_saves_at_once_take_one_correction",
    "sv2l2.a_date_under_18_comes_before_the_limit_and_the_comparison",
    "sv2l2.at_three_corrections_the_read_and_the_writers_agree",
    "sv2l2.a_refused_or_unchanged_save_leaves_nothing_of_what_was_typed",
)
# SV2-S's own cases, in the plan's order: the seed's is second in it, and the rest are its last
# (``starting_cases``).
SV2S_CASES = (
    "sv2s.the_seed_and_its_reversal",
    "sv2s.the_first_answer_gives_its_ten_and_its_set",
    "sv2s.what_was_set_before_the_first_answer_stays",
    "sv2s.each_refused_answer_writes_nothing",
    "sv2s.a_changed_answer_moves_each_by_its_own_rule",
    "sv2s.none_of_it_is_a_change_of_the_day",
    "sv2s.a_profile_shows_with_both_in_place_or_not_at_all",
    "sv2s.a_set_that_glow_wrote_never_blocks_a_save",
    "sv2s.a_publication_is_whole_and_moves_no_member",
    "sv2s.a_profile_without_words_shows",
    "sv2s.two_commands_at_once_go_one_after_the_other",
    "sv2s.nothing_of_a_start_leaves_but_to_its_owner",
    # Correction C1 (DM-132): whose the "looking for" set is.
    "sv2s.a_set_of_their_own_stays_theirs",
)


# C3 (finding 3): the names a check's label may interpolate. Each holds a code, a route, a setting,
# field or event name, a count, or another label, never a member's value; a new name here is
# read before it is added. A failing check's label is printed in the case's detail line.
LABEL_NAMES = {
    "bumps",
    "constraint",
    "decision",
    "demoted",
    "event",
    "expected",
    "field",
    "limit",
    "name",
    "path",
    "removal",
    "state",
    "stored.operation",
    "what",
    "when",
    "word",
    "writer",
    # SV3 Stage A, correction C2 (DM-64 T7): the database search's failure line names the tables
    # and columns it found a value in (``profile_cases._named``), never the value.
    "_named(found)",
    "_named(stored)",
}
# The label's position in each checking call: ``expect(ok, what)``, ``ctx.refused(reply, status,
# code, what)`` and ``ctx.data(reply, kind, what)``.
LABEL_ARGUMENT = {"expect": 1, "refused": 3, "data": 2}


def label_parts(label: ast.expr) -> list[str]:
    """What a label is built from, beyond its literal text: each interpolated expression. A choice
    between two literals is literal text."""
    if isinstance(label, ast.Constant) and isinstance(label.value, str):
        return []
    if isinstance(label, ast.IfExp) and all(
        isinstance(branch, ast.Constant) for branch in (label.body, label.orelse)
    ):
        return []
    if isinstance(label, ast.JoinedStr):
        return [
            part
            for value in label.values
            if isinstance(value, ast.FormattedValue)
            for part in label_parts(value.value)
        ]
    return [ast.unparse(label)]


def _bound(target: ast.expr) -> set[str]:
    if isinstance(target, ast.Name):
        return {target.id}
    if isinstance(target, ast.Tuple | ast.List):
        return set().union(*(_bound(element) for element in target.elts))
    if isinstance(target, ast.Starred):
        return _bound(target.value)
    return set()


def label_bindings(tree: ast.Module) -> dict[str, set[str]]:
    """SV2 Stage B (the delta review's N5): every binding of a name in ``LABEL_NAMES`` in the
    cases, by name: its kind and what it binds, as text. A parameter is named by its function."""
    found: dict[str, set[str]] = {}

    def add(names: set[str], text: str) -> None:
        for name in names & LABEL_NAMES:
            found.setdefault(name, set()).add(text)

    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                add(_bound(target), "= " + ast.unparse(node.value))
        elif isinstance(node, ast.AnnAssign | ast.AugAssign):
            add(_bound(node.target), "op= " + ast.unparse(node.value or ast.Constant(None)))
        elif isinstance(node, ast.NamedExpr):
            add(_bound(node.target), ":= " + ast.unparse(node.value))
        elif isinstance(node, ast.For | ast.comprehension):
            add(_bound(node.target), "in " + ast.unparse(node.iter))
        elif isinstance(node, ast.withitem) and node.optional_vars is not None:
            add(_bound(node.optional_vars), "with " + ast.unparse(node.context_expr))
        elif isinstance(node, ast.ExceptHandler) and node.name:
            add({node.name}, "except")
        elif isinstance(node, ast.FunctionDef | ast.Lambda):
            arguments = node.args
            for argument in [*arguments.posonlyargs, *arguments.args, *arguments.kwonlyargs]:
                owner = node.name if isinstance(node, ast.FunctionDef) else "<lambda>"
                add({argument.arg}, f"parameter of {owner}")
    return found


def label_parameter_calls(tree: ast.Module) -> list[tuple[str, str, ast.expr]]:
    """Every argument a call in the cases passes to a parameter in ``LABEL_NAMES`` of a function
    the cases define: the function, the parameter and the argument."""
    functions = {node.name: node for node in ast.walk(tree) if isinstance(node, ast.FunctionDef)}
    found = []
    for node in ast.walk(tree):
        if not (isinstance(node, ast.Call) and isinstance(node.func, ast.Name)):
            continue
        function = functions.get(node.func.id)
        if function is None:
            continue
        names = [argument.arg for argument in function.args.args]
        for index, value in enumerate(node.args):
            if index < len(names) and names[index] in LABEL_NAMES:
                found.append((function.name, names[index], value))
        for keyword in node.keywords:
            if keyword.arg in LABEL_NAMES:
                found.append((function.name, keyword.arg, keyword.value))
    return found


def literal_text(value: ast.expr) -> bool:
    """Literal text, a literal value (a code, a count, a list of codes), or a label built only
    from names in ``LABEL_NAMES``."""
    try:
        ast.literal_eval(value)
    except ValueError:
        return all(part in LABEL_NAMES for part in label_parts(value))
    return True


def pinned(text: str) -> str:
    """A binding as the pin holds it: its text, or a long one's start and its whole text's
    SHA-256."""
    if len(text) <= 64:
        return text
    return text[:48] + " ... sha256:" + hashlib.sha256(text.encode()).hexdigest()[:16]


# SV2 Stage B (the delta review's N5): every binding of a label name in the cases, pinned, so a
# name rebound to a member value fails until the binding is read and added here. A long
# binding is pinned by its start and the SHA-256 of its whole text (``pinned``).
LABEL_BINDINGS: dict[str, frozenset[str]] = {
    "bumps": frozenset(
        {
            "parameter of check",
        }
    ),
    "constraint": frozenset(
        {
            "in operation.options.get('constraints', [])",
            "in writes",
        }
    ),
    "decision": frozenset(
        {
            "in ('accepted', 'withdrawn', 'accepted')",
            "in ('accepted', 'withdrawn', 'accepted', 'withdrawn')",
        }
    ),
    "demoted": frozenset(
        {
            "= 0",
            "= _events(profile.pk, 'profile_demoted')",
            "op= 1",
            "parameter of check",
        }
    ),
    "event": frozenset(
        {
            "= events.first()",
            "in ((age.pk, 'age_state_changed', before['counts ... sha256:6216e5c770f68e7c",
            "in OutboxEvent.objects.filter(schema_version='glow-profiles-1')",
            "parameter of demoted",
        }
    ),
    "expected": frozenset(
        {
            "= ctx.get(member, ADULT, 'own_age_state')['version']",
            "= {(profile.pk, 'profile_edited'), (profile.pk,  ... sha256:8a73046be5538e1a",
            "parameter of adult_body",
            "parameter of stays",
        }
    ),
    "field": frozenset(
        {
            "= ProfileFieldChoice.objects.get(account_id=acco ... sha256:dc43bce42493ddd8",
            "in ('gender', 'orientation', 'looking_for', 'rel ... sha256:520d721d276b38e8",
            "in (('orientation', PreferenceSetEntry.objects.f ... sha256:a9285fb5cc7a41f9",
            "in PreferenceSetEntry.objects.filter(account_id= ... sha256:05ba411f1ba78c88",
            "in before.items()",
        }
    ),
    "limit": frozenset(
        {
            "= _media_policy()['max_bytes']",
            "in _crossing_publications()",
        }
    ),
    "name": frozenset(
        {
            "in ('gender', 'looking_for')",
            "in (('gender', ['man']), ('orientation', [ORIENT ... sha256:fc94a3f7dbec8d2e",
            "in (('gender', ['woman', 'man']), ('orientation' ... sha256:afe7f55ba30b7935",
            "in (('orientation', [ORIENTATION_VALUES[1]], Non ... sha256:612fa843d81f8e51",
            "in (ps.ONBOARDING_CONSENT, ps.SENSITIVE_CONSENT)",
            "in _crossing_publications()",
            "in holds",
            "in names",
            "in ps.ALL_SETTINGS",
            "parameter of holding",
        }
    ),
    "path": frozenset(
        {
            "in ('/api/v1/staff/approve', '/api/v1/settings', ... sha256:b67311ee30f90c2f",
            "in ((PROFILE, {'operation': 'profile', 'meta': s ... sha256:7d5562a0f17695f4",
            "in (PROFILE, FIELDS, PREFERENCES, FILTERS, AREA, ... sha256:76acaaa1e7d749e6",
            "in (PROFILE, VISIBILITY, FIELDS, PREFERENCES, FI ... sha256:c2ee2be28b3d8e9c",
            "in paths",
            "in plans",
        }
    ),
    "removal": frozenset(
        {
            "in ('consent', 'summary', 'birth_input', 'adult_ ... sha256:208dbd04f4850696",
            "parameter of prepared",
        }
    ),
    "state": frozenset(
        {
            "= _profile_row(account).state",
            "= _profile_row(member.account_id).state",
            "= pf.FieldState(tuple(row.value_ids), row.own_words, row.shown)",
            "in ((restricted, 'restricted'), (removed, 'removed'))",
        }
    ),
    "what": frozenset(
        {
            "= 'the birth input behind a lapsed onboarding consent'",
            "in ('an original that no longer matches its comp ... sha256:53bb77fe08ad52fb",
            "in ((future, 400, 'invalid_request', \"an unknown ... sha256:c23e75e7e35095e6",
            "in plans",
            "in saves",
            "parameter of _expect_reset",
            "parameter of check",
            "parameter of completed",
            "parameter of demoted",
            "parameter of incomplete",
            "parameter of stays",
        }
    ),
    "when": frozenset(
        {
            "parameter of all_refused",
        }
    ),
    "word": frozenset(
        {
            "in ('distance_miles', 'miles', 'kilometres', 'la ... sha256:7f02d4e727057488",
            "in ('staff', 'setting', 'approve', 'revoke', 're ... sha256:e7db6abad681fc16",
        }
    ),
    "writer": frozenset(
        {
            "in ('the eligibility step', 'the birth input')",
        }
    ),
}


class ProfileLabelTests(unittest.TestCase):
    def test_no_checks_label_holds_a_member_value(self) -> None:
        tree = ast.parse(Path(profile_cases.__file__).read_text(encoding="utf-8"))
        checked = 0
        found = []
        for node in ast.walk(tree):
            if not isinstance(node, ast.Call):
                continue
            func = node.func
            called = (
                func.id
                if isinstance(func, ast.Name)
                else func.attr
                if isinstance(func, ast.Attribute)
                else ""
            )
            position = LABEL_ARGUMENT.get(called)
            if position is None or len(node.args) <= position:
                continue
            checked += 1
            for part in label_parts(node.args[position]):
                if part not in LABEL_NAMES:
                    found.append(f"{node.lineno}: {called} labelled by {part}")
        self.assertEqual(found, [])
        self.assertGreater(checked, 450)

    def test_a_label_built_from_a_value_is_found(self) -> None:
        call = ast.parse('ctx.refused(reply, 400, "invalid_request", born)').body[0]
        assert isinstance(call, ast.Expr) and isinstance(call.value, ast.Call)
        self.assertEqual(label_parts(call.value.args[3]), ["born"])
        call = ast.parse('expect(found == years, f"whole years ({years})")').body[0]
        assert isinstance(call, ast.Expr) and isinstance(call.value, ast.Call)
        self.assertEqual(label_parts(call.value.args[1]), ["years"])
        self.assertNotIn("born", LABEL_NAMES)
        self.assertNotIn("years", LABEL_NAMES)


class LabelBindingTests(unittest.TestCase):
    """SV2 Stage B (the delta review's N5): a name in ``LABEL_NAMES`` is trusted only where it is
    bound as pinned, and a label parameter is passed only literal text or another label name."""

    def test_every_binding_of_a_label_name_is_pinned(self) -> None:
        tree = ast.parse(Path(profile_cases.__file__).read_text(encoding="utf-8"))
        found = {
            name: frozenset(pinned(text) for text in texts)
            for name, texts in label_bindings(tree).items()
        }
        self.assertEqual(found, LABEL_BINDINGS)
        self.assertLessEqual(set(LABEL_BINDINGS), LABEL_NAMES)

    def test_every_label_parameter_is_passed_a_label(self) -> None:
        tree = ast.parse(Path(profile_cases.__file__).read_text(encoding="utf-8"))
        calls = label_parameter_calls(tree)
        self.assertGreater(len(calls), 40)
        found = [
            f"{value.lineno}: {function}({parameter}=...)"
            for function, parameter, value in calls
            if not literal_text(value)
        ]
        self.assertEqual(found, [])

    def test_a_label_name_rebound_to_a_value_is_found(self) -> None:
        rebound = ast.parse("def case(ctx, member):\n    what = member.birth_date\n")
        self.assertEqual(
            label_bindings(rebound)["what"],
            {"= member.birth_date"},
        )
        passed = ast.parse(
            "def stays(member, expected, what):\n    pass\n"
            "def case(ctx, member, born):\n    stays(member, [], born)\n"
        )
        calls = label_parameter_calls(passed)
        self.assertEqual([literal_text(value) for _f, _p, value in calls], [True, False])


class SchemaCheckCorpusTests(unittest.TestCase):
    """The proof's schema check decides every production corpus case it supports as the
    contract's validators do, and refuses a schema it does not support rather than passing it."""

    def test_every_supported_production_case_is_decided_as_the_contract_does(self) -> None:
        corpus = json.loads(
            (REPO_ROOT / "packages/contracts/corpus/shared-v1.json").read_text(encoding="utf-8")
        )["cases"]
        root = schema_check.load_schema()
        disagreements: list[str] = []
        unsupported: set[str] = set()
        decided: set[str] = set()
        for row in corpus:
            if row["scope"] != "production":
                continue
            try:
                valid = not schema_check.check_body(row["definition"], row["value"], root)
            except schema_check.UnsupportedSchema:
                unsupported.add(row["definition"])
                continue
            decided.add(row["definition"])
            if valid != row["valid"]:
                disagreements.append(row["name"])
        self.assertEqual(disagreements, [])
        self.assertLessEqual(unsupported, {"AppIntent"})
        # Every response the profile routes serve is decided, not skipped.
        for definition in (
            "AppResponse",
            "Error",
            "OwnProfile",
            "OwnProfileFields",
            "OwnPreferences",
            "OwnFilters",
            "OwnArea",
            "NearestArea",
            "ProfileCatalog",
            "OwnCompletion",
            "OnboardingEligibility",
            "OwnSensitiveConsent",
            "OwnAgeState",
            "OwnBirthInput",
            # SV2 Stage B: F05's responses.
            "MediaLifecycle",
            "MediaCollection",
            "MediaUploadGrant",
        ):
            with self.subTest(definition=definition):
                self.assertIn(definition, decided)


class ValueLedgerTests(unittest.TestCase):
    def test_every_form_the_code_could_print_is_found(self) -> None:
        # C2 (finding 5): a date in Python's repr, compact, numeric or in prose; a time in
        # Python's repr; a coordinate without its sign, or rounded or truncated to three decimals.
        ledger = ValueLedger()
        ledger.add("2008-02-29")
        ledger.add("02:47:19")
        ledger.add("40.7123457")
        ledger.add("-74.0067891")
        for printed in (
            "datetime.date(2008, 2, 29)",
            "29 February 2008",
            "February 29, 2008",
            "20080229",
            "29/02/2008",
            "02/29/2008",
            "datetime.time(2, 47, 19)",
            "lat 40.7123",
            "lat 40.712",
            "lat 40.71235",
            "lon -74.0068",
            "lon -74.007",
            "lon 74.006",
            "Decimal('40.7123457')",
        ):
            with self.subTest(printed=printed):
                self.assertEqual(ledger.found_in(printed), 1)
        # Coarser than three decimals is not a precise location; nor is another value.
        for printed in ("lat 40.71", "lon -74.01", "1 March 2008", "02:47:18"):
            with self.subTest(printed=printed):
                self.assertEqual(ledger.found_in(printed), 0)

    def test_a_value_is_found_as_sent_or_as_json_escapes_it(self) -> None:
        ledger = ValueLedger()
        words = "é" * 39 + "x"
        ledger.add(words)
        ledger.add(40.7123457)
        ledger.add("1990-06-15")
        ledger.add("abcd")  # too short to search for
        self.assertEqual(ledger.count(), 3)
        self.assertEqual(ledger.found_in("nothing here"), 0)
        self.assertEqual(ledger.found_in(json.dumps({"detail": words})), 1)
        self.assertEqual(ledger.found_in(json.dumps({"detail": words}, ensure_ascii=False)), 1)
        self.assertEqual(ledger.found_in("latitude 40.7123457"), 1)
        self.assertEqual(ledger.found_in("born 1990-06-15 abcd"), 1)

    def test_a_photos_bytes_are_found_as_their_hex_and_their_repr(self) -> None:
        # SV2 Stage B, correction C2 (the exact-head review's F4): a photo's bytes printed as
        # their hex or their ``repr``, whole or from their start, as a log record or JSON would
        # hold them; and the fixture variant's text, as itself or its ``repr``.
        photo = synthetic_png(3, 2)
        variant = b"fixture-variant:" + hashlib.sha256(photo).hexdigest().encode("ascii")
        ledger = ValueLedger()
        ledger.add_bytes(photo)
        ledger.add_bytes(variant)
        for printed in (
            f"photo {photo!r}",
            f"photo {photo[:30]!r}",
            json.dumps({"detail": repr(photo)}),
            f"photo {photo.hex()}",
            f"start {photo[:24].hex()}",
            f"variant {variant.decode()}",
            f"variant {variant!r}",
            f"variant {variant.hex()}",
        ):
            with self.subTest(printed=printed[:24]):
                # The variant's ``repr`` holds its text too: two held values in one print.
                self.assertGreaterEqual(ledger.found_in(printed), 1)
        # Another photo's bytes (other dimensions) and a photo's first few bytes are not held.
        for printed in (repr(synthetic_png(5, 5)), synthetic_png(5, 5).hex(), repr(photo[:12])):
            with self.subTest(printed=printed[:24]):
                self.assertEqual(ledger.found_in(printed), 0)

    def test_the_stores_objects_join_the_ledger_as_they_are_written(self) -> None:
        # A key and its bytes are held when they are set, and stay held after the object is
        # deleted (a purge within the case).
        ledger = ValueLedger()
        held = {"0" * 31 + "a": synthetic_png(2, 3)}
        objects = ObservedObjects(held, ledger)
        key = secrets.token_hex(16)
        photo = synthetic_png(4, 4)
        objects[key] = photo
        objects.pop(key)
        self.assertEqual(ledger.found_in(f"key {key}"), 1)
        self.assertEqual(ledger.found_in(f"bytes {photo!r}"), 1)
        self.assertEqual(ledger.found_in(f"key {'0' * 31}a"), 1)
        self.assertEqual(ledger.found_in(f"bytes {synthetic_png(2, 3)!r}"), 1)
        self.assertEqual(dict(objects), held)

    def test_a_digest_is_held_before_a_withdrawal_erases_it_and_found_where_planted(self) -> None:
        # SV2-L C1 (the exact-head review's F4; DM-120). Every suite withdraws the sensitive-fields
        # consent through ``ProfileContext.sensitive``, which holds each stored digest before it
        # sends the command. One planted in a log record, in a write or in the results is found.
        import logging
        from types import SimpleNamespace

        from glow_ordering_proof.identity_scan import results_text
        from glow_ordering_proof.identity_support import OutputCapture, SecretLedger
        from glow_ordering_proof.profile_suite import CaseRecord, ProfileReport, output_texts

        stored = [secrets.token_hex(32) for _ in range(3)]
        gone = tuple(stored)
        rows = mock.Mock()
        rows.objects.filter.return_value.values_list.side_effect = lambda *a, **k: list(stored)
        values = ValueLedger()
        ctx = profile_support.ProfileContext(
            mock.Mock(ledger=SecretLedger()),
            values,
        )
        read = {"version": 2, "consents": {"sensitive_profile": {"policy_version": "label"}}}
        held_at: dict[str, int] = {}

        def command(member: Any, path: str, body: dict[str, Any]) -> Any:
            held_at[body["decision"]] = values.count()
            if body["decision"] == "withdrawn":
                stored.clear()
            return SimpleNamespace(status=200)

        with (
            mock.patch.dict(
                sys.modules, {"glow_persistence.models": mock.Mock(ProfileChange=rows)}
            ),
            mock.patch.object(ctx, "get", lambda *given: read),
            mock.patch.object(ctx, "catalog", lambda *given: read),
            mock.patch.object(ctx, "command", command),
        ):
            ctx.sensitive(mock.Mock(), "accepted")
            ctx.sensitive(mock.Mock(), "withdrawn")
            ctx.hold_digests()  # after the case: nothing is left to hold
        self.assertEqual(held_at, {"accepted": 0, "withdrawn": 3})
        self.assertEqual(values.count(), 3)

        def scanned(record: str = "", write: str = "", detail: str = "") -> list[str]:
            capture = OutputCapture()
            with contextlib.redirect_stdout(io.StringIO()):
                capture.install()
                try:
                    logging.getLogger("glow.planted").warning("a record %s", record)
                    print("a write", write)
                finally:
                    capture.uninstall()
            report = ProfileReport({}, [], [CaseRecord("a.case", ["F4"], True, 0.0, detail)])
            return values.where(output_texts(capture, "", results_text(report.to_json())))

        self.assertEqual(scanned(), [])
        what = profile_support.KINDS["text"]
        for digest in gone:
            with self.subTest(planted=gone.index(digest)):
                self.assertEqual(scanned(record=digest), [f"{what} in the log records"])
                self.assertEqual(scanned(write=digest), [f"{what} in the process's writes"])
                self.assertEqual(scanned(detail=digest), [f"{what} in the results JSON"])

    def test_no_case_withdraws_the_sensitive_consent_by_another_way(self) -> None:
        # The digests are held in ``ProfileContext.sensitive`` alone, so a withdrawal sent past it
        # would erase some unseen. No other function of the proof names the consent's address, or
        # its writer, beside a withdrawal.
        found = set()
        for path in sorted((PROOF_ROOT / "glow_ordering_proof").glob("*.py")):
            tree = ast.parse(path.read_text(encoding="utf-8"))
            for function in [n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)]:
                text = ast.unparse(function)
                if "withdrawn" in text and re.search(
                    r"\bSENSITIVE\b|/consent/sensitive|decide_sensitive_consent", text
                ):
                    found.add((path.name, function.name))
        self.assertEqual(found, {("profile_support.py", "sensitive")})


class YearsAgoTests(unittest.TestCase):
    """B7 (DM-120): the birth date the cases give a member who is so many years old today."""

    def test_on_a_29_february_the_age_is_right_in_a_common_year_too(self) -> None:
        from datetime import date, timedelta

        from glow_domain.identity import AdultOutcome, adult_outcome

        with mock.patch.object(profile_support, "db_today", lambda: date(2028, 2, 29)):
            # 2010 and 1998 had no 29 February. The rule's own function says who is 18 today.
            self.assertEqual(profile_support.years_ago(18), "2010-02-28")
            self.assertEqual(profile_support.years_ago(30), "1998-02-28")
            self.assertEqual(profile_support.years_ago(18, days=1), "2010-03-01")
            self.assertEqual(profile_support.years_ago(18, days=-29), "2010-01-30")
            self.assertEqual(profile_support.years_ago(20), "2008-02-29")
            for days, outcome in ((0, AdultOutcome.PASS), (1, AdultOutcome.UNDER_AGE)):
                born = date.fromisoformat(profile_support.years_ago(18, days=days))
                self.assertIs(adult_outcome(born, date(2028, 2, 29)), outcome)
        # On any other day it is as it was: the last day a birthday still falls on.
        start = date(2027, 3, 1)
        for day in (start + timedelta(days=n) for n in range(365)):
            with mock.patch.object(profile_support, "db_today", lambda day=day: day):
                born = date.fromisoformat(profile_support.years_ago(18))
                self.assertEqual((born.month, born.day), (day.month, day.day))
                self.assertIs(adult_outcome(born, day), AdultOutcome.PASS)
                self.assertIs(adult_outcome(born + timedelta(days=1), day), AdultOutcome.UNDER_AGE)


# SV3 Stage A, correction C2 (DM-64 T1 to T7; PR45's run 43150501532): the run's own clock.
COORDINATE = "40.7123457"  # profile_cases.COORDINATE_TEXT's latitude
LONGITUDE = "-74.0067891"
HELD_TIME = "04:13:27"  # the suites' default birth time (profile_support.birth_body)
NEW_YORK_POINT = "40.735425"  # New York's stored internal point, which the discovery suite holds
# DM-64 section 4.2: what the run's clock prints, each a hit under the old matcher and not under
# the rules (T2, T3).
CLOCK_TEXTS = {
    "a timestamptz in row_to_json": (
        COORDINATE,
        '{"id":7,"created_at":"2026-11-12T03:54:40.712345+00:00"}',
    ),
    "a timestamp with a space": (COORDINATE, "2026-11-12 03:54:40.712345+00"),
    "Django's JSON encoder's milliseconds": (
        COORDINATE,
        '{"occurred_at": "2026-11-12T03:54:40.712Z"}',
    ),
    "an interval's text": (COORDINATE, '{"elapsed":"00:00:40.712345"}'),
    "a migration's applied time": (
        COORDINATE,
        '["glow_persistence", "0001_event_infrastructure", "2026-11-12T03:54:40.712345+00:00"]',
    ),
    "an epoch number ending 40.712": (COORDINATE, '{"iat": 1762919640.712}'),
    "the longer number 140.7123": (COORDINATE, "a reading of 140.7123"),
    "a timestamp with a fraction at a held time": (
        HELD_TIME,
        '"updated_at":"2026-11-12T04:13:27.512345+00:00"',
    ),
    "a logging time": (HELD_TIME, "2026-11-12 04:13:27,512 INFO glow_profiles a record"),
}
# The clock texts T3 leaves uncounted in the response headers' text alone (B0, DM-67: narrowed to
# the Expires header's own shape there). DM-64's "an email date at a held time" now counts, as
# B0's tests below show (NARROWED_HITS).
HEADER_CLOCK_TEXTS = {
    "the Expires header at a held time": (HELD_TIME, "Expires: Thu, 12 Nov 2026 04:13:27 GMT"),
}
# DM-64 section 4.2: real prints, each still a hit under the rules.
REAL_PRINTS = {
    "a coordinate in a numeric column (compact JSON)": (COORDINATE, '{"lat":40.7123457}'),
    "in a JSON payload with a space after the colon": (COORDINATE, '{"lat": 40.7123457}'),
    "in a text column at three decimals": (COORDINATE, '{"note":"40.712"}'),
    "at the start of a text": (COORDINATE, "40.712345 north"),
    "in an array": (COORDINATE, "[40.7123457,-74.0067891]"),
    "in a query string": (COORDINATE, "/api/v1/area/nearest?latitude=40.7123457"),
    "followed by further digits (a 32-bit float's print)": (COORDINATE, "lat=40.71234512329102"),
    "the longitude signed": (LONGITUDE, '{"lon":-74.0067891}'),
    "the longitude unsigned after a minus": (LONGITUDE, "lon -74.0067891 west, 74.0067891"),
    "the longitude truncated": (LONGITUDE, "lon -74.006"),
    "a birth time as entered": (HELD_TIME, '{"local_time": "04:13:27"}'),
    "a birth time in compact JSON": (HELD_TIME, '{"local_time":"04:13:27"}'),
    "a birth time alone": (HELD_TIME, "04:13:27"),
    "a birth time with its date": (HELD_TIME, "1990-06-15T04:13:27+00:00"),
    "a birth time with today's date": (HELD_TIME, "2026-11-12T04:13:27+00:00"),
    "a birth time as Python's repr": (HELD_TIME, "datetime.time(4, 13, 27)"),
}
PLAN_LINES = (
    "  ->  Index Scan using area_pkey on glow_persistence_area ar"
    "  (cost=0.29..40.74 rows=1 width=40) (actual time=0.015..40.735 rows=1 loops=1)",
    "Planning Time: 40.735 ms",
    "Execution Time: 40.735 ms",
)


def old_found(value: str, text: str) -> bool:
    """The matcher before C2 (the reversal): any form as a plain substring."""
    return any(form in text for form in profile_support.forms(value))


class RunClockTests(unittest.TestCase):
    """DM-64 T1 to T7: no value scan and no database search counts what the run's clock printed;
    every real print still counts (T1)."""

    def ledger(self, *values: str) -> ValueLedger:
        held = ValueLedger()
        for value in values:
            held.add(value)
        return held

    def test_each_clock_text_is_not_a_hit_and_was_one_under_the_old_matcher(self) -> None:
        for name, (value, text) in CLOCK_TEXTS.items():
            with self.subTest(clock=name):
                self.assertEqual(self.ledger(value).found_in(text), 0)
                # The reversal: the old matcher counts it.
                self.assertTrue(old_found(value, text))
        # B0: the Expires header's time, in the response headers' text.
        for name, (value, text) in HEADER_CLOCK_TEXTS.items():
            with self.subTest(clock=name):
                self.assertEqual(self.ledger(value).found_in("", headers=text), 0)
                self.assertTrue(old_found(value, text))

    def test_each_real_print_is_still_a_hit(self) -> None:
        for name, (value, text) in REAL_PRINTS.items():
            with self.subTest(real=name):
                self.assertEqual(self.ledger(value).found_in(text), 1)
                self.assertTrue(old_found(value, text))

    def test_the_rules_follow_the_kind_of_value(self) -> None:
        self.assertEqual(profile_support.kind(COORDINATE), "decimal")
        self.assertEqual(profile_support.kind(HELD_TIME), "time")
        self.assertEqual(profile_support.kind("1990-06-15"), "date")
        self.assertEqual(profile_support.kind("7123457"), "text")
        # A date and a text value keep the plain substring: COORDINATE_TEXT's bare fractions are
        # counted anywhere, as before (T8's unchanged limit).
        self.assertEqual(self.ledger("7123457").found_in("abc17123457def"), 1)
        self.assertEqual(self.ledger("1990-06-15").found_in("x1990-06-15y"), 1)
        # A time inside a date that is not an HTTP or email date still counts.
        self.assertEqual(self.ledger(HELD_TIME).found_in("born 15 Jun 1990 04:13:27"), 1)

    def test_forms_and_what_the_ledger_holds_do_not_change(self) -> None:
        # T8: forms keeps every form it had (B0 adds a date's HTTP and email shape, below); the
        # ledger holds the same values.
        self.assertIn("40.712", profile_support.forms(COORDINATE))
        self.assertIn("time(4, 13, 27)", profile_support.forms(HELD_TIME))
        held = self.ledger(COORDINATE, LONGITUDE, HELD_TIME, "abcd")
        self.assertEqual(held.count(), 3)
        self.assertEqual(
            profile_cases.COORDINATE_TEXT, ("40.7123457", "-74.0067891", "7123457", "0067891")
        )

    def test_durations_are_written_to_two_decimals(self) -> None:
        # T4: 40.71283 s is a hit; written to two decimals, it is not.
        from glow_ordering_proof import profile_suite

        held = self.ledger(COORDINATE)
        self.assertEqual(held.found_in(json.dumps({"seconds": 40.71283})), 1)
        self.assertEqual(profile_suite.duration(40.71283), 40.71)
        record = profile_suite.CaseRecord(
            "a.case", ["5"], True, profile_suite.duration(40.71283), ""
        )
        report = profile_suite.ProfileReport({}, [], [record], profile_suite.duration(40.712345))
        body = report.to_json()
        self.assertEqual(held.found_in(body), 0)
        self.assertTrue(old_found(COORDINATE, json.dumps({"seconds": 40.712345})))

    def test_a_migration_time_is_written_with_a_six_digit_fraction(self) -> None:
        # DM-66: a migration applied at a held birth time whose microsecond is 0. Plain
        # isoformat() leaves the fraction out, so T3 would count it (the reversal); the suites
        # write it with six digits, so it is the clock's.
        from datetime import UTC, datetime

        from glow_ordering_proof import discovery_suite, profile_suite

        applied = datetime(2026, 11, 12, 4, 13, 27, tzinfo=UTC)
        held = self.ledger(HELD_TIME)
        plain = json.dumps([["glow_persistence", "0001_event_infrastructure", applied.isoformat()]])
        self.assertEqual(applied.isoformat(), "2026-11-12T04:13:27+00:00")
        self.assertEqual(held.found_in(plain), 1)
        self.assertTrue(old_found(HELD_TIME, plain))
        ledger = [("glow_persistence", "0001_event_infrastructure", applied.isoformat())]
        written = profile_suite.migration_times(ledger)
        self.assertEqual(held.found_in(json.dumps(written)), 0)
        self.assertEqual(written[0][2], "2026-11-12T04:13:27.000000+00:00")
        report = profile_suite.ProfileReport({}, written)
        self.assertEqual(held.found_in(report.to_json()), 0)
        # A time with its own fraction keeps it; both suites write the ledger the same way.
        self.assertEqual(
            profile_suite.migration_time("2026-11-12T03:54:40.712345+00:00"),
            "2026-11-12T03:54:40.712345+00:00",
        )
        for module in (profile_suite, discovery_suite):
            assert module.__file__ is not None
            source = Path(module.__file__).read_text(encoding="utf-8")
            with self.subTest(suite=module.__name__):
                self.assertIn("migration_times(migration_ledger())", source)

    def test_a_plans_timings_are_not_counted_by_the_discovery_scan(self) -> None:
        # T4: T2 alone still counts a plan's timing against New York's stored point; the
        # discovery suite's value scan does not. A cost has two decimals and cannot match.
        held = self.ledger(NEW_YORK_POINT)
        for line in PLAN_LINES:
            with self.subTest(line=line[-30:]):
                self.assertEqual(held.found_in(line), 1)
                self.assertEqual(held.found_in(line, plan_timings=True), 0)
                self.assertEqual(held.found_in(json.dumps({"plan": [line]}), plan_timings=True), 0)
        self.assertEqual(held.found_in("(cost=0.29..40.74 rows=1 width=40)"), 0)
        # A real print elsewhere in a plan, or beside a timing, still counts.
        for printed in (
            "Filter: (ar.latitude = 40.735425)",
            "Execution Time: 0.015 ms, then 40.735425",
            "(actual time=0.015..0.020 rows=1 loops=1) lat 40.735",
        ):
            with self.subTest(printed=printed):
                self.assertEqual(held.found_in(printed, plan_timings=True), 1)

    def test_a_value_scan_names_the_kind_and_the_text_never_the_value(self) -> None:
        # T7.
        held = self.ledger(COORDINATE, HELD_TIME)
        texts = {
            "the log records": "INFO x lat 40.712",
            "the response headers": "Expires: Thu, 12 Nov 2026 04:13:27 GMT\nX-Time: 04:13:27",
            "the results JSON": '{"applied": "2026-11-12T03:54:40.712345+00:00"}',
        }
        where = held.where(texts)
        self.assertEqual(
            where,
            [
                "a decimal (a coordinate, an internal point or a distance) in the log records",
                "a time in the response headers",
            ],
        )
        self.assertFalse(any(COORDINATE[:6] in line or HELD_TIME in line for line in where))

    def test_the_rules_cannot_see_what_the_readme_names(self) -> None:
        # T8's limits, as the README states them: these are not hits.
        self.assertEqual(self.ledger(COORDINATE).found_in("q=%2040.712"), 0)
        self.assertEqual(self.ledger(COORDINATE).found_in("x:9:40.712345"), 0)
        self.assertEqual(self.ledger(HELD_TIME).found_in("born 04:13:27.000"), 0)
        # B0 drops the limit of a held time after an HTTP or email date (NARROWED_HITS).

    def test_the_database_search_names_the_table_and_the_column(self) -> None:
        # T7: the case's failure line names table.column only.
        self.assertEqual(
            profile_cases._named(["glow_persistence_outboxevent.payload"]),
            " (found in glow_persistence_outboxevent.payload)",
        )
        self.assertEqual(profile_cases._named([]), "")
        source = Path(profile_cases.__file__).read_text(encoding="utf-8")
        self.assertIn("json_each(row_to_json(t))", source)


# SV3 Stage B, B0 (DM-67, C2's delta re-review's N1 and N3; DM-71): T3's date rule narrowed to the
# Expires header's own shape in the response headers' text alone, a date's HTTP and email shape in
# forms, and the database search's rules.
EXPIRES_LINE = "Expires: Thu, 12 Nov 2026 04:13:27 GMT"
HEADERS = "Content-Type: application/json\n" + EXPIRES_LINE + "\nCache-Control: max-age=0"
# The rule as at 8d83474 (the reversal): a held time not counted after any HTTP or email date, its
# day in two digits or one, in every text.
WIDER_TIME_BEFORE = (
    r"(?<![A-Z][a-z]{2}, [0-9]{2} [A-Z][a-z]{2} [0-9]{4} )"
    r"(?<![A-Z][a-z]{2}, [0-9] [A-Z][a-z]{2} [0-9]{4} )"
)
# A held time after another date, or in another text: each a hit under the narrowed rule, and
# none under the wider one. "headers" marks the response headers' text.
NARROWED_HITS = {
    "an email Date header": ("headers", "Date: Thu, 12 Nov 2026 04:13:27 +0000"),
    "a Last-Modified header": ("headers", "Last-Modified: Thu, 12 Nov 2026 04:13:27 GMT"),
    "an Expires header with a one-digit day": ("headers", "Expires: Mon, 2 Nov 2026 04:13:27 GMT"),
    "an Expires header without GMT": ("headers", "Expires: Thu, 12 Nov 2026 04:13:27 +0000"),
    # SV3 Stage B, item 4 (DM-72; B0's delta re-review's F5): the rule's trailing GMT and its
    # name's case, each failing against its mutant ((?: GMT)?$ and re.IGNORECASE).
    "an Expires header ending at its time": ("headers", "Expires: Thu, 12 Nov 2026 04:13:27"),
    "an Expires header named in lower case": ("headers", "expires: Thu, 12 Nov 2026 04:13:27 GMT"),
    "the Expires shape inside another header": (
        "headers",
        "X-Note: Expires: Thu, 12 Nov 2026 04:13:27 GMT",
    ),
    "an Expires header with more after GMT": ("headers", EXPIRES_LINE + "; more"),
    "the Expires shape in a log record": ("text", "INFO glow_profiles " + EXPIRES_LINE),
    "the Expires shape alone in the results JSON": ("text", json.dumps({"note": EXPIRES_LINE})),
    "an email date in a body": ("text", "Date: Thu, 12 Nov 2026 04:13:27 +0000"),
    "an HTTP date at the held date and time": ("text", "Mon, 15 Jun 1990 04:13:27 GMT"),
    "an email date with a one-digit day": ("text", "Tue, 5 Jun 1990 04:13:27 +0000"),
}


def wider_found(value: str, text: str) -> bool:
    """A time counted by T3's rule as at 8d83474 (the reversal), in any text."""
    alternatives = "|".join(
        re.escape(form) for form in sorted(profile_support.forms(value), key=len, reverse=True)
    )
    after = profile_support.TIME_AFTER
    return re.search(f"{WIDER_TIME_BEFORE}(?=((?:{alternatives}){after}))", text) is not None


def forms_before_b0(value: str) -> tuple[str, ...]:
    """``forms`` as at 8d83474 (the reversal): without a date's HTTP or email shape."""
    from datetime import date

    day = date.fromisoformat(value)
    month = profile_support.MONTHS[day.month - 1]
    added = {f"{day.day:02d} {month[:3]} {day.year}", f"{day.day} {month[:3]} {day.year}"}
    prose = {f"{day.day} {month} {day.year}", f"{day.day:02d} {month} {day.year}"}
    return tuple(form for form in profile_support.forms(value) if form not in added - prose)


class NarrowedClockRuleTests(unittest.TestCase):
    """B0's item 5 (T6's tests): the Expires header's time is not a hit; a held time after another
    date, or in another text, is; a held date in the HTTP shape is; with reversals against the
    wider rule and against forms without the new shape."""

    def ledger(self, *values: str) -> ValueLedger:
        held = ValueLedger()
        for value in values:
            held.add(value)
        return held

    def test_the_expires_headers_time_is_not_a_hit(self) -> None:
        held = self.ledger(HELD_TIME)
        self.assertEqual(held.found_in("", headers=EXPIRES_LINE), 0)
        self.assertEqual(held.found_in("", headers=HEADERS), 0)
        self.assertEqual(held.found_in("", headers=HEADERS + "\n" + HEADERS), 0)
        self.assertEqual(
            held.where({"the response headers": HEADERS}, headers="the response headers"), []
        )
        # The same text read as another text is a hit (the headers are named, never guessed).
        self.assertEqual(held.found_in(HEADERS), 1)
        self.assertEqual(
            held.where({"the response headers": HEADERS}), ["a time in the response headers"]
        )

    def test_a_held_time_after_another_date_or_in_another_text_is_a_hit(self) -> None:
        held = self.ledger(HELD_TIME)
        for name, (where, text) in NARROWED_HITS.items():
            with self.subTest(printed=name):
                if where == "headers":
                    self.assertEqual(held.found_in("", headers=text), 1)
                    named = held.where(
                        {"the response headers": text}, headers="the response headers"
                    )
                    self.assertEqual(named, ["a time in the response headers"])
                else:
                    self.assertEqual(held.found_in(text), 1)
                # The reversal: the wider rule counts none of them.
                self.assertFalse(wider_found(HELD_TIME, text))
        # A hit in the other text is counted once, as a value, beside an uncounted header.
        self.assertEqual(held.found_in("born 04:13:27", headers=HEADERS), 1)
        # The fraction rule is unchanged in the headers' text.
        self.assertEqual(held.found_in("", headers="X-Time: 04:13:27.5"), 0)

    def test_a_held_date_in_the_http_and_email_shape_is_a_hit(self) -> None:
        for value, printed in (
            ("1990-06-15", "Fri, 15 Jun 1990 04:13:27 GMT"),
            ("1990-06-15", "born 15 Jun 1990"),
            ("1990-06-05", "Tue, 05 Jun 1990 00:00:00 GMT"),
            ("1990-06-05", "Tue, 5 Jun 1990 00:00:00 +0000"),
            ("2008-02-29", "29 Feb 2008"),
            ("1990-09-01", "1 Sep 1990"),
        ):
            with self.subTest(value=value, printed=printed):
                self.assertEqual(self.ledger(value).found_in(printed), 1)
                self.assertEqual(self.ledger(value).found_in("", headers=printed), 1)
                # The reversal: forms without the new shape do not find it.
                self.assertFalse(any(form in printed for form in forms_before_b0(value)))
        self.assertIn("15 Jun 1990", profile_support.forms("1990-06-15"))
        self.assertIn("5 Jun 1990", profile_support.forms("1990-06-05"))
        self.assertIn("05 Jun 1990", profile_support.forms("1990-06-05"))
        # Another date is not a hit.
        self.assertEqual(self.ledger("1990-06-15").found_in("16 Jun 1990, 15 Jul 1990"), 0)

    def test_a_held_dates_bare_digits_count_only_beside_no_hexadecimal_digit(self) -> None:
        # SV2-S (carried from SV2-L2's review; DM-125; OD-21): the digits of a digest or an
        # identifier spell a held date by chance.
        held, digits = self.ledger("1990-06-15"), "19900615"
        by_chance = {
            "at a digest's start": digits + "ab" * 28,
            "inside a digest": "ab" * 14 + digits + "cd" * 14,
            "at a digest's end": "ab" * 28 + digits,
            "in a digest in capitals": "AB" * 14 + digits + "CD" * 14,
            "in a longer number": f"1{digits}",
            "in an identifier's last part": f"5f044f40-f624-42f2-aa96-fe{digits}26",
        }
        for name, text in by_chance.items():
            with self.subTest(chance=name):
                self.assertEqual(held.found_in(text), 0)
                self.assertEqual(held.found_in("", headers=f"X-Id: {text}"), 0)
                # The reversal: the plain substring counts it.
                self.assertTrue(old_found("1990-06-15", text))
        printed = (digits, f'"{digits}"', f"born {digits}.", f"date={digits}&next", f"({digits})")
        for text in (*printed, f"{digits}T041327Z", f"{digits}-f624-42f2-aa96-fe0229582e26"):
            with self.subTest(printed=text):
                self.assertEqual(held.found_in(text), 1)
        # The form is held as before, and the date's other forms count wherever they stand.
        self.assertIn(digits, profile_support.forms("1990-06-15"))
        self.assertEqual(held.found_in("ab1990-06-15cd"), 1)

    def test_the_clocks_date_matches_only_a_held_date_in_the_runs_month(self) -> None:
        # The stop rule's clause: the Expires header prints the run's date, so a held date of 2008
        # is no hit there; a one-digit day's form sits inside a two-digit day's, so a held date in
        # the run's month and year would be (no case holds one; the evidence record lists them).
        self.assertEqual(self.ledger("2008-02-29").found_in("", headers=EXPIRES_LINE), 0)
        self.assertEqual(self.ledger("2026-11-02").found_in("", headers=EXPIRES_LINE), 1)

    def test_the_suites_name_the_response_headers_text(self) -> None:
        from glow_ordering_proof import discovery_suite, profile_suite

        for module, plan in ((profile_suite, ""), (discovery_suite, "plan_timings=True, ")):
            assert module.__file__ is not None
            source = Path(module.__file__).read_text(encoding="utf-8")
            with self.subTest(suite=module.__name__):
                self.assertIn(f"values.found_in(capture.text(), {plan}headers=headers)", source)
                self.assertIn(f'values.where(texts, {plan}headers="the response headers")', source)
        # Both suites name their texts by profile_suite.output_texts.
        texts = profile_suite.output_texts(mock.Mock(records=[], written=[]), "h", "r")
        self.assertEqual(texts["the response headers"], "h")


# B0's item 6 (DM-67; C2's delta re-review's N3): profile_cases._found_in_database, read with a fake
# cursor. Each table's columns are given as row_to_json writes them (json_each's text).
DATABASE: dict[str, list[tuple[str, str | None]]] = {
    "glow_persistence_area": [("longitude", "-74.006"), ("name", '"Synthetic Area"')],
    "glow_persistence_birthinput": [
        ("birth_date", '"2009-07-15"'),
        ("created_at", '"2026-11-12T03:54:40.712+00:00"'),
        ("place_label", '"Synthetic Failing Place 1a2b3c4d"'),
    ],
    "glow_persistence_eventlog": [("detail", '"born Wed, 15 Jul 2009"')],
    "glow_persistence_outboxevent": [
        ("created_at", '"2026-11-12T03:54:40.712345+00:00"'),
        ("payload", '{"note": "born 15 July 2009"}'),
        ("summary", None),
    ],
    "glow_persistence_profile": [
        ("latitude", "40.7123457"),
        ("updated_at", '"2026-11-12T04:13:27.512345+00:00"'),
    ],
}
PLACE_AND_DATE = ("Synthetic Failing Place 1a2b3c4d", "2009-07-15")


class CatalogCursor:
    """Answers the database search's two statements: the public tables, then each table's columns
    as ``json_each(row_to_json(t))`` gives them."""

    def __init__(self, tables: dict[str, list[tuple[str, str | None]]]) -> None:
        self.tables = tables
        self.executed: list[str] = []
        self._rows: list[tuple[Any, ...]] = []

    def execute(self, sql: str, params: object = None) -> None:
        self.executed.append(sql)
        if "pg_catalog.pg_tables" in sql:
            self._rows = [(table,) for table in sorted(self.tables)]
            return
        match = re.search(r'FROM "([^"]+)" AS t, json_each\(row_to_json\(t\)\) AS j', sql)
        assert match is not None, sql
        self._rows = list(self.tables[match.group(1)])

    def fetchall(self) -> list[tuple[Any, ...]]:
        return list(self._rows)


class OldMatcher:
    """The matcher before C2 (the reversal): any form as a plain substring, in any text."""

    def __init__(self, value: str) -> None:
        self.forms = profile_support.forms(value)

    @classmethod
    def of(cls, value: str) -> OldMatcher:
        return cls(value)

    def occurs(self, text: str) -> bool:
        return any(form in text for form in self.forms)


class DatabaseSearchTests(unittest.TestCase):
    """B0's item 6: a timestamp column's text is not a hit; a held coordinate, place and date still
    are; each label names ``table.column`` without the value; a reversal against the old matcher."""

    def search(self, texts: tuple[str, ...], tables: Any = None) -> tuple[list[str], list[str]]:
        cursor = CatalogCursor(DATABASE if tables is None else tables)
        with mock.patch("django.db.connection", FakeConnection(cursor)):
            found = profile_cases._found_in_database(texts)
        return found, cursor.executed

    def test_a_timestamp_columns_text_is_not_a_hit_and_held_values_are(self) -> None:
        found, executed = self.search(profile_cases.COORDINATE_TEXT)
        self.assertEqual(
            found, ["glow_persistence_area.longitude", "glow_persistence_profile.latitude"]
        )
        found, _ = self.search(PLACE_AND_DATE)
        self.assertEqual(
            found,
            [
                "glow_persistence_birthinput.birth_date",
                "glow_persistence_birthinput.place_label",
                "glow_persistence_eventlog.detail",
                "glow_persistence_outboxevent.payload",
            ],
        )
        # Every public table is read, each as row_to_json gives its columns.
        self.assertIn("pg_catalog.pg_tables", executed[0])
        self.assertEqual(len(executed), 1 + len(DATABASE))
        for table, sql in zip(sorted(DATABASE), executed[1:], strict=True):
            self.assertIn(f'FROM "{table}" AS t, json_each(row_to_json(t))', sql)

    def test_each_label_names_the_table_and_column_never_the_value(self) -> None:
        for texts in (profile_cases.COORDINATE_TEXT, PLACE_AND_DATE):
            found, _ = self.search(texts)
            with self.subTest(texts=len(texts)):
                self.assertTrue(found)
                for label in found:
                    table, column = label.split(".")
                    self.assertIn((column,), [(c,) for c, _ in DATABASE[table]])
                    self.assertFalse(
                        any(form in label for text in texts for form in profile_support.forms(text))
                    )
                named = profile_cases._named(found)
                self.assertFalse(any(text in named for text in texts))

    def test_nothing_held_is_no_hit(self) -> None:
        found, _ = self.search(("Synthetic Other Place 9z9z", "1971-01-02"))
        self.assertEqual(found, [])

    def test_the_old_matcher_counts_the_timestamps_the_reversal(self) -> None:
        with mock.patch.object(profile_cases, "Matcher", OldMatcher):
            found, _ = self.search(profile_cases.COORDINATE_TEXT)
        self.assertIn("glow_persistence_outboxevent.created_at", found)
        self.assertIn("glow_persistence_birthinput.created_at", found)


class ProfileCommandTests(unittest.TestCase):
    """``profile`` runs only under the profile settings, and no other command runs under them;
    both refusals come before Django is set up."""

    def call(self, argv: list[str], settings_module: str) -> tuple[int, str]:
        out = io.StringIO()
        with (
            mock.patch.dict(os.environ, {"DJANGO_SETTINGS_MODULE": settings_module}),
            mock.patch.object(commands, "_setup", side_effect=AssertionError("set up")),
            contextlib.redirect_stdout(out),
        ):
            status = commands.main(argv)
        return status, out.getvalue()

    def test_the_profile_command_refuses_every_other_settings_module(self) -> None:
        for module in (
            "glow_ordering_proof.settings",
            "glow_ordering_proof.identity_settings",
            "glow_api.settings",
        ):
            with self.subTest(module=module):
                status, printed = self.call(["profile"], module)
                self.assertEqual(status, 1)
                self.assertIn("refusing: set DJANGO_SETTINGS_MODULE=" + PROFILE_SETTINGS, printed)

    def test_no_other_command_runs_under_the_profile_settings(self) -> None:
        for argv in (["facts"], ["run", "--seed", "1"], ["identity"]):
            with self.subTest(command=argv[0]):
                status, printed = self.call(argv, PROFILE_SETTINGS)
                self.assertEqual(status, 1)
                self.assertIn("refusing: only the profile suite runs under the profile", printed)


if __name__ == "__main__":
    unittest.main()
