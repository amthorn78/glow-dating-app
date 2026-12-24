"""The composed suite's run (SV5 A2; its brief's D14): ``python -m glow_ordering_proof composed``.

On the composed suite's own disposable database, in its own job, after ``migrate`` and
``makemigrations --check --dry-run``: it refuses a database an earlier run used, records the server
and the migration ledger, serves the composed server's own WSGI application on a loopback socket in
this process, runs every case in ``composed_cases`` in order, then checks that no secret the run
handled (the identity suite's ``SecretLedger``: passwords, codes, tokens, the run's three secret
files, the values derived from ``SECRET_KEY`` and the database's identity) and no member value it
sent (``ValueLedger``), no account's identifier, nothing of an answer of the chart stand-in, kept
or thrown away (SV5 C2-C1), and no digest of a value a member left (SV2-L), appears in any log
record, in anything the process wrote, in a response header, in anything a server process it started
printed, or in the results JSON it would write. A results JSON that holds one is not written. It
prints one line per case and ``COMPOSED VERDICT: PASS`` or ``FAIL``, and exits 0 only on a pass. The
job's own check (``composed_scan``) then scans the log and the JSON with the job's values before the
JSON is uploaded.

The server's log goes where the server sends it, to the process's stderr, as one declared event
per line; the suite reads it there with everything else (``logging_to_the_capture``).

Before its first statement it installs D14's record of every row lock the process sends
(``row_locks``), and checks it before the verdict, as the other suites do.

``readiness`` is the second command, ``composed-readiness``: it starts the real server as a
process, reads its two health routes and stops it. The job runs it before the migrations, where
the server must be alive and not ready.
"""

from __future__ import annotations

import json
import time
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any

from glow_ordering_proof.profile_suite import (
    CaseRecord,
    duration,
    migration_times,
    output_texts,
    used_database_reasons,
)

SETTINGS = "glow_ordering_proof.composed_settings"
SCAN_CLEAN = "composed secret scan: clean"
SCAN_FOUND = "composed secret scan: FOUND"
VALUES_CLEAN = "composed value scan: clean"
VALUES_FOUND = "composed value scan: FOUND"
# The text the value scan reads here beside ``output_texts``'s, by name, for its messages.
PROCESSES = "the server processes' output"
NOT_READY = "not_ready"
READY = "ready"


@dataclass
class ComposedReport:
    server: dict[str, str]
    ledger: list[tuple[str, str, str]]
    cases: list[CaseRecord] = field(default_factory=list)
    seconds: float = 0.0
    secrets_held: int = 0
    secrets_found: int = -1
    values_held: int = 0
    values_found: int = -1
    # D14 (SV3 Stage B): the row locks the suite sent, checked before its verdict.
    row_locks: dict[str, Any] = field(default_factory=dict)
    row_lock_failures: int = 0
    # The log records the scans read, before their formatting: a run that read none proves nothing.
    log_records: int = 0

    def passed(self) -> bool:
        return (
            bool(self.cases)
            and all(c.passed for c in self.cases)
            and self.secrets_found == 0
            and self.values_found == 0
            and self.row_lock_failures == 0
            and self.log_records > 0
        )

    def to_json(self) -> str:
        return json.dumps(asdict(self), indent=2, sort_keys=True)


def _file_secrets() -> list[str]:
    """The run's three secrets as the loader read them, the values derived from ``SECRET_KEY``
    (the discovery pages' cursors are keyed by it), and the database's identity, which is no
    credential but is never to be output either."""
    from glow_server import loader, secret_files

    from glow_ordering_proof import identity_environment
    from glow_ordering_proof.discovery_support import derived_from_secret_key

    configuration = loader.process_configuration()
    held = configuration.secrets
    values = [
        held.value(secret_files.DJANGO_SECRET_KEY),
        held.value(secret_files.DATABASE_RUNTIME_SECRET),
        *identity_environment.pem_body_lines(held.value(secret_files.JWT_SIGNING_KEY)),
        *derived_from_secret_key(),
        configuration.database.identity,
        # And the identity's own part, after the app's fixed prefix.
        configuration.database.identity.partition(":")[2],
    ]
    return [value for value in values if isinstance(value, str)]


