"""The job's secret check of the composed suite's output (SV5 A2; its brief's D14), as
``chat_scan`` is for the chat suite.

The composed suite's own job, "Database proof checks (composed)", runs it after the suite::

    python -m glow_ordering_proof.composed_scan <directory> <log> <results JSON>

and, on what the job's commands before the suite printed (SV5 C2), for the job's values alone::

    python -m glow_ordering_proof.composed_scan --output <directory> <log>

``<directory>`` is the job's protected temporary directory. The check reads every value the job
holds there, from every file the job writes and no other: the PostgreSQL superuser's password, the
composed database's identity and the decoy database's (each whole, and its run's part alone),
and, from ``secrets/``, the server's three secret files as the loader reads them (the Django
``SECRET_KEY``, the database role's password and each line of the signing key). It looks for each
value in the suite's log and in its results JSON, and it reads the suite's own result line for each
of its scans (its secrets and its member values), which must say clean with 0 found, of at least one
value held and at least one log record and one write read: a scan of nothing shows nothing (SV5
C2-C1; DM-116, B2). It passes only when the results JSON is there, no value is found in either file
and the suite reported both scans clean. A suite whose cases failed writes its results too, and its
output passes like another's; the job fails on the suite's own status. On a refusal it
removes the results JSON, so nothing is left to upload. It prints counts, file names and, when a
scan of the suite's was not clean, which one and the kind of value and the text it was found in, in
this module's own fixed words (C2); never a value or a line of either file. It imports nothing
outside the standard library and ``identity_scan``.
"""

from __future__ import annotations

import re
import sys
from collections.abc import Sequence
from dataclasses import dataclass
from pathlib import Path

from glow_ordering_proof.identity_scan import ScanError, found_in, results_text, withhold

VALUE_FILES = (
    "superuser-password",
    "identity",
    "decoy-identity",
    "secrets/GLOW_DJANGO_SECRET_KEY",
    "secrets/GLOW_DATABASE_RUNTIME_SECRET",
)
# An identity is the app's fixed prefix and the run's part: the run's part is looked for alone too.
IDENTITY_FILES = ("identity", "decoy-identity")
IDENTITY_PREFIX = "glow-app:"
KEY_FILES = ("secrets/GLOW_JWT_SIGNING_KEY",)
# The suite's own result lines, each read as a whole line: exactly one line for each scan, at the
# start of its line, clean, with 0 found, and with no 0 for what was held or read. The word "clean"
# elsewhere in the log counts for nothing.
SUITE_RESULT_LINES = (
    (
        "composed secret scan: ",
        re.compile(
            r"composed secret scan: clean \([1-9]\d* secrets held; 0 found in [1-9]\d* log records,"
            r" [1-9]\d* writes, the server processes' output and the results JSON\)"
        ),
    ),
    (
        "composed value scan: ",
        re.compile(
            r"composed value scan: clean \([1-9]\d* member values held;"
            r" 0 found in the same output\)"
        ),
    ),
)
# Where the suite's value scan found something, in the suite's own fixed words: a kind of value and
# the name of a text (``profile_support.KINDS``, ``profile_suite.output_texts``, which a test holds
# equal to these). A line with anything else in it is not one of these and is never repeated.
KINDS = (
    "a date",
    "a time",
    "a decimal (a coordinate, an internal point or a distance)",
    "a text value (own words, a place, a sensitive value, a photo's key or reference)",
)
TEXTS = (
    "the log records",
    "the process's writes",
    "the response headers",
    "the results JSON",
    "the server processes' output",
)
WHERE = frozenset(f"{kind} in {text}" for kind in KINDS for text in TEXTS)
# How the suite says where its value scan found something.
FOUND_WHERE = "composed value scan: FOUND: "
PASSED = 0
REFUSED = 3


def suite_reported_clean(log_text: str) -> bool:
    """Whether the suite's own result line for each scan, and only that line, says clean."""
    lines = log_text.splitlines()
    for prefix, clean in SUITE_RESULT_LINES:
        own = [line for line in lines if line.startswith(prefix)]
        if len(own) != 1 or clean.fullmatch(own[0]) is None:
            return False
    return True


