"""Offline policy and adapter tests. Reports stand in for the external programs."""

from contextlib import chdir, redirect_stdout, redirect_stderr
from datetime import date, timedelta
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import security_scan as scan


TODAY = date(2026, 12, 31)
APP = "apps/mobile/package-lock.json"
API = "services/api/requirements.lock"
ITEM = scan.Advisory(APP, "library", frozenset({"GHSA-example", "CVE-example"}), True)
ROOT = Path(__file__).resolve().parents[1]
SAMPLES = ROOT / scan.SAMPLES


def decision(**changes):
    entry = dict(
        kind="advisory",
        tool="osv-scanner",
        package="library",
        lock=APP,
        ids=["GHSA-example"],
        scope="neither",
        reason="Waiting for a release.",
        read_by="test",
        review=TODAY + timedelta(days=70),
    )
    return entry | changes


class Decisions(unittest.TestCase):
    def test_introduced_existing_listed_and_daily(self):
        other = scan.Advisory(API, ITEM.package, ITEM.ids, True)
        scan.check_advisories([], TODAY, {ITEM}, {ITEM})
        scan.check_advisories([], TODAY, set(), {ITEM})
        scan.check_advisories([decision()], TODAY, {ITEM}, set())
        scan.check_advisories([decision(ids=["CVE-example"])], TODAY, {ITEM})
        with redirect_stdout(io.StringIO()):
            for before in [set(), {other}]:
                with self.assertRaises(scan.ScanError):
                    scan.check_advisories([], TODAY, {ITEM}, before)
            # A change to a different lock cannot introduce this advisory.
            scan.check_advisories([], TODAY, {other}, {other})
            with self.assertRaises(scan.ScanError):
                scan.check_advisories([], TODAY, {other})

    def test_every_id_must_match_once(self):
        for ids in [["absent"], ["CVE-example", "absent"], list(ITEM.ids)]:
            with self.assertRaises(scan.ScanError):
                scan.check_advisories([decision(ids=ids)], TODAY, {ITEM})
        scan.check_advisories(
            [], TODAY, {ITEM}, {scan.Advisory(APP, "library", frozenset({"CVE-example"}), True)}
        )

    def test_empty_fields_and_dates(self):
        for changes in (
            dict(reason="  "),
            dict(read_by=""),
            dict(ids=[]),
            dict(scope="served"),
            dict(lock=API),
            dict(review=TODAY + timedelta(days=91)),
            dict(typo=True),
        ):
            with self.assertRaises(scan.ScanError):
                scan.validate([decision(**changes)], TODAY)
        expired = decision(review=TODAY - timedelta(days=1))
        scan.validate([expired], TODAY)
        with (
            patch.object(scan, "inventory", return_value={}),
            patch.object(scan, "read_list", return_value=[expired]),
            patch.object(scan, "advisory_scan") as audit,
            patch.object(scan, "datetime") as clock,
            redirect_stdout(io.StringIO()),
        ):
            clock.now.return_value.date.return_value = TODAY
            self.assertEqual(scan.main(["daily"]), 1)
            audit.assert_called_once()
            self.assertEqual(scan.main(["advisories", "--base", "a" * 40]), 0)
            clock.now.return_value.date.return_value = expired["review"]
            self.assertEqual(scan.main(["daily"]), 0)
        with self.assertRaises(scan.ScanError):
            scan.validate([decision(), decision()], TODAY)

    def test_served_or_shipped_review_limit(self):
        for scope, lock in [
            ("shipped", APP),
            ("served", API),
            ("served", "services/api/requirements-server.lock"),
        ]:
            item = scan.Advisory(lock, ITEM.package, ITEM.ids, True)
            for days in [30, 31]:
                entry = decision(scope=scope, lock=lock, review=TODAY + timedelta(days=days))
                scan.validate([entry], TODAY)
                if days == 31:
                    with self.assertRaises(scan.ScanError):
                        scan.check_advisories([entry], TODAY, {item}, {item})
                else:
                    scan.check_advisories([entry], TODAY, {item})

    def test_whole_rule_and_stale_rule(self):
        entry = dict(
            kind="rule",
            tool="ruff",
            rule="S101",
            read_by="test",
            reason="Type narrowing only.",
            review=TODAY + timedelta(days=365),
        )
        scan.validate([entry], TODAY)
        with self.assertRaises(scan.ScanError):
            scan.validate([entry], TODAY - timedelta(days=1))
        scan.check_code([entry], [(("ruff", "S101", "a.py", "hash"), 1)])
        with self.assertRaises(scan.ScanError):
            scan.check_code([entry], [])

    def test_tool_files_in_any_directory(self):
        for name in (
            ".gitleaksignore",
            ".gitleaks.toml",
            "osv-scanner.toml",
            "zizmor.yaml",
            "zizmor.yml",
            "eslint.config.js",
            "eslint.config.mts",
            "eslint-suppressions.json",
        ):
            for folder in ("", "a/b/"):
                with self.assertRaises(scan.ScanError):
                    scan.check_names([folder + name])
        scan.check_names(
            ["a/pyproject.toml", "a/ruff.toml", ".gitignore", "apps/mobile/eslint.config.mjs"]
        )


