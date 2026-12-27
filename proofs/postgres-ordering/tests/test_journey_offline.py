"""AC1-B C2 (DM-128, BO4), with no database and no server: what the journey's job shows.

Each step of ``app-journey`` that can show a run's output is run as the workflow writes it, on
stand-ins for its commands, in a tree made for the test. The stand-ins print a made-up value of the
run, and the test looks for that value in what the job's log would hold. So another line that prints
is seen too, wherever it stands inside those four steps. The rest of the job is not run here.
"""

from __future__ import annotations

import re
import subprocess
import tempfile
import threading
import unittest
from pathlib import Path

from tests.test_composed_offline import Secrets
from tests.test_identity_offline import workflow_step

JOB = "app-journey"
# What the run prints, and what only the server's own log holds.
VALUE = "synthetic-value-of-the-run"
SERVED = "synthetic-value-of-the-server"
PREPARED = "AC1: apply the reviewed migrations from zero"
CLIENT = "AC1: run the app's client against the server"
BROWSER = "AC1: walk the journey in a browser"
STOPPED = "AC1: stop the server"
# The one place that a failed case names in each file of a suite's stand-in, as the step shows them.
PLACES = {
    CLIENT: ("client.test.ts:88", "member.test.ts:77"),
    BROWSER: ("browser.spec.ts:202",),
}
# What each scan of a ledger asks for at least: of each kind that a sign-in has and, where a
# member's own way is walked, of each kind that this has (AC2-A).
MINIMA = {CLIENT: ["5,1"], BROWSER: ["5"], STOPPED: ["10,1"]}
# How a scan ends: clean, not clean, and one that cannot run (no such command, or its own refusal).
CLEAN, ENDS_BADLY = 0, (1, 3, 127)

NPM = """#!/bin/bash
case "$*" in
  *test:journey:browser)
    echo '  ✓  1 journey/browser.spec.ts:11:5 › one case'
    echo '  ✘  2 journey/browser.spec.ts:202:5 › another with {value}'
    echo '  -  3 journey/browser.spec.ts:303:5 › one that did not run'
    echo '    at /made-up/journey/browser.spec.ts:202:9' ;;
  *)
    echo '✔ one case at journey/client.test.ts:11:1'
    echo '✖ another at journey/client.test.ts:88:1 with {value}'
    echo '﹣ one that did not run, at journey/client.test.ts:303:1'
    echo '    at made-up (file:///made-up/journey/client.test.ts:88:9)'
    echo '✔ a member at journey/member.test.ts:12:1'
    echo '✖ another member at journey/member.test.ts:77:1' ;;
esac
printf '%s' '{summary}'
echo "{value}" >&2
exit {run}
"""
# How each runner ends its output: Node's counts each kind on a line of its own, also none, and
# Playwright's names a kind only when it counts one.
NODE_SUMMARY = "ℹ tests 31\nℹ pass 31\nℹ fail 0\nℹ cancelled 0\nℹ skipped 0\nℹ todo 0\n"
SUMMARIES = {CLIENT: NODE_SUMMARY, BROWSER: "\n  9 passed (1.4m)\n"}
LEFT_OUT = {
    CLIENT: [
        NODE_SUMMARY.replace(f"ℹ {kind} 0", f"ℹ {kind} {count}")
        for kind in ("skipped", "cancelled", "todo")
        for count in (1, 12)
    ],
    BROWSER: [
        f"\n{line}  8 passed (1.4m)\n"
        for line in ("  1 skipped\n", "  1 did not run\n", "  12 skipped\n  2 did not run\n")
    ],
}
COUNTED = "FAIL: the run's own summary counts a case as skipped or as not run\n"
# The journey's own scan. It names the file it was given, so that a scan of another file is seen.
NODE = """#!/bin/bash
echo "journey scan of ${{@: -1}}" >> "{calls}"
[ "$1" = journey/scan.ts ] || exit 9
exit {scan}
"""
PYTHON = """#!/bin/bash
case "$*" in
  *composed_scan*) echo "job scan of ${{@: -1}}" >> "{calls}"; exit {job_scan} ;;
  *"django migrate"*) echo "migrated {value}"; echo "{value}" >&2; exit {run} ;;
  *composed-serve*) echo '{{"event": "{event}"}}'; echo "{served}" | tee /dev/stderr ;;
  *) exit 9 ;;
esac
"""