def suite_findings(log_text: str) -> list[str]:
    """Why the suite's own scans are not clean, for a log that is withheld: for each scan whether
    its one result line is there and clean, and where the value scan found something. Each is
    built from this module's own words, never from a line of the log. A scan with a line this
    module does not recognize, or with any line beside a clean one, is not called clean."""
    lines = log_text.splitlines()
    found = {line.removeprefix(FOUND_WHERE) for line in lines if line.startswith(FOUND_WHERE)}
    said = []
    for prefix, clean in SUITE_RESULT_LINES:
        every = [line for line in lines if line.startswith(prefix)]
        own = [line for line in every if line.startswith((f"{prefix}clean (", f"{prefix}FOUND ("))]
        if len(own) != 1:
            result = f"{len(own)} result lines, not one"
        elif clean.fullmatch(own[0]) and every == own:
            result = "clean"
        else:
            result = "not clean"
        said.append(f"{prefix}{result}")
    return said + [f"composed value scan: {where}" for where in sorted(found & WHERE)]


def job_values(directory: Path) -> list[str]:
    values: list[str] = []
    try:
        for name in VALUE_FILES:
            value = (directory / name).read_text(encoding="ascii").strip()
            values.append(value)
            if name in IDENTITY_FILES:
                if not value.startswith(IDENTITY_PREFIX):
                    raise ScanError("an identity file of the job's directory is malformed")
                values.append(value.removeprefix(IDENTITY_PREFIX))
        for name in KEY_FILES:
            pem = (directory / name).read_text(encoding="ascii")
            values += [line for line in pem.splitlines() if line and not line.startswith("-----")]
    except (OSError, UnicodeDecodeError):
        raise ScanError("a secret file of the job's directory could not be read") from None
    if len(values) < len(VALUE_FILES) + 10 or not all(values):
        raise ScanError("a secret file of the job's directory is empty")
    return values


@dataclass(frozen=True)
class Scan:
    found_in_log: int
    found_in_results: int
    results_present: bool
    suite_clean: bool
    findings: tuple[str, ...] = ()

    def passed(self) -> bool:
        found = self.found_in_log + self.found_in_results
        return found == 0 and self.results_present and self.suite_clean


def scan(directory: Path, log: Path, results: Path) -> Scan:
    values = job_values(directory)
    try:
        log_text = log.read_text(encoding="utf-8", errors="replace")
    except OSError:
        raise ScanError("the suite's log could not be read") from None
    present = results.exists()
    found_results = 0
    if present:
        try:
            raw = results.read_text(encoding="utf-8", errors="replace")
        except OSError:
            raise ScanError("the suite's results JSON could not be read") from None
        found_results = found_in(values, results_text(raw))
    clean = suite_reported_clean(log_text)
    findings = () if clean else tuple(suite_findings(log_text))
    return Scan(found_in(values, log_text), found_results, present, clean, findings)


def scan_output(directory: Path, log: Path) -> int:
    """The job's values in the output of a command that is not the suite. Counts only."""
    try:
        found = found_in(job_values(directory), log.read_text(encoding="utf-8", errors="replace"))
    except ScanError as error:
        print(f"the job's secret check could not run: {error}")
        return REFUSED
    except OSError:
        print("the job's secret check could not run: the output could not be read")
        return REFUSED
    print(f"the job's secrets found in the commands' output: {found}")
    return PASSED if found == 0 else REFUSED


def main(argv: Sequence[str]) -> int:
    if len(argv) == 3 and argv[0] == "--output":
        return scan_output(Path(argv[1]), Path(argv[2]))
    if len(argv) != 3:
        print("usage: python -m glow_ordering_proof.composed_scan <directory> <log> <results>")
        return 2
    directory, log, results = (Path(arg) for arg in argv)
    try:
        outcome = scan(directory, log, results)
    except ScanError as error:
        print(f"the job's secret check could not run: {error}")
        removed = withhold(results)
        print(f"the results JSON {'was removed' if removed else 'is absent'}; nothing to upload")
        return REFUSED
    print(f"the job's secrets found in the composed suite's output: {outcome.found_in_log}")
    if outcome.results_present:
        print(f"the job's secrets found in the composed results JSON: {outcome.found_in_results}")
    else:
        print("the composed results JSON is absent: nothing to scan or upload")
    print(f"the suite's own scans (secrets, member values) reported clean: {outcome.suite_clean}")
    for finding in outcome.findings:
        print(f"  {finding}")
    if outcome.passed():
        return PASSED
    removed = withhold(results)
    print(f"the results JSON {'was removed' if removed else 'is absent'}; nothing to upload")
    return REFUSED


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