def run(results_path: Path | None, server_python: str, decoy_database: str) -> int:
    from django.conf import settings
    from glow_server import samples

    from glow_ordering_proof import composed_cases
    from glow_ordering_proof.composed_support import (
        HttpContext,
        LoopbackServer,
        clocks_no_held_value_can_equal,
        hold_accounts,
        logging_to_the_capture,
        watch_answers,
    )
    from glow_ordering_proof.discovery_support import DiscoveryContext
    from glow_ordering_proof.identity_scan import results_text
    from glow_ordering_proof.identity_support import OutputCapture, SecretLedger
    from glow_ordering_proof.observe import migration_ledger, server_facts
    from glow_ordering_proof.profile_support import ProfileContext, ValueLedger

    if settings.SETTINGS_MODULE != SETTINGS or settings.ROOT_URLCONF != "glow_server.urls":
        print(f"refusing: the composed suite runs only under {SETTINGS}")
        return 1
    # D14 (SV3 Stage B): the record of every row lock the suite sends, before its first
    # statement (``row_locks``).
    from glow_ordering_proof import row_locks

    lock_record = row_locks.install()
    if len(composed_cases.CASES) != composed_cases.CASE_COUNT:
        print(
            f"refusing: the suite holds {len(composed_cases.CASES)} cases, not the"
            f" {composed_cases.CASE_COUNT} pinned"
        )
        return 1
    reasons = used_database_reasons()
    if reasons:
        print(
            f"refusing a used database: {'; '.join(reasons)}. The composed suite runs once per new"
            " database."
        )
        return 1
    ledger = SecretLedger()
    for value in _file_secrets():
        ledger.add(value)
    values = ValueLedger()
    # Making the server's application configures logging again, which takes every other handler off.
    # So it is made first: made after the capture, it left the suite no log record to scan (C2).
    import glow_server.wsgi  # noqa: F401 - for what importing it does

    capture = OutputCapture()
    capture.install()
    report = ComposedReport(server_facts(), migration_times(migration_ledger()))
    ctx: composed_cases.ComposedContext | None = None
    server: LoopbackServer | None = None
    started = time.monotonic()
    try:
        if report.server.get("superuser") != "false":
            print("refusing: the composed suite connects as a non-superuser role")
            return 1
        with clocks_no_held_value_can_equal(), logging_to_the_capture(capture.records):
            server = LoopbackServer().start()
            identity = HttpContext(ledger, port=server.port)
            ctx = composed_cases.ComposedContext(
                DiscoveryContext(ProfileContext(identity, values)),
                server,
                capture,
                lock_record,
                server_python,
                decoy_database,
            )
            watch_answers(samples.chart_resolver(), values)
            for entry in composed_cases.CASES:
                case_started = time.monotonic()
                passed, detail = composed_cases.run_case(ctx, entry)
                hold_accounts(values)
                ctx.profiles.hold_digests()
                record = CaseRecord(
                    entry.case_id,
                    list(entry.checks),
                    passed,
                    duration(time.monotonic() - case_started),
                    detail,
                )
                report.cases.append(record)
                verdict = "PASS" if passed else "FAIL"
                print(
                    f"[composed] {verdict} {entry.case_id} ({', '.join(entry.checks)})"
                    f" {record.seconds:.1f} s: {detail}",
                    flush=True,
                )
    finally:
        if server is not None:
            server.stop()
        report.seconds = duration(time.monotonic() - started)
        capture.uninstall()
        # Everything the process wrote and logged, every response header the routes sent, and
        # everything the server processes printed.
        headers = "\n".join(ctx.profiles.headers if ctx is not None else [])
        processes = "\n".join(ctx.process_output if ctx is not None else [])
        text = capture.text() + "\n" + headers + "\n" + processes
        report.log_records = len(capture.records)
        report.secrets_held = ledger.count()
        report.secrets_found = ledger.found_in(text)
        report.values_held = values.count()
        report.values_found = values.found_in(capture.text() + "\n" + processes, headers=headers)
    # D14 (SV3 Stage B): checked before the verdict, and before the results JSON is written;
    # counts, and each refused statement's text, never a parameter.
    summary = lock_record.check()
    report.row_locks = summary.as_dict()
    report.row_lock_failures = summary.failures()
    body = report.to_json()
    scanned = results_text(body)
    secrets_in_results = ledger.found_in(scanned)
    values_in_results = values.found_in(scanned)
    report.secrets_found += secrets_in_results
    report.values_found += values_in_results
    passed_cases = sum(c.passed for c in report.cases)
    print(
        f"[composed] cases: {passed_cases}/{len(report.cases)} passed in {report.seconds:.1f} s",
        flush=True,
    )
    print(
        f"{SCAN_CLEAN if report.secrets_found == 0 else SCAN_FOUND}"
        f" ({report.secrets_held} secrets held; {report.secrets_found} found in"
        f" {len(capture.records)} log records, {len(capture.written)} writes, the server"
        " processes' output and the results JSON)",
        flush=True,
    )
    print(
        f"{VALUES_CLEAN if report.values_found == 0 else VALUES_FOUND}"
        f" ({report.values_held} member values held; {report.values_found} found in the same"
        " output)",
        flush=True,
    )
    texts = output_texts(capture, headers, scanned)
    texts[PROCESSES] = processes
    for where in values.where(texts, headers="the response headers") if report.values_found else []:
        # The kind of value and the text it was found in, never the value.
        print(f"{VALUES_FOUND}: {where}", flush=True)
    for line in summary.lines("composed"):
        print(line, flush=True)
    print(f"COMPOSED VERDICT: {'PASS' if report.passed() else 'FAIL'}", flush=True)
    if results_path is not None and (secrets_in_results or values_in_results):
        print("results withheld: the results JSON held a secret or a member value")
    elif results_path is not None:
        results_path.parent.mkdir(parents=True, exist_ok=True)
        results_path.write_text(body, encoding="utf-8")
        print(f"results written: {results_path}")
    return 0 if report.passed() else 1