class AdapterTests(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.enterContext(chdir(folder.name))
        self.enterContext(patch.object(scan, "SAMPLES", SAMPLES))
        self.enterContext(redirect_stdout(io.StringIO()))
        self.enterContext(patch.object(scan.time, "sleep"))
        self.temp = Path(folder.name)

    def answer(self, data, log=b"", status=0):
        file = self.temp / "answer.json"
        file.write_text(json.dumps(data))
        return subprocess.CompletedProcess([], status, file.read_bytes(), log)

    def test_download_checksum_and_cache(self):
        url, sha = scan.RELEASES["osv-scanner"]
        with patch.object(scan.urllib.request, "urlopen", return_value=io.BytesIO(b"wrong")):
            with self.assertRaisesRegex(scan.ScanError, "SHA-256"):
                scan.tool("osv-scanner", self.temp)
        (scan.CACHE / sha).write_bytes(b"wrong")
        with self.assertRaisesRegex(scan.ScanError, "SHA-256"):
            scan.tool("osv-scanner", self.temp)

    def test_one_retry(self):
        with patch.object(scan.urllib.request, "urlopen", side_effect=OSError) as fetch:
            with self.assertRaises(OSError):
                scan.tool("osv-scanner", self.temp)
            self.assertEqual(fetch.call_count, 2)

    def test_offline_or_partial_osv(self):
        for response in [
            self.answer({"results": []}),
            self.answer({}, b"error"),
            self.answer({}, status=127),
        ]:
            with (
                tempfile.TemporaryDirectory() as d,
                patch.object(scan.subprocess, "run", return_value=response) as tool,
            ):
                with self.assertRaises(scan.ScanError):
                    scan.osv("scanner", Path(d), {"HEAD": {API: b"library==1.0"}})
                self.assertEqual(tool.call_count, 2)

    def test_check_all_versions_and_no_score(self):
        versions = {("PyPI", "library", "1.0")}
        manifest = {"one": ("HEAD", API, versions)}
        package = dict(
            package={"name": "library", "ecosystem": "PyPI", "version": "1.0"},
            groups=[dict(ids=["A"], aliases=["B"])],
            vulnerabilities=[dict(id="A")],
        )
        report = {"results": [{"source": {"path": "one"}, "packages": [package]}]}
        result = scan.osv_results(report, manifest)
        self.assertEqual(result["HEAD"], {scan.Advisory(API, "library", frozenset({"A", "B"}), True)})
        versions.add(("PyPI", "other", "1.0"))
        with self.assertRaises(scan.ScanError):
            scan.osv_results(report, manifest)

    def test_empty_unrecognised_and_new_locks(self):
        for name, data in [
            ("requirements.lock", b"# empty"),
            ("requirements.lock", b"unpinned"),
            ("other.lock", b"unknown"),
            ("package-lock.json", b'{"lockfileVersion":3,"packages":{}}'),
        ]:
            with self.assertRaises(scan.ScanError):
                scan.packages(name, data)
        for path in ("a/other.lock", "b/package-lock.json", "c/requirements-new.lock"):
            self.assertIn(path, scan.lock_paths({path: ("100644", "oid")}))

    def test_changes_to_another_lock_and_to_the_list(self):
        scan.git("init", "-q")
        scan.git("config", "user.email", "test@example.invalid")
        scan.git("config", "user.name", "Test")
        first = Path("requirements.lock")
        first.write_text("library==1.0")
        other = Path("requirements-x.lock")
        other.write_text("other==1.0")

        def commit():
            scan.git("add", ".")
            scan.git("commit", "-qm", "test")
            return scan.git("rev-parse", "HEAD").strip()

        base = commit()
        Path("app.py").write_text("pass")
        commit()
        with patch.object(scan, "tool", side_effect=AssertionError):
            scan.advisory_scan(self.temp, scan.inventory("HEAD"), base, [], TODAY)
        other.write_text("other==2.0")
        changed = commit()
        item = scan.Advisory(first.name, "library", ITEM.ids, True)
        with (
            patch.object(scan, "tool", return_value="scanner"),
            patch.object(
                scan,
                "osv",
                side_effect=[
                    {
                        "sample": {
                            scan.Advisory("sample", "django", frozenset({"CVE-2026-115868"}), False)
                        }
                    },
                    {"base": {item}, "HEAD": {item}},
                ],
            ) as tool,
        ):
            scan.advisory_scan(self.temp, scan.inventory("HEAD"), base, [], TODAY)
            self.assertEqual(set(tool.call_args.args[-1]["HEAD"]), {first.name, other.name})
        Path("security").mkdir()
        Path(scan.LIST).write_text("accepted=[]")
        commit()
        self.assertTrue(scan.comparison(changed, scan.inventory("HEAD")))

    def test_ruff_full_multiline_text_and_number_of_occurrences(self):
        path = self.temp / "example.py"
        report = [
            {
                "filename": str(path),
                "code": "S608",
                "location": {"row": 1, "column": 5},
                "end_location": {"row": 3, "column": 4},
            }
        ]

        def findings(value):
            path.write_text('q = f"""SELECT\n' + value + '\n"""\n')
            with patch.object(
                scan.subprocess,
                "run",
                side_effect=[
                    subprocess.CompletedProcess([], 0, str(path).encode(), b""),
                    self.answer(report, status=1),
                ],
            ) as process:
                output = scan.ruff("ruff", [path.name])
                self.assertIn("--ignore-noqa", process.call_args.args[0])
                for call in process.call_args_list:
                    for flag in ("--no-respect-gitignore", "--config", path.name):
                        self.assertIn(flag, call.args[0])
                return output

        original = findings("1")
        entry = dict(
            kind="code", tool="ruff", file=path.name, rule="S608", count=1, digest=original[0][0][3]
        )
        scan.check_code([entry], original)
        for changed in ([], findings("{value}"), original * 2):
            with self.assertRaises(scan.ScanError):
                scan.check_code([entry], changed)
        with self.assertRaises(scan.ScanError):
            scan.check_code([], original)

    def test_missing_files_and_silent_samples(self):
        answer = self.answer([])
        with patch.object(scan.subprocess, "run", return_value=answer):
            with self.assertRaises(scan.ScanError):
                scan.zizmor("zizmor", ["missing.yml"])
            with self.assertRaises(scan.ScanError):
                scan.ruff("ruff", ["missing.py"])
            with self.assertRaises(scan.ScanError):
                scan.secret_samples("gitleaks", self.temp)
        with (
            patch.object(scan, "tool", return_value="tool"),
            patch.object(scan, "ruff", return_value=[]),
        ):
            with self.assertRaisesRegex(scan.ScanError, "sample missed"):
                scan.static_scan(self.temp, {}, [])
        with (
            patch.object(scan, "tool", return_value="tool"),
            patch.object(scan, "osv", return_value={"sample": set()}),
        ):
            with self.assertRaisesRegex(scan.ScanError, "sample missed"):
                scan.advisory_scan(self.temp, {API: ("100644", "oid")}, None, [], TODAY)

    def test_secret_output_on_success_finding_stale_entry_and_tool_failure(self):
        marker = "commit:private-file:rule:1"
        for report, entries, result in [
            ([], [], 0),
            ([{"Fingerprint": marker}], [], 1),
            ([], [{"kind": "secret", "fingerprint": marker}], 1),
            ([{"Fingerprint": marker}], [{"kind": "secret", "fingerprint": marker}], 0),
            (None, [], 1),
        ]:
            log = io.StringIO()
            with (
                patch.dict(os.environ, {"CI": "true"}),
                redirect_stdout(log),
                redirect_stderr(log),
                patch.object(scan, "inventory", return_value={}),
                patch.object(scan, "read_list", return_value=entries),
                patch.object(scan, "git", return_value="false"),
                patch.object(scan, "tool", return_value="tool"),
                patch.object(scan, "secret_samples"),
                patch.object(
                    scan,
                    "gitleaks",
                    return_value=report,
                    side_effect=OSError(marker) if report is None else None,
                ),
            ):
                status = scan.main(["secrets"])
            self.assertEqual(status, result)
            self.assertRegex(log.getvalue(), r"\ASecret findings: (0|1|unavailable)\n\Z")

    @unittest.skipUnless(shutil.which("ruff"), "also exercised in CI with the API lock installed")
    def test_nested_settings_cannot_change_locked_ruff_results(self):
        Path("security").mkdir()
        shutil.copy(ROOT / "security/ruff.toml", "security/ruff.toml")
        folder = Path("nested")
        folder.mkdir()
        name = "nested/case.py"
        Path(name).write_text("eval(text)  # noqa: S307\n")
        expected = scan.ruff("ruff", [name])
        self.assertEqual(expected[0][0][1], "S307")
        for config in ("pyproject.toml", "ruff.toml", ".ruff.toml", ".gitignore"):
            text = "[tool.ruff]\n" if config.startswith("pyproject") else ""
            text += 'exclude = ["case.py"]\n' if config.endswith(".toml") else "case.py\n"
            (folder / config).write_text(text)
            self.assertEqual(scan.ruff("ruff", [name]), expected)
            (folder / config).unlink()

    def test_silent_workflow_sample(self):
        hits = [(("ruff", code, "sample.py", ""), 1) for code in ("S307", "TID251", "PTH123")]
        with (
            patch.object(scan, "tool", return_value="tool"),
            patch.object(scan, "ruff", return_value=hits),
            patch.object(scan, "zizmor", return_value=[]),
        ):
            with self.assertRaisesRegex(scan.ScanError, "sample missed"):
                scan.static_scan(self.temp, {}, [])
