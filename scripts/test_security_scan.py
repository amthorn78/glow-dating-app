"""Offline policy and adapter tests. Reports stand in for the external programs."""

import collections
from contextlib import chdir, redirect_stdout, redirect_stderr
from datetime import date, timedelta
import io
import json
import math
import os
from pathlib import Path
import re
import secrets
import shutil
import string
import subprocess
import tempfile
import textwrap
import tomllib
import unittest
from unittest.mock import Mock, patch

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
            dict(typo="A text, as every other field has."),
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
        package = {"name": "library", "ecosystem": "PyPI", "version": "1.0"}

        def good(args):
            path = str(args[args.index("--lockfile") + 1])
            return {"results": [{"source": {"path": path}, "packages": [{"package": package}]}]}

        # The last two are good answers, but for a warning and for the exit code.
        for response in [
            lambda args, **_: self.answer({"results": []}),
            lambda args, **_: self.answer(good(args), b"error"),
            lambda args, **_: self.answer(good(args), status=127),
        ]:
            with (
                tempfile.TemporaryDirectory() as d,
                patch.object(scan.subprocess, "run", side_effect=response) as tool,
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

    def marked(self, source, text, rule="S603"):
        """What the scanner makes of a file in which Ruff marks each place of a text."""
        path = self.temp / "marked.py"
        path.write_bytes(source.encode())
        report = []
        # Ruff counts a row at each line feed, and at no other sign.
        for row, line in enumerate(source.split("\n"), 1):
            mark = re.search(r"(?<![\w.])" + re.escape(text), line.split("#")[0])
            if mark:
                column = mark.start() + 1
                end = {"row": row, "column": column + len(text)}
                place = {"location": {"row": row, "column": column}, "end_location": end}
                report.append({"filename": str(path), "code": rule} | place)
        self.assertTrue(report)
        files = subprocess.CompletedProcess([], 0, str(path).encode(), b"")
        answer = self.answer(report, status=1)
        with patch.object(scan.subprocess, "run", side_effect=[files, answer]):
            return scan.ruff("ruff", [path.name])

    def entries(self, findings):
        return [
            dict(kind="code", tool=key[0], rule=key[1], file=key[2], digest=key[3], count=count)
            for key, count in collections.Counter(key for key, _ in findings).items()
        ]

    def check(self, entries, findings):
        """Whether the run passes, and what it says."""
        log = io.StringIO()
        try:
            with redirect_stdout(log):
                scan.check_code(entries, findings)
        except scan.ScanError:
            return False, log.getvalue()
        return True, log.getvalue()

    NAMED = (
        "import tool\n"
        "try:\n"
        "    with tool.run(one,\n"
        "            env={}) as done:  # why\n"
        "        other.tool.run(done)\n"
        "except A, B:\n"  # Python 3.14 alone can parse this.
        "    wait(f'{tool.run}')\n"
    )

    def test_a_name_alone_stands_for_its_whole_statements(self):
        original = self.marked(self.NAMED, "tool.run")
        entries = self.entries(original)
        texts = [(3, "with tool.run(one,\n            env={}) as done:"), (7, "wait(f'{tool.run}')")]
        for _, held in original:
            self.assertEqual(held, texts)
        for old, new in [
            ("one,", "one, two,"),
            ("env={}", "env=all"),
            ("wait(f'{tool.run}')", "wait(f'{tool.run}', 2)"),
        ]:
            self.assertIn(old, self.NAMED)
            changed = self.marked(self.NAMED.replace(old, new), "tool.run")
            self.assertFalse(self.check(entries, changed)[0], new)
        for passes in [
            "# A comment.\n" + self.NAMED,
            self.NAMED.replace("import tool\n", "import tool\n\n\ndef more(run):\n    return run\n\n\n"),
            self.NAMED.replace("(done)", "(done, 2)"),
            self.NAMED.replace("# why", "# another reason"),
        ]:
            self.assertEqual(self.check(entries, self.marked(passes, "tool.run")), (True, ""))

    def test_a_listed_import_covers_no_other_use(self):
        source = "from files import Path\nHERE = Path(__file__)\n"
        mark = "Path"
        report = self.marked(source, mark)[:1]  # Ruff marks the import alone.
        entries = self.entries(report)
        more = source + "def read(name):\n    return Path(name).read_text()\n"
        self.assertTrue(self.check(entries, self.marked(source, mark)[:1])[0])
        self.assertFalse(self.check(entries, self.marked(more, mark)[:1])[0])

    def test_rows_end_at_line_feeds_alone(self):
        old = "q = f'SELECT {a}'"
        entries = self.entries(self.marked(old + "\n", old[4:], "S608"))
        new = "q = f'SELECT {b}'"
        for sign in "\f\v\x1c\x1d\x1e\x85\u2028\u2029":
            above = f"# a{sign}b\n"
            # With one row too many the script would read the old text, in the comment.
            changed = self.marked(f"{above}#   {old[4:]}\n{new}\n", new[4:], "S608")
            self.assertEqual(changed[0][1], [(3, new[4:])])
            self.assertFalse(self.check(entries, changed)[0], repr(sign))
            self.assertTrue(self.check(entries, self.marked(above + old, old[4:], "S608"))[0])

    def test_a_run_that_ends_an_entry_says_what_comes_in_its_place(self):
        entries = self.entries(self.marked(self.NAMED, "tool.run"))
        changed = self.marked("# One more row.\n" + self.NAMED.replace("one,", "two,\f"), "tool.run")
        passed, log = self.check(entries, changed)
        self.assertFalse(passed)
        self.assertEqual(
            log.splitlines(),
            [
                f"Ended ruff S603 'marked.py' {entries[0]['digest']} count 2 now 0",
                f"Unlisted ruff S603 'marked.py' rows 4-5, 8 digest {changed[0][0][3]} count 2",
            ],
        )
        # The same for a finding that is in no entry, for a count alone, and for one that is gone.
        self.assertEqual(self.check([], changed)[1].splitlines(), log.splitlines()[1:])
        (entry,) = self.entries(changed)
        digest = entry["digest"]
        passed, log = self.check([entry | {"count": 3}], changed)
        self.assertFalse(passed)
        self.assertIn(f"{digest} count 3 now 2\nUnlisted", log)
        self.assertIn(f"rows 4-5, 8 digest {digest} count 2\n", log)
        passed, log = self.check([entry], [])
        self.assertEqual((passed, log), (False, f"Ended ruff S603 'marked.py' {digest} count 2 now 0\n"))

    def searches(self, answers, history=True):
        """What both runs find, and each command with the settings that stand there for it."""
        shutil.copytree(ROOT / "security", "security", dirs_exist_ok=True)
        calls = []
        replies = iter(answers)

        def tool(args, **_):
            args = [str(arg) for arg in args]
            config = Path(args[args.index("--config") + 1])
            self.assertTrue(config.is_absolute() and config.is_relative_to(self.temp / "scratch"))
            calls.append((args, config.read_bytes()))
            return next(replies)

        (self.temp / "scratch").mkdir(exist_ok=True)
        with patch.object(scan.subprocess, "run", side_effect=tool):
            return scan.gitleaks("gitleaks", self.temp / "scratch", ".", history), calls

    def test_the_search_runs_by_each_settings_file_from_a_copy(self):
        log = b"INF 7 commits scanned.\nWRN leaks found: 1\n"
        answers = [self.answer([{"Fingerprint": name}], log, 3) for name in ("one", "two")]
        for history in (True, False):
            found, calls = self.searches(answers, history)
            self.assertEqual([item["Fingerprint"] for item in found], ["one", "two"])
            expected = [
                (ROOT / "security" / name).read_bytes()
                for name in ("gitleaks.toml", "gitleaks-own.toml")
            ]
            self.assertEqual([config for _, config in calls], expected)
        settings = [tomllib.loads(config.decode()) for config in expected]
        # Gitleaks's own settings skip whole paths, so ours must not take them in.
        self.assertEqual([item.get("extend") for item in settings], [{"useDefault": True}, None])
        self.assertEqual({rule["id"] for rule in settings[0]["rules"]}, {"generic-api-key"})

    def our_rules(self):
        """Python stands in for Gitleaks here. The samples run through the tool itself."""
        rules = tomllib.loads((ROOT / "security/gitleaks-own.toml").read_text())["rules"]

        def rings(text):
            for rule in rules:
                for match in re.finditer(rule["regex"], text):
                    value, size = match[1], len(match[1])
                    share = [count / size for count in collections.Counter(value).values()]
                    allowed = any(
                        re.search(item, match[0] if "regexTarget" in group else value)
                        for group in rule.get("allowlists", [])
                        for item in group["regexes"]
                    )
                    if not allowed and -sum(p * math.log2(p) for p in share) >= rule.get("entropy", 0):
                        return True
            return False

        return rings

    def test_our_rules_see_a_secret_by_its_name_or_in_an_address(self):
        rings = self.our_rules()
        values = dict(scan.planted_values())
        token = values["STREAM_API_SECRET"]
        password = values["POSTGRES_PASSWORD"]
        for label in (
            "POSTGRES_PASSWORD",
            "STREAM_API_SECRET",
            "RAILWAY_TOKEN",
            "R2_SECRET_ACCESS_KEY",
            "CLOUDFLARE_API_TOKEN",
            "DJANGO_SECRET_KEY",
        ):
            for template in (SAMPLES / "secret.sample").read_text().splitlines():
                self.assertTrue(rings(template.format(name=label, value=values[label])), label)
        for name in ("**API_SECRET**", "apiKey", "api-key", "PASSWD", "passphrase", "`token`"):
            for link in (": ", " = ", " is ", " "):
                self.assertTrue(rings(name + link + token), name + link)
        # Put together here: an address with anything else in the password's place rings for good.
        for start, host in (("redis://", "cache.sample.org"), ("postgresql://app", "10.0.0.1:5432/app")):
            self.assertTrue(rings(f"{start}:" + password + f"@{host}"))
            self.assertFalse(rings(f"{start}:" + "password" + f"@{host}"))
            self.assertFalse(rings(f"{start}:" + password + "@db.example.com"))
        self.assertFalse(rings("token: " + "a" * 40))
        self.assertFalse(rings("The password is as long as you like, and the token stands elsewhere."))

    # The kinds that no rule knows by a form of their own.
    BY_NAME = (
        "POSTGRES_PASSWORD",
        "STREAM_API_SECRET",
        "RAILWAY_TOKEN",
        "R2_SECRET_ACCESS_KEY",
        "CLOUDFLARE_API_TOKEN",
        "EXPO_TOKEN",
        "HD_API_KEY",
        "DJANGO_SECRET_KEY",
    )

    def test_our_rules_see_a_named_secret_however_it_is_written(self):
        rings = self.our_rules()
        values = dict(scan.planted_values())
        for name in self.BY_NAME:
            for way in (
                '{}: str = "{}"',
                '{}: Final = "{}"',
                '{}: Final[str] = "{}"',
                'os.environ["{}"] = "{}"',
                'os.getenv("{}", "{}")',
                '{} = SecretStr("{}")',
                '{} = ("{}")',
                '{} = ["{}"]',
                '{} = b"{}"',
                "const key = process.env.{} ?? '{}';",
                "const {}: string = '{}';",
                '"\\"{}\\": \\"{}\\""',
                "- {} - {}",
                "- `{}` \N{EM DASH} `{}`",
                "{} is now {}",
            ):
                self.assertTrue(rings(way.format(name, values[name])), (name, way))

    def test_our_rules_know_the_names_of_a_secret(self):
        rings = self.our_rules()
        values = dict(scan.planted_values())
        for name in ("secretKey", "secret-key", "secretAccessKey", "secret key", "API key"):
            for label in ("STREAM_API_SECRET", "EXPO_TOKEN"):
                self.assertTrue(rings(f"{name} is now {values[label]}"), (name, label))

    def test_our_rules_reach_twenty_characters_behind_a_name(self):
        rings = self.our_rules()
        values = dict(scan.planted_values())
        for name in self.BY_NAME:
            self.assertTrue(rings(name + "." * 20 + values[name]), name)
            self.assertFalse(rings(name + "." * 21 + values[name]), name)

    def test_our_rules_tell_a_commit_from_a_secret(self):
        rings = self.our_rules()
        sha = secrets.token_hex(20)
        for before, after in [
            ("Secret search passed at ", "."),
            ("Secret search passed at `", "`"),
            ("| Secret search | `", "` |"),
            ("| Secret search | ", " |"),
            ("Password reset: commit ", ""),
        ]:
            self.assertFalse(rings(before + sha + after), before)
        for before, after in [("token ", ""), ("--token ", ""), ('TOKEN: str = "', '"')]:
            self.assertTrue(rings(before + sha + after), before)

    def test_our_rules_pass_a_placeholder_in_an_address(self):
        rings = self.our_rules()
        password = dict(scan.planted_values())["POSTGRES_PASSWORD"]
        for start, host in (("redis://", "cache.sample.org"), ("postgresql://app", "10.0.0.1:5432/app")):
            for word in ("<password>", "***", "${DB_PASSWORD}", "$DB_PASSWORD", "{{password}}"):
                self.assertFalse(rings(f"{start}:" + word + f"@{host}"), word)
            for sign in ("", "<", "$"):
                self.assertTrue(rings(f"{start}:" + sign + password + f"@{host}"), sign)

    def test_each_planted_kind_has_its_real_form(self):
        forms = {
            "R2_SECRET_ACCESS_KEY": "[0-9a-f]{64}",
            "RAILWAY_TOKEN": "[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}",
            "POSTGRES_PASSWORD": "[A-Za-z]{32}",
            "STREAM_API_SECRET": "[a-z0-9]{64}",
            "CLOUDFLARE_API_TOKEN": r"(?=.*-)(?=.*_)[\w-]{40}",
            "EXPO_TOKEN": r"(?=.*-)(?=.*_)[\w-]{40}",
        }
        for _ in range(50):
            values = dict(scan.planted_values())
            self.assertEqual(len(values), 15)
            for label, form in forms.items():
                self.assertRegex(values[label], rf"\A{form}\Z")
            # What goes by the line for randomness holds no sign twice, so no draw can miss it.
            for label in ("CLOUDFLARE_API_TOKEN", "EXPO_TOKEN"):
                self.assertEqual(len(set(values[label])), 40)
            first, last = values["DJANGO_SECRET_KEY"].split("!@#$%^&*()-+=")
            self.assertEqual((len(set(first)), len(set(last))), (23, 22))

    def test_no_draw_of_amazons_sample_can_miss(self):
        # Gitleaks's own rule for it has a line for randomness too, at 3.
        for _ in range(50):
            value = dict(scan.planted_values())["AWS_ACCESS_KEY_ID"]
            self.assertRegex(value, r"\AAKIA[A-Z2-7]{16}\Z")
            self.assertEqual(len(set(value[4:])), 16)

    def test_the_samples_stand_in_three_ways_of_code_and_three_of_a_document(self):
        shutil.copytree(ROOT / "security", "security")
        forms = collections.defaultdict(list)

        def tool(args, **_):
            files = list(Path(args[-1]).iterdir())
            for path in files:
                forms[path.name].append(path.read_text())
            return self.answer([{"File": str(path)} for path in files], status=3)

        with patch.object(scan.subprocess, "run", side_effect=tool):
            scan.secret_samples("gitleaks", self.temp)
        self.assertEqual(len(forms), 91)
        value = forms["case-1-0.py"][0].split('"')[1]
        name = "POSTGRES_PASSWORD"
        expected = {
            "case-1-0.py": f'{name} = "{value}"',
            "case-1-1.py": f'{name}: Final = "{value}"',
            "case-1-2.py": f'os.environ["{name}"] = "{value}"',
            "case-1-3.md": f"{name}: {value}",
            "case-1-4.md": f"- `{name}` = `{value}`",
            "case-1-5.md": f"| {name} | {value} |",
        }
        for file, text in expected.items():
            self.assertTrue(forms[file] == [text, text], file)

    def test_the_samples_stand_in_each_form_and_in_a_skipped_path(self):
        shutil.copytree(ROOT / "security", "security")
        hide = None

        def tool(args, **_):
            files = [path for path in Path(args[-1]).iterdir() if path.name != hide]
            report = [{"File": str(path)} for path in files]
            return self.answer(report, status=3)

        with patch.object(scan.subprocess, "run", side_effect=tool):
            # One of a plain name, of a typed constant, of os.environ and of a document.
            shown = ("case-0-0.py", "case-3-1.py", "case-6-2.py", "case-14-3.md", "package-lock.json")
            for hide in (None, *shown):
                with tempfile.TemporaryDirectory() as folder:
                    if hide is None:
                        scan.secret_samples("gitleaks", Path(folder))
                        continue
                    with self.assertRaisesRegex(scan.ScanError, "sample missed"):
                        scan.secret_samples("gitleaks", Path(folder))

    def selected(self, names):
        """Which files go to Ruff and to zizmor, of those that Git knows."""
        head = {}
        for name in names:
            path = self.temp / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text("text")
            head[name] = ("100644", "oid")
        hits = [(("ruff", code, "", ""), []) for code in ("S307", "TID251", "PTH123")]
        with (
            patch.object(scan, "tool", return_value="tool"),
            patch.object(scan, "ruff", side_effect=[hits, []]) as lint,
            patch.object(
                scan, "zizmor", side_effect=[[(("zizmor", "unpinned-uses", "", ""), [])], []]
            ) as workflows,
        ):
            scan.static_scan(self.temp, head, [])
        return [call.call_args.args[1] for call in (lint, workflows)]

    def test_which_files_are_selected_and_which_are_not(self):
        python = ["services/api/a.py", "services/api/b/c.pyi", "scripts/a.py", "scripts/b/test_c.py"]
        yaml = [
            ".github/workflows/a.yml",
            ".github/workflows/b.yaml",
            ".github/actions/ours/action.yml",
            "action.yaml",
            "tools/deep/action.yml",
        ]
        others = ["services/api/tests/test_a.py", "scripts/test_a.py", "proofs/a.py", "a.py"]
        others += ["services/api/a.yml", "tools/reaction.yml", "tools/action.yml.md"]
        self.assertEqual(self.selected(python + yaml + others), [python, yaml])

    def test_the_workflow_compares_a_push_with_main_or_the_push_before(self):
        text = (ROOT / ".github/workflows/foundation.yml").read_text()
        step = text.split("      - name: Compare locks with the merge base\n")[1].split("\n\n")[0]
        base = "github.event.pull_request.base.sha || github.event.before"
        self.assertIn("          COMPARE_BASE: ${{ " + base + " }}\n", step)
        script = textwrap.dedent(step.split("        run: |\n")[1])
        scan.git("init", "-q")
        identity = ("-c", "user.name=Test", "-c", "user.email=test@example.invalid")
        scan.git(*identity, "commit", "-q", "--allow-empty", "-m", "main")
        main = scan.git("rev-parse", "HEAD").strip()
        scan.git("update-ref", "refs/remotes/origin/main", main)
        (self.temp / "python3").write_text('#!/bin/sh\necho "$@"\n')
        (self.temp / "python3").chmod(0o700)
        before = "b" * 40
        for event, ref, given, expected in [
            ("push", "refs/heads/claude/work", before, main),
            ("push", "refs/heads/claude/work", "0" * 40, main),
            ("push", "refs/heads/main", before, before),
            ("pull_request", "refs/pull/1/merge", before, before),
        ]:
            env = {"PATH": f"{self.temp}:{os.environ['PATH']}", "COMPARE_BASE": given}
            env |= {"GITHUB_EVENT_NAME": event, "GITHUB_REF": ref}
            result = subprocess.run(["bash", "-ec", script], env=env, capture_output=True, text=True)
            expected = f"-I scripts/security_scan.py advisories --base {expected}\n"
            self.assertEqual((result.stdout, result.returncode), (expected, 0), (event, ref))

    def test_the_step_of_the_search_shows_one_line_and_fails_with_the_scanner(self):
        """Its own text, with a stand-in for python3 that says and ends as told."""
        text = (ROOT / ".github/workflows/foundation.yml").read_text()
        job = text.split("    name: Secret search\n")[1].split("\n\n")[0]
        script = textwrap.dedent(job.split("        run: |\n")[1])
        (self.temp / "python3").write_text(
            '#!/bin/sh\n[ "$*" = "-I scripts/security_scan.py secrets" ] || exit 9\n'
            'printf "%s" "$SAYS"\necho "an error with a line of a file" >&2\nexit "$ENDS"\n'
        )
        (self.temp / "python3").chmod(0o700)
        unavailable = "Secret findings: unavailable"
        for says, ends, line, status in [
            ("Secret findings: 11\n", 0, "Secret findings: 11", 0),
            ("Secret findings: 12\n", 1, "Secret findings: 12", 1),
            ("Secret findings: unavailable\n", 1, unavailable, 1),
            ("", 1, unavailable, 1),
            ("", 0, unavailable, 1),
            ("a line of a file\nSecret findings: 11\n", 0, unavailable, 1),
            ("Secret findings: 11\na line of a file\n", 1, unavailable, 1),
        ]:
            env = {"PATH": f"{self.temp}:{os.environ['PATH']}", "SAYS": says, "ENDS": str(ends)}
            result = subprocess.run(["bash", "-ec", script], env=env, capture_output=True, text=True)
            self.assertEqual((result.stdout, result.stderr), (line + "\n", ""), (says, ends))
            self.assertEqual(result.returncode, status, (says, ends))

    def test_each_command_refuses_a_tools_own_settings_file(self):
        for command in (["secrets"], ["static"], ["daily"], ["advisories", "--base", "a" * 40]):
            for name, status in (("a/.gitleaksignore", 1), ("a/other.toml", 0)):
                log = io.StringIO()
                with (
                    patch.dict(os.environ, {"HOME": "/"}, clear=True),
                    patch.object(scan, "inventory", return_value={name: ("100644", "oid")}),
                    patch.object(scan, "read_list", return_value=[]),
                    patch.object(scan, "secret_scan", return_value=0),
                    patch.object(scan, "static_scan"),
                    patch.object(scan, "advisory_scan"),
                    redirect_stdout(log),
                ):
                    self.assertEqual(scan.main(command), status, (command, name))
                self.assertEqual("unexpected tool file" in log.getvalue(), bool(status), command)

    def test_more_than_one_merge_base_is_refused(self):
        head = {"requirements.lock": ("100644", "oid")}
        for bases in ("", "one\ntwo\n"):
            with (
                patch.object(scan, "git", return_value=bases),
                patch.object(scan, "inventory", return_value=head),
            ):
                with self.assertRaisesRegex(scan.ScanError, "unique merge base"):
                    scan.comparison("a" * 40, head)

    def test_a_tools_exit_code_is_read(self):
        for status, exits in ((1, (0,)), (2, (0, 1)), (-9, (0, 3))):
            answer = subprocess.CompletedProcess([], status, b"[]", b"")
            with patch.object(scan.subprocess, "run", return_value=answer):
                with self.assertRaisesRegex(scan.ScanError, "tool failed"):
                    scan.run("tool", exits=exits)
                self.assertIs(scan.run("tool", exits=(status,)), answer)

    def test_an_error_of_ruffs_is_read_in_either_run(self):
        path = self.temp / "a.py"
        path.write_text("pass\n")
        for first, second, error in [
            (b"", b"warning", "reported an error"),
            (b"warning", b"", "file list incomplete"),
        ]:
            listed = subprocess.CompletedProcess([], 0, str(path).encode(), first)
            with patch.object(scan.subprocess, "run", side_effect=[listed, self.answer([], second)]):
                with self.assertRaisesRegex(scan.ScanError, error):
                    scan.ruff("ruff", [path.name])

    def workflow(self, ignored=False, log=None, jobs="{}"):
        """What the scanner makes of one zizmor finding, and the command that it starts."""
        path = self.temp / "flow.yml"
        path.write_text(f"on: push\njobs: {jobs}\n")
        span = {"offset_span": {"start": 9, "end": 15 + len(jobs)}, "start_point": {"row": 1}}
        place = {"key": {"Local": {"verbatim_path": path.name}}, "kind": "Primary"}
        report = [
            {
                "ident": "rule",
                "ignored": ignored,
                "locations": [{"symbolic": place, "concrete": {"location": span}}],
            }
        ]
        answer = self.answer(report, log or b"INFO audit: completed flow.yml\n")
        with patch.object(scan.subprocess, "run", return_value=answer) as process:
            found = scan.zizmor("zizmor", [path.name])
        return found, process.call_args.args[0]

    def test_the_workflow_check_runs_offline_and_strictly(self):
        ((key, texts),), args = self.workflow()
        self.assertEqual((key[:3], texts), (("zizmor", "rule", "flow.yml"), [(2, "jobs: {}")]))
        flags = "--offline --no-config --no-ignores --persona pedantic --no-progress --no-exit-codes"
        self.assertEqual(list(args), ["zizmor", *flags.split(), "--format", "json-v1", "--", "flow.yml"])
        with self.assertRaisesRegex(scan.ScanError, "ignored"):
            self.workflow(ignored=True)
        for log in (b"INFO audit: completed other.yml\n", b"WARN skipped\nINFO completed flow.yml\n"):
            with self.assertRaisesRegex(scan.ScanError, "every workflow"):
                self.workflow(log=log)

    def test_a_run_names_rows_and_prints_no_text_of_the_code(self):
        """Ruff marks the very value beside a name such as password, and a statement can hold one."""
        drawn = ["".join(secrets.choice(string.ascii_lowercase) for _ in range(12)) for _ in range(5)]
        default, argument, variable, held, flow = drawn
        source = (
            f'def opens(password="{default}"):\n'
            f'    sign(password="{argument}")\n'
            f'    password = "{variable}"\n'
            "    return tool.run(one,\n"
            f'        key="{held}")\n'
        )
        findings, lines = [], []
        for rule, text, rows in [
            ("S107", f'"{default}"', "1"),
            ("S106", f'password="{argument}"', "2"),
            ("S105", f'"{variable}"', "3"),
            ("S603", "tool.run", "4-5"),
        ]:
            ((key, texts),) = self.marked(source, text, rule)
            findings.append((key, texts))
            lines.append(f"Unlisted ruff {rule} 'marked.py' rows {rows} digest {key[3]} count 1")
        # Two places of one workflow finding, and one of them ends at its line feed.
        ((key, texts),), _ = self.workflow(jobs='{a: "' + flow + '"}')
        findings.append((key, [*texts, (4, f"{flow}\n{flow}\n")]))
        lines.append(f"Unlisted zizmor rule 'flow.yml' rows 2, 4-5 digest {key[3]} count 1")
        for name in ("CI", "ELSEWHERE"):
            with patch.dict(os.environ, {name: "true"}, clear=True):
                passed, log = self.check([], findings)
            self.assertFalse(passed)
            # First, and without the log in the message: a test that fails prints no value either.
            self.assertFalse(any(value in log for value in drawn), "a value is printed")
            self.assertFalse(any(word in log for word in ("password", "sign", "tool", "jobs")), "text")
            self.assertEqual(log.splitlines(), lines)

    def test_a_link_or_a_missing_file_is_refused(self):
        hits = [(("ruff", code, "", ""), []) for code in ("S307", "TID251", "PTH123")]
        flow = [(("zizmor", "unpinned-uses", "", ""), [])]
        for folder in ("services/api", ".github/workflows"):
            Path(folder).mkdir(parents=True)
        for name in ("services/api/a.py", ".github/workflows/a.yml"):
            path = Path(name)
            for mode, kind in [
                ("100644", "file"),
                ("120000", "file"),
                ("160000", "file"),
                ("100644", "link"),
                ("100644", "gone"),
            ]:
                path.unlink(missing_ok=True)
                if kind == "file":
                    path.write_text("text")
                elif kind == "link":
                    path.symlink_to(SAMPLES / "python.sample")
                with (
                    self.subTest(name=name, mode=mode, kind=kind),
                    patch.object(scan, "tool", return_value="tool"),
                    patch.object(scan, "ruff", side_effect=[hits, []]),
                    patch.object(scan, "zizmor", side_effect=[flow, []]),
                ):
                    if (mode, kind) == ("100644", "file"):
                        scan.static_scan(self.temp, {name: (mode, "oid")}, [])
                        continue
                    with self.assertRaisesRegex(scan.ScanError, "non-file"):
                        scan.static_scan(self.temp, {name: (mode, "oid")}, [])

    def test_the_command_of_the_search_for_secrets(self):
        flags = "--no-banner --no-color --ignore-gitleaks-allow --redact=100".split()
        history = ["--log-opts=--diff-merges=remerge --no-ext-diff --no-textconv --text HEAD"]
        good = b"INF 7 commits scanned.\nINF no leaks found\n"
        for kind, extra in (("git", history), ("dir", [])):
            _, calls = self.searches([self.answer([], good)] * 2, kind == "git")
            self.assertEqual(len(calls), 2)
            for args, _ in calls:
                expected = ["gitleaks", kind, "--config", args[3], *flags]
                expected += ["--gitleaks-ignore-path", str(self.temp / "scratch"), "--exit-code=3"]
                self.assertEqual(args, [*expected, "-f", "json", "-r", "-", *extra, "."])

    def test_a_search_that_did_not_read_everything_fails_in_either_run(self):
        good = self.answer([], b"INF 7 commits scanned.\n")
        self.assertEqual(self.searches([good, good])[0], [])
        for log in (
            b"INF 7 commits scanned.\nERR could not read\n",
            b"INF 7 commits scanned.\nFTL stopped\n",
            b"INF 7 commits scanned.\nWRN skipped a file\n",
            b"INF 0 commits scanned.\n",
            b"INF no leaks found\n",
        ):
            bad = self.answer([], log)
            for answers in ([bad, good], [good, bad]):
                with self.assertRaises(scan.ScanError, msg=log):
                    self.searches(answers)

    def test_the_search_refuses_a_shallow_history_and_runs_its_samples_first(self):
        for shallow, samples, error in [
            ("false\n", None, None),
            ("true\n", None, "shallow"),
            ("false\n", scan.ScanError("secret sample missed"), "sample missed"),
        ]:
            with (
                patch.object(scan, "tool", return_value="tool"),
                patch.object(scan, "git", return_value=shallow),
                patch.object(scan, "secret_samples", side_effect=samples) as probe,
                patch.object(scan, "gitleaks", return_value=[]) as search,
            ):
                if error is None:
                    self.assertEqual(scan.secret_scan(self.temp, []), 0)
                    search.assert_called_once()
                else:
                    with self.assertRaisesRegex(scan.ScanError, error):
                        scan.secret_scan(self.temp, [])
                    search.assert_not_called()
                probe.assert_called_once()

    def test_the_command_of_the_search_for_advisories(self):
        def tool(args, **_):
            args = [str(arg) for arg in args]
            start = "scan source --all-packages --all-vulns --no-resolve --no-ignore --config".split()
            self.assertEqual(args[1:8], start)
            self.assertEqual(Path(args[8]).read_text(), "")
            self.assertEqual(args[9:13], ["--format", "json", "--verbosity", "warn"])
            self.assertEqual(args[13], "--lockfile")
            package = {"name": "library", "ecosystem": "PyPI", "version": "1.0"}
            return self.answer(
                {"results": [{"source": {"path": args[14]}, "packages": [{"package": package}]}]}
            )

        with patch.object(scan.subprocess, "run", side_effect=tool) as process:
            found = scan.osv("scanner", self.temp / "probe", {"HEAD": {API: b"library==1.0"}})
        self.assertEqual(found, {"HEAD": set()})
        process.assert_called_once()

    def test_missing_files_and_silent_samples(self):
        shutil.copytree(ROOT / "security", "security")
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

    def search(self, ci, entries=(), **changes):
        """What a run of the search for secrets says, and how it ends."""
        log = io.StringIO()
        stand_ins = dict(
            inventory=lambda ref: {},
            read_list=lambda today: list(entries),
            git=lambda *args: "false",
            tool=lambda name, directory: name,
            secret_samples=lambda binary, directory: None,
            gitleaks=lambda *args: [],
        )
        with (
            patch.dict(os.environ, {"CI": "true"} if ci else {"HOME": "/"}, clear=True),
            patch.multiple(scan, **stand_ins | changes),
            redirect_stdout(log),
            redirect_stderr(log),
        ):
            status = scan.main(["secrets"])
        return status, log.getvalue().splitlines()

    def test_a_search_that_fails_says_why_outside_ci_alone(self):
        last = "Secret findings: unavailable"
        shallow = dict(git=lambda *args: "true")
        self.assertEqual(self.search(False, **shallow), (1, ["Scan failed: shallow history", last]))
        self.assertEqual(self.search(True, **shallow), (1, [last]))

    def test_any_other_error_says_nothing_of_itself(self):
        value = secrets.token_hex(16)
        for error in (OSError, ValueError, UnicodeError, KeyError):
            for ci in (False, True):
                said = self.search(ci, gitleaks=Mock(side_effect=error(f"line with {value}")))
                # Without the output in the message: a test that fails prints no value either.
                self.assertTrue(said == (1, ["Secret findings: unavailable"]), (error, ci))

    def test_an_entry_that_matches_nothing_is_named_outside_ci_alone(self):
        found, gone = "commit:file:rule:1", "commit:file:rule:2"
        entries = [{"kind": "secret", "fingerprint": name} for name in (found, gone)]
        report = dict(gitleaks=lambda *args: [{"Fingerprint": found}])
        last = "Secret findings: 1"
        self.assertEqual(self.search(False, entries, **report), (1, [f"Ended {gone!r}", last]))
        self.assertEqual(self.search(True, entries, **report), (1, [last]))
        self.assertEqual(self.search(False, entries[:1], **report), (0, [last]))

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
