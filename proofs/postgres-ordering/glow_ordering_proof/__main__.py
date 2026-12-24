"""The proof's commands, run with the proof's settings in a clean environment::

    python -m glow_ordering_proof facts       # SELECT version(), settings, the applied ledger
    python -m glow_ordering_proof run --seed 20260929 --results results.json
    python -m glow_ordering_proof identity --results identity.json   # SV1, identity settings
    python -m glow_ordering_proof profile --results profile.json     # SV2, profile settings
    python -m glow_ordering_proof discovery --results discovery.json # SV3, discovery settings
    python -m glow_ordering_proof chat --results chat.json           # SV4 A2, chat settings
    python -m glow_ordering_proof composed --server-python PY --decoy-database NAME \\
        --results composed.json                                      # SV5 A2, composed settings
    python -m glow_ordering_proof composed-readiness --server-python PY --expect not_ready
    python -m glow_ordering_proof composed-serve --pages DIR         # SV5 C2, composed settings
    python -m glow_ordering_proof composed-code --port PORT --address ADDRESS

``run`` executes the suite on two subjects (P06.2, D3): the reference design, then the
app's adapter (``services/api``'s ``glow_chat``), each with the forced and named cases,
the stress races, its controls and the commit-order oracle over every row of its own,
reported separately; then the delivery phase, the app's outbox against the fixture
provider; then the read phase (P06.2 Stage C1), the app's conversation reads with their
forced cases and planted controls. It refuses a database an earlier run used (P06.DB's
carried item 1). It exits
0 only on a PASS. Django's own ``migrate`` and ``makemigrations --check --dry-run`` run
separately (``python -m django ...``); Django's ``dbshell`` is refused under these
settings (the proof's own command, P06.DB's carried item 6).

Since SV4 A0 each suite runs in its own job, on its own disposable database in that job's own
PostgreSQL (its brief's D2); the suites' databases were the second, third and fourth of one
shared PostgreSQL until then.

``identity`` (SV1) runs the identity suite on its own disposable database, under
``glow_ordering_proof.identity_settings`` only (``identity_suite``); the ordering commands refuse
those settings.

``profile`` (SV2 Stage A) runs the profile suite on its own disposable database, under
``glow_ordering_proof.profile_settings`` only (``profile_suite``); every other command refuses
those settings, and ``profile`` refuses every other settings module.

``discovery`` (SV3 Stage A) runs the discovery suite on its own disposable database, under
``glow_ordering_proof.discovery_settings`` only (``discovery_suite``); every other command refuses
those settings, and ``discovery`` refuses every other settings module.

``chat`` (SV4 A2) runs the chat suite on its own disposable database, under
``glow_ordering_proof.chat_settings`` only (``chat_suite``); every other command refuses those
settings, and ``chat`` refuses every other settings module.

``composed`` (SV5 A2) runs the composed suite on its own disposable database, under
``glow_ordering_proof.composed_settings`` only (``composed_suite``): the composed server's own
settings, through its own loader, with the server's own variables and no ``PROOF_DB_*`` name.
``--server-python`` names the interpreter of the second environment, installed from
``services/api/requirements-server.lock`` alone, with which its cases start the real server as a
process; ``--decoy-database`` names another database of the same PostgreSQL, which carries another
identity. ``composed-readiness`` starts that server once and reads its health routes, with no
Django set up in this process: the job runs it before the migrations. Every other command refuses
the composed settings, and both refuse every other settings module.

``composed-serve`` (SV5 C2) is the composed server and the worker in one process, with a web page's
files on the same origin, until ``SIGTERM`` (``composed_serve``), for the app's own rendered suite;
``composed-code`` asks it for the last code mailed to one address (``composed_code``). Both run
under the composed settings only, and refuse every other with a fixed code.
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path
from typing import Any

from glow_ordering_proof import budget


def _setup() -> None:
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "glow_ordering_proof.settings")
    import django

    django.setup()


def facts() -> int:
    from glow_ordering_proof.observe import migration_ledger, server_facts
    from glow_ordering_proof.results import table

    print(table(("fact", "value"), sorted(server_facts().items())))
    print(table(("app", "name", "applied"), migration_ledger()))
    return 0


def refuse_used_database() -> bool:
    """P06.DB's carried item 1 (R2): a database an earlier run wrote to is refused before
    anything is written, so no run reads another run's rows as its own."""
    from django.db import connection

    from glow_ordering_proof.observe import USED_DATABASE, used_database_reasons

    with connection.cursor() as cursor:
        reasons = used_database_reasons(cursor)
    if reasons:
        print(
            f"{USED_DATABASE}: {'; '.join(reasons)}. The proof runs once per new disposable"
            " database.",
            flush=True,
        )
        return True
    return False


