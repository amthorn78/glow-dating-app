"""The job's secret check of the profile suite's output (SV2 Stage A; its brief's D12 and
acceptance check 12), as ``identity_scan`` is for the identity suite.

The profile suite's own job, "Database proof checks (profile)", runs it after the suite::

    python -m glow_ordering_proof.profile_scan <directory> <log> <results JSON>

``<directory>`` is the job's protected temporary directory. The check reads every secret value the
job holds there, from every secret file the job writes and no other (SV4 A0, D2): the profile
settings' ``SECRET_KEY`` and JWT signing key, the profile database's marker, the decoy database's
marker (in ``identity-marker``; DM-96 AG1), the PostgreSQL superuser's password and every
password in the passfile. It looks for each in the suite's log and
in its results JSON, and it reads the suite's own result line for each of its scans (its secrets
and its member values), which must say clean with 0 found, of at least one value held and at least
one log record and one write read: a scan of nothing shows nothing (SV2-L; DM-116, BC10, as
``composed_scan`` has it). It passes only when the results JSON is there, no value is found in
either file and the suite reported both scans clean. On a refusal it removes the results
JSON, so nothing is left to upload. It prints counts and file names only, never a value or a
line of either file, and imports nothing outside the standard library and ``identity_scan``.
"""

from __future__ import annotations

import re
import sys
from collections.abc import Sequence
from dataclasses import dataclass
from pathlib import Path

from glow_ordering_proof.identity_scan import ScanError, found_in, results_text, withhold

VALUE_FILES = (
    "profile-secret-key",
    "profile-marker",
    "identity-marker",
    "superuser-password",
)
PASSFILE = "passfile"
KEY_FILES = ("profile-jwt-key.pem",)
SUITE_CLEAN = ("profile secret scan: clean", "profile value scan: clean")
# The suite's own result lines, each read as a whole line (C2, finding 15): exactly one line for
# each scan, at the start of its line, clean, with 0 found, and with no 0 for what was held or read.
# The word "clean" elsewhere in the log (a case's detail, say) counts for nothing.
SUITE_RESULT_LINES = (
    (
        "profile secret scan: ",
        re.compile(
            r"profile secret scan: clean \([1-9]\d* secrets held; 0 found in [1-9]\d* log records,"
            r" [1-9]\d* writes and the results JSON\)"
        ),
    ),
    (
        "profile value scan: ",
        re.compile(
            r"profile value scan: clean \([1-9]\d* member values held: [a-z ,]+;"
            r" 0 found in the same output\)"
        ),
    ),
)


def suite_reported_clean(log_text: str) -> bool:
    """Whether the suite's own result line for each scan, and only that line, says clean."""
    lines = log_text.splitlines()
    for prefix, clean in SUITE_RESULT_LINES:
        own = [line for line in lines if line.startswith(prefix)]
        if len(own) != 1 or clean.fullmatch(own[0]) is None:
            return False
    return True


PASSED = 0
REFUSED = 3


def job_values(directory: Path) -> list[str]:
    values: list[str] = []
    try:
        for name in VALUE_FILES:
            values.append((directory / name).read_text(encoding="ascii").strip())
        for line in (directory / PASSFILE).read_text(encoding="ascii").splitlines():
            if line.strip():
                values.append(line.rsplit(":", 1)[1])
        for name in KEY_FILES:
            pem = (directory / name).read_text(encoding="ascii")
            values += [line for line in pem.splitlines() if line and not line.startswith("-----")]
    except (OSError, UnicodeDecodeError, IndexError):
        raise ScanError("a secret file of the job's directory could not be read") from None
    return [value for value in values if value]


@dataclass(frozen=True)
class Scan:
    found_in_log: int
    found_in_results: int
    results_present: bool
    suite_clean: bool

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
    return Scan(found_in(values, log_text), found_results, present, clean)


def main(argv: Sequence[str]) -> int:
    if len(argv) != 3:
        print("usage: python -m glow_ordering_proof.profile_scan <directory> <log> <results>")
        return 2
    directory, log, results = (Path(arg) for arg in argv)
    try:
        outcome = scan(directory, log, results)
    except ScanError as error:
        print(f"the job's secret check could not run: {error}")
        removed = withhold(results)
        print(f"the results JSON {'was removed' if removed else 'is absent'}; nothing to upload")
        return REFUSED
    print(f"the job's secrets found in the profile suite's output: {outcome.found_in_log}")
    if outcome.results_present:
        print(f"the job's secrets found in the profile results JSON: {outcome.found_in_results}")
    else:
        print("the profile results JSON is absent: nothing to scan or upload")
    print(f"the suite's own scans (secrets, member values) reported clean: {outcome.suite_clean}")
    if outcome.passed():
        return PASSED
    removed = withhold(results)
    print(f"the results JSON {'was removed' if removed else 'is absent'}; nothing to upload")
    return REFUSED


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