def readiness(server_python: str, expected: str) -> int:
    """Start the real server as a process, read liveness and readiness, stop it. Exit 0 only when
    it was alive, its readiness was the one expected, and it stopped cleanly. Nothing the process
    printed is shown: only what was read and the counts."""
    from glow_ordering_proof.composed_support import ServerProcess, server_environ

    if expected not in (READY, NOT_READY):
        print("refusing: --expect is ready or not_ready")
        return 2
    process = ServerProcess(server_python, server_environ())
    try:
        process.start()
        live = process.client.get("/health/live")
        ready = process.client.get("/health/ready")
    finally:
        status = process.stop()
    lines = [line for line in process.output.splitlines() if line.strip()]
    events = process.events()
    found = (ready.json() or {}).get("status") if isinstance(ready.json(), dict) else None
    print(
        f"[composed] the server process: liveness {live.status_code}, readiness"
        f" {ready.status_code} {found}; exit status {status} after SIGTERM;"
        f" {len(lines)} lines printed, {len(events)} of them declared events"
    )
    wanted = (200, READY) if expected == READY else (503, NOT_READY)
    ok = (
        live.status_code == 200
        and live.json() == {"status": "alive"}
        and (ready.status_code, found) == wanted
        and ready.json() == {"status": found}
        and status == 0
        and len(lines) == len(events)
        and "Traceback" not in process.output
    )
    print(f"[composed] readiness expected {expected}: {'PASS' if ok else 'FAIL'}")
    return 0 if ok else 1


def plan() -> tuple[str, ...]:
    from glow_ordering_proof import composed_cases

    return composed_cases.plan()