def run_subject(ctx: Any, seed: int, report: Any, *, reference: bool) -> None:
    """One subject: every case, the stress races, its controls, then the oracle over
    every row of the subject, each printed with the subject's name."""
    from glow_ordering_proof import stress
    from glow_ordering_proof.cases import all_cases, run_all
    from glow_ordering_proof.controls import CONTROLS, run_control
    from glow_ordering_proof.observe import LogContext
    from glow_ordering_proof.planted import (
        AdapterPlanter,
        ReferencePlanter,
        planted_for,
        run_planted,
    )

    name = ctx.name
    log = ctx.log
    log.context = LogContext(run_tag="design:forced", variant=name)
    report.cases = run_all(ctx, all_cases(d5=ctx.d5))
    passed = sum(c.passed for c in report.cases)
    print(f"[{name}] cases: {passed}/{len(report.cases)} passed", flush=True)
    log.context = LogContext(run_tag="design:stress", variant=name)
    for race in stress.races(d5=ctx.d5):
        result = stress.run_race(ctx, race, seed=seed, run_tag="design:stress")
        report.races.append(result)
        orders = ", ".join(f"{k} {v}" for k, v in sorted(result.orders.items()))
        print(
            f"[{name}] race {race.id}: {result.iterations} iterations, {result.overlaps} overlaps,"
            f" {result.elapsed_seconds:.1f} s; orders: {orders}",
            flush=True,
        )
    if reference:
        for control in CONTROLS:
            outcome = run_control(control, log=log, workers=ctx.workers, seed=seed)
            report.controls.append(outcome)
            verdict = (
                "failed as intended" if outcome.failed_as_intended else "DID NOT FAIL AS INTENDED"
            )
            print(
                f"[{name}] control {control.id}: declared signal {outcome.declared}: {verdict}",
                flush=True,
            )
    planter = ReferencePlanter(log) if reference else AdapterPlanter(log)
    for planted in planted_for(d5=ctx.d5):
        outcome = run_planted(planted, ctx, planter)
        report.controls.append(outcome)
        verdict = "flagged as intended" if outcome.failed_as_intended else "NOT FLAGGED"
        print(f"[{name}] planted {planted.id}: declared {outcome.declared}: {verdict}", flush=True)
    report.oracle = ctx.evidence.evaluate()
    for race_result in report.races:
        stress.attach_oracle(race_result, report.oracle, "design:stress")
    design = len(report.design_violations())
    print(
        f"[{name}] oracle: {report.oracle.submissions} submissions,"
        f" {report.oracle.revocations} revocation witnesses, {design} violations in the"
        " design's rows",
        flush=True,
    )


def run(seed: int, results_path: Path | None) -> int:
    from glow_ordering_proof import row_locks

    # D14 (SV3 Stage B): the record of every row lock the suite sends, before its first statement;
    # checked inside ``run_suite``, before the verdict, and taken out when the run ends.
    row_locks.install()
    try:
        return _run(seed, results_path)
    finally:
        row_locks.uninstall()


def _run(seed: int, results_path: Path | None) -> int:
    from django.db import connection, transaction

    from glow_ordering_proof.observe import migration_ledger, server_facts
    from glow_ordering_proof.results import Report, render

    server = server_facts()
    with transaction.atomic(), connection.cursor() as cursor:
        cursor.execute("SHOW transaction_isolation")
        isolation = str(cursor.fetchone()[0])
    ledger = migration_ledger()
    reference_report = Report(seed, server, isolation, ledger, subject="reference")
    if server.get("superuser") != "false":
        reference_report.problems.append("the proof must connect as a non-superuser role")
    if server.get("track_commit_timestamp") != "on":
        reference_report.problems.append("track_commit_timestamp is not on; the oracle needs it")
    if isolation != "read committed":
        reference_report.problems.append(
            f"transaction isolation is {isolation}, not read committed"
        )
    if reference_report.problems:
        print(render(reference_report))
        return 1
    if refuse_used_database():
        return 1
    adapter_report = Report(seed, server, isolation, ledger, subject="adapter")
    return run_suite(seed, results_path, reference_report, adapter_report)