class ShownOutputTests(unittest.TestCase):
    def setUp(self) -> None:
        self.secrets = Secrets()
        self.addCleanup(self.secrets.close)
        self.dir = self.secrets.job
        (self.dir / "identity").write_text("glow-app:" + "b" * 32 + "\n", encoding="ascii")
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        self.app = self.root / "apps" / "mobile"
        self.proof = self.root / "proofs" / "postgres-ordering"
        for made in (self.app, self.proof, self.root / "bin"):
            made.mkdir(parents=True)
        self.calls = self.root / "calls"

    def ran(
        self,
        name: str,
        *,
        run: int = 0,
        scan: int = 0,
        job_scan: int = 0,
        event: str = "composed_serving",
        named: bool = True,
        summary: str = "",
    ) -> tuple[int, str]:
        """The step's whole script, and the log that it leaves."""
        self.calls.write_text("", encoding="utf-8")
        # The browser's step waits a minute from this moment, which is long past.
        (self.dir / "client-finished").write_text("0\n", encoding="ascii")
        for command, text in (
            ("npm", NPM if named else re.sub(r"journey/\S+:\d+:\d+", "no place", NPM)),
            ("node", NODE),
            ("python", PYTHON),
            ("sleep", "#!/bin/bash\n"),
        ):
            script = self.root / "bin" / command
            script.write_text(
                text.format(
                    value=VALUE,
                    served=SERVED,
                    event=event,
                    calls=self.calls,
                    run=run,
                    scan=scan,
                    job_scan=job_scan,
                    summary=summary,
                ),
                encoding="utf-8",
            )
            script.chmod(0o700)
        done = subprocess.run(
            ["bash", "--noprofile", "--norc", "-eo", "pipefail", "-c", self.script(name)],
            cwd=self.proof if name == PREPARED else self.app,
            env={
                "PATH": f"{self.root / 'bin'}:/usr/bin:/bin",
                "HOME": str(self.root),
                "LANG": "C.UTF-8",
                "DIR": str(self.dir),
            },
            capture_output=True,
            text=True,
            timeout=60,
            check=False,
        )
        return done.returncode, done.stdout + done.stderr

    def script(self, name: str) -> str:
        return workflow_step(JOB, name).split("        run: |\n", 1)[1]

    def scans(self) -> list[str]:
        return self.calls.read_text(encoding="utf-8").splitlines()

    def test_an_output_is_shown_once_both_scans_of_it_are_clean(self) -> None:
        for name, log in ((CLIENT, "journey-client.log"), (BROWSER, "journey-browser.log")):
            with self.subTest(step=name):
                status, shown = self.ran(name)
                self.assertEqual(status, 0, shown)
                self.assertEqual(shown.count(VALUE), 2)
                self.assertEqual(
                    self.scans(),
                    [f"journey scan of {self.dir / log}", f"job scan of {self.dir / log}"],
                )

    def test_a_run_that_failed_and_scanned_clean_is_shown_and_fails_the_step(self) -> None:
        for name in (PREPARED, CLIENT, BROWSER):
            with self.subTest(step=name):
                status, shown = self.ran(name, run=1)
                self.assertNotEqual(status, 0)
                self.assertEqual(shown.count(VALUE), 2)

    def test_after_a_scan_not_clean_or_that_cannot_run_only_fixed_words_counts_and_places_are_shown(
        self,
    ) -> None:
        withheld = {
            CLIENT: "the full output is withheld: 2 cases passed, 2 lines of failures\n",
            BROWSER: "the full output is withheld: 1 cases passed, 1 failed\n",
        }
        for name, words in withheld.items():
            for bad in ENDS_BADLY:
                for scans in ((bad, CLEAN), (CLEAN, bad), (bad, bad)):
                    for run in (0, 1):
                        with self.subTest(step=name, scans=scans, run=run):
                            status, shown = self.ran(
                                name, run=run, scan=scans[0], job_scan=scans[1]
                            )
                            self.assertNotEqual(status, 0)
                            place = "".join(f"{each}\n" for each in PLACES[name] if run)
                            self.assertEqual(shown, place + words + "FAIL: the scan did not pass\n")

    def test_a_failed_case_names_its_place_once_and_nothing_else_of_its_line(self) -> None:
        for name, places in PLACES.items():
            for scan in (CLEAN, *ENDS_BADLY):
                with self.subTest(step=name, scan=scan):
                    status, shown = self.ran(name, run=1, scan=scan)
                    self.assertNotEqual(status, 0)
                    # Of a passed case, and of one that did not run, no place is shown.
                    lines = [line for line in shown.splitlines() if re.search(r"\.ts:\d+$", line)]
                    self.assertEqual(lines, list(places))
                    self.assertEqual(shown.count(VALUE), 2 if scan == CLEAN else 0)

    def test_a_run_that_passed_shows_no_place_of_its_own(self) -> None:
        for name, places in PLACES.items():
            for scan in (CLEAN, *ENDS_BADLY):
                with self.subTest(step=name, scan=scan):
                    _, shown = self.ran(name, run=0, scan=scan)
                    self.assertFalse(set(places) & set(shown.splitlines()))

    def test_a_failed_run_that_names_no_place_ends_as_before(self) -> None:
        for name in PLACES:
            with self.subTest(step=name):
                status, shown = self.ran(name, run=1, named=False)
                self.assertEqual((status, shown.count(VALUE)), (1, 2), shown)
                status, shown = self.ran(name, run=1, scan=3, named=False)
                self.assertEqual(status, 1)
                passed = f"the full output is withheld: {len(PLACES[name])} cases passed"
                self.assertTrue(shown.startswith(passed), shown)
                self.assertTrue(shown.endswith("FAIL: the scan did not pass\n"), shown)

    def test_a_run_whose_summary_counts_a_case_that_was_left_out_fails_whatever_else_passed(
        self,
    ) -> None:
        for name, summaries in LEFT_OUT.items():
            finished = self.dir / "client-finished"
            with self.subTest(step=name, left_out=False):
                status, shown = self.ran(name, summary=SUMMARIES[name])
                self.assertEqual((status, shown.count(VALUE)), (0, 2), shown)
                self.assertNotIn(COUNTED, shown)
                self.assertIn(SUMMARIES[name], shown)
                self.assertEqual(finished.read_text(encoding="ascii") == "0\n", name != CLIENT)
            for summary in summaries:
                with self.subTest(step=name, summary=summary):
                    status, shown = self.ran(name, summary=summary)
                    # Its output is shown first, since both scans of it are clean.
                    self.assertEqual((status, shown.count(VALUE)), (1, 2), shown)
                    self.assertIn(summary, shown)
                    self.assertTrue(shown.endswith(COUNTED), shown)
                    # The next step does not take the run for one that has finished.
                    self.assertEqual(finished.read_text(encoding="ascii"), "0\n")
                with self.subTest(step=name, summary=summary, scan=3):
                    status, shown = self.ran(name, summary=summary, scan=3)
                    self.assertEqual(status, 1)
                    self.assertTrue(shown.startswith("the full output is withheld: "), shown)
                    self.assertTrue(shown.endswith("FAIL: the scan did not pass\n"), shown)

    def test_each_scan_asks_for_every_kind_that_its_ledger_should_hold(self) -> None:
        for name, least in MINIMA.items():
            with self.subTest(step=name):
                asked = re.findall(
                    r'journey/scan\.ts "\$DIR/[a-z-]*ledger" (\S+) ', self.script(name)
                )
                self.assertEqual(asked, least)

    def test_the_migrations_output_is_shown_once_its_scan_is_clean(self) -> None:
        log = f"job scan of {self.dir / 'journey-prepared.log'}"
        status, shown = self.ran(PREPARED)
        self.assertEqual((status, shown.count(VALUE), self.scans()), (0, 2, [log]), shown)
        self.assertNotIn(SERVED, shown)
        for bad in ENDS_BADLY:
            for run in (0, 1):
                with self.subTest(scan=bad, run=run):
                    status, shown = self.ran(PREPARED, run=run, job_scan=bad)
                    self.assertNotEqual(status, 0)
                    self.assertEqual(shown, "FAIL: the output of the migrations is withheld\n")

    def test_the_servers_own_log_is_never_shown(self) -> None:
        status, shown = self.ran(PREPARED, event="another")
        self.assertNotEqual(status, 0)
        self.assertIn("FAIL: the server did not start (its output is withheld)", shown)
        self.assertNotIn(SERVED, shown)
        for scans in ((CLEAN, CLEAN), (3, CLEAN), (CLEAN, 3)):
            with self.subTest(scans=scans):
                server = subprocess.Popen(["/usr/bin/sleep", "60"])
                # A child that has ended keeps its number until it is waited for.
                waiting = threading.Thread(target=server.wait)
                waiting.start()
                self.addCleanup(waiting.join)
                self.addCleanup(server.kill)
                for name, text in (
                    ("serving.pid", str(server.pid)),
                    ("serving.log", f'{{"event": "one"}}\n{SERVED}'),
                    ("serving.out", f"serving {SERVED}"),
                    ("client-ledger", VALUE),
                    ("browser-ledger", VALUE),
                ):
                    (self.dir / name).write_text(text + "\n", encoding="utf-8")
                status, shown = self.ran(STOPPED, scan=scans[0], job_scan=scans[1])
                self.assertEqual(status == 0, scans == (CLEAN, CLEAN), shown)
                self.assertNotIn(SERVED, shown)
                self.assertNotIn(VALUE, shown)


if __name__ == "__main__":
    unittest.main()