def run_suite(
    seed: int, results_path: Path | None, reference_report: Any, adapter_report: Any
) -> int:
    """Both subjects, then the delivery phase, then the read phase, on a database ``run``
    has accepted."""
    from glow_chat.contact import OrmContactPersistence

    from glow_ordering_proof.adapter import PROVIDER, AdapterFixtures, AdapterSubject
    from glow_ordering_proof.cases import Context
    from glow_ordering_proof.concurrency import Worker
    from glow_ordering_proof.delivery_phase import run_delivery_phase
    from glow_ordering_proof.evidence import AdapterEvidence, ReferenceEvidence
    from glow_ordering_proof.fixtures import DjangoFixtures
    from glow_ordering_proof.observe import ProofLog
    from glow_ordering_proof.read_phase import run_read_phase
    from glow_ordering_proof.reference import ReferenceSubject
    from glow_ordering_proof.results import RunReport, render_run

    log = ProofLog()
    log.ensure_table()
    workers = [Worker(f"proof-writer-{i}") for i in range(4)]
    adapter = OrmContactPersistence(provider=PROVIDER)
    run_report = RunReport([reference_report, adapter_report])
    try:
        reference_ctx = Context(
            ReferenceSubject(log), DjangoFixtures(), log, workers, ReferenceEvidence(log)
        )
        run_subject(reference_ctx, seed, reference_report, reference=True)
        adapter_ctx = Context(
            AdapterSubject(adapter, log),
            AdapterFixtures(adapter),
            log,
            workers,
            AdapterEvidence(),
            name="adapter",
            d5=True,
        )
        run_subject(adapter_ctx, seed, adapter_report, reference=False)
        # Delivery changes the rows whose commit times the oracle read, so it runs only
        # after both subjects' oracles.
        run_report.delivery = run_delivery_phase(adapter_ctx)
        passed = sum(c.passed for c in run_report.delivery.checks)
        print(
            f"[delivery] {run_report.delivery.drained} events drained;"
            f" checks {passed}/{len(run_report.delivery.checks)} passed",
            flush=True,
        )
        # The reads deliver their own worlds' events to their own provider, after the
        # delivery phase has drained the outbox.
        run_report.reads = run_read_phase(adapter_ctx)
        reads = run_report.reads
        print(
            f"[read] cases: {sum(c.passed for c in reads.cases)}/{len(reads.cases)} passed"
            f" in {reads.seconds:.1f} s",
            flush=True,
        )
        for control in reads.controls:
            verdict = "failed as intended" if control.failed_as_intended else "DID NOT FAIL"
            print(
                f"[read] control {control.control_id}: declared signal {control.declared}:"
                f" {verdict}",
                flush=True,
            )
    finally:
        for worker in workers:
            worker.close()
    # D14 (SV3 Stage B): the row locks the suite sent, checked before its verdict.
    print_row_locks(run_report)
    print(render_run(run_report))
    if results_path is not None:
        results_path.parent.mkdir(parents=True, exist_ok=True)
        results_path.write_text(run_report.to_json(), encoding="utf-8")
        print(f"results written: {results_path}")
    ok, _ = run_report.verdict()
    return 0 if ok else 1


def print_row_locks(run_report: Any) -> None:
    """D14's check (SV3 Stage B; acceptance check 15): its counts and each refused statement's
    text are printed, and a failure is one of the run's problems, so its verdict is FAIL."""
    from glow_ordering_proof import row_locks

    record = row_locks.active()
    summary = record.check() if record is not None else row_locks.Summary()
    for line in summary.lines("ordering"):
        print(line, flush=True)
    if not summary.passed():
        run_report.problems.append(
            f"D14's row-lock record: {summary.failures()} failures (refused statements, the"
            " database's own functions, views or rules, or a record that saw nothing)"
        )


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m glow_ordering_proof")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("facts")
    run_parser = commands.add_parser("run")
    run_parser.add_argument("--seed", type=int, default=budget.DEFAULT_SEED)
    run_parser.add_argument("--results", type=Path, default=None)
    # SV1: the identity suite, under glow_ordering_proof.identity_settings only.
    identity_parser = commands.add_parser("identity")
    identity_parser.add_argument("--results", type=Path, default=None)
    # SV2 Stage A: the profile suite, under glow_ordering_proof.profile_settings only.
    profile_parser = commands.add_parser("profile")
    profile_parser.add_argument("--results", type=Path, default=None)
    # SV3 Stage A: the discovery suite, under glow_ordering_proof.discovery_settings only.
    discovery_parser = commands.add_parser("discovery")
    discovery_parser.add_argument("--results", type=Path, default=None)
    # SV4 A2: the chat suite, under glow_ordering_proof.chat_settings only.
    chat_parser = commands.add_parser("chat")
    chat_parser.add_argument("--results", type=Path, default=None)
    # SV5 A2: the composed suite, under glow_ordering_proof.composed_settings only.
    composed_parser = commands.add_parser("composed")
    composed_parser.add_argument("--results", type=Path, default=None)
    composed_parser.add_argument("--server-python", required=True)
    composed_parser.add_argument("--decoy-database", required=True)
    readiness_parser = commands.add_parser("composed-readiness")
    readiness_parser.add_argument("--server-python", required=True)
    readiness_parser.add_argument("--expect", required=True, choices=("ready", "not_ready"))
    # SV5 C2: a composed server that stays up, for AC1's rendered suite, and the mailed code.
    serve_parser = commands.add_parser("composed-serve")
    serve_parser.add_argument("--pages", type=Path, required=True)
    serve_parser.add_argument("--port", type=int, default=0)
    serve_parser.add_argument("--code-port", type=int, default=0)
    code_parser = commands.add_parser("composed-code")
    code_parser.add_argument("--port", type=int, required=True)
    code_parser.add_argument("--address", required=True)
    args = parser.parse_args(argv)
    if args.command == "composed-serve":
        from glow_ordering_proof import composed_serve

        return composed_serve.serve(args.pages, args.port, args.code_port, _setup)
    if args.command == "composed-code":
        from glow_ordering_proof import composed_code

        return composed_code.code(args.port, args.address)
    settings_module = os.environ.get("DJANGO_SETTINGS_MODULE")
    if args.command in ("composed", "composed-readiness"):
        if settings_module != "glow_ordering_proof.composed_settings":
            print("refusing: set DJANGO_SETTINGS_MODULE=glow_ordering_proof.composed_settings")
            return 1
        from glow_ordering_proof import composed_suite

        if args.command == "composed-readiness":
            # No Django here: the server is another process, and this one only asks it.
            return composed_suite.readiness(args.server_python, args.expect)
        _setup()
        return composed_suite.run(args.results, args.server_python, args.decoy_database)
    if settings_module == "glow_ordering_proof.composed_settings":
        print("refusing: only the composed suite runs under the composed settings")
        return 1
    if args.command == "chat":
        if settings_module != "glow_ordering_proof.chat_settings":
            print("refusing: set DJANGO_SETTINGS_MODULE=glow_ordering_proof.chat_settings")
            return 1
        _setup()
        from glow_ordering_proof import chat_suite

        return chat_suite.run(args.results)
    if settings_module == "glow_ordering_proof.chat_settings":
        print("refusing: only the chat suite runs under the chat settings")
        return 1
    if args.command == "discovery":
        if settings_module != "glow_ordering_proof.discovery_settings":
            print("refusing: set DJANGO_SETTINGS_MODULE=glow_ordering_proof.discovery_settings")
            return 1
        _setup()
        from glow_ordering_proof import discovery_suite

        return discovery_suite.run(args.results)
    if settings_module == "glow_ordering_proof.discovery_settings":
        print("refusing: only the discovery suite runs under the discovery settings")
        return 1
    if args.command == "profile":
        if settings_module != "glow_ordering_proof.profile_settings":
            print("refusing: set DJANGO_SETTINGS_MODULE=glow_ordering_proof.profile_settings")
            return 1
        _setup()
        from glow_ordering_proof import profile_suite

        return profile_suite.run(args.results)
    if settings_module == "glow_ordering_proof.profile_settings":
        print("refusing: only the profile suite runs under the profile settings")
        return 1
    if args.command == "identity":
        if os.environ.get("DJANGO_SETTINGS_MODULE") != "glow_ordering_proof.identity_settings":
            print("refusing: set DJANGO_SETTINGS_MODULE=glow_ordering_proof.identity_settings")
            return 1
        _setup()
        from glow_ordering_proof import identity_suite

        return identity_suite.run(args.results)
    if os.environ.get("DJANGO_SETTINGS_MODULE") == "glow_ordering_proof.identity_settings":
        print("refusing: the ordering commands do not run under the identity settings")
        return 1
    _setup()
    if args.command == "facts":
        return facts()
    return run(args.seed, args.results)


if __name__ == "__main__":
    sys.exit(main())
