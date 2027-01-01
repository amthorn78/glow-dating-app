"""The chat cases (SV4 A2; its brief's D8 to D10, with D3 to D6 through the routes, and A1's
review's AR-12 and AR-13), each run through the HTTP endpoints with Django's test client on the
disposable chat database, signed in through SV1's identity routes, built through SV2's member
routes and matched through SV3's like.

Every case makes its own synthetic members and begins with no other ``visible`` profile
(``DiscoveryContext.hide_everyone``, as the discovery suite's cases do). The routes are called with
no enclosing transaction and autocommit on, as Django's ``TransactionTestCase`` calls them; no
Django ``TestCase`` is used, since every read refuses its atomic block (``transactions.*`` shows
it; the P11 plan's R4). Each case declares the checks it covers and returns a short detail line
or raises ``CaseFailed``; neither ever holds a member's value or a message's text.

**The order.** ``chat.history`` cannot be made more readable under the launch consent version (SV2's
D2): a cause published ``hidden`` stays hidden for the rest of the run. So every case that needs a
cause read-only runs first, and the three cases that read or publish a cause ``hidden``
(``ar13.*``, ``d5.each_cause_hidden`` and ``reads.session_ended_in_locks_answers_as_hidden``) run
last, in that order. SV4 B1's cases (``notifications.*``: F12's devices and settings through F12's
routes; its brief's D16 to D20 and D29) run just before them, and read no conversation. SV4 B2's
cases (``triggers.*``, ``deliverer.*``, ``logout.*``, ``sweeps.*``, ``d26.*``, ``g04.*``,
``ledger.*`` and ``locks.*``: the triggers, the notification deliverer, F12's ``logout``, the
sweeps, D26's sameness, G-04's read and the ledger; its brief's D21 to D27 and D29, with the items
carried to B2) run just before B1's, so that B1's last case queries the rows for every token after
the deliverer and the sweeps have run; none publishes a cause hidden. SV4 B2-C1's cases (``b2c1.*``:
B2's post-merge review's F1 to F4 and the inert re-judgement; DM-105) run just before B2's, and
between the two SV5 B's (``sv5b.*``: the sweeps under a connection really dropped, a run that stops
and the worker's timeouts; the SV5 brief's D9 and D10).

Rows written only in setup (a seeded population and its matches, an active block beside an active
match, a withdrawn consent with a visible profile, an ``incomplete`` profile) are test data, named
where a case writes each, never an application writer.
"""

from __future__ import annotations

import json
from collections.abc import Callable, Iterable
from dataclasses import dataclass
from functools import partial
from typing import Any
from uuid import UUID, uuid4

from glow_ordering_proof.chat_support import (
    CONVERSATIONS,
    DEVICE,
    HISTORY,
    HOLD_SECONDS,
    MATCHES,
    MESSAGES,
    NOTIFICATION_SETTINGS,
    NOTIFICATIONS,
    OWN_MATCHES,
    REACH_SECONDS,
    READ_CURSOR,
    BeginHold,
    ChatContext,
    Hold,
    commit_answer_lost,
    drop_connection,
    handle_write_fails,
    lock_statements,
    notification_delivery,
    provider,
    route_reads,
    run_sweeps,
    session_of,
    token_store,
)
from glow_ordering_proof.identity_support import CaseFailed, Member, Reply, expect


@dataclass(frozen=True)
class Case:
    case_id: str
    checks: tuple[str, ...]
    run: Callable[[ChatContext], str]


CASES: list[Case] = []
# The suite's case count, pinned: a case lost or added without this changing fails the run before
# any case runs, and the offline tests.
CASE_COUNT = 94


def case(
    case_id: str, *checks: str
) -> Callable[[Callable[[ChatContext], str]], Callable[[ChatContext], str]]:
    def register(function: Callable[[ChatContext], str]) -> Callable[[ChatContext], str]:
        CASES.append(Case(case_id, checks, function))
        return function

    return register


# -- helpers --------------------------------------------------------------------------------


def _chat() -> Any:
    from glow_profiles import operations

    return operations.chat()


def _outcome(reply: Reply) -> tuple[int, str]:
    body = reply.body or {}
    if reply.status == 200:
        data = body.get("data") or {}
        return 200, str(data.get("state", data.get("kind", "")))
    return reply.status, str(body.get("code"))


def _refused(ctx: ChatContext, reply: Reply, status: int, code: str, what: str) -> None:
    ctx.profiles.refused(reply, status, code, what)


def _error_body(reply: Reply) -> str:
    """The refusal's body without its request ID, for comparing two refusals."""
    return json.dumps(
        {k: v for k, v in (reply.body or {}).items() if k != "request_id"}, sort_keys=True
    )


def _last_headers(ctx: ChatContext) -> str:
    return str(ctx.profiles.headers[-1])


def _all_but_the_date(headers: str) -> tuple[str, ...]:
    """An answer's headers, each with its value, for comparing two answers. Of ``Date``, and of
    ``Expires``, which Django sets to the moment of the answer, the name alone is kept."""
    kept = []
    for line in headers.splitlines():
        name = line.partition(":")[0]
        kept.append(name if name.lower() in ("date", "expires") else line)
    return tuple(sorted(kept))


def _pair(ctx: ChatContext) -> tuple[Member, Member, Any]:
    first, second = ctx.visible(), ctx.visible()
    return first, second, ctx.matched(first, second)


def _internal_send_reason(member: Member, match_id: Any, version: int = 1) -> str:
    """The send's own reason for the same state, through ``glow_chat``'s ``send`` (the route
    serves one code for it; the reason is the adapter's, never served)."""
    from glow_domain.chat import SendCommand

    result = _chat().send(
        SendCommand(session_of(member), UUID(str(match_id)), version, f"k{uuid4().hex}", "x" * 10)
    )
    return str(result.reason or result.outcome)


def _visibility(ctx: ChatContext, member: Member, action: str) -> None:
    from glow_ordering_proof.discovery_cases import _visibility as visibility

    visibility(ctx.discovery, member, action)


def _unmatch(ctx: ChatContext, actor: Member, match: Any) -> None:
    from glow_ordering_proof.interaction_cases import _unmatch as unmatch

    _, reply = unmatch(ctx.discovery, actor, match)
    ctx.profiles.data(reply, "match", "the unmatch")


def _block(ctx: ChatContext, actor: Member, target: Member, action: str = "block") -> None:
    from glow_ordering_proof.interaction_cases import _block as block

    _, reply = block(ctx.discovery, actor, target, action)
    ctx.profiles.data(reply, "block", f"the {action}")


def _like(ctx: ChatContext, actor: Member, target: Member) -> dict[str, Any]:
    from glow_ordering_proof.interaction_cases import _act

    return _act(ctx.discovery, actor, target, "like")


def _text_reads() -> int:
    return sum(1 for call in provider().calls if call.operation == "read_message_texts")


def _publish_history(ctx: ChatContext, **changes: str) -> None:
    from glow_domain import profile_settings as ps

    content = ctx.discovery.current(ps.HISTORY)
    content.update(changes)
    ctx.discovery.publish(ps.HISTORY, content)


def _waiting_on(holder_pid: int, ended: Callable[[], bool]) -> int | None:
    """The backend that waits on ``holder_pid``'s lock, read from ``pg_stat_activity`` on this
    thread's own connection, or ``None`` if none waits before ``ended`` or the reach time."""
    import threading
    import time

    from django.db import connection

    deadline = time.monotonic() + REACH_SECONDS
    pause = threading.Event()
    with connection.cursor() as cursor:
        while time.monotonic() < deadline and not ended():
            cursor.execute(
                "SELECT pid FROM pg_stat_activity WHERE %s = ANY(pg_blocking_pids(pid))",
                [holder_pid],
            )
            row = cursor.fetchone()
            if row is not None:
                return int(row[0])
            pause.wait(0.01)
    return None


def _while_held(
    writer: Callable[[Hold], Any], route: Callable[[], Reply], what: str
) -> tuple[Reply, Any]:
    """``writer`` holds its transaction at its commit, with its row locked; the route's request,
    made then, passes SV1's door (which reads with no lock, so sees the row as it stood) and waits
    on that row at its own lock (observed in ``pg_stat_activity``); the writer then commits, and
    the route reads the row as the writer left it. Returns the route's reply and the writer's
    result."""
    from glow_ordering_proof.discovery_cases import _Worker
    from glow_ordering_proof.observe import observe_lock_wait

    held = Hold("before_commit")
    holder = _Worker(partial(writer, held))
    request = _Worker(route)
    waited = None
    try:
        holder.start()
        expect(held.reached["before_commit"].wait(REACH_SECONDS), f"{what}: the writer holds it")
        request.start()
        assert held.pid is not None
        pid = _waiting_on(held.pid, request.ended)
        if pid is not None:
            waited = observe_lock_wait(
                pid, holder_pid=held.pid, finished=request.ended, timeout=REACH_SECONDS
            )
    finally:
        held.free()
        expect(holder.done(HOLD_SECONDS + 30) and request.done(HOLD_SECONDS + 30), "both ended")
    expect(waited is not None and waited.observed, f"{what}: the route waited on the writer")
    expect(holder.error is None and request.error is None, f"{what}: neither raised")
    expect(isinstance(request.result, Reply), f"{what}: the route answered")
    return request.result, holder.result


def _ended_in_locks(
    ctx: ChatContext, member: Member, route: Callable[[], Reply], what: str
) -> Reply:
    """The member's session ends once the route's request has passed SV1's door and before its
    session lock: ``glow_chat``'s sign-out (the session row, ``FOR UPDATE``) is held at its commit
    while the request waits on that row, so the route finds the session revoked once it holds its
    locks (A2R-2; DM-99's AK1 and AK2)."""
    session = session_of(member)
    reply, signed_out = _while_held(lambda held: _chat().sign_out(session, probe=held), route, what)
    expect(signed_out is not None and signed_out.outcome == "applied", f"{what}: signed out")
    return reply


def _account_suspended_as_test_data(account_id: Any, held: Hold) -> int:
    """Test data inside a held transaction: the account ``suspended`` with its session left
    ``valid`` at its epoch, a state no writer leaves (a suspension also moves the epoch). The list's
    own-account check is the one it reaches, as a real writer's would be: the list checks its own
    account before the session's state, expiry and epoch, so a suspension or a deletion that
    commits after the request has passed SV1's door, and before the list's account lock is
    granted, reaches the check too (A2-C1's delta review, F1; DM-100)."""
    from django.db import connection, transaction
    from glow_persistence.models import AppAccount

    with transaction.atomic():
        with connection.cursor() as cursor:
            cursor.execute("SELECT pg_backend_pid()")
            held.on_begin(int(cursor.fetchone()[0]))
        changed = AppAccount.objects.filter(pk=account_id).update(state="suspended")
        assert held.before_commit is not None
        held.before_commit()
    return int(changed)


# -- 1. the routes refuse what is not their DTO (D8) ----------------------------------------------


@case("routes.refuse_what_is_not_their_dto", "D8", "SV1 actor")
def routes_refuse(ctx: ChatContext) -> str:
    """Each route answers its DTO to a signed-in member and refuses, as the contract's ``Error``
    naming a code and never a value, with nothing cached: no token or a refused token (401); a
    body that is not its DTO, a field naming an actor, a query string or another content type
    (400); another method (405). The three lists and a matched person's page (AC3-A), which take
    no body, refuse one and a query string, and each of their 401s carries the challenge."""
    one, two, match = _pair(ctx)
    submission = ctx.sent(one, match.id)
    bodies = {
        MESSAGES: ctx.message(one, match.id),
        HISTORY: {"match_id": str(match.id), "cursor": None, "limit": 50},
        READ_CURSOR: {
            "operation": "read_cursor",
            "match_id": str(match.id),
            "submission_id": submission,
        },
    }
    count = 0
    for path, body in bodies.items():
        what = path.rsplit("/", 1)[1]
        call = partial(ctx.profiles.call, one)
        for name, bearer in (("no token", False), ("a refused token", "not-a-token")):
            # Each reply's own headers (A2R-8): the challenge checked on the no-token reply too.
            reply = call("POST", path, body, bearer=bearer)
            _refused(ctx, reply, 401, "unauthenticated", f"{what}: {name}")
            expect(
                "WWW-Authenticate: Bearer" in _last_headers(ctx), f"{what}: {name}: the challenge"
            )
        for name, sent in (
            ("an extra field", {**body, "extra": "x"}),
            ("a session field", {**body, "session_id": str(uuid4())}),
            ("an actor field", {**body, "actor_id": str(two.account_id)}),
        ):
            _refused(ctx, call("POST", path, sent), 400, "invalid_request", f"{what}: {name}")
        _refused(ctx, call("POST", path + "?x=1", body), 400, "invalid_request", f"{what}: query")
        _refused(
            ctx,
            call("POST", path, body, content_type="text/plain"),
            400,
            "invalid_request",
            f"{what}: content type",
        )
        for method in ("GET", "PUT", "PATCH", "DELETE"):
            _refused(ctx, call(method, path, body), 405, "invalid_request", f"{what}: {method}")
            expect("Cache-Control: no-store" in _last_headers(ctx), f"{what}: no-store")
        count += 1
    person = f"{MATCHES}/{match.id}/person"
    for path in (CONVERSATIONS, MATCHES, OWN_MATCHES, person):
        what = "chat/matches" if path == OWN_MATCHES else path.rsplit("/", 1)[1]
        call = partial(ctx.profiles.call, one)
        _refused(ctx, call("GET", path, {"x": 1}), 400, "invalid_request", f"{what}: a body")
        _refused(ctx, call("GET", path + "?state=open"), 400, "invalid_request", f"{what}: query")
        _refused(ctx, call("POST", path, {}), 405, "invalid_request", f"{what}: POST")
        for name, bearer in (("no token", False), ("a refused token", "not-a-token")):
            reply = call("GET", path, bearer=bearer)
            _refused(ctx, reply, 401, "unauthenticated", f"{what}: {name}")
            if path in (OWN_MATCHES, person, CONVERSATIONS):
                # A2R-11, which AC3-A took: a 401 of chat's reads carries its challenge.
                expect(
                    "WWW-Authenticate: Bearer" in _last_headers(ctx),
                    f"{what}: {name}: the challenge",
                )
        if path in (OWN_MATCHES, person):
            for method in ("PUT", "PATCH", "DELETE"):
                _refused(ctx, call(method, path, {}), 405, "invalid_request", f"{what}: {method}")
                expect("Cache-Control: no-store" in _last_headers(ctx), f"{what}: no-store")
        count += 1
    # By itself: ``conversations`` reads the new list after it, and the last answer's headers would
    # be that one's.
    ctx.conversations_alone(one)
    expect("Cache-Control: no-store" in _last_headers(ctx), "a served list is not cached")
    ctx.own_matches_alone(one)
    expect("Cache-Control: no-store" in _last_headers(ctx), "nor the one list of matches")
    ctx.person(one, match.id)
    expect("Cache-Control: no-store" in _last_headers(ctx), "nor a matched person's page")
    ctx.history(one, match.id)
    expect("Cache-Control: no-store" in _last_headers(ctx), "a served page is not cached")
    return f"{count} routes refuse what is not their DTO, each as the contract's Error"


# -- 2. the send, its replay and its conflict (D8, D6) -----------------------------------------


@case("send.replay_conflict_and_version", "D8", "D6", "F11")
def send_replay(ctx: ChatContext) -> str:
    """A send answers ``MessageSubmission`` (pending), with the match read's version as its
    expected version (D6); the same intent replays the same submission, its state the current one;
    the same key with another text is ``idempotency_conflict``; another version answers the one
    code, ``not_found``, as every stopped send does (A2-C1; DM-99); neither writes; once contact
    has ended the replay is refused the same way."""
    from glow_persistence.models import MessageSubmission

    one, two, match = _pair(ctx)
    expect(ctx.match_version(one, match.id) == 1, "the match read's version is 1")
    body = ctx.message(one, match.id)
    first = ctx.profiles.data(ctx.send(one, body), "message", "the send")
    expect(first["state"] == "pending" and first["version"] == 1, "the send is pending")
    replay = ctx.profiles.data(ctx.send(one, body), "message", "the replay")
    expect(replay == first, "the same intent replays the same submission")
    ctx.deliver()
    accepted = ctx.profiles.data(ctx.send(one, body), "message", "the replay after delivery")
    expect(
        accepted["submission_id"] == first["submission_id"] and accepted["state"] == "accepted",
        "a replay after delivery is the same submission, accepted",
    )
    rows = MessageSubmission.objects.filter(actor_id=one.account_id).count()
    _refused(
        ctx,
        ctx.send(one, {**body, "text": ctx.text()}),
        409,
        "idempotency_conflict",
        "the same key with another text",
    )
    for version in (0, 2):
        _refused(
            ctx,
            ctx.send(one, ctx.message(one, match.id, expected=version)),
            404,
            "not_found",
            f"the version {version}",
        )
    expect(
        MessageSubmission.objects.filter(actor_id=one.account_id).count() == rows,
        "the refused sends wrote nothing",
    )
    other = ctx.sent(two, match.id)
    page = ctx.history(one, match.id)
    expect(
        [(m["submission_id"], m["author"]) for m in page["messages"]]
        == [(first["submission_id"], "own"), (other, "other")],
        "both sends, in acceptance order",
    )
    _unmatch(ctx, two, match)
    _refused(ctx, ctx.send(one, body), 404, "not_found", "the replay after the unmatch")
    return (
        "pending, replayed, accepted; conflict and wrong version refused, none written; ended: 404"
    )


# -- 3. history, list and read cursor for both members (D8, D5) ----------------------------------


@case("reads.history_list_and_cursor_for_both", "D8", "D5", "F11")
def reads_for_both(ctx: ChatContext) -> str:
    """Both members read the history, each their own side; pages and cursors follow acceptance;
    the list shows each the other's unread messages and the latest marker; each member's read
    cursor moves forward only, and neither member's move changes the other's unread count; a
    cursor or a message of another match is refused; the member's own pending
    message is theirs alone; no served body carries a provider's identifier."""
    from glow_persistence.models import ChatBinding, MessageSubmission

    one, two, match = _pair(ctx)
    sent = [ctx.sent(one, match.id), ctx.sent(two, match.id), ctx.sent(one, match.id)]
    sent += [ctx.sent(two, match.id), ctx.sent(one, match.id)]
    authors = ["own", "other", "own", "other", "own"]
    for member, mine in ((one, authors), (two, [_flip(a) for a in authors])):
        page = ctx.history(member, match.id)
        expect(
            [m["submission_id"] for m in page["messages"]] == sent, "the order follows acceptance"
        )
        expect([m["author"] for m in page["messages"]] == mine, "each member's own side")
        expect(
            [m["text"] for m in page["messages"]] == [ctx.texts[s] for s in sent],
            "only text Glow sent is shown",
        )
        expect(
            all(m["content"] == "text" for m in page["messages"])
            and [m["delivery"] for m in page["messages"]]
            == ["accepted" if a == "own" else None for a in mine],
            "the delivery state for the member's own messages only",
        )
    # Pages of two, following the older cursor to the end, then polling the newer one.
    newest = ctx.history(one, match.id, limit=2)
    seen = [m["submission_id"] for m in newest["messages"]]
    expect(seen == sent[3:] and newest["older_cursor"] is not None, "the newest page of two")
    cursor = newest["older_cursor"]
    while cursor is not None:
        older = ctx.history(one, match.id, cursor, limit=2)
        seen = [m["submission_id"] for m in older["messages"]] + seen
        cursor = older["older_cursor"]
    expect(seen == sent, "the older pages, to the end")
    polled = ctx.history(one, match.id, newest["newer_cursor"], limit=2)
    expect(polled["messages"] == [], "nothing newer yet")
    listed = ctx.conversations(one)[str(match.id)]
    expect(
        listed["state"] == "open"
        and listed["unread_count"] == 2
        and listed["latest"]["submission_id"] == sent[-1],
        "the list: open, the other's two unread, the latest marker",
    )
    expect(ctx.conversations(two)[str(match.id)]["unread_count"] == 3, "the other's side")
    moved = ctx.cursor(one, match.id, sent[3])
    expect(moved["state"] == "open" and moved["unread_count"] == 0, "the cursor moves")
    again = ctx.cursor(one, match.id, sent[1])
    expect(again["unread_count"] == 0, "a cursor behind the current one changes nothing")
    # Each member's cursor is their own (D10; DM-99's AK11): the other's move changes neither
    # member's unread count but the mover's.
    expect(ctx.conversations(two)[str(match.id)]["unread_count"] == 3, "the other's unread kept")
    theirs = ctx.cursor(two, match.id, sent[2])
    expect(theirs["state"] == "open" and theirs["unread_count"] == 1, "the other's cursor moves")
    behind = ctx.cursor(two, match.id, sent[0])
    expect(behind["unread_count"] == 1, "the other's cursor behind changes nothing")
    expect(ctx.conversations(one)[str(match.id)]["unread_count"] == 0, "the first's unread kept")
    expect(ctx.conversations(two)[str(match.id)]["unread_count"] == 1, "the other's own count")
    # Another match's message and page cursor are refused.
    three, four, other_match = _pair(ctx)
    foreign = ctx.sent(three, other_match.id)
    _refused(ctx, ctx.cursor_reply(one, match.id, foreign), 404, "not_found", "another's message")
    foreign_page = ctx.history(three, other_match.id, limit=1)
    expect(foreign_page["newer_cursor"] is not None, "the other match's cursor")
    _refused(
        ctx,
        ctx.history_reply(one, match.id, foreign_page["newer_cursor"]),
        409,
        "stale_version",
        "another match's page cursor",
    )
    # The member's own pending message is theirs alone.
    body = ctx.message(two, match.id)
    pending = ctx.profiles.data(ctx.send(two, body), "message", "an undelivered send")
    own_page = ctx.history(two, match.id)
    expect(
        own_page["messages"][-1]["submission_id"] == pending["submission_id"]
        and own_page["messages"][-1]["delivery"] == "pending"
        and own_page["messages"][-1]["text"] == body["text"],
        "the sender sees their own pending message",
    )
    expect(
        pending["submission_id"]
        not in [m["submission_id"] for m in ctx.history(one, match.id)["messages"]],
        "the other member never sees it",
    )
    expect(
        ctx.conversations(one)[str(match.id)]["latest"]["submission_id"] == sent[-1],
        "nor in their latest marker",
    )
    ctx.deliver()
    # No served body carries a provider's identifier.
    refs = {
        *ChatBinding.objects.exclude(channel_ref=None).values_list("channel_ref", flat=True),
        *MessageSubmission.objects.exclude(provider_message_ref=None).values_list(
            "provider_message_ref", flat=True
        ),
    }
    served = json.dumps(ctx.profiles.served)
    expect(refs and not any(str(ref) in served for ref in refs), "no provider ID is served")
    return "both sides read; pages and cursors in acceptance order; each one's cursor; refusals"


def _flip(author: str) -> str:
    return "other" if author == "own" else "own"


# -- 4. the send's refusals from either member's state answer one code (D8) ---------------------


@case("send.five_refusals_one_code", "D8", "OD-60 H", "D4", "DM-96 AG13")
def five_refusals(ctx: ChatContext) -> str:
    """Each refusal of a send that comes from either member's state or the end of contact
    (``match_not_active``, ``blocked``, ``account_not_active``, ``profile_unavailable``,
    ``consent_not_current``) answers ``not_found``, the same body for each, so a member never
    learns which cause stopped a send; the adapter's own reason for each state differs."""
    from glow_persistence.models import Block

    def unmatched(one: Member, two: Member, match: Any) -> None:
        _unmatch(ctx, two, match)

    def blocked(one: Member, two: Member, match: Any) -> None:
        # Test data: an active block beside an active match, a state no writer leaves (a block
        # ends an active match as an unmatch does, D4), so the send's block check is reached.
        Block.objects.create(actor_id=two.account_id, target_id=one.account_id, state="active")

    def suspended(one: Member, two: Member, match: Any) -> None:
        expect(_chat().suspend(two.account_id).outcome == "applied", "the suspension")

    def deleted(one: Member, two: Member, match: Any) -> None:
        expect(_chat().delete(two.account_id).outcome == "applied", "the deletion")

    def paused(one: Member, two: Member, match: Any) -> None:
        _visibility(ctx, two, "pause")

    def own_paused(one: Member, two: Member, match: Any) -> None:
        _visibility(ctx, one, "pause")

    def restricted(one: Member, two: Member, match: Any) -> None:
        expect(_chat().restrict_profile(two.account_id).outcome == "applied", "the restriction")

    def withdrawn(one: Member, two: Member, match: Any) -> None:
        from glow_ordering_proof.interaction_cases import _seed_withdrawn_consent

        # Test data: a withdrawal with the profile left visible (SV2's withdrawal hides it), so
        # the consent check is reached on its own.
        _seed_withdrawn_consent(two)

    causes: list[tuple[str, Callable[[Member, Member, Any], None], str]] = [
        ("the unmatch", unmatched, "match_not_active"),
        ("the block", blocked, "blocked"),
        ("the other's suspension", suspended, "account_not_active"),
        ("the other's deletion", deleted, "account_not_active"),
        ("the other's pause", paused, "profile_unavailable"),
        ("the sender's own pause", own_paused, "profile_unavailable"),
        ("the other's restriction", restricted, "profile_unavailable"),
        ("the other's withdrawn consent", withdrawn, "consent_not_current"),
    ]
    bodies = set()
    reasons = set()
    for name, apply, reason in causes:
        one, two, match = _pair(ctx)
        ctx.sent(one, match.id)
        apply(one, two, match)
        reply = ctx.send(one, ctx.message(one, match.id, expected=1))
        _refused(ctx, reply, 404, "not_found", name)
        bodies.add(_error_body(reply))
        found = _internal_send_reason(one, match.id)
        expect(found == reason, f"{name}: the adapter's own reason ({found})")
        reasons.add(found)
    expect(len(bodies) == 1, "every refusal answers the same body")
    expect(len(reasons) == 5, "five reasons, one code")
    return f"{len(causes)} causes, {len(reasons)} internal reasons, one served code (not_found)"


# -- 5. each D5 cause read-only at launch (D5, D9) ----------------------------------------------


def _cause_writers(ctx: ChatContext) -> list[tuple[str, Callable[[Member, Member], None]]]:
    """Each D5 cause (OD-60 H's five keys; SV2's ``incomplete`` read as a pause), applied with the
    reader first and the other member second."""
    from glow_persistence.models import Profile

    def incomplete(member: Member) -> None:
        # Test data: an incomplete profile (a lost requirement), as A1's read phase writes it.
        Profile.objects.filter(account_id=member.account_id).update(state="incomplete")

    def withdraw(member: Member) -> None:
        ctx.profiles.data(ctx.profiles.withdraw_onboarding(member), "onboarding", "withdrawal")

    def withdrawn_alone(member: Member) -> None:
        # A2's review, A2R-6 (taken by SV4 B1): SV2's withdrawal also makes the profile
        # ``incomplete``, so the two causes above are a pause too. Test data: a withdrawal with the
        # profile left visible (``interaction_cases._seed_withdrawn_consent``), so the withdrawn
        # consent is the conversation's one cause, and a read rule that ignored it would fail.
        from glow_ordering_proof.interaction_cases import _seed_withdrawn_consent

        _seed_withdrawn_consent(member)

    return [
        ("own_pause", lambda reader, other: _visibility(ctx, reader, "pause")),
        ("other_pause", lambda reader, other: _visibility(ctx, other, "pause")),
        ("own_incomplete", lambda reader, other: incomplete(reader)),
        ("other_incomplete", lambda reader, other: incomplete(other)),
        ("own_restriction", lambda reader, other: _ok(_chat().restrict_profile(reader.account_id))),
        (
            "other_restriction",
            lambda reader, other: _ok(_chat().restrict_profile(other.account_id)),
        ),
        ("other_suspension", lambda reader, other: _ok(_chat().suspend(other.account_id))),
        ("own_withdrawal", lambda reader, other: withdraw(reader)),
        ("other_withdrawal", lambda reader, other: withdraw(other)),
        ("own_withdrawal_alone", lambda reader, other: withdrawn_alone(reader)),
        ("other_withdrawal_alone", lambda reader, other: withdrawn_alone(other)),
    ]


def _ok(result: Any) -> None:
    expect(result.outcome == "applied", f"the writer applies ({result.outcome})")


@case("d5.each_cause_read_only", "D5", "D9", "OD-60 H")
def each_cause_read_only(ctx: ChatContext) -> str:
    """At launch every cause reads ``read_only``: the history page is served, the list serves the
    conversation as ``read_only`` with its count and marker kept, the read cursor moves and answers
    ``read_only``, the match list still holds the match, and the send is refused with the one
    code; before the cause the conversation is ``open``."""
    done = []
    for name, apply in _cause_writers(ctx):
        reader, other, match = _pair(ctx)
        theirs = ctx.sent(other, match.id)
        ctx.sent(reader, match.id)
        before = ctx.conversations(reader)[str(match.id)]
        expect(before["state"] == "open" and before["unread_count"] == 1, f"{name}: open before")
        apply(reader, other)
        page = ctx.history(reader, match.id)
        expect(len(page["messages"]) == 2, f"{name}: the history is served")
        listed = ctx.conversations(reader).get(str(match.id))
        expect(
            listed is not None
            and listed["state"] == "read_only"
            and listed["unread_count"] == 1
            and listed["latest"] is not None,
            f"{name}: listed read_only, its count and marker kept",
        )
        moved = ctx.cursor(reader, match.id, theirs)
        expect(
            moved["state"] == "read_only" and moved["unread_count"] == 0,
            f"{name}: the cursor moves, read_only",
        )
        _refused(
            ctx,
            ctx.send(reader, ctx.message(reader, match.id)),
            404,
            "not_found",
            f"{name}: the send is refused",
        )
        expect(
            [m["match_id"] for m in ctx.match_list(reader)["matches"]] == [str(match.id)],
            f"{name}: the match list still holds it",
        )
        done.append(name)
    return f"{len(done)} causes read_only at launch: served, listed, cursor; send refused"


# -- 6. unmatch, block and deletion hidden (D5) ----------------------------------------------


@case("ended.unmatch_block_deletion_hidden", "D5", "D9", "OD-12", "OD-60 H")
def ended_hidden(ctx: ChatContext) -> str:
    """After an unmatch, a block or the other member's deletion, neither member can send or see the
    conversation: the history and the cursor are ``not_found``, the list and the match list leave
    it out, and the send answers the one code."""

    def unmatch(one: Member, two: Member, match: Any) -> None:
        _unmatch(ctx, two, match)

    def block(one: Member, two: Member, match: Any) -> None:
        _block(ctx, two, one)

    def delete(one: Member, two: Member, match: Any) -> None:
        _ok(_chat().delete(two.account_id))

    count = 0
    for name, end, both in (
        ("unmatch", unmatch, True),
        ("block", block, True),
        ("deletion", delete, False),
    ):
        one, two, match = _pair(ctx)
        submission = ctx.sent(two, match.id)
        end(one, two, match)
        for member in (one, two) if both else (one,):
            who = f"{name}, {'the reader' if member is one else 'the ender'}"
            _refused(ctx, ctx.history_reply(member, match.id), 404, "not_found", f"{who}: history")
            _refused(
                ctx,
                ctx.cursor_reply(member, match.id, submission),
                404,
                "not_found",
                f"{who}: cursor",
            )
            _refused(
                ctx,
                ctx.send(member, ctx.message(member, match.id)),
                404,
                "not_found",
                f"{who}: send",
            )
            expect(str(match.id) not in ctx.conversations(member), f"{who}: not listed")
            expect(
                str(match.id) not in [m["match_id"] for m in ctx.match_list(member)["matches"]],
                f"{who}: not in the match list",
            )
            count += 1
    return f"unmatch, block and deletion hide the conversation ({count} members checked)"


# -- 7. D4's sameness for the member who did not block --------------------------------------------


@case("d4.block_and_unmatch_serve_the_same", "D4", "DM-75", "DM-96", "F13")
def d4_sameness(ctx: ChatContext) -> str:
    """What a member who did not block is served on every chat surface and the match routes (the
    send, the history, the list, the read cursor, the match read and the match list; and, since
    AC3-A, the one list of matches and the matched person's page) is the same after a block as
    after an unmatch, and stays so after the blocker's unblock and unmatch."""
    blocked, blocker, blocked_match = _pair(ctx)
    unmatched, ender, unmatched_match = _pair(ctx)
    one = ctx.sent(blocked, blocked_match.id)
    ctx.sent(blocker, blocked_match.id)
    two = ctx.sent(unmatched, unmatched_match.id)
    ctx.sent(ender, unmatched_match.id)
    _block(ctx, blocker, blocked)
    _unmatch(ctx, ender, unmatched_match)
    expected: dict[str, Any] = {
        "send": (404, "not_found"),
        "history": (404, "not_found"),
        "listed": None,
        "cursor": (404, "not_found"),
        "match": (200, "unmatched", 2),
        "match_list": 0,
        # AC3-A (its brief's D2): the new list leaves it out, and the person's page is refused.
        "own_matches": [],
        "person": (404, "not_found"),
    }
    steps = 0

    def compare(step: str) -> None:
        nonlocal steps
        after_block = ctx.surfaces(blocked, blocked_match.id, one)
        after_unmatch = ctx.surfaces(unmatched, unmatched_match.id, two)
        expect(
            after_block == after_unmatch, f"{step}: the same ({after_block} and {after_unmatch})"
        )
        expect(after_block == expected, f"{step}: as an ended match ({after_block})")
        steps += 1

    compare("after the block and the unmatch")
    _block(ctx, blocker, blocked, "unblock")
    compare("after the blocker's unblock")
    from glow_ordering_proof.interaction_cases import _unmatch as unmatch_route

    _, again = unmatch_route(ctx.discovery, blocker, blocked_match)
    _, again_other = unmatch_route(ctx.discovery, ender, unmatched_match)
    expect(
        _outcome(again) == _outcome(again_other) == (200, "unmatched"),
        "the enders' later unmatch answers the same",
    )
    compare("after the blocker's unmatch")
    return f"{steps} steps, every surface the same after a block as after an unmatch"


# -- 8. D3's retired likes, through the routes ----------------------------------------------------


@case("d3.retired_likes_make_no_conversation", "D3", "C-01", "F09")
def d3_retired(ctx: ChatContext) -> str:
    """A like made before a block between the pair, by either member, never makes a match: the
    later like is recorded with no match, and neither member has a match or a conversation."""
    done = 0
    for by_liker in (True, False):
        liker, liked = ctx.visible(), ctx.visible()
        _like(ctx, liker, liked)
        blocker, blocked = (liker, liked) if by_liker else (liked, liker)
        _block(ctx, blocker, blocked)
        _block(ctx, blocker, blocked, "unblock")
        later = _like(ctx, liked, liker)
        expect(later["state"] == "liked" and later["match_id"] is None, "recorded, no match")
        for member in (liker, liked):
            expect(ctx.match_list(member)["matches"] == [], "no match listed")
            expect(ctx.conversations(member) == {}, "no conversation")
        done += 1
    return f"{done} retired likes (a block by the liker and by the liked) made no conversation"


# -- 9. the match list (D9) ---------------------------------------------------------------------


@case("match_list.active_matches_newest_first", "D9", "F09")
def match_list(ctx: ChatContext) -> str:
    """A member's ``MatchList``: the matches the member may still see, each a ``MatchProjection``
    served ``active``, equal to the match read's, newest first; an unmatched match and one whose
    other member's account is being deleted are left out; another member's match is never
    listed; a member with no match lists none."""
    member = ctx.visible()
    others = [ctx.visible() for _ in range(4)]
    matches = [ctx.matched(member, other) for other in others]
    _unmatch(ctx, others[2], matches[2])
    _ok(_chat().delete(others[3].account_id))
    listed = ctx.match_list(member)["matches"]
    expect(
        [m["match_id"] for m in listed] == [str(matches[1].id), str(matches[0].id)],
        "the active matches, newest first",
    )
    for entry, other in zip(listed, (others[1], others[0]), strict=True):
        expect(entry["state"] == "active" and entry["version"] == 1, "served active")
        expect(entry["other_profile_id"] == ctx.discovery.profile_id(other), "the other's profile")
        read = ctx.profiles.data(ctx.match_read(member, entry["match_id"]), "match", "the read")
        expect(read == entry, "each entry is the match read's projection")
    theirs = ctx.match_list(others[0])["matches"]
    expect([m["match_id"] for m in theirs] == [str(matches[0].id)], "the other member's own list")
    expect(ctx.match_list(ctx.visible())["matches"] == [], "a member with no match lists none")
    return "two active of four, newest first; unmatched and deletion left out"


# -- 10. a wrong member's every route is not_found (D8) -------------------------------------------


@case("wrong_member.every_route_not_found", "D8", "F11", "OwnedObjectRequest")
def wrong_member(ctx: ChatContext) -> str:
    """A member who is not a participant is answered ``not_found`` by every route that names the
    match (the send, the history, the read cursor, the match read and, since AC3-A, the matched
    person's page), and finds it in none of the three lists; a match that does not exist answers
    the same."""
    one, two, match = _pair(ctx)
    submission = ctx.sent(one, match.id)
    stranger = ctx.visible()
    ghost = uuid4()
    for match_id in (match.id, ghost):
        what = "another's match" if match_id == match.id else "no match"
        _refused(
            ctx,
            ctx.send(stranger, ctx.message(stranger, match_id, expected=1)),
            404,
            "not_found",
            f"{what}: send",
        )
        _refused(ctx, ctx.history_reply(stranger, match_id), 404, "not_found", f"{what}: history")
        _refused(
            ctx,
            ctx.cursor_reply(stranger, match_id, submission),
            404,
            "not_found",
            f"{what}: cursor",
        )
        _refused(ctx, ctx.match_read(stranger, match_id), 404, "not_found", f"{what}: match read")
        _refused(ctx, ctx.person_reply(stranger, match_id), 404, "not_found", f"{what}: person")
    expect(ctx.conversations(stranger) == {}, "not in the stranger's list")
    expect(ctx.match_list(stranger)["matches"] == [], "not in the stranger's match list")
    expect(ctx.own_matches(stranger) == [], "nor in the stranger's one list of matches")
    expect(len(ctx.history(two, match.id)["messages"]) == 1, "the participants still read it")
    expect(ctx.person(two, match.id)["profile_id"], "and each other's page")
    return "another's match and a missing one: not_found on every route, in no list"


# -- 11. no read runs inside a caller's transaction (D8; the P11 plan's R4) ----------------------


@case("transactions.non_atomic_requests", "D8", "R4", "DM-22 3.2")
def non_atomic(ctx: ChatContext) -> str:
    """Chat's views are ``non_atomic_requests``: with ``ATOMIC_REQUESTS`` on, each still answers,
    since no request transaction wraps it. Inside a caller's transaction (an atomic block, or a
    Django test case's), every read refuses before any statement, with no provider call, so no
    ``TestCase`` can test these views."""
    from django.db import connection, transaction

    one, two, match = _pair(ctx)
    submission = ctx.sent(two, match.id)
    # The send's body, its version from SV3's match read, built before ATOMIC_REQUESTS is on: that
    # read refuses inside it (A2-C1's resume message; A2R-8: no version is made up for it).
    body = ctx.message(one, match.id)
    settings = connection.settings_dict
    before = settings.get("ATOMIC_REQUESTS")
    settings["ATOMIC_REQUESTS"] = True
    try:
        sent = ctx.profiles.data(ctx.send(one, body), "message", "send")
        page = ctx.history(one, match.id)
        listed = ctx.conversations(one)
        own = ctx.own_matches_alone(one)
        card = ctx.person(one, match.id)
        moved = ctx.cursor(one, match.id, submission)
    finally:
        settings["ATOMIC_REQUESTS"] = before
    expect(sent["state"] == "pending", "with ATOMIC_REQUESTS on, the send answers")
    expect(len(page["messages"]) == 2 and str(match.id) in listed, "and the reads answer")
    expect([e["match_id"] for e in own] == [str(match.id)], "the one list of matches too")
    expect(card["profile_id"], "and a matched person's page")
    expect(moved["unread_count"] == 0, "and the cursor moves")
    ctx.deliver()
    calls = _text_reads()
    refused = 0
    blocks: list[tuple[str, Callable[[], Any]]] = [
        ("an atomic block", transaction.atomic),
        ("a test case's block", _test_case_atomic),
    ]
    for name, block in blocks:
        with block():
            replies = [
                ctx.history_reply(one, match.id),
                ctx.conversations_reply(one),
                ctx.profiles.call(one, "GET", OWN_MATCHES),
                ctx.person_reply(one, match.id),
                ctx.cursor_reply(one, match.id, submission),
            ]
        for reply in replies:
            _refused(ctx, reply, 409, "state_conflict", f"inside {name}")
            refused += 1
    expect(_text_reads() == calls, "no provider call inside a caller's transaction")
    return f"answered with ATOMIC_REQUESTS on; {refused} reads refused inside a caller's block"


def _test_case_atomic() -> Any:
    """An atomic block marked as a Django test case's own (``TestCase`` marks its block so)."""
    from django.db import transaction

    block = transaction.atomic()
    block._from_testcase = True
    return block


# -- 12. AR-12: a like committed while a block waits; a match after an unblock --------------------


@case("ar12.like_while_a_block_waits_and_a_match_after_unblock", "AR-12", "D3", "D4", "F09", "F13")
def ar12(ctx: ChatContext) -> str:
    """A1's review's AR-12. A reciprocal like holds both account rows at its commit while a block
    by one member waits on them (observed); the like commits the match, then the block ends it as
    an unmatch does and retires both likes, so no conversation is served. And a pair that blocks and
    unblocks before either likes, then likes each other, makes a match, and chats."""
    from glow_discovery import interactions
    from glow_persistence.models import DirectionalInteraction, Match

    from glow_ordering_proof.discovery_cases import _Worker
    from glow_ordering_proof.interaction_cases import _intent, _match_of
    from glow_ordering_proof.observe import observe_lock_wait

    first, second = ctx.visible(), ctx.visible()
    _like(ctx, first, second)
    page = ctx.discovery.page(second)
    body = _intent(ctx.discovery, second, first, "like", page)
    ctx.profiles.remember(second.account_id, body)
    held, blocking = Hold("before_commit"), Hold()
    like = _Worker(partial(interactions.interact, second.account_id, body, probe=held))
    block = _Worker(partial(_chat().block, first.account_id, second.account_id, probe=blocking))
    waited = None
    try:
        like.start()
        holding = held.reached["before_commit"].wait(REACH_SECONDS)
        block.start()
        pid = blocking.wait_pid()
        assert held.pid is not None
        waited = observe_lock_wait(
            pid, holder_pid=held.pid, finished=block.ended, timeout=REACH_SECONDS
        )
    finally:
        held.free()
        expect(like.done(HOLD_SECONDS + 30) and block.done(HOLD_SECONDS + 30), "both finished")
    expect(holding, "the like held its locks at its commit")
    expect(waited is not None and waited.observed, "the block waited on the like")
    expect(like.result is not None and like.result.outcome == "applied", "the like committed")
    expect(block.result is not None and block.result.outcome == "applied", "then the block")
    match = _match_of(first, second)
    expect(match is not None and Match.objects.get(pk=match.id).state == "unmatched", "ended")
    ctx.deliver()
    retired = DirectionalInteraction.objects.filter(
        actor_id__in=(first.account_id, second.account_id),
        target_id__in=(first.account_id, second.account_id),
        state="liked",
    ).values_list("retired_at", flat=True)
    expect(len(retired) == 2 and all(r is not None for r in retired), "both likes retired")
    for member in (first, second):
        expect(ctx.conversations(member) == {}, "no conversation")
        expect(ctx.match_list(member)["matches"] == [], "no match listed")
        _refused(ctx, ctx.history_reply(member, match.id), 404, "not_found", "no history")
    # A pair that blocks and unblocks before either likes, then likes each other.
    third, fourth = ctx.visible(), ctx.visible()
    _block(ctx, third, fourth)
    _block(ctx, third, fourth, "unblock")
    after = ctx.matched(third, fourth)
    submission = ctx.sent(fourth, after.id)
    expect(
        [m["submission_id"] for m in ctx.history(third, after.id)["messages"]] == [submission],
        "the match made after the unblock chats",
    )
    expect(ctx.conversations(third)[str(after.id)]["state"] == "open", "listed open")
    return (
        "the like committed while the block waited, then the block ended it; a match after unblock"
    )


# -- 13. the list's bounded locks (D8; the P11 plan's C1 finding 4) -------------------------------

POPULATION = 205


@case("list.bounded_locks", "D8", "C1 finding 4", "D9")
def bounded_locks(ctx: ChatContext) -> str:
    """With more active matches than the list's bound, the list reads its candidates (the top 200
    by latest activity, or by the match's own time where nobody has written: AC3's D2) before its
    first lock, then locks only those, one statement per table: the accounts they name, then
    their matches, then the session. A writer holding an account the bound left out does not hold
    the list up; a writer holding one it kept does, until it commits. The match list holds 200,
    newest first.

    **The case sets the times that it means** (AC3-A): the seeded matches are older than the one
    message, and the younger the smaller their ID, so the order that ``main`` had, which put every
    match without a message last and then went by the ID, would keep others. **Each list is read
    by itself here,** since the case counts what one read sends: the member's one list of matches
    takes the same locks over the same rows and sends as many statements, one of them for all
    the names."""
    from datetime import timedelta

    from django.db.models import Q
    from glow_domain import profile_settings as ps
    from glow_persistence.models import Match

    from glow_ordering_proof.discovery_cases import _Worker
    from glow_ordering_proof.discovery_support import NEW_YORK, seed_population
    from glow_ordering_proof.observe import observe_lock_wait

    member, partner, match = _pair(ctx)
    ctx.sent(partner, match.id)
    # Test data: a seeded population (SV3's plans' seeds) and an active match with each.
    seeded = seed_population(
        POPULATION, (NEW_YORK,), ctx.discovery.current_label(ps.ONBOARDING_CONSENT)
    )
    Match.objects.bulk_create(
        [
            Match(
                account_low_id=min(member.account_id, other),
                account_high_id=max(member.account_id, other),
                state="active",
            )
            for other in seeded
        ]
    )
    seeded_matches = sorted(
        Match.objects.filter(
            Q(account_low_id=member.account_id) | Q(account_high_id=member.account_id),
            state="active",
        )
        .exclude(pk=match.id)
        .values_list("id", flat=True)
    )
    expect(len(seeded_matches) == POPULATION, "the seeded matches")
    # HARNESS WRITE: each seeded match's own time, an hour and more before the pair's, and a
    # second older for each place in the order of the IDs.
    base = Match.objects.get(pk=match.id).created_at - timedelta(hours=1)
    rows = list(Match.objects.filter(pk__in=seeded_matches).order_by("id"))
    for place, row in enumerate(rows):
        row.created_at = base - timedelta(seconds=place)
    Match.objects.bulk_update(rows, ["created_at"])
    in_order = [match.id, *seeded_matches[:199]]
    kept = set(in_order)
    left_out = set(seeded_matches[199:])
    pair_of = dict(
        (row[0], {row[1], row[2]})
        for row in Match.objects.filter(pk__in=seeded_matches).values_list(
            "id", "account_low_id", "account_high_id"
        )
    )
    left_out_accounts = {a for m in left_out for a in pair_of[m]} - {member.account_id}
    with lock_statements() as sent:
        listed = ctx.conversations_alone(member)
    with lock_statements() as own_sent:
        own = ctx.own_matches_alone(member)
    expect(len(listed) == 200, f"the list serves 200 ({len(listed)})")
    expect(
        [str(c["match_id"]) for c in listed] == [str(m) for m in in_order],
        "the conversation with a message first, then the 199 youngest matches, youngest first",
    )
    expect(
        [entry["match_id"] for entry in own] == [str(m) for m in in_order],
        "the one list of matches: the same 200, in the same order",
    )

    def locked(record: Any, what: str) -> tuple[set[UUID], set[UUID]]:
        locks = [(sql, params) for sql, params in record.statements if "FOR SHARE" in sql.upper()]
        accounts = [p for sql, p in locks if "glow_persistence_appaccount" in sql]
        matches = [p for sql, p in locks if "glow_persistence_match" in sql]
        sessions = [p for sql, p in locks if "glow_persistence_accountsession" in sql]
        expect(
            len(accounts) == 1 and len(matches) == 1 and len(sessions) == 1,
            f"{what}: one per table",
        )
        first_lock = next(i for i, sql in enumerate(record.order) if "FOR SHARE" in sql.upper())
        candidates = [
            i for i, sql in enumerate(record.order) if "LIMIT %s" in sql and "active_at" in sql
        ]
        expect(
            len(candidates) == 1 and candidates[0] < first_lock,
            f"{what}: the candidates read first",
        )
        return {UUID(str(a)) for a in accounts[0][0]}, {UUID(str(m)) for m in matches[0][0]}

    locked_accounts, locked_matches = locked(sent, "the conversation list")
    expect(len(locked_matches) == 200 and locked_matches == kept, "only the bound's matches")
    expect(len(locked_accounts) == 201, f"their accounts and the member's ({len(locked_accounts)})")
    expect(not locked_accounts & left_out_accounts, "no account the bound left out")
    expect(
        locked(own_sent, "the one list of matches") == (locked_accounts, locked_matches),
        "the one list of matches locks the same rows",
    )
    expect(
        [sql for sql, _ in own_sent.statements] == [sql for sql, _ in sent.statements],
        "by the same locking statements in the same order, and no other",
    )
    names = [
        i for i, sql in enumerate(own_sent.order) if "display_name" in sql and "profile" in sql
    ]
    last_lock = max(i for i, sql in enumerate(own_sent.order) if "FOR SHARE" in sql.upper())
    expect(len(names) == 1 and names[0] > last_lock, "all 200 names in one statement, under them")
    expect(
        len(own_sent.order) == len(sent.order),
        "and it sends as many statements as the older list, which reads through the same code",
    )
    expect(len(ctx.match_list(member)["matches"]) == 200, "the match list holds 200")
    # A writer holding an account the bound left out does not hold the list up.
    outside = sorted(left_out_accounts)[0]
    held = Hold("after_first_lock")
    writer = _Worker(partial(_chat().pause_profile, outside, probe=held))
    lister = None
    try:
        writer.start()
        expect(held.reached["after_first_lock"].wait(REACH_SECONDS), "the writer holds its row")
        lister = _Worker(lambda: ctx.conversations(member))
        lister.start()
        free = lister.done(REACH_SECONDS)
    finally:
        held.free()
        expect(writer.done(HOLD_SECONDS + 30), "the writer finished")
        if lister is not None:
            expect(lister.done(HOLD_SECONDS + 30), "the list finished")
    expect(free and lister is not None and lister.error is None, "not held up by a left-out row")
    # A writer holding an account the bound kept does, until it commits.
    held, reading = Hold("after_first_lock"), Hold()
    writer = _Worker(partial(_chat().pause_profile, partner.account_id, probe=held))
    reads = route_reads()
    session = session_of(member)
    reader = _Worker(partial(reads.list_conversations, session, probe=reading))
    waited = None
    try:
        writer.start()
        expect(held.reached["after_first_lock"].wait(REACH_SECONDS), "the writer holds its row")
        reader.start()
        pid = reading.wait_pid()
        assert held.pid is not None
        waited = observe_lock_wait(
            pid, holder_pid=held.pid, finished=reader.ended, timeout=REACH_SECONDS
        )
    finally:
        held.free()
        expect(writer.done(HOLD_SECONDS + 30) and reader.done(HOLD_SECONDS + 30), "both finished")
    expect(waited is not None and waited.observed, "the list waited on a kept row's writer")
    expect(reader.result is not None and reader.result.outcome == "listed", "then listed")
    return (
        f"{POPULATION + 1} active matches: 200 candidates locked in one statement per table, by"
        f" each list alike; each list sends {len(own_sent.order)} statements in its request"
    )


# -- 14. the send under every row of the review's probe table (A2-C1; DM-99's AK2) ---------------


@case("send.one_answer_for_every_version_and_session", "D8", "OD-60 H", "A2R-1", "A2R-2", "AK2")
def send_one_answer(ctx: ChatContext) -> str:
    """A2's exact-head review's probe table, as a case. Under each row (no cause; the other member
    suspended; the other's pause, the own pause, the other's restriction, the other's consent
    withdrawn; an unmatch, a block, the other's deletion), the send with the current version
    (the match read's), with a wrong version (0 and 7) and with a session ended once the send
    holds its locks: every stopped send answers one status, code and body (``not_found``, 404),
    though the adapter's own reasons differ, and writes nothing; with no cause the current
    version is served (200), and the other two answer the same one code."""
    from glow_persistence.models import Block, MessageSubmission

    def suspended(one: Member, two: Member, match: Any) -> None:
        _ok(_chat().suspend(two.account_id))

    def paused(one: Member, two: Member, match: Any) -> None:
        _visibility(ctx, two, "pause")

    def own_paused(one: Member, two: Member, match: Any) -> None:
        _visibility(ctx, one, "pause")

    def restricted(one: Member, two: Member, match: Any) -> None:
        _ok(_chat().restrict_profile(two.account_id))

    def withdrawn(one: Member, two: Member, match: Any) -> None:
        from glow_ordering_proof.interaction_cases import _seed_withdrawn_consent

        # Test data: a withdrawal with the profile left visible, as case 4 writes it.
        _seed_withdrawn_consent(two)

    def unmatched(one: Member, two: Member, match: Any) -> None:
        _unmatch(ctx, two, match)

    def blocked(one: Member, two: Member, match: Any) -> None:
        # Test data: an active block beside an active match, as case 4 writes it.
        Block.objects.create(actor_id=two.account_id, target_id=one.account_id, state="active")

    def deleted(one: Member, two: Member, match: Any) -> None:
        _ok(_chat().delete(two.account_id))

    rows: list[tuple[str, Callable[[Member, Member, Any], None] | None]] = [
        ("no cause", None),
        ("the other member suspended", suspended),
        ("the other's pause", paused),
        ("the own pause", own_paused),
        ("the other's restriction", restricted),
        ("the other's consent withdrawn", withdrawn),
        ("an unmatch", unmatched),
        ("a block", blocked),
        ("the other's deletion", deleted),
    ]
    bodies: set[str] = set()
    reasons: set[str] = set()
    refused = 0
    for name, apply in rows:
        one, two, match = _pair(ctx)
        if apply is not None:
            apply(one, two, match)
        current = ctx.match_version(one, match.id)
        replies: dict[str, Reply] = {}
        if apply is None:
            served = ctx.send(one, ctx.message(one, match.id, expected=current))
            expect(
                ctx.profiles.data(served, "message", f"{name}: the current version")["state"]
                == "pending",
                f"{name}: the current version is served",
            )
        written = MessageSubmission.objects.filter(actor_id=one.account_id).count()
        if apply is not None:
            replies[f"the version {current} (current)"] = ctx.send(
                one, ctx.message(one, match.id, expected=current)
            )
        for version in (0, 7):
            replies[f"the version {version}"] = ctx.send(
                one, ctx.message(one, match.id, expected=version)
            )
        # The adapter's own reason at a wrong version, while the session is valid; never served.
        reasons.add(_internal_send_reason(one, match.id, 0))
        at_current = ctx.message(one, match.id, expected=current)
        replies["a session ended in its locks"] = _ended_in_locks(
            ctx, one, partial(ctx.send, one, at_current), f"{name}: the send"
        )
        expect(
            MessageSubmission.objects.filter(actor_id=one.account_id).count() == written,
            f"{name}: the refused sends wrote nothing",
        )
        for answer, reply in replies.items():
            _refused(ctx, reply, 404, "not_found", f"{name}: {answer}")
            bodies.add(_error_body(reply))
            refused += 1
    expect(len(bodies) == 1, f"one body for every stopped send ({len(bodies)})")
    expect(
        reasons == {"stale_contact_version", "account_not_active", "match_not_active", "blocked"},
        f"the adapter's reasons at version 0 differ ({', '.join(sorted(reasons))})",
    )
    return (
        f"{len(rows)} rows, {refused} stopped sends: one status, code and body (404 not_found);"
        f" the adapter's reasons at version 0: {', '.join(sorted(reasons))}"
    )


# -- 15. the list's own checks, each proven (A2-C1; A2R-3) ----------------------------------------


@case("list.block_session_and_own_account_checks", "D8", "D5", "A2R-3")
def list_checks(ctx: ChatContext) -> str:
    """The served list's checks (``route_reads.RouteConversationReads._list``), each by a case
    that fails without it: an active block beside an active match (test data) is listed to neither
    member; a list whose session ends once the request has passed SV1's door is refused
    ``unauthenticated``; and a list whose account is no longer ``active`` once it holds its locks
    is refused ``not_found`` (``account_not_active``, through ``error_for``, as A1's reads refuse
    it). The last is reached inside a race with SV1's door, here by test data: the list checks its
    own account before the session's state, expiry and epoch (``route_reads.py``), so a real
    suspension or deletion that commits after the request has passed SV1's door, and before the
    list's account lock is granted, reaches it too, and the list answers ``not_found`` (404)
    (A2-C1's delta review, F1; DM-100). **AC3-A's one list of matches refuses as the older list
    does,** the 401 with its challenge, and a matched person's page whose reader's account is no
    longer ``active`` is refused ``not_found`` too."""
    from glow_persistence.models import Block

    one, two, match = _pair(ctx)
    ctx.sent(two, match.id)
    for member in (one, two):
        expect(str(match.id) in ctx.conversations(member), "listed before the block")
    # Test data: an active block beside an active match, a state no writer leaves (D4).
    Block.objects.create(actor_id=two.account_id, target_id=one.account_id, state="active")
    for member in (one, two):
        expect(str(match.id) not in ctx.conversations(member), "a block is listed to neither")
    for what, route in (
        ("the list", ctx.conversations_reply),
        ("the list of matches", ctx.own_matches_reply),
    ):
        three, four, other = _pair(ctx)
        expect(str(other.id) in ctx.conversations(three), f"{what}: listed before the end")
        ended = _ended_in_locks(ctx, three, partial(route, three), what)
        _refused(ctx, ended, 401, "unauthenticated", f"{what}: its session ended in its locks")
        expect("WWW-Authenticate: Bearer" in _last_headers(ctx), f"{what}: with the challenge")
        five, six, third = _pair(ctx)
        expect(str(third.id) in ctx.conversations(five), f"{what}: listed before the change")
        reply, changed = _while_held(
            partial(_account_suspended_as_test_data, five.account_id),
            partial(route, five),
            f"{what}: its own account",
        )
        expect(changed == 1, "the account row changed (test data)")
        _refused(ctx, reply, 404, "not_found", f"{what}: its account not active in its locks")
    seven, eight, fourth = _pair(ctx)
    expect(ctx.person(seven, fourth.id)["profile_id"], "the page is given before the change")
    reply, changed = _while_held(
        partial(_account_suspended_as_test_data, seven.account_id),
        partial(ctx.person_reply, seven, fourth.id),
        "the page's own account",
    )
    expect(changed == 1, "the account row changed (test data)")
    _refused(ctx, reply, 404, "not_found", "a page whose reader's account is not active")
    return "a block not listed; an ended session and an inactive own account refused on both lists"


# AC3-A: its cases register here, after the cases of the two older lists and before every case
# that comes later (acceptance checks 1, 2 and 8, and a match's bands of 3). They read
# conversations that a cause makes read-only, so they come before the three cases that read or
# publish a cause ``hidden``, which cannot be undone. Every name that they take from this module is
# defined above.
from glow_ordering_proof import ac3a_chat_cases  # noqa: E402, F401

# =============================================================================================
# SV4 B1 (its brief's D16 to D20 and D29's B1 cases; DM-101's AM1 to AM7 and AM13): F12's devices
# and notification settings, through F12's three routes, on the chat suite's own database. Each
# case makes its own members (signed in through SV1's routes; F12 needs no profile) and its own
# installations, made at random; every push token comes from the run's pool (``push_token``). They
# run before the cases that read or publish a cause ``hidden``, and read no conversation.
# =============================================================================================


def _f12_member(ctx: ChatContext) -> Member:
    """A verified, signed-in member with an ``active`` account (SV1's routes)."""
    return ctx.profiles.member()


def _registration(account_id: Any, installation: str) -> Any:
    from glow_persistence.models import DeviceRegistration

    return DeviceRegistration.objects.filter(
        account_id=account_id, installation_id=installation
    ).first()


def _pending() -> set[str]:
    from glow_persistence.models import PendingTokenDiscard

    return {
        str(ref) for ref in PendingTokenDiscard.objects.values_list("token_secret_ref", flat=True)
    }


def _token_of(reference: str) -> str | None:
    """The token a reference holds in the suite's store (the fixture's test-only ``resolve``, a
    transport adapter's job, P11B), or ``None`` once discarded. Never logged."""
    from glow_domain.notifications import TokenReference

    found = token_store().fixture.resolve(TokenReference(reference))
    return None if found is None else str(found)


def _issued_by(call: Callable[[], Any]) -> tuple[Any, list[str]]:
    """``call``'s result, and the references the store issued while it ran, in order (SV4 B1-C1):
    a reference a command discarded resolves to no token any more, so it is found by when it was
    issued, never by its token."""
    before = len(token_store().issued)
    result = call()
    return result, token_store().issued[before:]


def _served(result: Any) -> Any:
    """A command's result as F12's routes serve it: the contract's code and whether it is
    retryable (``glow_notifications.contract.refusal``)."""
    from glow_notifications.contract import refusal  # type: ignore[import-not-found]

    return refusal(result.outcome, result.reason)


def _discarded_at_once(references: list[str]) -> list[tuple[bool, bool]]:
    """For each reference: whether the store no longer holds its token, and whether a pending
    discard is left (SV4 B1-C1; DM-102's AN1: a known outcome discards at once)."""
    pending = _pending()
    return [(_token_of(ref) is None, ref in pending) for ref in references]


def _f12_settings(
    version: int, state: str = "active", match: bool = False, message: bool = False
) -> dict[str, Any]:
    return {
        "kind": "notifications",
        "version": version,
        "match_notifications": match,
        "message_notifications": message,
        "device_state": state,
    }


def _adapter() -> Any:
    """F12's ORM adapter with the suite's token store, for the cases that hold a command at a hold
    point (the routes call it the same way, through the factory hook)."""
    from glow_notifications.persistence import (  # type: ignore[import-not-found]
        OrmNotificationPersistence,
    )

    return OrmNotificationPersistence(tokens=token_store())


def _f12_caller(member: Member, installation: str) -> Any:
    from glow_domain.notifications import Caller

    return Caller(UUID(str(member.account_id)), session_of(member), UUID(installation))


def _held_against(
    writer: Callable[[Hold], Any], call: Callable[[], Any], what: str
) -> tuple[Any, Any]:
    """As ``_while_held``, for a call that is the adapter's own, not a route's: ``writer`` holds
    its transaction at its commit; ``call``, made then, waits on it (observed in
    ``pg_stat_activity``); the writer then commits. Returns the call's result and the writer's."""
    from glow_ordering_proof.discovery_cases import _Worker
    from glow_ordering_proof.observe import observe_lock_wait

    held = Hold("before_commit")
    holder = _Worker(partial(writer, held))
    request = _Worker(call)
    waited = None
    try:
        holder.start()
        expect(held.reached["before_commit"].wait(REACH_SECONDS), f"{what}: the writer holds it")
        request.start()
        assert held.pid is not None
        pid = _waiting_on(held.pid, request.ended)
        if pid is not None:
            waited = observe_lock_wait(
                pid, holder_pid=held.pid, finished=request.ended, timeout=REACH_SECONDS
            )
    finally:
        held.free()
        expect(holder.done(HOLD_SECONDS + 30) and request.done(HOLD_SECONDS + 30), "both ended")
    expect(waited is not None and waited.observed, f"{what}: it waited on the writer")
    expect(holder.error is None and request.error is None, f"{what}: neither raised")
    return request.result, holder.result


# -- SV4 B2: the triggers, the deliverer, logout, the sweeps and G-04's read ---------------------
#
# Its brief's D21 to D27 and D29's B2 cases, with the items carried to B2. They run before B1's F12
# cases, so that B1's last case, ``notifications.no_token_in_any_row_or_answer``, queries the rows
# for every token after the deliverer and the sweeps have run. The deliverer and the sweeps take
# every due row of the database, the earlier cases' included, so each case first drains the
# notification outbox, then judges only its own events, rows and pushes, and leaves no event of its
# own waiting on a backoff. Rows a case backdates (a session's expiry, an event's or a pending
# discard's time) are test data, standing for time passing; each is named where it is written.

NOTIFICATIONS_SCHEMA = "glow-notifications-1"
# P06.3's content (D4), written out here rather than read from the code it checks.
CONTENT = {
    "match": {
        "title": "Glow",
        "body": "You have a new match.",
        "data": {"kind": "match", "route": "/matches"},
    },
    "message": {
        "title": "Glow",
        "body": "You have a new message.",
        "data": {"kind": "message", "route": "/conversations"},
    },
}


def _transport() -> Any:
    from glow_ordering_proof.chat_support import push_transport

    return push_transport()


def _second_device(ctx: ChatContext, member: Member) -> Member:
    """The same member on another device: a new session of the account (SV1's sign-in)."""
    return Member(
        member.email,
        member.password,
        member.user_id,
        member.account_id,
        ctx.profiles.identity.sign_in(member),
    )


def _session_id(ctx: ChatContext, member: Member) -> UUID:
    """The ``AccountSession`` of the member's own device, by its access token."""
    access = member.device.access
    expect(access is not None, "the device holds an access token")
    assert access is not None
    return UUID(str(ctx.profiles.identity.account_session_of(access).pk))


def _device(ctx: ChatContext, member: Member) -> str:
    """A new installation registered from the member's device; its settings are the account's."""
    installation = ctx.installation()
    ctx.notifications(ctx.register(member, installation, 0), "a register")
    return installation


def _ready(ctx: ChatContext, member: Member, *, match: bool = True, message: bool = True) -> str:
    """A new installation registered from the member's device, and the account's settings set."""
    installation = ctx.installation()
    first = ctx.notifications(ctx.register(member, installation, 0), "a register")
    ctx.notifications(
        ctx.save_settings(member, installation, match, message, int(first["version"])),
        "the settings",
    )
    return installation


def _notification(event_type: str, aggregate_id: Any) -> Any:
    from glow_persistence.models import OutboxEvent

    rows = list(
        OutboxEvent.objects.filter(
            schema_version=NOTIFICATIONS_SCHEMA, event_type=event_type, aggregate_id=aggregate_id
        )
    )
    expect(len(rows) == 1, f"one {event_type} event for its aggregate ({len(rows)})")
    return rows[0]


def _notifications_of(event_type: str, aggregate_id: Any) -> int:
    from glow_persistence.models import OutboxEvent

    return int(
        OutboxEvent.objects.filter(
            schema_version=NOTIFICATIONS_SCHEMA, event_type=event_type, aggregate_id=aggregate_id
        ).count()
    )


def _session_event(event_type: str, session_id: Any) -> Any:
    from glow_persistence.models import OutboxEvent

    rows = list(
        OutboxEvent.objects.filter(
            schema_version="glow-chat-1", event_type=event_type, aggregate_id=session_id
        )
    )
    expect(len(rows) == 1, f"one {event_type} event for the session ({len(rows)})")
    return rows[0]


def _for(deliveries: list[Any], event_id: Any) -> Any:
    """The one delivery of ``event_id`` among ``deliveries``."""
    found = [d for d in deliveries if str(d.event_id) == str(event_id)]
    expect(len(found) == 1, f"one delivery of the case's event ({len(found)})")
    return found[0]


def _pushes(event_id: Any) -> list[Any]:
    """Every push the transport was given for the event, in order (in memory; never logged)."""
    prefix = f"{event_id}:"
    return [push for push in _transport().recorded if push.idempotency_key.startswith(prefix)]


def _outcomes(event_id: Any, installation: str) -> list[str]:
    key = f"{event_id}:{installation}"
    return [push.outcome for push in _transport().recorded if push.idempotency_key == key]


def _ledger(event_id: Any) -> dict[str, str]:
    from glow_persistence.models import NotificationLedgerEntry

    return {
        str(installation): str(state)
        for installation, state in NotificationLedgerEntry.objects.filter(
            event_id=event_id
        ).values_list("installation_id", "state")
    }


def _reference_of(member: Member, installation: str) -> str | None:
    row = _registration(member.account_id, installation)
    return None if row is None or row.token_secret_ref is None else str(row.token_secret_ref)


def _settled(event_id: Any) -> tuple[str, int]:
    from glow_persistence.models import OutboxEvent

    row = OutboxEvent.objects.get(pk=event_id)
    return str(row.state), int(row.attempts)


def _writer_of(table: str, pk: Any) -> str:
    """When the transaction that last wrote the row committed (``pg_xact_commit_timestamp`` of its
    ``xmin``; the job's PostgreSQL tracks commit timestamps, and a savepoint's rows carry their
    transaction's), to show that an event and its fact were written by one transaction; read
    before either row is written again."""
    from django.db import connection

    with connection.cursor() as cursor:
        cursor.execute(
            f"SELECT pg_xact_commit_timestamp(xmin)::text FROM glow_persistence_{table}"
            " WHERE id = %s",
            [pk],
        )
        row = cursor.fetchone()
    expect(row is not None and row[0] is not None, f"the {table} row's commit time")
    return str(row[0])


def _db_now() -> Any:
    from django.db import connection

    with connection.cursor() as cursor:
        cursor.execute("SELECT clock_timestamp()")
        return cursor.fetchone()[0]


def _due_now(event_id: Any) -> None:
    """Test data: the event's backoff taken as elapsed (its ``available_at`` moved to now)."""
    from glow_persistence.models import OutboxEvent

    OutboxEvent.objects.filter(pk=event_id).update(available_at=_db_now())


def _logged_out(member: Member, installation: str) -> bool:
    row = _registration(member.account_id, installation)
    return row is not None and (row.state, row.ended_by, row.token_secret_ref) == (
        "revoked",
        "logout",
        None,
    )


def _discarded(references: Iterable[str | None]) -> bool:
    """Each reference's token gone from the store and in no pending discard."""
    pending = _pending()
    return all(
        reference is not None and _token_of(reference) is None and reference not in pending
        for reference in references
    )


# -- SV4 B2-C1: B2's post-merge review's F1 to F4 and the inert re-judgement (DM-105) ---------
#
# The correction's cases (DM-105, items 1 and 3, with AQ8): the sweep's failed delete (F1), the
# deliverer's setting for the kind and its current-session rule (F2, F4), a registration
# transferred between attempts (F3), and the inert registration's re-judgement under the sweep's
# locks. They take their own prefix (``b2c1.``) and run just before B2's cases, whose block the
# offline plan pins at twenty-three, so they too run before B1's last case queries every row for
# every token; each drains the notification outbox first, and the sweep's cases first run a sweep
# with their own row younger than the bound, so that nothing else is due in the run they observe.


@case("sv5c1.a_dropped_ledger_read_still_runs_discards", "D11", "DM-112")
def ledger_drop(ctx: ChatContext) -> str:
    """The command must fail, even though its fourth step gets a new connection and succeeds."""
    from io import StringIO

    from django.core.management import CommandError, call_command

    from glow_ordering_proof.chat_support import connection_dropped_at

    (reference,) = _retired_references(ctx, 1)
    output = StringIO()
    failed = False
    with connection_dropped_at('FROM "glow_persistence_notificationledgerentry"') as dropped:
        try:
            call_command("notification_sweeps", stdout=output)
        except CommandError as error:
            failed = str(error) == "sweep_incomplete" and error.returncode != 0
    expect(dropped == [1], "the ledger read lost its connection")
    expect(failed and "steps_unknown 1" in output.getvalue(), "one failed step and command failure")
    expect(_discarded([reference]), "the pending discard ran after the failed select")
    return "a failed ledger read left the pending discards their turn"


def _chat_event(submission: str) -> Any:
    from glow_persistence.models import OutboxEvent

    return OutboxEvent.objects.get(event_type="message_submitted", payload_ref=submission)


@case("sv5c1.chat_wait_comes_from_each_head", "D13")
def wait_from_head(ctx: ChatContext) -> str:
    from datetime import timedelta

    from glow_chat.delivery import OutboxDelivery
    from glow_persistence.models import MessageSubmission, OutboxEvent
    from glow_server.worker import chat_wait

    one, _, match = _pair(ctx)
    first = _chat_event(ctx.sent(one, match.id, deliver=False))
    second = _chat_event(ctx.sent(one, match.id, deliver=False))
    original = first.available_at
    for count, seconds in enumerate((30, 60, 120, 240), 1):
        provider().fail_next("send_message")
        result = OutboxDelivery(provider()).deliver_ready(chat_wait)
        expect(result is not None and result.outcome == "retry", "ordered retry")
        first.refresh_from_db()
        expect(
            (first.available_at, first.attempts) == (original, count),
            "time unchanged, counted once",
        )
        expect(chat_wait(count) == timedelta(seconds=seconds), "the full wait")
        second.refresh_from_db()
        expect(second.attempts == 0, "nothing overtook the first")
        OutboxEvent.objects.filter(pk=first.id).update(
            updated_at=_db_now() - timedelta(seconds=seconds - 8)
        )
        expect(OutboxDelivery(provider()).deliver_ready(chat_wait) is None, "restart keeps wait")
        OutboxEvent.objects.filter(pk=first.id).update(
            updated_at=_db_now() - timedelta(seconds=seconds)
        )
    for row in (first, second):
        sent = OutboxDelivery(provider()).deliver_ready(chat_wait)
        expect(
            sent is not None and sent.event_id == row.id and sent.outcome == "delivered", "in order"
        )
        expect(MessageSubmission.objects.get(pk=row.payload_ref).state == "accepted", "accepted")
    ctx.hold_provider_ids()
    ctx.notify()
    return "restart retained the remaining wait at 30, 60, 120 and 240 seconds"


def _transaction_fault(deliver: Any, stage: str, *, twice: bool = False) -> Any:
    """Fail a real statement inside the selected transaction. No simulated database error."""
    from django.db import connection

    drops = 0
    locks = 0

    def intercept(execute: Any, sql: str, params: Any, many: bool, context: Any) -> Any:
        nonlocal drops, locks
        if "glow_persistence_outboxevent" in sql and "FOR UPDATE" in sql:
            locks += 1
            if (
                (stage == "lease" and locks == 1)
                or (stage == "receipt" and locks == 2)
                or (twice and drops == 1)
            ):
                drops += 1
                return execute("SELECT 1/0", None, False, context)
        # The plan runs after the lease write and before its commit.
        if (
            stage == "plan"
            and drops == 0
            and locks == 1
            and sql.startswith("SELECT")
            and ("glow_persistence_messagesubmission" in sql)
        ):
            drops += 1
            return execute("SELECT 1/0", None, False, context)
        return execute(sql, params, many, context)

    with connection.execute_wrapper(intercept):
        done = deliver.deliver_next()
    expect(drops == (2 if twice else 1), f"{stage}: the statement failed inside the transaction")
    return done


@case("sv5c1.transaction_errors_end_in_both_lanes", "D13")
def transaction_errors(ctx: ChatContext) -> str:
    from glow_persistence.models import MessageSubmission

    one, two, match = _pair(ctx)
    _ready(ctx, two)
    ctx.notify()
    for chat in (True, False):
        deliver = ctx.delivery if chat else notification_delivery()
        for stage in ("lease", "plan", "receipt"):

            def make(is_chat: bool = chat) -> Any:
                submission = ctx.sent(one, match.id, deliver=not is_chat)
                return (
                    _chat_event(submission)
                    if is_chat
                    else _notification("notify_message", submission)
                )

            event = make()
            original = event.available_at
            _transaction_fault(deliver, stage, twice=True)
            event.refresh_from_db()
            if stage == "receipt":
                expect(
                    event.state == "leased" and event.attempts == 1, "only committed lease counted"
                )
                event.lease_expires_at = _db_now()
                event.save(update_fields=["lease_expires_at"])
            else:
                expect(
                    event.state == "pending" and event.attempts == 0,
                    "both transactions rolled back",
                )
            expect(deliver.deliver_next().outcome == "delivered", "a later pass recovers")
            if chat:
                ctx.notify()
            event = make()
            original = event.available_at
            for attempt in range(1, 6):
                done = _transaction_fault(deliver, stage)
                event.refresh_from_db()
                expect(
                    event.attempts == attempt and done is not None and done.attempts == attempt,
                    f"{stage}: exactly one attempt",
                )
                if attempt < 5:
                    expect(event.state == "pending" and done.outcome == "retry", f"{stage}: retry")
                    if chat:
                        expect(event.available_at == original, "the chat event kept its place")
                    else:
                        expect(event.available_at > _db_now(), "the notification moved back")
                        _due_now(event.id)
            expect(
                event.state == "dead_letter" and event.lease_expires_at is None,
                f"{stage}: fifth failure final",
            )
            if chat:
                expect(
                    MessageSubmission.objects.get(pk=event.payload_ref).state == "failed",
                    "submission failed independently of the plan",
                )
            after = make()
            done = deliver.deliver_next()
            expect(done.event_id == after.id and done.outcome == "delivered", "the next delivered")
            ctx.notify()
    ctx.hold_provider_ids()
    return "lease, plan and receipt rollbacks, recovery failure, five attempts and the next event"


@case("sv5c1.a_failed_mark_cannot_keep_the_head", "D13")
def mark_failure(ctx: ChatContext) -> str:
    from django.db import connection
    from glow_persistence.models import OutboxEvent

    one, _, match = _pair(ctx)
    event = _chat_event(ctx.sent(one, match.id, deliver=False))
    OutboxEvent.objects.filter(pk=event.id).update(attempts=4)
    refused = []

    def fail_mark(execute: Any, sql: str, params: Any, many: bool, context: Any) -> Any:
        if sql.startswith('UPDATE "glow_persistence_messagesubmission"'):
            refused.append(1)
            return execute("SELECT 1/0", None, False, context)
        return execute(sql, params, many, context)

    with connection.execute_wrapper(fail_mark):
        _transaction_fault(ctx.delivery, "plan")
    event.refresh_from_db()
    expect(refused == [1] and event.state == "dead_letter", "failed mark, final letter")
    return "a failing reconciliation statement rolls back to its own savepoint"


@case("sv5c1.live_lapsed_and_superseded_leases", "D13")
def lease_guards(ctx: ChatContext) -> str:
    from unittest.mock import patch

    from glow_notifications.delivery import DeliveryProbe  # type: ignore[import-not-found]
    from glow_persistence.models import OutboxEvent

    one, two, match = _pair(ctx)
    _ready(ctx, two)
    ctx.notify()
    push = notification_delivery()
    event = _notification("notify_message", ctx.sent(one, match.id))
    with patch("glow_notifications.delivery.monotonic", side_effect=[0.0, 29.5]):
        short = push.deliver_next()
    expect(short.outcome == "retry" and not _pushes(event.id), "no time left to make the push")
    _due_now(event.id)

    def supersede() -> None:
        expect(push.deliver_next() is None, "a live lease was left")
        OutboxEvent.objects.filter(pk=event.id).update(lease_expires_at=_db_now())
        taken = push.deliver_next()
        expect(taken is not None and taken.outcome == "delivered", "an expired lease taken again")

    stale = push.deliver_next(DeliveryProbe(after_lease=supersede))
    event.refresh_from_db()
    expect(
        stale.outcome == "lost_lease" and event.attempts == 3 and event.state == "delivered",
        "stale push receipt left the later one alone",
    )
    chat = _chat_event(ctx.sent(one, match.id, deliver=False))
    original = provider().send_message

    def lapse(*args: Any) -> Any:
        expect(ctx.delivery.deliver_next() is None, "a live chat lease was left")
        OutboxEvent.objects.filter(pk=chat.id).update(lease_expires_at=_db_now())
        with patch.object(provider(), "send_message", original):
            expect(
                ctx.delivery.deliver_next().outcome == "delivered", "a lapsed chat lease retaken"
            )
        return original(*args)

    with patch.object(provider(), "send_message", lapse):
        stale = ctx.delivery.deliver_next()
    chat.refresh_from_db()
    expect(
        stale.outcome == "lost_lease" and chat.attempts == 2 and chat.state == "delivered",
        "stale chat receipt left the later one alone",
    )
    ctx.hold_provider_ids()
    ctx.notify()
    return "both stale receipts refused, both lapsed leases retaken and a short push skipped"


class _WorkerLost(BaseException):
    """The worker ends inside its call: no receipt, no recovery, and the lease left behind."""


def _lost_in_the_call(port: Any, call: str, deliver: Callable[[], Any]) -> None:
    from unittest.mock import patch

    with patch.object(port, call, side_effect=_WorkerLost()) as calls:
        try:
            deliver()
        except _WorkerLost:
            expect(calls.call_count == 1, "one call, and the worker ended inside it")
            return
    raise CaseFailed("no call was made to lose the worker in")


@case("sv5c1.a_lapsed_lease_waits_as_a_recorded_retry_does", "D13", "DM-114")
def lapsed_wait(ctx: ChatContext) -> str:
    """R1: each attempt lost with its worker waits from its own start, at each of the four gaps and
    between recorded retries, and a later message never goes first. The times are test data."""
    from datetime import timedelta

    from glow_chat.delivery import LEASE, OutboxDelivery
    from glow_persistence.models import OutboxEvent
    from glow_server.worker import chat_wait

    def ready() -> Any:
        return OutboxDelivery(provider()).deliver_ready(chat_wait)  # a new process each time

    one, _, match = _pair(ctx)
    for lost in ((1, 2, 3, 4), (2, 4), (1, 3)):
        first = _chat_event(ctx.sent(one, match.id, deliver=False))
        behind = _chat_event(ctx.sent(one, match.id, deliver=False))
        placed = first.available_at
        for attempt, seconds in enumerate((30, 60, 120, 240), 1):
            if attempt in lost:
                _lost_in_the_call(provider(), "send_message", ready)
            else:
                provider().fail_next("send_message")
                expect(ready().outcome == "retry", f"{attempt}: a recorded retry")
            first.refresh_from_db()
            state = "leased" if attempt in lost else "pending"
            expect((first.state, first.attempts) == (state, attempt), f"{attempt}: {state}")
            expect(first.available_at == placed, "its place did not move")

            def started(ago: int, row: Any = first, leased: bool = attempt in lost) -> None:
                start = _db_now() - timedelta(seconds=ago)
                changes = {"lease_expires_at": start + LEASE} if leased else {"updated_at": start}
                OutboxEvent.objects.filter(pk=row.id).update(**changes)

            started(seconds - 8)
            expect(ready() is None, f"{attempt}: nothing is due 8 s before its {seconds} s")
            behind.refresh_from_db()
            expect(behind.attempts == 0, "the message behind it did not overtake")
            started(seconds)
        for row in (first, behind):
            sent = ready()
            expect(sent is not None and sent.event_id == row.id, "in order")
            expect(sent.outcome == "delivered", "and delivered")
        first.refresh_from_db()
        expect(first.attempts == 5, "at the fifth attempt")
        ctx.notify()
    ctx.hold_provider_ids()
    return "30, 60, 120 and 240 s from each start: four losses, and losses among recorded retries"


@case("sv5c1.the_fifth_lapsed_lease_ends_in_both_lanes", "D13", "DM-114")
def fifth_lapse(ctx: ChatContext) -> str:
    """A worker lost in the fifth attempt: the event ends at its lease's end, with no longer wait
    and no sixth call, as a dead letter with five attempts."""
    from datetime import timedelta

    from glow_chat.delivery import OutboxDelivery
    from glow_persistence.models import MessageSubmission, OutboxEvent
    from glow_server.worker import chat_wait

    one, two, match = _pair(ctx)
    _ready(ctx, two)
    ctx.notify()
    for chat in (True, False):
        submission = ctx.sent(one, match.id, deliver=not chat)
        event = _chat_event(submission) if chat else _notification("notify_message", submission)
        port, call = (provider(), "send_message") if chat else (_transport(), "send")

        def deliver(is_chat: bool = chat) -> Any:
            if is_chat:
                return OutboxDelivery(provider()).deliver_ready(chat_wait)
            return notification_delivery().deliver_next()

        # Test data: four attempts spent, and chat's longest wait over.
        OutboxEvent.objects.filter(pk=event.id).update(
            attempts=4, updated_at=_db_now() - timedelta(seconds=240)
        )
        _lost_in_the_call(port, call, deliver)
        event.refresh_from_db()
        expect((event.state, event.attempts) == ("leased", 5), "the fifth attempt's lease is left")
        expect(deliver() is None, "a live lease is left alone")
        OutboxEvent.objects.filter(pk=event.id).update(lease_expires_at=_db_now())
        made = len(provider().calls), len(_transport().recorded)
        done = deliver()
        expect(done is not None and done.event_id == event.id, "ended at the lease's end")
        expect((done.outcome, done.attempts) == ("dead_letter", 5), "after five attempts")
        event.refresh_from_db()
        expect(
            (event.state, event.attempts, event.lease_expires_at) == ("dead_letter", 5, None),
            "a dead letter in its row",
        )
        expect(
            (len(provider().calls), len(_transport().recorded)) == made and not _pushes(event.id),
            "no sixth call",
        )
        if chat:
            expect(MessageSubmission.objects.get(pk=submission).state == "failed", "and failed")
    ctx.hold_provider_ids()
    return "a dead letter after five attempts in each deliverer, and no sixth call"


@case("sv5c1.the_wait_is_the_databases_whatever_the_processs_clock", "D13", "DM-114")
def one_clock(ctx: ChatContext) -> str:
    """R2: the process's clock an hour slow, then an hour fast. The retry's time is the database's,
    so the wait neither ends at once nor lasts an hour longer."""
    from datetime import timedelta
    from unittest.mock import patch

    from django.db.models import F
    from django.utils import timezone
    from glow_chat.delivery import OutboxDelivery
    from glow_persistence.models import OutboxEvent
    from glow_server.worker import chat_wait

    one, _, match = _pair(ctx)
    real = timezone.now
    for hours in (-1, 1):
        event = _chat_event(ctx.sent(one, match.id, deliver=False))

        def moved(by: int = hours) -> Any:
            return real() + timedelta(hours=by)

        with patch("django.utils.timezone.now", moved):
            for seconds in (30, 60, 120, 240):
                before = _db_now()
                provider().fail_next("send_message")
                done = OutboxDelivery(provider()).deliver_ready(chat_wait)
                expect(done is not None and done.outcome == "retry", "a recorded retry")
                event.refresh_from_db()
                expect(before <= event.updated_at <= _db_now(), "the database's own time")
                for elapsed in (seconds - 8, 8):
                    expect(
                        OutboxDelivery(provider()).deliver_ready(chat_wait) is None,
                        f"{seconds} s are not over",
                    )
                    OutboxEvent.objects.filter(pk=event.id).update(
                        updated_at=F("updated_at") - timedelta(seconds=elapsed)
                    )
            done = OutboxDelivery(provider()).deliver_ready(chat_wait)
        expect(done is not None and done.outcome == "delivered", "then due, and delivered")
        ctx.notify()
    ctx.hold_provider_ids()
    return "30, 60, 120 and 240 s with the process's clock an hour slow and an hour fast"


@case("sv5c2.another_messages_receipt_is_an_unknown_outcome", "D13", "DM-114")
def another_messages_receipt(ctx: ChatContext) -> str:
    """M2: a send answered with another message's reference, or with no receipt, is tried again
    under the same message ID, dead-lettered after the fifth, and never marked delivered. The right
    answer then settles the next message, once, and a plan that needs no call settles as before."""
    from unittest.mock import patch

    from glow_domain.chat_provider import ProviderReceipt
    from glow_persistence.models import MessageSubmission, OutboxEvent

    one, _, match = _pair(ctx)
    first = _chat_event(ctx.sent(one, match.id, deliver=False))
    second = _chat_event(ctx.sent(one, match.id, deliver=False))
    own = MessageSubmission.objects.get(pk=first.payload_ref).provider_message_ref
    other = MessageSubmission.objects.get(pk=second.payload_ref).provider_message_ref
    original = provider().send_message

    def answered(event: Any, receipt: Any) -> Any:
        """The provider takes the message, and its answer is lost on the way for this one."""

        def send(*args: Any) -> Any:
            original(*args)
            return receipt

        with patch.object(provider(), "send_message", side_effect=send) as sends:
            done = ctx.delivery.deliver_next()
        expect(done is not None and done.event_id == event.id, "the head, and no later message")
        expect(sends.call_count == 1, "one call")
        expect(done.code == "provider_unavailable" and done.provider_called, "an unknown outcome")
        event.refresh_from_db()
        return done, sends.call_args.args[2]

    def told(event: Any) -> int:
        return int(
            OutboxEvent.objects.filter(
                event_type="notify_message", aggregate_id=event.payload_ref
            ).count()
        )

    answers = (ProviderReceipt(other), None, ProviderReceipt(other), None, ProviderReceipt(other))
    for attempt, receipt in enumerate(answers, 1):
        done, sent_id = answered(first, receipt)
        expect(sent_id == own, "each attempt under the same message ID")
        expect(first.attempts == attempt and first.delivered_at is None, "counted, not delivered")
        last = attempt == len(answers)
        expect(
            (first.state, done.outcome)
            == (("dead_letter", "dead_letter") if last else ("pending", "retry")),
            f"attempt {attempt}: {'the dead letter' if last else 'tried again'}",
        )
    expect(
        MessageSubmission.objects.get(pk=first.payload_ref).state == "failed" and told(first) == 0,
        "never accepted, and nobody is told of it",
    )
    done, _ = answered(second, None)
    expect(done.outcome == "retry" and told(second) == 0, "no receipt: tried again")
    done = ctx.delivery.deliver_next()
    expect(done is not None and done.event_id == second.id, "the same message again")
    expect(done.outcome == "delivered" and done.already, "its own receipt, of the one it held")
    expect(
        MessageSubmission.objects.get(pk=second.payload_ref).state == "accepted"
        and told(second) == 1,
        "accepted, and told once",
    )
    idle = OutboxEvent.objects.create(
        aggregate_id=uuid4(),
        aggregate_version=1,
        schema_version="glow-chat-1",
        event_type="contact_revoked",
        payload_ref=uuid4(),
        dedup_key=f"test-data-{uuid4().hex}",
        available_at=_db_now(),
    )
    done = ctx.delivery.deliver_next()
    expect(
        done is not None and (done.event_id, done.outcome) == (idle.id, "skipped"),
        "a plan that needs no call settles",
    )
    idle.refresh_from_db()
    expect(idle.state == "delivered", "as before")
    ctx.hold_provider_ids()
    ctx.notify()
    return "five answers of another message or of none: one dead letter; then its own, once"


@case("b2c1.the_kinds_setting_and_the_current_sessions_devices_only", "D22", "DM-105", "F2", "F4")
def the_kinds_setting_and_current_sessions_only(ctx: ChatContext) -> str:
    """The deliverer reads the recipient's setting for the event's kind, and pushes only to a
    registration whose session is the recipient's current one (the composer's rule). The earlier
    liker has match notifications on and message notifications off, and two installations, one per
    session; once the match is made, the second session signs out, and its registration, still
    ``active`` until its logout is delivered, is no longer current. The match's notification then
    goes to the current session's installation only, and the other member's message to that liker
    is refused ``setting_off``. (B2's post-merge review, F2 and F4.)"""
    first, second = ctx.visible(), ctx.visible()
    phone = _second_device(ctx, first)
    current = _ready(ctx, first, match=True, message=False)
    ended = _device(ctx, phone)
    _ready(ctx, second)
    ctx.notify()
    match = ctx.matched(first, second)  # ``first`` likes first: the match notifies ``first``
    event = _notification("notify_match", match.id)
    expect(str(event.payload_ref) == str(first.account_id), "the match notifies the earlier liker")
    session = _session_id(ctx, phone)
    expect(
        phone.device.app("DELETE", "auth/session", bearer=phone.device.access).status == 401,
        "the second session signed out",
    )
    logout = _session_event("session_revoked", session)
    done = notification_delivery().deliver_next()
    expect(
        done is not None and str(done.event_id) == str(event.id),
        "the match's notification delivered before the logout",
    )
    expect(
        (done.outcome, done.sent) == ("delivered", 1),
        f"delivered once, under the match setting ({done.outcome}: {done.code})",
    )
    expect(
        [push.idempotency_key for push in _pushes(event.id)] == [f"{event.id}:{current}"],
        "one push, to the current session's installation only",
    )
    expect(_ledger(event.id) == {current: "sent"}, "the ended session's installation not fixed")
    expect(
        _registration(first.account_id, ended).state == "active",
        "the ended session's registration was still active, its logout not yet delivered",
    )
    done = _for(ctx.notify(), logout.id)
    expect((done.outcome, done.revoked) == ("delivered", 1), "then its logout revoked it")
    message = _notification("notify_message", ctx.sent(second, match.id))
    done = _for(ctx.notify(), message.id)
    expect(
        (done.outcome, done.code) == ("refused", "setting_off"),
        f"the message refused under the message setting ({done.code})",
    )
    expect(not _pushes(message.id) and not _ledger(message.id), "no push, no ledger row")
    return "the match pushed to the current session's device only; the message refused: setting off"


@case("b2c1.a_registration_transferred_between_attempts_gets_no_push", "D22", "D25", "F3")
def a_registration_transferred_between_attempts(ctx: ChatContext) -> str:
    """A message's notification fixes the recipient's two installations; the call to one fails,
    and the event is retried after its backoff. Before the next attempt, that installation is
    registered by another account (B1's transfer: the recipient's registration revoked, ``ended_by``
    ``transfer``). The redelivery reads the recipient's current devices again, so the transferred
    installation, fixed but no longer the recipient's, gets no push, and the event is settled with
    nothing sent. (B2's post-merge review, F3.)"""
    one, two, match = _pair(ctx)
    first = _ready(ctx, two)
    second = _device(ctx, two)
    other = _f12_member(ctx)
    ctx.notify()
    event = _notification("notify_message", ctx.sent(one, match.id))
    moved, kept = sorted((first, second))  # the calls go in installation order
    _transport().fail_next(1)
    done = _for(ctx.notify(), event.id)
    expect(
        (done.outcome, done.sent, done.code) == ("retry", 1, "transport_unavailable"),
        f"retried: one call failed, one recorded ({done.outcome})",
    )
    expect(_ledger(event.id) == {moved: "pending", kept: "sent"}, "both fixed; one recorded")
    ctx.notifications(ctx.register(other, moved, 0), "the transfer to another account")
    row = _registration(two.account_id, moved)
    expect(
        (row.state, row.ended_by) == ("revoked", "transfer"),
        "the recipient's registration revoked by the transfer",
    )
    expect(_registration(other.account_id, moved).state == "active", "the other account's active")
    _due_now(event.id)  # test data: the backoff elapsed
    done = _for(ctx.notify(), event.id)
    expect(
        (done.outcome, done.sent, done.code) == ("delivered", 0, "no_active_device"),
        f"the redelivery sent nothing ({done.outcome}: {done.code})",
    )
    expect(
        _outcomes(event.id, moved) == ["failed"],
        "the transferred installation: its one failed call, and no push at the second attempt",
    )
    expect(_outcomes(event.id, kept) == ["accepted"], "the recorded one not sent again")
    expect(_settled(event.id) == ("delivered", 2), "settled at its second attempt")
    return "an installation transferred between attempts: no push to it at the second attempt"


@case("b2c1.an_inert_registration_current_again_stays_active", "D24", "D23", "DM-105")
def an_inert_registration_current_again(ctx: ChatContext) -> str:
    """The sweep reads its inert candidates with no lock and judges each again on the rows as
    locked. A registration made by a session that has signed out is inert, and the sweep selects
    it; before the sweep takes its locks, the installation is registered again from the member's
    current session (a rotation, holding the account row, its first lock). The sweep waits on that
    lock, then finds the registration current and leaves it ``active``; the signed-out session's
    logout then changes nothing. (B2's post-merge review: the re-judgement.)"""
    from glow_ordering_proof.discovery_cases import _Worker

    member = _f12_member(ctx)
    phone = _second_device(ctx, member)
    installation = _device(ctx, member)
    session = _session_id(ctx, member)
    retired = _reference_of(member, installation)
    ctx.notify()
    expect(
        member.device.app("DELETE", "auth/session", bearer=member.device.access).status == 401,
        "the first session signed out: its registration inert",
    )
    logout = _session_event("session_revoked", session)
    body = ctx.device_body(installation, "register", 1, token=ctx.push_token())
    caller = _f12_caller(phone, installation)
    held = Hold("after_first_lock")
    rotation = _Worker(lambda: _adapter().device(caller, body, probe=held))
    sweep = _Worker(run_sweeps)
    waited = None
    try:
        rotation.start()
        expect(held.reached["after_first_lock"].wait(REACH_SECONDS), "the rotation holds")
        sweep.start()
        assert held.pid is not None
        waited = _waiting_on(held.pid, sweep.ended)
    finally:
        held.free()
        expect(rotation.done(HOLD_SECONDS + 30) and sweep.done(HOLD_SECONDS + 30), "both ended")
    expect(waited is not None, "the sweep, its candidate selected, waited on the account lock")
    expect(rotation.error is None and sweep.error is None, "neither raised")
    expect(
        (rotation.result.outcome, rotation.result.transition) == ("applied", "rotate"),
        f"the rotation applied ({rotation.result.outcome}: {rotation.result.reason})",
    )
    expect(sweep.result.registrations_failed == 0, "no revocation of the sweep's failed")
    row = _registration(member.account_id, installation)
    expect(
        row.state == "active" and str(row.session_id) == str(session_of(phone)),
        "the sweep left it active, rotated to the current session",
    )
    expect(_discarded([retired]), "the rotation's retired token discarded")
    done = _for(ctx.notify(), logout.id)
    expect((done.outcome, done.revoked) == ("delivered", 0), "the first session's logout: none")
    return "selected as inert, current again before the sweep's locks: judged again, left active"


def _retired_reference(ctx: ChatContext) -> tuple[str, Any]:
    """A revoke's retired reference left pending by a failed discard (B1's retire path), held by
    no registration; then a sweep, with that row younger than the bound, so that the next run has
    nothing else due. Returns the reference and its row's key."""
    from glow_persistence.models import PendingTokenDiscard

    member = _f12_member(ctx)
    installation = _device(ctx, member)
    reference = _reference_of(member, installation)
    assert reference is not None
    token_store().fixture.fail_next_discard(1)
    ctx.notifications(ctx.revoke(member, installation, 1), "the revoke")
    expect(
        reference in _pending() and _token_of(reference) is not None,
        "the retired reference waits for the sweep",
    )
    run_sweeps()
    expect(reference in _pending(), "a row younger than the bound is left")
    key = PendingTokenDiscard.objects.values_list("pk", flat=True).get(token_secret_ref=reference)
    _aged(reference)
    return reference, key


def _the_pending_counts(report: Any) -> tuple[int, ...]:
    """The pending discards' counts: taken, gone, held, discarded, waiting, unknown, unreached."""
    return (
        report.discards_taken,
        report.discards_gone,
        report.discards_held,
        report.discarded,
        report.discards_waiting,
        report.discards_unknown,
        report.discards_unreached,
    )


def _pending_row(reference: str) -> Any:
    """The reference's pending discard, which must exist: the reference is in a row."""
    from glow_persistence.models import PendingTokenDiscard

    row = PendingTokenDiscard.objects.filter(token_secret_ref=reference).first()
    expect(row is not None and _token_of(reference) is not None, "the token held, by a row")
    return row


def _finished_by_the_next_run(reference: str, what: str) -> None:
    """A run before the bound leaves the row the sweep stamped; one after it (test data) discards
    the token and removes the row."""
    row = _pending_row(reference)
    expect(_the_pending_counts(run_sweeps()) == (0,) * 7, f"{what}: not taken before the bound")
    expect(_pending_row(reference).pk == row.pk, f"{what}: its row as it was")
    _aged(reference)
    later = run_sweeps()
    expect(
        _the_pending_counts(later) == (1, 0, 0, 1, 0, 0, 0),
        f"{what}: the next run finished it {_the_pending_counts(later)}",
    )
    expect(_discarded([reference]), f"{what}: the token discarded, no pending row")


@case("b2c1.a_key_change_whose_answer_was_lost_keeps_the_row", "D9", "AQ8", "F1")
def a_key_change_whose_answer_was_lost(ctx: ChatContext) -> str:
    """The sweep's first step commits, and its answer is lost (simulated:
    ``key_change_answer_lost``): the sweep cannot know whether the key changed, so it counts the row
    unknown and discards nothing. The reference is in its one row throughout, under the new key, and
    a later run discards it. (B2's post-merge review, F1; DM-105's AQ8 (i); the SV5 brief's D9.)"""
    from glow_ordering_proof.chat_support import key_change_answer_lost

    reference, key = _retired_reference(ctx)
    with key_change_answer_lost() as lost:
        report = run_sweeps()
    expect(lost == [1], "the first step's answer lost (simulated)")
    expect(
        (report.sessions_failed, report.registrations_failed) == (0, 0)
        and _the_pending_counts(report) == (0, 0, 0, 0, 0, 1, 0),
        f"counted unknown, and nothing else claimed {_the_pending_counts(report)}",
    )
    expect(str(_pending_row(reference).pk) != str(key), "the row is under its new key")
    _finished_by_the_next_run(reference, "the answer lost")
    return "the first step's answer lost: counted unknown, the row kept; the next run discarded it"


@case("b2c1.a_key_change_that_failed_leaves_its_row", "D9", "AQ8", "F1")
def a_key_change_that_failed(ctx: ChatContext) -> str:
    """The sweep's first step fails before it takes effect (simulated: ``key_change_fails``): the
    row stays under its old key with its old time, nothing is discarded, and the next run takes it.
    (B2's post-merge review, F1; DM-105's AQ8 (ii); the SV5 brief's D9.)"""
    from glow_ordering_proof.chat_support import key_change_fails

    reference, key = _retired_reference(ctx)
    before = _pending_row(reference).updated_at
    with key_change_fails() as refused:
        report = run_sweeps()
    expect(refused == [1], "the sweep's first step failed (simulated)")
    expect(
        (report.sessions_failed, report.registrations_failed) == (0, 0)
        and _the_pending_counts(report) == (0, 0, 0, 0, 0, 1, 0),
        f"counted unknown, and nothing else claimed {_the_pending_counts(report)}",
    )
    row = _pending_row(reference)
    expect(
        str(row.pk) == str(key) and row.updated_at == before,
        "the row left under its old key, with its old time",
    )
    later = run_sweeps()
    expect(
        _the_pending_counts(later) == (1, 0, 0, 1, 0, 0, 0),
        f"the next run took and discarded it {_the_pending_counts(later)}",
    )
    expect(_discarded([reference]), "the token discarded, no pending row")
    return "the first step failed: the row as it was, counted unknown; the next run discarded it"


# -- SV5 B: the sweeps under a dropped connection, a stopped run and the worker's timeouts --------
#
# The SV5 brief's D9 and D10 (DM-106's form (i), DM-107's AT7 and AT8). The whole suite runs under
# the worker's own connection settings (``chat_settings``). A connection here is really dropped:
# PostgreSQL ends its backend, and Django is told nothing. After each drop the reference is in a row
# or discarded, the rows after it still have their turn, and a later run finishes what waited.


def _retired_references(ctx: ChatContext, count: int) -> list[str]:
    """``count`` retired references, each left pending as ``_retired_reference`` leaves one, past
    the bound (test data) in the order given, so that a run takes them in that order."""
    references = []
    for _ in range(count):
        references.append(_retired_reference(ctx)[0])
        _aged(references[-1], minutes=0)  # not due while the next is made
    for index, reference in enumerate(references):
        _aged(reference, minutes=20 - index)
    return references


@case("sv5b.a_connection_dropped_before_the_registrations_are_read", "D9", "D10", "AS2")
def dropped_before_the_read(ctx: ChatContext) -> str:
    """The sweep has changed a row's key, and its connection is dropped before it reads the
    registrations. The read fails, so the row waits under its new key; the next row is taken on a
    new connection; a later run finishes the first."""
    from glow_ordering_proof.chat_support import REGISTRATIONS_READ, connection_dropped_at

    first, second = _retired_references(ctx, 2)
    key = _pending_row(first).pk
    with connection_dropped_at(REGISTRATIONS_READ) as dropped:
        report = run_sweeps()
    expect(dropped == [1], "the connection was dropped before the read")
    expect(
        _the_pending_counts(report) == (2, 0, 0, 1, 1, 0, 0),
        f"two taken: the first waits, the second discarded {_the_pending_counts(report)}",
    )
    expect(_pending_row(first).pk != key, "the first waits under its new key")
    expect(_discarded([second]), "the second discarded, on a new connection")
    _finished_by_the_next_run(first, "the first")
    return "dropped before the read: its row waited, the next was discarded; a later run finished"


@case("sv5b.a_connection_dropped_during_a_store_call_that_fails", "D9", "D10", "AS2")
def dropped_during_a_failing_store_call(ctx: ChatContext) -> str:
    """The connection is dropped while the store is being called, and the call fails. No statement
    has failed on it yet, so nothing but asking the connection itself can tell. The row waits; the
    next row is taken on a new connection; a later run finishes the first."""
    first, second = _retired_references(ctx, 2)
    calls: list[str] = []

    def drop_and_fail(reference: str) -> None:
        calls.append(reference)
        if len(calls) == 1:
            drop_connection()
            raise ConnectionError("synthetic: the store's call failed")

    with token_store().while_discarding(drop_and_fail):
        report = run_sweeps()
    expect(calls == [first, second], "the store was called for each, the older first")
    expect(
        _the_pending_counts(report) == (2, 0, 0, 1, 1, 0, 0),
        f"two taken: the first waits, the second discarded {_the_pending_counts(report)}",
    )
    expect(_discarded([second]), "the second discarded, on a new connection")
    _finished_by_the_next_run(first, "the first")
    return "dropped during a failing store call: its row waited, the next was discarded"


@case("sv5b.a_connection_dropped_after_the_stores_answer", "D9", "D10", "AS2")
def dropped_after_the_answer(ctx: ChatContext) -> str:
    """The connection is dropped while the store is being called, and the call succeeds: the row is
    then deleted on a new connection. And it is dropped at that delete itself: whether the row went
    is not known, and says so; the row is still there, a later run discards again, which changes
    nothing, and removes it."""
    from glow_persistence.models import PendingTokenDiscard

    from glow_ordering_proof.chat_support import ROW_DELETE, connection_dropped_at

    (reference,) = _retired_references(ctx, 1)
    with token_store().while_discarding(lambda _reference: drop_connection()):
        report = run_sweeps()
    expect(
        _the_pending_counts(report) == (1, 0, 0, 1, 0, 0, 0),
        f"discarded, and its row removed on a new connection {_the_pending_counts(report)}",
    )
    expect(_discarded([reference]), "the token discarded, no pending row")
    (reference,) = _retired_references(ctx, 1)
    with connection_dropped_at(ROW_DELETE) as dropped:
        report = run_sweeps()
    expect(dropped == [1], "the connection was dropped at the row's delete")
    expect(
        _the_pending_counts(report) == (1, 0, 0, 1, 0, 1, 0),
        f"discarded; whether its row went is not known {_the_pending_counts(report)}",
    )
    expect(
        _token_of(reference) is None and reference in _pending(),
        "the token discarded, its row still there",
    )
    _aged(reference)
    later = run_sweeps()
    expect(_the_pending_counts(later) == (1, 0, 0, 1, 0, 0, 0), "a later run finished it")
    expect(
        not PendingTokenDiscard.objects.filter(token_secret_ref=reference).exists(),
        "the row removed",
    )
    return "dropped after the store's answer: the row removed on a new connection, or later"


@case("sv5b.a_connection_dropped_before_a_run_and_among_the_registrations", "D10", "D23", "AS2")
def dropped_before_a_run(ctx: ChatContext) -> str:
    """The worker's connection died while it had nothing to do: the run makes a new one. Then, of a
    suspended account's three inert registrations, the store's call for the first drops the
    connection and fails, for the second drops it and succeeds, and for the third drops it and
    fails: each is revoked, the second's row is removed, the other two wait in their rows, and the
    run goes on to its later steps."""
    member = _f12_member(ctx)
    references = [_reference_of(member, _device(ctx, member)) for _ in range(3)]
    ctx.notify()
    run_sweeps()
    _ok(_chat().suspend(member.account_id))
    calls: list[str] = []

    def drop(reference: str) -> None:
        calls.append(reference)
        drop_connection()
        if len(calls) != 2:
            raise ConnectionError("synthetic: the store's call failed")

    drop_connection()
    with token_store().while_discarding(drop):
        report = run_sweeps()
    expect(sorted(calls) == sorted(map(str, references)), "the store was called for each")
    expect(
        (report.registrations_revoked, report.registrations_failed) == (3, 0),
        f"each revoked ({report.registrations_revoked}, {report.registrations_failed} failed)",
    )
    expect(_discarded([calls[1]]), "the second's token discarded and its row removed")
    for reference in (calls[0], calls[2]):
        _pending_row(reference)
        _aged(reference)
    later = run_sweeps()
    expect(
        _the_pending_counts(later) == (2, 0, 0, 2, 0, 0, 0),
        f"a later run discarded the two that waited {_the_pending_counts(later)}",
    )
    expect(_discarded(references), "all three discarded, no pending row")
    ctx.notify()
    return "a dead connection replaced at the start; three dropped among the registrations"


@case("sv5b.a_run_that_stops_between_its_steps", "D9", "AT7")
def a_run_that_stops(ctx: ChatContext) -> str:
    """The run ends, as its process would, after the first step and before the read, and then
    after the read, inside the store's call. Each time the reference is in its row, under the new
    key and with a new time; a run before the bound leaves it, and one after the bound finishes
    it."""
    from django.db import connection

    from glow_ordering_proof.chat_support import REGISTRATIONS_READ, Stopped

    def stop(_reference: str) -> None:
        raise Stopped

    def stop_at_the_read(execute: Any, sql: str, params: Any, many: bool, ctx: Any) -> Any:
        if REGISTRATIONS_READ in sql:
            raise Stopped
        return execute(sql, params, many, ctx)

    for what in ("before the read", "inside the store's call"):
        reference, key = _retired_reference(ctx)
        before = _pending_row(reference).updated_at
        try:
            if what == "before the read":
                with connection.execute_wrapper(stop_at_the_read):
                    run_sweeps()
            else:
                with token_store().while_discarding(stop):
                    run_sweeps()
        except Stopped:
            pass
        else:
            raise CaseFailed(f"{what}: the run did not stop")
        row = _pending_row(reference)
        expect(
            str(row.pk) != str(key) and row.updated_at > before,
            f"{what}: the row under a new key, its time stamped",
        )
        _finished_by_the_next_run(reference, what)
    return "stopped before the read and inside the store's call: the row kept, and finished later"


@case("sv5b.the_workers_three_timeouts_and_a_half_open_connection", "D10", "AT8", "N1")
def the_workers_timeouts(ctx: ChatContext) -> str:
    """The worker's three timeouts, each waited out. A connection locks a pending discard's row in
    a transaction and then says nothing more, as the server sees a client that is gone without a
    word. The sweep's wait for that row ends at the lock's timeout, so the row waits as it was and
    the next one is discarded. The server ends the silent connection at the idle timeout, and the
    next run finishes the row. Meanwhile a statement that would run for 20 seconds ends at 15."""
    import threading
    import time

    from django.db import connection, transaction
    from glow_persistence.models import PendingTokenDiscard

    from glow_ordering_proof.discovery_cases import _Worker

    with connection.cursor() as cursor:
        shown = []
        for name in (
            "lock_timeout",
            "statement_timeout",
            "idle_in_transaction_session_timeout",
        ):
            cursor.execute(f"SHOW {name}")
            shown.append(cursor.fetchone()[0])
    expect(shown == ["5s", "15s", "30s"], f"this connection has the worker's timeouts ({shown})")
    first, second = _retired_references(ctx, 2)
    key = _pending_row(first).pk
    locked, over = threading.Event(), threading.Event()
    pids: list[int] = []

    def silent() -> None:
        with transaction.atomic():
            with connection.cursor() as cursor:
                cursor.execute("SELECT pg_backend_pid()")
                pids.append(int(cursor.fetchone()[0]))
            PendingTokenDiscard.objects.select_for_update().get(pk=key)
            locked.set()
            over.wait(HOLD_SECONDS)

    def slow() -> tuple[str, float]:
        began = time.monotonic()
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT pg_sleep(20)")
        except Exception as exc:  # noqa: BLE001 - its type and its time are the case's
            return type(exc).__name__, time.monotonic() - began
        return "finished", time.monotonic() - began

    def ended() -> bool:
        with connection.cursor() as cursor:
            cursor.execute("SELECT count(*) FROM pg_stat_activity WHERE pid = %s", pids)
            return bool(cursor.fetchone()[0] == 0)

    holder, statement = _Worker(silent), _Worker(slow)
    try:
        holder.start()
        expect(locked.wait(REACH_SECONDS), "the silent connection holds the row")
        statement.start()
        began = time.monotonic()
        report = run_sweeps()
        waited = time.monotonic() - began
        expect(5 <= waited < 10, f"the sweep waited for the lock's timeout ({waited:.1f} s)")
        expect(
            _the_pending_counts(report) == (1, 0, 0, 1, 0, 1, 0),
            f"the locked row unknown, the next discarded {_the_pending_counts(report)}",
        )
        expect(_discarded([second]), "the second discarded")
        expect(_pending_row(first).pk == key and not ended(), "the first as it was, still locked")
        while not ended() and time.monotonic() - began < 45:
            threading.Event().wait(0.2)
        idle = time.monotonic() - began
        expect(ended() and 28 <= idle < 40, f"the server ended the silent one ({idle:.1f} s)")
        later = run_sweeps()
        expect(
            _the_pending_counts(later) == (1, 0, 0, 1, 0, 0, 0),
            f"the next run finished the first {_the_pending_counts(later)}",
        )
        expect(_discarded([first]), "the first discarded, no pending row")
    finally:
        over.set()
        expect(holder.done(HOLD_SECONDS) and statement.done(HOLD_SECONDS), "both ended")
    kind, seconds = statement.result
    expect(kind == "OperationalError" and 15 <= seconds < 19, f"a statement ended at {seconds:.1f}")
    return (
        f"a lock's wait ended after {waited:.0f} s, a statement after {seconds:.0f} s and a silent"
        f" transaction after {idle:.0f} s; the row it held was finished by the next run"
    )


# -- B2-1. a match notifies the earlier liker only (D21, D22; AM8) -------------------------------


@case("triggers.a_match_notifies_the_earlier_liker_only", "D21", "D22", "AM8", "F09", "F12")
def a_match_notifies_the_earlier_liker_only(ctx: ChatContext) -> str:
    """SV3's like writes ``notify_match`` in the transaction that makes the match, naming the like's
    target, the member whose earlier like it matched, as its recipient; the deliverer pushes P06.3's
    content to that member's installation only, under the ledger key, naming the device by its
    reference, and records it; the completing liker's installation gets nothing (AM8: the recipient
    rule rests on the like's writer)."""
    first, second = ctx.visible(), ctx.visible()
    earlier, later = _ready(ctx, first), _ready(ctx, second)
    ctx.notify()
    match = ctx.matched(first, second)  # ``first`` likes first; ``second``'s like matches it
    event = _notification("notify_match", match.id)
    expect(
        (str(event.payload_ref), str(event.state), int(event.aggregate_version))
        == (str(first.account_id), "pending", 1),
        "the event names the earlier liker as its recipient, pending",
    )
    expect(event.dedup_key == f"notify_match:{match.id}:1", "its dedup key: type, match, version")
    expect(
        _writer_of("outboxevent", event.id) == _writer_of("match", match.id),
        "written by the transaction that made the match",
    )
    done = _for(ctx.notify(), event.id)
    expect((done.outcome, done.sent) == ("delivered", 1), f"delivered once ({done.outcome})")
    pushes = _pushes(event.id)
    expect(
        [push.idempotency_key for push in pushes] == [f"{event.id}:{earlier}"],
        "one push, to the earlier liker's installation, under its ledger key",
    )
    expect(
        pushes[0].outcome == "accepted" and pushes[0].payload == CONTENT["match"],
        "accepted, with P06.3's content",
    )
    expect(pushes[0].reference == _reference_of(first, earlier), "the device named by reference")
    expect(
        not any(push.idempotency_key.endswith(later) for push in _transport().recorded),
        "the completing liker's installation got nothing",
    )
    expect(_ledger(event.id) == {earlier: "sent"}, "the ledger: one row, sent")
    expect(_settled(event.id) == ("delivered", 1), "the event delivered at its first attempt")
    return "notify_match for the earlier liker only: one push, P06.3's content, recorded"


# -- B2-2. an accepted message notifies the other member only; a refused one nobody (D21) ---------


@case("triggers.an_accepted_message_notifies_the_other_member_only", "D21", "D22", "F11", "F12")
def an_accepted_message_notifies_the_other_member_only(ctx: ChatContext) -> str:
    """Chat's delivery receipt writes ``notify_message`` in the transaction that marks a message
    ``accepted``, once, naming the match's other member; the deliverer pushes to that member's
    installation only. A refused send writes no submission and no event, and a message whose
    delivery is dead-lettered (its submission ``failed``) writes none."""
    from glow_domain.chat_provider import PROVIDER_REJECTED
    from glow_persistence.models import MessageSubmission, OutboxEvent

    one, two, match = _pair(ctx)
    own, theirs = _ready(ctx, one), _ready(ctx, two)
    ctx.notify()
    submission = ctx.sent(one, match.id)
    event = _notification("notify_message", submission)
    expect(
        (str(event.payload_ref), int(event.aggregate_version)) == (str(two.account_id), 2),
        "the event names the other member, at the accepted submission's version",
    )
    expect(
        _writer_of("outboxevent", event.id) == _writer_of("messagesubmission", submission),
        "written by the transaction that marked the message accepted",
    )
    done = _for(ctx.notify(), event.id)
    expect((done.outcome, done.sent) == ("delivered", 1), f"delivered once ({done.outcome})")
    pushes = _pushes(event.id)
    expect(
        [push.idempotency_key for push in pushes] == [f"{event.id}:{theirs}"]
        and pushes[0].payload == CONTENT["message"],
        "one push, to the other member's installation, with P06.3's content",
    )
    expect(not _outcomes(event.id, own), "the sender's installation got nothing")
    notified = OutboxEvent.objects.filter(
        schema_version=NOTIFICATIONS_SCHEMA, event_type="notify_message"
    ).count()
    _refused(
        ctx, ctx.send(one, ctx.message(one, match.id, expected=99)), 404, "not_found", "a send"
    )
    provider().fail_next("send_message", code=PROVIDER_REJECTED)
    failed = ctx.sent(one, match.id)
    expect(
        MessageSubmission.objects.get(pk=failed).state == "failed",
        "the message's delivery was dead-lettered",
    )
    expect(_notifications_of("notify_message", failed) == 0, "the failed message wrote none")
    expect(
        OutboxEvent.objects.filter(
            schema_version=NOTIFICATIONS_SCHEMA, event_type="notify_message"
        ).count()
        == notified,
        "neither the refused send nor the dead letter wrote an event",
    )
    return "notify_message for the other member only; a refused send and a dead letter: none"


# -- B2-3. each send check refuses (D22, with D26) ------------------------------------------------


@case("deliverer.each_send_check_refuses", "D22", "D26", "F12", "OD-12")
def each_send_check_refuses(ctx: ChatContext) -> str:
    """Whatever refuses a send refuses a notification, on facts read on each delivery: an accepted
    message's notification, then each cause, then the deliverer: refused with its reason, no push,
    no ledger row, the event settled at its first attempt. A block ends an active match as an
    unmatch does (SV4 A1, D4), so both refuse ``match_not_active``; an active block beside an
    active match (test data) reaches the block check."""
    from glow_persistence.models import Block

    from glow_ordering_proof.interaction_cases import _seed_withdrawn_consent

    def block(one: Member, two: Member, match: Any, installation: str) -> None:
        _block(ctx, one, two)

    def beside(one: Member, two: Member, match: Any, installation: str) -> None:
        # Test data: an active block beside an active match, a state no writer leaves.
        Block.objects.create(actor_id=two.account_id, target_id=one.account_id, state="active")

    def unmatch(one: Member, two: Member, match: Any, installation: str) -> None:
        _unmatch(ctx, two, match)

    def pause(one: Member, two: Member, match: Any, installation: str) -> None:
        _visibility(ctx, two, "pause")

    def own_pause(one: Member, two: Member, match: Any, installation: str) -> None:
        _visibility(ctx, one, "pause")

    def restriction(one: Member, two: Member, match: Any, installation: str) -> None:
        _ok(_chat().restrict_profile(two.account_id))

    def suspension(one: Member, two: Member, match: Any, installation: str) -> None:
        _ok(_chat().suspend(one.account_id))

    def consent(one: Member, two: Member, match: Any, installation: str) -> None:
        # Test data: a withdrawal with the profile left visible, so the consent check is reached.
        _seed_withdrawn_consent(two)

    def no_device(one: Member, two: Member, match: Any, installation: str) -> None:
        ctx.notifications(ctx.revoke(two, installation, 2), "the revoke")

    def nothing(one: Member, two: Member, match: Any, installation: str) -> None:
        return None

    causes: list[tuple[str, Callable[[Member, Member, Any, str], None], str, bool]] = [
        ("a block", block, "match_not_active", True),
        ("an active block beside an active match", beside, "blocked", True),
        ("an unmatch", unmatch, "match_not_active", True),
        ("the recipient's pause", pause, "profile_unavailable", True),
        ("the sender's pause", own_pause, "profile_unavailable", True),
        ("a restriction", restriction, "profile_unavailable", True),
        ("the sender's suspension", suspension, "account_not_active", True),
        ("a withdrawn consent", consent, "consent_not_current", True),
        ("the message setting off", nothing, "setting_off", False),
        ("no device", no_device, "no_active_device", True),
    ]
    for name, apply, reason, message in causes:
        one, two, match = _pair(ctx)
        installation = _ready(ctx, two, message=message)
        ctx.notify()
        event = _notification("notify_message", ctx.sent(one, match.id))
        apply(one, two, match, installation)
        done = _for(ctx.notify(), event.id)
        expect((done.outcome, done.code) == ("refused", reason), f"{name}: {done.code}")
        expect(not _pushes(event.id) and not _ledger(event.id), f"{name}: no push, no ledger row")
        expect(_settled(event.id) == ("delivered", 1), f"{name}: settled at its first attempt")
    return f"{len(causes)} causes, each refused with its reason, no push, settled once"


# -- B2-4. the checks read their facts under share locks (D22) ----------------------------------


@case("deliverer.reads_its_facts_under_share_locks", "D22", "P06.DB 5.6", "AM10")
def reads_its_facts_under_share_locks(ctx: ChatContext) -> str:
    """The lease's transaction locks the event by its key, then reads every fact under a share
    lock, in the check's order (both accounts, the lower first; the match; the message; the
    profiles; the consents; the block rows; the recipient's settings, registrations and their
    sessions), and the receipt locks the event again. A pause held at its commit is waited for,
    and the delivery then refuses on the pause it committed."""
    import re

    one, two, match = _pair(ctx)
    _ready(ctx, two)
    ctx.notify()
    event = _notification("notify_message", ctx.sent(one, match.id))
    with lock_statements() as sent:
        done = notification_delivery().deliver_next()
    expect(done is not None and str(done.event_id) == str(event.id), "the case's event delivered")
    expect(done.outcome == "delivered", f"delivered ({done.outcome})")
    locks = []
    for text, params in sent.statements:
        table = re.search(r"\bFROM\s+(\w+)", text)
        mode = re.search(r"\bFOR\s+(SHARE|UPDATE)\b", text)
        expect(table is not None and mode is not None, "each locking statement names its table")
        assert table is not None and mode is not None
        locks.append((table.group(1).removeprefix("glow_persistence_"), mode.group(1), params))
    order = [(table, mode) for table, mode, _ in locks]
    expected = [
        ("outboxevent", "UPDATE"),
        ("appaccount", "SHARE"),
        ("appaccount", "SHARE"),
        ("match", "SHARE"),
        ("messagesubmission", "SHARE"),
        ("profile", "SHARE"),
        ("consentdecision", "SHARE"),
        ("consentdecision", "SHARE"),
        ("block", "SHARE"),
        ("notificationsettings", "SHARE"),
        ("deviceregistration", "SHARE"),
        ("accountsession", "SHARE"),
        ("outboxevent", "UPDATE"),
    ]
    expect(order == expected, f"the locks in the check's order ({order})")
    low, high = sorted((str(one.account_id), str(two.account_id)))
    accounts = [str(params[0]) for table, _, params in locks if table == "appaccount"]
    expect(accounts == [low, high], "the lower account first")
    second = _notification("notify_message", ctx.sent(one, match.id))
    result, paused = _held_against(
        lambda held: _chat().pause_profile(two.account_id, probe=held),
        lambda: notification_delivery().deliver_next(),
        "the delivery against a pause",
    )
    expect(paused.outcome == "applied", "the pause applied")
    expect(
        result is not None
        and str(result.event_id) == str(second.id)
        and (result.outcome, result.code) == ("refused", "profile_unavailable"),
        "the delivery waited, then refused on the committed pause",
    )
    return f"{len(order)} locks in the check's order; a held pause waited for, then refused"


# -- B2-5. a redelivery sends only the devices not yet recorded (D22, D25) ------------------------


@case(
    "deliverer.a_redelivery_sends_only_the_devices_not_yet_recorded",
    "D22",
    "D25",
    "P06.3",
    "PV05",
)
def a_redelivery_sends_only_the_devices_not_yet_recorded(ctx: ChatContext) -> str:
    """The first delivery fixes the recipient's active devices as ledger rows; a push the transport
    accepted but whose answer was lost is retried after the backoff, which moves the event's
    ``available_at``; the redelivery sends only the device not yet recorded, under the same ledger
    key, so the transport answers ``repeat`` and the ledger records it; the device already recorded
    is not sent again, and a device registered after the first delivery gets nothing."""
    from datetime import timedelta

    one, two, match = _pair(ctx)
    first = _ready(ctx, two)
    second = _device(ctx, two)
    ctx.notify()
    event = _notification("notify_message", ctx.sent(one, match.id))
    lost, kept = sorted((first, second))
    _transport().lose_next_answer(1)
    done = _for(ctx.notify(), event.id)
    expect(
        (done.outcome, done.sent, done.code) == ("retry", 1, "transport_unavailable"),
        f"retried: one recorded, one answer lost ({done.outcome})",
    )
    expect(_ledger(event.id) == {lost: "pending", kept: "sent"}, "both fixed; one recorded")
    from glow_persistence.models import OutboxEvent

    row = OutboxEvent.objects.get(pk=event.id)
    expect(
        row.state == "pending" and row.available_at - _db_now() > timedelta(seconds=25),
        "pending, its available_at moved by its backoff",
    )
    late = _device(ctx, two)
    _due_now(event.id)  # test data: the backoff elapsed
    done = _for(ctx.notify(), event.id)
    expect((done.outcome, done.sent) == ("delivered", 1), f"delivered ({done.outcome})")
    expect(_outcomes(event.id, lost) == ["lost", "repeat"], "the lost one: a repeat, recorded")
    expect(_outcomes(event.id, kept) == ["accepted"], "the recorded one: never sent again")
    expect(not _outcomes(event.id, late), "the device registered later: nothing")
    expect(_ledger(event.id) == {lost: "sent", kept: "sent"}, "the ledger: both sent, no third")
    # The transport took each key once: ``accepted``, or ``lost`` (taken, its answer lost).
    taken = [p.idempotency_key for p in _pushes(event.id) if p.outcome in ("accepted", "lost")]
    expect(len(taken) == len(set(taken)) == 2, "the transport took each installation once")
    expect(_settled(event.id) == ("delivered", 2), "delivered at its second attempt")
    return "a lost answer retried after its backoff as a repeat; the recorded device not again"


# -- B2-6. a sign-out, an expiry and a password change log out (D23) -----------------------------


@case("logout.sign_out_expiry_and_password_change_revoke_registrations", "D23", "AM11", "F12")
def sign_out_expiry_and_password_change_revoke_registrations(ctx: ChatContext) -> str:
    """The deliverer takes ``session_revoked`` and ``session_expired`` (chat's, their one consumer)
    as F12's ``logout``: a sign-out (SV1's logout route), an expiry (the actor finding the session
    past its expiry, SV1's D6) and a password change (``sign_out_account``, every valid session)
    each revoke the registrations that session made (``ended_by`` ``logout``), and only those, and
    each token is discarded after the commit."""
    from django.db.models.functions import Now
    from glow_persistence.models import AccountSession

    member = _f12_member(ctx)
    phone, tablet = _second_device(ctx, member), _second_device(ctx, member)
    first, second, third = _device(ctx, member), _device(ctx, phone), _device(ctx, tablet)
    sessions = [_session_id(ctx, m) for m in (member, phone, tablet)]
    references = [_reference_of(member, i) for i in (first, second, third)]
    ctx.notify()
    expect(
        member.device.app("DELETE", "auth/session", bearer=member.device.access).status == 401,
        "the first session signed out",
    )
    event = _session_event("session_revoked", sessions[0])
    done = _for(ctx.notify(), event.id)
    expect((done.outcome, done.revoked) == ("delivered", 1), f"a logout: {done.revoked}")
    expect(_logged_out(member, first), "its registration revoked by logout")
    expect(
        _registration(member.account_id, second).state == "active"
        and _registration(member.account_id, third).state == "active",
        "the other sessions' registrations stay active",
    )
    # Test data: the phone's session past its expiry; the actor finds it on the next request.
    AccountSession.objects.filter(pk=sessions[1]).update(expires_at=Now())
    _refused(ctx, ctx.read_settings(phone, second), 401, "unauthenticated", "the expired session")
    expect(AccountSession.objects.get(pk=sessions[1]).state == "expired", "the actor marked it")
    event = _session_event("session_expired", sessions[1])
    done = _for(ctx.notify(), event.id)
    expect((done.outcome, done.revoked) == ("delivered", 1), f"an expiry: {done.revoked}")
    expect(_logged_out(member, second), "its registration revoked by logout")
    changed = tablet.device.app(
        "POST",
        "account/password/change",
        {"current_password": member.password, "new_password": ctx.profiles.identity.password()},
        bearer=tablet.device.access,
    )
    expect(changed.status == 401, "the password change signs every session out")
    event = _session_event("session_revoked", sessions[2])
    done = _for(ctx.notify(), event.id)
    expect((done.outcome, done.revoked) == ("delivered", 1), f"a password change: {done.revoked}")
    expect(_logged_out(member, third), "its registration revoked by logout")
    expect(_discarded(references), "each token discarded after the commit, no pending row")
    return "a sign-out, an expiry and a password change: each session's registration logged out"


# -- B2-7. logout locks the account before the registrations (D23; B1's transfer) ------------------


@case("logout.locks_the_account_before_the_registrations", "D23", "AM11", "AM3")
def logout_locks_the_account_before_the_registrations(ctx: ChatContext) -> str:
    """A rotation from another session holds the account row (its first lock) while a logout of
    the session that made the registration is delivered: the logout waits on the account, as every
    writer of a registration takes it first (B1's transfer relies on it), then finds the
    registration rotated to the other session and changes nothing; neither deadlocks."""
    from glow_ordering_proof.discovery_cases import _Worker

    member = _f12_member(ctx)
    phone = _second_device(ctx, member)
    installation = _device(ctx, member)
    session = _session_id(ctx, member)
    ctx.notify()
    expect(
        member.device.app("DELETE", "auth/session", bearer=member.device.access).status == 401,
        "the first session signed out",
    )
    event = _session_event("session_revoked", session)
    body = ctx.device_body(installation, "register", 1, token=ctx.push_token())
    caller = _f12_caller(phone, installation)
    held = Hold("after_first_lock")
    rotation = _Worker(lambda: _adapter().device(caller, body, probe=held))
    logout = _Worker(lambda: notification_delivery().deliver_next())
    waited = None
    try:
        rotation.start()
        expect(held.reached["after_first_lock"].wait(REACH_SECONDS), "the rotation holds")
        logout.start()
        assert held.pid is not None
        waited = _waiting_on(held.pid, logout.ended)
    finally:
        held.free()
        expect(rotation.done(HOLD_SECONDS + 30) and logout.done(HOLD_SECONDS + 30), "both ended")
    expect(waited is not None, "the logout waited on the rotation's account lock")
    expect(rotation.error is None and logout.error is None, "neither raised")
    expect(
        (rotation.result.outcome, rotation.result.transition) == ("applied", "rotate"),
        f"the rotation applied ({rotation.result.outcome}: {rotation.result.reason})",
    )
    done = logout.result
    expect(
        done is not None
        and str(done.event_id) == str(event.id)
        and (done.outcome, done.revoked) == ("delivered", 0),
        "the logout delivered, changing nothing",
    )
    row = _registration(member.account_id, installation)
    expect(
        row.state == "active" and str(row.session_id) == str(session_of(phone)),
        "the registration active, rotated to the other session",
    )
    return "the logout waited on the account, then found the registration rotated: no deadlock"


# -- B2-8. the sweep marks a session past its expiry with no UserSession row (D24; F-9) ------------


@case("sweeps.mark_a_session_past_its_expiry_with_no_user_session", "D24", "F-9", "D23")
def sweeps_mark_a_session_past_its_expiry(ctx: ChatContext) -> str:
    """Once allauth has purged a session's ``UserSession``, the actor refuses before its expiry
    check, so no request marks it (F-9). The sweep, run by its management command, finds it by
    ``expires_at``, marks it ``expired`` through ``expire_session`` (``session_expired`` written)
    and, in the same run, revokes its registration as inert, discarding its token; the event's
    later logout then changes nothing."""
    import io

    from allauth.usersessions.models import UserSession
    from django.core.management import call_command
    from django.db.models.functions import Now
    from glow_persistence.models import AccountSession

    member = _f12_member(ctx)
    installation = _device(ctx, member)
    reference = _reference_of(member, installation)
    session = AccountSession.objects.get(pk=_session_id(ctx, member))
    ctx.notify()
    # Test data: allauth's purge of the UserSession, and the session past its expiry.
    UserSession.objects.filter(pk=session.auth_session_ref).delete()
    AccountSession.objects.filter(pk=session.pk).update(expires_at=Now())
    _refused(ctx, ctx.read_settings(member, installation), 401, "unauthenticated", "the actor")
    expect(AccountSession.objects.get(pk=session.pk).state == "valid", "no request marks it")
    printed = io.StringIO()
    call_command("notification_sweeps", stdout=printed)
    expect(printed.getvalue().startswith("notification sweeps: "), "the command printed counts")
    expect(AccountSession.objects.get(pk=session.pk).state == "expired", "the sweep marked it")
    event = _session_event("session_expired", session.pk)
    expect(_logged_out(member, installation), "its registration revoked as inert, by logout")
    expect(_discarded([reference]), "its token discarded")
    done = _for(ctx.notify(), event.id)
    expect((done.outcome, done.revoked) == ("delivered", 0), "the later logout: no change")
    return "a session with no UserSession found by expires_at, marked, its registration revoked"


# -- B2-9. a suspended account's registrations revoked by the sweep (D23, D24) --------------------


@case("sweeps.revoke_a_suspended_accounts_registrations", "D23", "D24", "F12")
def sweeps_revoke_a_suspended_accounts_registrations(ctx: ChatContext) -> str:
    """A suspension moves the account's epoch and writes no session event, so its registrations
    stay ``active`` but inert (the deliverer refuses them); the sweep revokes each as ``logout``
    under the account's lock, held in the account's suspended state, and discards its token."""
    member = _f12_member(ctx)
    phone = _second_device(ctx, member)
    first, second = _device(ctx, member), _device(ctx, phone)
    references = [_reference_of(member, i) for i in (first, second)]
    _ok(_chat().suspend(member.account_id))
    ctx.notify()
    expect(
        _registration(member.account_id, first).state == "active"
        and _registration(member.account_id, second).state == "active",
        "no event revokes them: both still active, inert",
    )
    report = run_sweeps()
    expect(report.registrations_revoked >= 2, "the sweep revoked them")
    expect(_logged_out(member, first) and _logged_out(member, second), "both revoked by logout")
    expect(_discarded(references), "both tokens discarded")
    return "a suspended account's two registrations revoked by the sweep, tokens discarded"


# -- B2-10. the sweeps stop at their bound (D24) ------------------------------------------------


@case("sweeps.stop_at_their_bound", "D24")
def sweeps_stop_at_their_bound(ctx: ChatContext) -> str:
    """One run marks at most 500 expired sessions, the earliest ``expires_at`` first; the next run
    marks the rest. And one run takes at most 500 pending discards: with 500 the store refuses ahead
    of one it would take, the first run spends itself on the 500, and the next takes the one, since
    each refused row went behind it. The rows are test data: 501 sessions of one account, each past
    its expiry, and 501 pending discards past the bound."""
    from datetime import timedelta

    from django.utils import timezone
    from glow_persistence.models import AccountSession, AppAccount, PendingTokenDiscard

    from glow_ordering_proof.chat_support import run_sweeps as sweeps

    member = _f12_member(ctx)
    epoch = AppAccount.objects.values_list("session_epoch", flat=True).get(pk=member.account_id)
    sweeps()  # any session an earlier case left past its expiry is marked first
    now = _db_now()
    AccountSession.objects.bulk_create(
        [
            AccountSession(
                account_id=member.account_id,
                auth_session_ref=f"test-data-session-{uuid4().hex}",
                epoch=epoch,
                state="valid",
                expires_at=now - timedelta(hours=1, seconds=index),
            )
            for index in range(501)
        ]
    )
    latest = (
        AccountSession.objects.filter(
            account_id=member.account_id, state="valid", expires_at__lt=now
        )
        .order_by("-expires_at")
        .values_list("pk", flat=True)
        .first()
    )
    first = sweeps()
    left = list(
        AccountSession.objects.filter(
            account_id=member.account_id, state="valid", expires_at__lt=now
        ).values_list("pk", flat=True)
    )
    expect(first.sessions_marked == 500, f"the first run marked 500 ({first.sessions_marked})")
    expect([str(pk) for pk in left] == [str(latest)], "the latest expiry left for the next run")
    second = sweeps()
    expect(second.sessions_marked == 1, f"the next run marked the rest ({second.sessions_marked})")
    ctx.notify()  # their logouts, which change nothing
    references = [f"test-data-reference-{uuid4().hex}" for _ in range(501)]
    for reference in references:
        ctx.profiles.values.add(reference)
    refused, other = references[:500], references[500]
    PendingTokenDiscard.objects.bulk_create(
        [PendingTokenDiscard(token_secret_ref=reference) for reference in references]
    )

    def aged(chosen: list[str], minutes: int) -> None:
        PendingTokenDiscard.objects.filter(token_secret_ref__in=chosen).update(
            updated_at=timezone.now() - timedelta(minutes=minutes)
        )

    aged(refused, 30)
    aged([other], 16)
    asked: list[str] = []

    def refuse(reference: str) -> None:
        asked.append(reference)
        if reference != other:
            raise ConnectionError("synthetic: the store refuses it")

    with token_store().while_discarding(refuse):
        first = sweeps()
        expect(
            _the_pending_counts(first) == (500, 0, 0, 0, 500, 0, 0) and other not in asked,
            f"the first run spent itself on the 500 refused {_the_pending_counts(first)}",
        )
        second = sweeps()
        expect(
            _the_pending_counts(second) == (1, 0, 0, 1, 0, 0, 0) and asked[500:] == [other],
            f"the next took the one behind them {_the_pending_counts(second)}",
        )
    expect(other not in _pending() and set(refused) <= _pending(), "every refused row waits")
    aged(refused, 16)
    third = sweeps()
    expect(
        _the_pending_counts(third) == (500, 0, 0, 500, 0, 0, 0) and not _pending() & set(refused),
        f"once the store takes them, a later run removes them {_the_pending_counts(third)}",
    )
    return (
        "501 expired sessions: 500 in the first run, 1 in the next; 500 refused discards kept one"
        " more from its turn for one run only"
    )


# -- B2-11. no notification tells a block from an unmatch (D26) ---------------------------------


@case("d26.no_notification_tells_a_block_from_an_unmatch", "D26", "D4", "DM-96", "F13")
def no_notification_tells_a_block_from_an_unmatch(ctx: ChatContext) -> str:
    """A message accepted, and a match made, just before a block and just before an unmatch, and
    before a block that its blocker then lifts: every notification is refused with the same
    reason, no push and no ledger row, and its event settles the same way, so neither member's
    devices see a difference."""
    seen = set()
    for trigger in ("message", "match"):
        for name in ("block", "unmatch", "block then unblock"):
            if trigger == "message":
                one, two, match = _pair(ctx)
                _ready(ctx, two)
                ctx.notify()
                event = _notification("notify_message", ctx.sent(one, match.id))
                blocker, blocked = one, two
            else:
                earlier, other = ctx.visible(), ctx.visible()
                _ready(ctx, earlier)
                ctx.notify()
                match = ctx.matched(earlier, other)
                event = _notification("notify_match", match.id)
                blocker, blocked = other, earlier
            if name == "unmatch":
                _unmatch(ctx, blocker, match)
            else:
                _block(ctx, blocker, blocked)
                if name == "block then unblock":
                    _block(ctx, blocker, blocked, "unblock")
            done = _for(ctx.notify(), event.id)
            outcome = (done.outcome, done.code, done.sent, _settled(event.id))
            expect(not _pushes(event.id) and not _ledger(event.id), f"{trigger}, {name}: none")
            seen.add(outcome)
    expect(
        seen == {("refused", "match_not_active", 0, ("delivered", 1))},
        f"one answer for every cause ({sorted(seen)})",
    )
    return "6 notifications (a message and a match; block, unmatch, block then unblock): alike"


# -- B2-12. G-04's read after an unmatch and after a block (D27) -----------------------------------


@case("g04.message_recipients_after_an_unmatch_and_a_block", "D27", "G-04")
def message_recipients_after_an_unmatch_and_a_block(ctx: ChatContext) -> str:
    """``message_recipients(sender)`` names each member who received an accepted message from the
    sender, by match, and whether they answered there; a match with no message names no one; the
    same after the sender unmatches one recipient and the other blocks the sender."""
    from glow_notifications.recipients import (  # type: ignore[import-not-found]
        message_recipients,
    )

    sender = ctx.visible()
    answering, silent, quiet = ctx.visible(), ctx.visible(), ctx.visible()
    first = ctx.matched(sender, answering)
    second = ctx.matched(sender, silent)
    ctx.matched(sender, quiet)
    ctx.sent(sender, first.id)
    ctx.sent(answering, first.id)
    ctx.sent(sender, second.id)

    def read() -> set[tuple[str, str, bool]]:
        return {
            (str(r.account_id), str(r.match_id), bool(r.answered))
            for r in message_recipients(UUID(str(sender.account_id)))
        }

    expected = {
        (str(answering.account_id), str(first.id), True),
        (str(silent.account_id), str(second.id), False),
    }
    expect(read() == expected, "the two recipients, and who answered")
    _unmatch(ctx, sender, first)
    _block(ctx, silent, sender)
    expect(read() == expected, "the same after an unmatch and a block")
    back = {
        (str(r.account_id), str(r.match_id), bool(r.answered))
        for r in message_recipients(UUID(str(answering.account_id)))
    }
    expect(back == {(str(sender.account_id), str(first.id), True)}, "the answerer's own read")
    ctx.notify()
    return "2 recipients (one answered), kept after an unmatch and a block; no message, no one"


# -- B2-13. the ledger's retention (D25) ---------------------------------------------------------


@case("ledger.retention_after_thirty_days", "D25", "A05")
def ledger_retention_after_thirty_days(ctx: ChatContext) -> str:
    """The sweep removes a ledger row 30 days after its event was settled, delivered or
    dead-lettered, measured from the event's ``updated_at``; it keeps a settled event's rows at 29
    days and an unsettled event's rows however old. The ages are test data."""
    from datetime import timedelta

    from django.utils import timezone
    from glow_persistence.models import OutboxEvent

    one, two, match = _pair(ctx)
    installation = _ready(ctx, two)
    ctx.notify()

    def delivered() -> Any:
        event = _notification("notify_message", ctx.sent(one, match.id))
        expect(_for(ctx.notify(), event.id).outcome == "delivered", "a delivered event")
        return event

    old, young = delivered(), delivered()
    unsettled = _notification("notify_message", ctx.sent(one, match.id))
    _transport().fail_next(1)
    expect(_for(ctx.notify(), unsettled.id).outcome == "retry", "an unsettled event, retried")
    dead = _notification("notify_message", ctx.sent(one, match.id))
    _transport().fail_next(5)
    for _ in range(5):
        _due_now(dead.id)  # test data: each backoff elapsed
        _for(ctx.notify(), dead.id)
    expect(_settled(dead.id) == ("dead_letter", 5), "a dead-lettered event, after five attempts")
    now = timezone.now()
    for event, age in ((old, 31), (young, 29), (unsettled, 31), (dead, 31)):
        # Test data: the event settled (or last changed) this many days ago.
        OutboxEvent.objects.filter(pk=event.id).update(updated_at=now - timedelta(days=age))
    report = run_sweeps()
    expect(report.ledger_removed >= 2, f"the sweep removed rows ({report.ledger_removed})")
    expect(not _ledger(old.id), "delivered 31 days ago: removed")
    expect(not _ledger(dead.id), "dead-lettered 31 days ago: removed")
    expect(_ledger(young.id) == {installation: "sent"}, "delivered 29 days ago: kept")
    expect(_ledger(unsettled.id) == {installation: "pending"}, "unsettled: kept however old")
    _due_now(unsettled.id)
    expect(_for(ctx.notify(), unsettled.id).outcome == "delivered", "the unsettled one delivered")
    return "removed at 31 days (delivered, dead-lettered); kept at 29 days and while unsettled"


# -- B2-14. a retried push holds no later event (D22; AM9) ----------------------------------------


@case("deliverer.a_retried_push_holds_no_later_event", "D22", "AM9", "D23")
def a_retried_push_holds_no_later_event(ctx: ChatContext) -> str:
    """A push whose call fails is retried after its backoff, which moves its ``available_at``, so
    the next delivery takes the event behind it, here the recipient's sign-out, whose logout is
    delivered first; the retried push then finds its fixed device revoked and sends nothing."""
    one, two, match = _pair(ctx)
    installation = _ready(ctx, two)
    ctx.notify()
    push = _notification("notify_message", ctx.sent(one, match.id))
    session = _session_id(ctx, two)
    _transport().fail_next(1)
    delivery = notification_delivery()
    first = delivery.deliver_next()
    expect(
        first is not None and str(first.event_id) == str(push.id) and first.outcome == "retry",
        "the push's device fixed, its call failed, the event retried",
    )
    expect(
        two.device.app("DELETE", "auth/session", bearer=two.device.access).status == 401,
        "the recipient signed out, after the push",
    )
    logout = _session_event("session_revoked", session)
    second = delivery.deliver_next()
    expect(
        second is not None
        and str(second.event_id) == str(logout.id)
        and (second.outcome, second.revoked) == ("delivered", 1),
        "the logout behind it delivered next",
    )
    expect(_logged_out(two, installation), "the registration logged out")
    _due_now(push.id)  # test data: the backoff elapsed
    third = delivery.deliver_next()
    expect(
        third is not None
        and str(third.event_id) == str(push.id)
        and (third.outcome, third.sent, third.code) == ("delivered", 0, "no_active_device"),
        "the retried push: its fixed device revoked, nothing sent",
    )
    expect(_outcomes(push.id, installation) == ["failed"], "one failed call, never sent")
    return "the failed push moved by its backoff; the logout behind it delivered first"


# -- B2-15. the window as recorded (D22; AM10) ----------------------------------------------------


@case("deliverer.the_window_as_recorded", "D22", "AM10", "D26")
def the_window_as_recorded(ctx: ChatContext) -> str:
    """D22's recorded limit: a block committed after the lease's check and before the call does
    not stop that push (the content says nothing of the other member); a later change that closes
    the window would fail this case."""
    from glow_notifications.delivery import DeliveryProbe
    from glow_persistence.models import Block

    from glow_ordering_proof.chat_support import Signal
    from glow_ordering_proof.discovery_cases import _Worker

    one, two, match = _pair(ctx)
    installation = _ready(ctx, two)
    ctx.notify()
    event = _notification("notify_message", ctx.sent(one, match.id))

    held = Signal()
    worker = _Worker(lambda: notification_delivery().deliver_next(DeliveryProbe(after_lease=held)))
    try:
        worker.start()
        expect(held.reached.wait(REACH_SECONDS), "the lease committed; the call not yet made")
        _block(ctx, one, two)
        expect(
            Block.objects.filter(
                actor_id=one.account_id, target_id=two.account_id, state="active"
            ).exists(),
            "the block committed",
        )
    finally:
        held.free()
        expect(worker.done(HOLD_SECONDS + 30), "the delivery ended")
    expect(worker.error is None, "the delivery raised nothing")
    done = worker.result
    expect(
        done is not None and (done.outcome, done.sent) == ("delivered", 1),
        "the push still went (the window)",
    )
    expect(_outcomes(event.id, installation) == ["accepted"], "accepted, once")
    return "a block committed between the check and the call did not stop that push (recorded)"


# -- B2-16. the deliverer takes its four types only; chat's takes neither (D22, D23; AM11) -------


@case("deliverer.takes_its_four_types_only", "D22", "D23", "AM11", "D21")
def takes_its_four_types_only(ctx: ChatContext) -> str:
    """The notification deliverer takes ``notify_match`` and ``notify_message`` in its schema and
    ``session_revoked`` and ``session_expired`` in chat's, and no other event: a type of its own
    schema it does not know, its types under chat's schema, chat's session types under its schema
    and another chat type (test data) stay pending, untouched. Chat's deliverer takes neither
    notification type: a match's and a message's notification stay pending through chat's
    delivery, and the notification deliverer then settles both."""
    from glow_persistence.models import OutboxEvent

    planted = []
    for schema, kind in (
        (NOTIFICATIONS_SCHEMA, "notify_other"),
        ("glow-chat-1", "notify_match"),
        ("glow-chat-1", "notify_message"),
        (NOTIFICATIONS_SCHEMA, "session_revoked"),
        ("glow-chat-1", "block_changed"),
    ):
        # Test data: an event the deliverer must not take, due now.
        aggregate = uuid4()
        planted.append(
            OutboxEvent.objects.create(
                aggregate_id=aggregate,
                aggregate_version=1,
                event_type=kind,
                schema_version=schema,
                dedup_key=f"test-data:{kind}:{aggregate}:1",
                payload_ref=aggregate,
                state="pending",
                available_at=_db_now(),
            ).id
        )
    one, two = ctx.visible(), ctx.visible()
    _ready(ctx, one)
    match = ctx.matched(one, two)  # chat's delivery runs inside
    submission = ctx.sent(two, match.id)  # and again
    ours = [_notification("notify_match", match.id), _notification("notify_message", submission)]
    expect(
        all(_settled(event.id) == ("pending", 0) for event in ours),
        "chat's deliverer took neither notification",
    )
    done = ctx.notify()
    expect(all(_settled(event.id)[0] == "delivered" for event in ours), "the deliverer took both")
    expect(
        all(_settled(pk) == ("pending", 0) for pk in planted)
        and not any(str(d.event_id) in {str(pk) for pk in planted} for d in done),
        "no other event leased or touched",
    )
    OutboxEvent.objects.filter(pk__in=planted).delete()  # the test data removed
    return "its four types only: 5 other events untouched; chat's deliverer took neither of ours"


# -- B2-17 to B2-20. the pending discards' retry (AO1; carried to B2; the SV5 brief's D9) ---------


def _aged(reference: str, minutes: int = 16) -> None:
    """Test data: the pending discard of ``reference`` last touched before the sweep's bound."""
    from datetime import timedelta

    from django.utils import timezone
    from glow_persistence.models import PendingTokenDiscard

    PendingTokenDiscard.objects.filter(token_secret_ref=reference).update(
        updated_at=timezone.now() - timedelta(minutes=minutes)
    )


@case("sweeps.a_handle_removed_before_its_save_refuses_the_save", "D24", "AO1", "D18", "AN1")
def a_handle_removed_before_its_save(ctx: ChatContext) -> str:
    """A register held at its transaction's start has written its handle; a sweep then leaves the
    handle, younger than its bound, to its command; once the handle is past the bound (test data)
    the sweep changes its key, finds no registration holding the reference, and is held inside the
    store's call. The save, which has the old key, then finds its handle gone and refuses at once
    (``token_handle_missing``, ``state_conflict``), waiting for nothing: the sweep's first step has
    committed on its own. The sweep ends, the token discarded, and no registration holds the
    reference."""
    from glow_persistence.models import DeviceRegistration

    from glow_ordering_proof.chat_support import Signal
    from glow_ordering_proof.discovery_cases import _Worker

    member = _f12_member(ctx)
    installation = ctx.installation()
    body = ctx.device_body(installation, "register", 0, token=ctx.push_token())
    caller = _f12_caller(member, installation)
    before = len(token_store().issued)
    held, called = BeginHold(), Signal()
    worker = _Worker(lambda: _adapter().device(caller, body, probe=held))
    sweep = _Worker(run_sweeps)

    def hold_the_sweeps(_reference: str) -> None:
        if not called.reached.is_set():  # the sweep's call; the refused register's comes after it
            called()

    try:
        worker.start()
        expect(held.reached.wait(REACH_SECONDS), "the register holds at its transaction's start")
        issued = token_store().issued[before:]
        expect(len(issued) == 1 and issued[0] in _pending(), "its handle written")
        run_sweeps()
        expect(
            issued[0] in _pending() and _token_of(issued[0]) is not None,
            "a handle younger than the bound is left to its command",
        )
        _aged(issued[0])
        with token_store().while_discarding(hold_the_sweeps):
            sweep.start()
            expect(called.reached.wait(REACH_SECONDS), "the sweep is inside the store's call")
            held.free()
            expect(worker.done(REACH_SECONDS), "the register ended while the sweep was held")
            expect(not sweep.ended(), "the sweep still inside the store's call")
            called.free()
            expect(sweep.done(HOLD_SECONDS), "the sweep ended")
        report = sweep.result
        expect(sweep.error is None, "the sweep raised nothing")
        expect(report.discards_taken >= 1 and report.discarded >= 1, "the sweep took, discarded")
        expect(issued[0] not in _pending() and _token_of(issued[0]) is None, "the handle gone")
    finally:
        held.free()
        called.free()
        expect(worker.done(HOLD_SECONDS + 30), "the register ended")
    expect(worker.error is None, "the register raised nothing")
    result = worker.result
    expect(
        (result.outcome, result.reason) == ("refused", "token_handle_missing"),
        f"the save refused ({result.outcome}: {result.reason})",
    )
    expect(_served(result) == ("state_conflict", False), "served state_conflict")
    expect(
        not DeviceRegistration.objects.filter(token_secret_ref=issued[0]).exists(),
        "no registration holds the reference",
    )
    expect(_discarded(issued), "the token discarded, no pending row")
    return "the sweep took the handle first: the save refused at once, token_handle_missing"


@case("sweeps.a_held_reference_is_removed_and_not_discarded", "D24", "AO1", "B1C1R-4", "P1")
def a_held_reference_is_removed_and_not_discarded(ctx: ChatContext) -> str:
    """A pending discard whose reference a registration holds (a failed re-read's handle; test
    data): while it exists the holder's revoke is refused (the pending discards' uniqueness). The
    sweep changes the row's key, reads the registrations with no lock (the holder's next revoke
    holds the registration's row ``FOR UPDATE`` meanwhile, and the sweep does not wait on it), finds
    the holder, deletes the row and discards nothing; the holder's revoke then succeeds and discards
    its own token."""
    from glow_persistence.models import PendingTokenDiscard

    from glow_ordering_proof.discovery_cases import _Worker

    member = _f12_member(ctx)
    installation = _device(ctx, member)
    reference = _reference_of(member, installation)
    assert reference is not None
    # Test data: the row a failed re-read leaves, for a reference the registration holds.
    PendingTokenDiscard.objects.create(token_secret_ref=reference)
    _aged(reference)
    refused = ctx.revoke(member, installation, 1)
    _refused(ctx, refused, 409, "state_conflict", "the holder's revoke while the row exists")
    expect(_token_of(reference) is not None, "its token still held")
    body = ctx.device_body(installation, "revoke", 1)
    caller = _f12_caller(member, installation)
    held = Hold("after_locks")
    revoke = _Worker(lambda: _adapter().device(caller, body, probe=held))
    sweep = _Worker(run_sweeps)
    try:
        revoke.start()
        expect(held.reached["after_locks"].wait(REACH_SECONDS), "the revoke holds its locks")
        sweep.start()
        expect(sweep.done(REACH_SECONDS), "the sweep finished while the revoke held its locks")
    finally:
        held.free()
        expect(revoke.done(HOLD_SECONDS + 30) and sweep.done(HOLD_SECONDS + 30), "both ended")
    expect(sweep.error is None and revoke.error is None, "neither raised")
    report = sweep.result
    expect(
        report.discards_held >= 1 and report.discarded == 0,
        "the sweep removed the row and discarded nothing",
    )
    expect(report.discards_unknown == 0, "and it knows the row went")
    expect(
        (revoke.result.outcome, revoke.result.transition) == ("applied", "revoke"),
        f"the holder's revoke then succeeded ({revoke.result.outcome})",
    )
    expect(_discarded([reference]), "the holder discarded its own token")
    return "the row removed, the held token kept; the holder's revoke then succeeded"


@case("sweeps.a_save_before_the_sweeps_key_change_wins", "D9", "AO1", "P3", "DM-102")
def a_save_before_the_sweeps_key_change(ctx: ChatContext) -> str:
    """A register's save has deleted its handle and holds at its commit; the sweep, which read the
    handle as a candidate past its bound, waits on that row at its first step; the save commits, so
    that step changes no row and the sweep discards nothing: the registration keeps its token."""
    from glow_ordering_proof.chat_support import StagedHold
    from glow_ordering_proof.discovery_cases import _Worker

    member = _f12_member(ctx)
    installation = ctx.installation()
    body = ctx.device_body(installation, "register", 0, token=ctx.push_token())
    caller = _f12_caller(member, installation)
    before = len(token_store().issued)
    held = StagedHold()
    worker = _Worker(lambda: _adapter().device(caller, body, probe=held))
    sweep = _Worker(run_sweeps)
    waited = None
    try:
        worker.start()
        expect(held.began.wait(REACH_SECONDS), "the register holds at its start")
        issued = token_store().issued[before:]
        expect(len(issued) == 1 and issued[0] in _pending(), "its handle written")
        _aged(issued[0])
        held.go.set()
        expect(held.committing.wait(REACH_SECONDS), "the save holds at its commit")
        sweep.start()
        assert held.pid is not None
        waited = _waiting_on(held.pid, sweep.ended)
    finally:
        held.free()
        expect(worker.done(HOLD_SECONDS + 30) and sweep.done(HOLD_SECONDS + 30), "both ended")
    expect(waited is not None, "the sweep's first step waited on the save's delete")
    expect(worker.error is None and sweep.error is None, "neither raised")
    expect(worker.result.outcome == "applied", f"the save applied ({worker.result.outcome})")
    counts = _the_pending_counts(sweep.result)
    expect(
        counts == (0, 1, 0, 0, 0, 0, 0),
        f"the sweep's first step changed no row, and it did nothing more {counts}",
    )
    expect(
        _reference_of(member, installation) == issued[0] and _token_of(issued[0]) is not None,
        "the registration holds its reference, its token kept",
    )
    return "the save committed first: the sweep's first step changed nothing, nothing discarded"


@case("sweeps.a_failed_discard_keeps_its_row_under_a_new_key", "D9", "AO1", "DM-103")
def a_failed_discard_keeps_its_row(ctx: ChatContext) -> str:
    """A register held at its transaction's start has written its handle; the sweep takes it, and
    the store's discard fails, so its row waits under the sweep's new key; the register, holding
    the old key, is then refused (``token_handle_missing``), and discards the token itself once its
    outcome is known."""
    from glow_persistence.models import PendingTokenDiscard

    from glow_ordering_proof.discovery_cases import _Worker

    member = _f12_member(ctx)
    installation = ctx.installation()
    body = ctx.device_body(installation, "register", 0, token=ctx.push_token())
    caller = _f12_caller(member, installation)
    before = len(token_store().issued)
    held = BeginHold()
    worker = _Worker(lambda: _adapter().device(caller, body, probe=held))
    try:
        worker.start()
        expect(held.reached.wait(REACH_SECONDS), "the register holds at its start")
        issued = token_store().issued[before:]
        key = PendingTokenDiscard.objects.values_list("pk", flat=True).get(
            token_secret_ref=issued[0]
        )
        _aged(issued[0])
        token_store().fixture.fail_next_discard(1)
        report = run_sweeps()
        expect(report.discards_waiting >= 1, "the failed discard waits")
        again = PendingTokenDiscard.objects.values_list("pk", flat=True).get(
            token_secret_ref=issued[0]
        )
        expect(str(again) != str(key), "under a new key")
        expect(_token_of(issued[0]) is not None, "its token still held")
    finally:
        held.free()
        expect(worker.done(HOLD_SECONDS + 30), "the register ended")
    expect(worker.error is None, "the register raised nothing")
    result = worker.result
    expect(
        (result.outcome, result.reason) == ("refused", "token_handle_missing"),
        f"the register holding the old key refused ({result.reason})",
    )
    expect(_registration(member.account_id, installation) is None, "no registration")
    expect(_discarded(issued), "the register discarded it once its outcome was known")
    return "its row kept under a new key: the old key's save refused, the token discarded"


@case("sweeps.a_failed_read_keeps_the_row", "D9", "AO1", "D18")
def a_failed_read_keeps_the_row(ctx: ChatContext) -> str:
    """A revoke whose discard fails leaves its retired reference pending (B1's retire path). The
    sweep takes the row once it is past the bound, and its read of the registrations then fails
    (simulated): it discards nothing, and the row waits under its new key, so the token is still
    held by a row; a later run, once the row is past the bound again, discards it."""
    from glow_persistence.models import PendingTokenDiscard

    from glow_ordering_proof.chat_support import registrations_read_fails

    member = _f12_member(ctx)
    installation = _device(ctx, member)
    reference = _reference_of(member, installation)
    assert reference is not None
    token_store().fixture.fail_next_discard(1)
    ctx.notifications(ctx.revoke(member, installation, 1), "the revoke")
    expect(
        reference in _pending() and _token_of(reference) is not None,
        "the retired reference waits for the sweep",
    )
    key = PendingTokenDiscard.objects.values_list("pk", flat=True).get(token_secret_ref=reference)
    _aged(reference)
    with registrations_read_fails() as refused:
        report = run_sweeps()
    expect(refused == [1], "the sweep's read of the registrations failed (simulated)")
    expect(
        _the_pending_counts(report) == (1, 0, 0, 0, 1, 0, 0),
        "taken, then waiting; nothing discarded",
    )
    again = PendingTokenDiscard.objects.values_list("pk", flat=True).get(token_secret_ref=reference)
    expect(str(again) != str(key), "under a new key")
    expect(_token_of(reference) is not None, "the token still held, by that row")
    _aged(reference)
    later = run_sweeps()
    expect(later.discarded == 1, f"the next run discarded it ({later.discarded})")
    expect(_discarded([reference]), "the token discarded, no pending row")
    return "a failed read: nothing discarded, the row kept; the next run discarded it"


# -- B2-21. a settings command and a send of one session at once (B1's review, r19) --------------


@case("locks.a_settings_command_and_a_send_at_once", "D18", "AM3", "r19")
def a_settings_command_and_a_send_at_once(ctx: ChatContext) -> str:
    """A send holding the member's account row (its first lock) while a settings command of the
    same session starts: the settings command waits on the account, as its order (the account,
    then the session) says, and both finish with no deadlock. Locking the session first would
    deadlock against the send, which locks the session after the accounts (B1's review, r19)."""
    from glow_domain.chat import SendCommand

    from glow_ordering_proof.discovery_cases import _Worker

    one, two, match = _pair(ctx)
    member = one if str(one.account_id) < str(two.account_id) else two
    installation = _ready(ctx, member)
    session = session_of(member)
    version = int(_registration(member.account_id, installation).version)
    held = Hold("after_first_lock")
    send = _Worker(
        lambda: _chat().send(
            SendCommand(session, UUID(str(match.id)), 1, f"k{uuid4().hex}", "x" * 10), probe=held
        )
    )
    intent = ctx.settings_body(False, True, version)
    caller = _f12_caller(member, installation)
    settings = _Worker(lambda: _adapter().settings(caller, intent))
    waited = None
    try:
        send.start()
        expect(held.reached["after_first_lock"].wait(REACH_SECONDS), "the send holds the account")
        settings.start()
        assert held.pid is not None
        waited = _waiting_on(held.pid, settings.ended)
    finally:
        held.free()
        expect(send.done(HOLD_SECONDS + 30) and settings.done(HOLD_SECONDS + 30), "both ended")
    expect(waited is not None, "the settings command waited on the send's account lock")
    expect(send.error is None and settings.error is None, "neither raised")
    expect(send.result.outcome == "authorized", f"the send authorized ({send.result.outcome})")
    expect(
        settings.result.outcome == "applied",
        f"the settings applied ({settings.result.outcome}: {settings.result.reason})",
    )
    ctx.deliver()
    ctx.notify()
    return "the settings command waited on the send's account lock; both finished, no deadlock"


# -- B2-22. no push twice, and every push's content P06.3's (D22, D25) ---------------------------


@case("deliverer.no_push_twice_and_only_p063s_content", "D22", "D25", "D4", "AM4")
def no_push_twice_and_only_p063s_content(ctx: ChatContext) -> str:
    """After every other B2 case: the transport accepted each ledger key at most once, and every
    push it was given carried exactly P06.3's content for its kind, its device named by a reference
    the token store issued, never a token; no event of a B2 case is left waiting on a backoff."""
    from glow_persistence.models import OutboxEvent

    ctx.notify()
    recorded = list(_transport().recorded)
    expect(len(recorded) >= 10, f"the B2 cases made their pushes ({len(recorded)})")
    accepted = [push.idempotency_key for push in recorded if push.outcome == "accepted"]
    expect(len(accepted) == len(set(accepted)), "no ledger key accepted twice")
    expect(
        all(push.payload in (CONTENT["match"], CONTENT["message"]) for push in recorded),
        "every push carried P06.3's content only",
    )
    issued = set(token_store().issued)
    expect(all(push.reference in issued for push in recorded), "each device named by reference")
    expect(not any(push.reference in ctx.drawn_tokens for push in recorded), "never by its token")
    expect(
        not OutboxEvent.objects.filter(
            schema_version=NOTIFICATIONS_SCHEMA, state__in=("pending", "leased")
        )
        .exclude(available_at__lte=_db_now())
        .exists(),
        "no notification waits on a backoff",
    )
    return f"{len(recorded)} pushes: each key accepted at most once; only P06.3's content"


# -- B1-1. F12's routes refuse what is not their DTO (D19; AM6) -----------------------------------


@case("notifications.routes_refuse_what_is_not_their_dto", "D19", "AM6", "SV1 actor", "R4")
def notification_routes_refuse(ctx: ChatContext) -> str:
    """Each F12 route answers its DTO to a signed-in member and refuses, as the contract's
    ``Error`` naming a code and never a value, with nothing cached: no token or a refused token
    (401, with the challenge); no ``Glow-Installation-Id`` header, a malformed one, or one that is
    not lower case (400); a body that is not the intent, a field naming an actor, an account, a
    session or (for the settings) an installation, a query string or another content type (400);
    another method (405). The read refuses a body and a query string. No refusal changes the
    registration. On A2's pattern (``transactions.non_atomic_requests``), the views are
    ``non_atomic_requests``: with ``ATOMIC_REQUESTS`` on, each route still answers, since no
    request transaction wraps it; inside a caller's transaction (an atomic block, or a Django test
    case's), each command and the read refuse (``transaction_open``: ``state_conflict``) before
    any statement, and the store takes no token."""
    from django.db import connection, transaction

    member = _f12_member(ctx)
    installation = ctx.installation()
    first = ctx.notifications(ctx.register(member, installation), "the register")
    expect(first == _f12_settings(1), "a first register: version 1, active, both kinds off")
    expect("Cache-Control: no-store" in _last_headers(ctx), "a served answer is not cached")
    bodies = {
        DEVICE: ctx.device_body(installation, "revoke", 1),
        NOTIFICATION_SETTINGS: ctx.settings_body(True, False, 1),
    }
    count = 0
    for path, body in bodies.items():
        what = path.rsplit("/", 1)[1]

        def call(
            sent: Any, header: str | None = installation, path: str = path, **kwargs: Any
        ) -> Reply:
            return ctx.notification_call(member, "POST", path, sent, installation=header, **kwargs)

        for name, bearer in (("no token", False), ("a refused token", "not-a-token")):
            _refused(ctx, call(body, bearer=bearer), 401, "unauthenticated", f"{what}: {name}")
            expect(
                "WWW-Authenticate: Bearer" in _last_headers(ctx), f"{what}: {name}: the challenge"
            )
        for name, header in (
            ("no installation header", None),
            ("an upper-case installation", installation.upper()),
            ("an installation that is not a UUID", "not-an-installation"),
            ("two installations", f"{installation}, {installation}"),
        ):
            _refused(ctx, call(body, header), 400, "invalid_request", f"{what}: {name}")
        extras = [("an extra field", {"extra": "x"}), ("a session field", {"session_id": "s"})]
        extras += [("an actor field", {"actor_id": str(uuid4())})]
        extras += [("an account field", {"account_id": str(member.account_id)})]
        if path == NOTIFICATION_SETTINGS:
            extras += [("an installation field", {"device_id": installation})]
        for name, extra in extras:
            _refused(ctx, call({**body, **extra}), 400, "invalid_request", f"{what}: {name}")
        _refused(
            ctx,
            ctx.notification_call(member, "POST", path + "?x=1", body, installation=installation),
            400,
            "invalid_request",
            f"{what}: a query string",
        )
        _refused(
            ctx,
            call(body, content_type="text/plain"),
            400,
            "invalid_request",
            f"{what}: another content type",
        )
        for method in ("GET", "PUT", "PATCH", "DELETE"):
            reply = ctx.notification_call(member, method, path, body, installation=installation)
            _refused(ctx, reply, 405, "invalid_request", f"{what}: {method}")
            expect("Cache-Control: no-store" in _last_headers(ctx), f"{what}: {method}: no-store")
        count += 1
    read = partial(ctx.notification_call, member)
    _refused(
        ctx,
        read("GET", NOTIFICATIONS, {"x": 1}, installation=installation),
        400,
        "invalid_request",
        "the read: a body",
    )
    _refused(
        ctx,
        read("GET", NOTIFICATIONS + "?state=active", installation=installation),
        400,
        "invalid_request",
        "the read: a query string",
    )
    _refused(
        ctx,
        read("GET", NOTIFICATIONS, installation=None),
        400,
        "invalid_request",
        "the read: no installation header",
    )
    _refused(
        ctx,
        read("POST", NOTIFICATIONS, {}, installation=installation),
        405,
        "invalid_request",
        "the read: POST",
    )
    _refused(
        ctx,
        read("GET", NOTIFICATIONS, installation=installation, bearer=False),
        401,
        "unauthenticated",
        "the read: no token",
    )
    expect("WWW-Authenticate: Bearer" in _last_headers(ctx), "the read: the challenge")
    served = ctx.notifications(ctx.read_settings(member, installation), "the read")
    expect(served == first, "the read serves the registration as it stands")
    expect("Cache-Control: no-store" in _last_headers(ctx), "a served read is not cached")
    row = _registration(member.account_id, installation)
    expect(row is not None and (row.state, row.version) == ("active", 1), "nothing changed it")
    # The views are non_atomic_requests (A2's pattern): with ATOMIC_REQUESTS on, each answers.
    second = ctx.installation()
    settings = connection.settings_dict
    before = settings.get("ATOMIC_REQUESTS")
    settings["ATOMIC_REQUESTS"] = True
    try:
        registered = ctx.notifications(ctx.register(member, second), "ATOMIC_REQUESTS on: register")
        changed = ctx.notifications(
            ctx.save_settings(member, second, True, False, 1), "ATOMIC_REQUESTS on: settings"
        )
        read_on = ctx.notifications(ctx.read_settings(member, second), "ATOMIC_REQUESTS on: read")
    finally:
        settings["ATOMIC_REQUESTS"] = before
    expect(registered == _f12_settings(1), "with ATOMIC_REQUESTS on, the device route answers")
    expect(
        changed == read_on == _f12_settings(2, match=True),
        "with ATOMIC_REQUESTS on, the settings route and the read answer",
    )
    # Inside a caller's transaction, each refuses before any statement, with no put (AM4).
    store = token_store()
    issued = len(store.issued)
    inside = 0
    blocks: list[tuple[str, Callable[[], Any]]] = [
        ("an atomic block", transaction.atomic),
        ("a test case's block", _test_case_atomic),
    ]
    for name, block in blocks:
        with block():
            replies = [
                ctx.register(member, second, 2),
                ctx.save_settings(member, second, False, False, 2),
                ctx.read_settings(member, second),
            ]
        for reply in replies:
            _refused(ctx, reply, 409, "state_conflict", f"inside {name}")
            inside += 1
    expect(len(store.issued) == issued, "the store took no token inside a caller's transaction")
    row = _registration(member.account_id, second)
    expect((row.state, row.version) == ("active", 2), "no refusal inside a block changed it")
    return (
        f"{count + 1} routes refuse what is not their DTO, each as the contract's Error; each"
        f" answers with ATOMIC_REQUESTS on; {inside} refused inside a caller's block"
    )


# -- B1-2. register, rotate, revoke and register again (F12; D17, D18) ----------------------------


@case("notifications.register_rotate_revoke_and_register_again", "D17", "D18", "D19", "F12")
def register_rotate_revoke(ctx: ChatContext) -> str:
    """F12's transitions for one installation of one account, through the device route: a
    register (version 1, the session recorded), a rotation from another session of the account
    (the new session recorded, the old token discarded after the commit), a revoke (the reference
    cleared, ``ended_by`` ``revoke``, the token discarded) and a register again (version 4); each
    answer is the requesting installation's ``NotificationSettings``, the read serves the same, and
    each receipt carries its transition's code."""
    from glow_persistence.models import IdempotencyRecord

    member = _f12_member(ctx)
    installation = ctx.installation()
    tokens = [ctx.push_token() for _ in range(3)]
    first = ctx.notifications(
        ctx.register(member, installation, 0, token=tokens[0]), "the register"
    )
    expect(first == _f12_settings(1), "registered: version 1, active")
    row = _registration(member.account_id, installation)
    expect(
        (row.state, row.ended_by, str(row.session_id)) == ("active", None, str(session_of(member))),
        "the row: active, its session recorded",
    )
    old = str(row.token_secret_ref)
    expect(_token_of(old) == tokens[0], "the row holds the store's reference, never the token")
    # A rotation from a second session of the account: F12's rotate (a register on active).
    phone = Member(
        member.email,
        member.password,
        member.user_id,
        member.account_id,
        ctx.profiles.identity.sign_in(member),
    )
    rotated = ctx.notifications(ctx.register(phone, installation, 1, token=tokens[1]), "rotation")
    expect(rotated == _f12_settings(2), "rotated: version 2, active")
    row = _registration(member.account_id, installation)
    expect(str(row.session_id) == str(session_of(phone)), "the rotating session is recorded")
    expect(_token_of(str(row.token_secret_ref)) == tokens[1], "the new token's reference is held")
    expect(_token_of(old) is None and old not in _pending(), "the old token is discarded")
    expect(
        ctx.notifications(ctx.read_settings(member, installation), "the read") == rotated,
        "the read serves the same",
    )
    second = str(row.token_secret_ref)
    revoked = ctx.notifications(ctx.revoke(member, installation, 2), "the revoke")
    expect(revoked == _f12_settings(3, "revoked"), "revoked: version 3")
    row = _registration(member.account_id, installation)
    expect(
        (row.state, row.ended_by, row.token_secret_ref) == ("revoked", "revoke", None),
        "the row: revoked by the owner, no reference",
    )
    expect(_token_of(second) is None and second not in _pending(), "its token is discarded")
    expect(
        ctx.notifications(ctx.read_settings(member, installation), "the read") == revoked,
        "the read serves the revoked registration",
    )
    again = ctx.notifications(ctx.register(member, installation, 3, token=tokens[2]), "again")
    expect(again == _f12_settings(4), "registered again: version 4, active")
    row = _registration(member.account_id, installation)
    expect((row.state, row.ended_by) == ("active", None), "active again, with no ending")
    codes = list(
        IdempotencyRecord.objects.filter(
            actor_id=member.account_id, operation="notifications.device"
        )
        .order_by("created_at")
        .values_list("outcome_code", flat=True)
    )
    expect(codes == ["register", "rotate", "revoke", "register"], f"the receipts' codes {codes}")
    return "register 1, rotate 2 (from another session), revoke 3, register 4; old tokens discarded"


# -- B1-3. a transfer between accounts (F12; D17's one active row per installation) -------------


@case("notifications.transfer_between_accounts", "D17", "D18", "F12")
def transfer_between_accounts(ctx: ChatContext) -> str:
    """Registering an installation active for another account revokes that account's registration
    of it first, in the same transaction (``ended_by`` ``transfer``, its reference cleared and its
    token discarded), and the earlier account reads its registration ``revoked``; the transfer back
    does the same the other way. One row per account and installation, one ``active``."""
    from glow_persistence.models import DeviceRegistration

    first, second = _f12_member(ctx), _f12_member(ctx)
    installation = ctx.installation()
    ctx.notifications(ctx.register(first, installation), "the first account's register")
    held = str(_registration(first.account_id, installation).token_secret_ref)
    took = ctx.notifications(ctx.register(second, installation, 0), "the transfer")
    expect(took == _f12_settings(1), "the second account registers it: version 1, active")
    row = _registration(first.account_id, installation)
    expect(
        (row.state, row.ended_by, row.token_secret_ref, row.version)
        == ("revoked", "transfer", None, 2),
        "the first account's row: revoked by the transfer, version 2",
    )
    expect(_token_of(held) is None and held not in _pending(), "its token is discarded")
    expect(
        ctx.notifications(ctx.read_settings(first, installation), "the earlier account's read")
        == _f12_settings(2, "revoked"),
        "the earlier account reads its registration revoked",
    )
    back = ctx.notifications(ctx.register(first, installation, 2), "the transfer back")
    expect(back == _f12_settings(3), "the transfer back: the first account's row, version 3")
    row = _registration(second.account_id, installation)
    expect(
        (row.state, row.ended_by, row.version) == ("revoked", "transfer", 2),
        "the second account's row: revoked by the transfer back",
    )
    rows = DeviceRegistration.objects.filter(installation_id=installation)
    expect(rows.count() == 2 and rows.filter(state="active").count() == 1, "two rows, one active")
    return "transferred and back: the earlier account's row revoked each time, one active row"


# -- B1-4. each refusal D19 lists, by its code (D19; AM6) ----------------------------------------


@case("notifications.each_refusal_its_code", "D19", "AM6", "F12")
def each_refusal_its_code(ctx: ChatContext) -> str:
    """D19's codes: another installation's ``device_id`` is ``forbidden``; a stale version
    ``stale_version``; a revoke of no active registration, and a settings change without one,
    ``state_conflict``; the token store's refusal ``provider_unavailable``, retryable, with nothing
    saved; the read of an installation with no registration for the account ``not_found``, another
    account's included. None changes a registration."""
    member = _f12_member(ctx)
    mine, other, fresh = ctx.installation(), ctx.installation(), ctx.installation()
    ctx.notifications(ctx.register(member, mine), "the register")
    elsewhere = ctx.device_body(other, "register", 0, token=ctx.push_token())
    _refused(
        ctx,
        ctx.notification_call(member, "POST", DEVICE, elsewhere, installation=mine),
        403,
        "forbidden",
        "another installation's device_id",
    )
    expect(_registration(member.account_id, other) is None, "the other installation untouched")
    _refused(ctx, ctx.register(member, mine, 5), 409, "stale_version", "a stale version")
    _refused(ctx, ctx.revoke(member, fresh, 0), 409, "state_conflict", "a revoke of none")
    _refused(
        ctx,
        ctx.save_settings(member, fresh, True, True, 0),
        409,
        "state_conflict",
        "settings with no registration",
    )
    _refused(ctx, ctx.read_settings(member, fresh), 404, "not_found", "a read of none")
    ctx.notifications(ctx.revoke(member, mine, 1), "the revoke")
    _refused(ctx, ctx.revoke(member, mine, 2), 409, "state_conflict", "a revoke of a revoked one")
    _refused(
        ctx,
        ctx.save_settings(member, mine, True, False, 2),
        409,
        "state_conflict",
        "settings on a revoked registration",
    )
    store = token_store()
    issued = len(store.issued)
    store.fixture.refuse_next_put()
    refused = ctx.register(member, fresh, 0)
    _refused(ctx, refused, 503, "provider_unavailable", "the token store's refusal")
    expect((refused.body or {}).get("retryable") is True, "the store's refusal is retryable")
    expect(
        _registration(member.account_id, fresh) is None and len(store.issued) == issued,
        "the store's refusal saves nothing and issues no reference",
    )
    stranger = _f12_member(ctx)
    _refused(
        ctx, ctx.read_settings(stranger, mine), 404, "not_found", "another account's installation"
    )
    row = _registration(member.account_id, mine)
    expect((row.state, row.version) == ("revoked", 2), "no refusal changed the registration")
    return "forbidden, stale_version, state_conflict (4), provider_unavailable, not_found (2)"


# -- B1-5. a replay and a conflict (CommandMeta; D18; AM4, AM5) ------------------------------------


@case("notifications.replay_and_conflict", "D18", "AM4", "AM5", "CommandMeta")
def replay_and_conflict(ctx: ChatContext) -> str:
    """The same device intent replays (the current projection, nothing changed); another token
    under the key is ``idempotency_conflict``; each discards the reference the store took for it at
    once, its outcome known, so the store no longer holds its token, no pending discard is left and
    no registration holds it (AM4; B1-C1, DM-102's AN1). The same settings intent under the same key
    replays from its installation and is ``idempotency_conflict`` from another installation of the
    account (AM5: the digest binds the requesting installation)."""
    from glow_persistence.models import DeviceRegistration

    member = _f12_member(ctx)
    installation, phone = ctx.installation(), ctx.installation()
    token = ctx.push_token()
    body = ctx.device_body(installation, "register", 0, token=token, key="f12-replayed")
    device = partial(ctx.notification_call, member, "POST", DEVICE, installation=installation)
    first = ctx.notifications(device(body), "the register")
    row = _registration(member.account_id, installation)
    replied, replayed = _issued_by(partial(device, body))
    replay = ctx.notifications(replied, "the replay")
    expect(replay == first, "the replay serves the current projection")
    after = _registration(member.account_id, installation)
    expect(
        (after.version, after.token_secret_ref) == (row.version, row.token_secret_ref),
        "a replay changes nothing",
    )
    expect(
        len(replayed) == 1 and replayed[0] != row.token_secret_ref,
        "the replay's put issued one more reference",
    )
    other = ctx.device_body(installation, "register", 0, token=ctx.push_token(), key="f12-replayed")
    conflict, conflicted = _issued_by(partial(device, other))
    _refused(ctx, conflict, 409, "idempotency_conflict", "the same key with another token")
    held = set(DeviceRegistration.objects.values_list("token_secret_ref", flat=True))
    for name, refs in (("the replay's", replayed), ("the conflict's", conflicted)):
        expect(
            _discarded_at_once(refs) == [(True, False)] and refs[0] not in held,
            f"{name} reference: the store no longer holds its token, and no pending discard is"
            " left, in no registration",
        )
    ctx.notifications(ctx.register(member, phone), "the second installation's register")
    version = int(first["version"])
    settings = ctx.settings_body(True, False, version, key="f12-settings-replayed")
    changed = ctx.notifications(
        ctx.notification_call(
            member, "POST", NOTIFICATION_SETTINGS, settings, installation=installation
        ),
        "the settings change",
    )
    again = ctx.notifications(
        ctx.notification_call(
            member, "POST", NOTIFICATION_SETTINGS, settings, installation=installation
        ),
        "the settings replay",
    )
    expect(again == changed, "the settings intent replays from its installation")
    # The other installation's registration advanced with the account's settings, so the intent's
    # version is stale there too: a refusal other than idempotency_conflict would tell which
    # check came first, and the digest's binding is what answers.
    expect(_registration(member.account_id, phone).version == version + 1, "the phone advanced")
    _refused(
        ctx,
        ctx.notification_call(member, "POST", NOTIFICATION_SETTINGS, settings, installation=phone),
        409,
        "idempotency_conflict",
        "the same key and body from another installation",
    )
    return "replayed and conflicted, each new reference discarded; another installation conflicts"


# -- B1-6. a settings change advances every registration of the account (P06.3's versions) ------


@case("notifications.settings_advance_every_registration", "D18", "F12")
def settings_advance_every_registration(ctx: ChatContext) -> str:
    """The settings are the account's: a change from one installation advances every registration
    of the account (a revoked one included), the other installation reads the new settings at its
    new version, and its earlier version is ``stale_version``."""
    from glow_persistence.models import NotificationSettings

    member = _f12_member(ctx)
    tablet, phone, old = ctx.installation(), ctx.installation(), ctx.installation()
    for installation in (tablet, phone, old):
        ctx.notifications(ctx.register(member, installation), "a register")
    ctx.notifications(ctx.revoke(member, old, 1), "the third's revoke")
    changed = ctx.notifications(ctx.save_settings(member, tablet, True, False, 1), "the change")
    expect(changed == _f12_settings(2, match=True), "the change: version 2, match on")
    expect(
        ctx.notifications(ctx.read_settings(member, phone), "the phone's read")
        == _f12_settings(2, match=True),
        "the other installation reads the account's settings, advanced",
    )
    expect(_registration(member.account_id, old).version == 3, "the revoked one advanced too")
    _refused(
        ctx,
        ctx.save_settings(member, phone, False, False, 1),
        409,
        "stale_version",
        "the other installation's earlier version",
    )
    from_phone = ctx.notifications(
        ctx.save_settings(member, phone, False, True, 2), "the phone's change"
    )
    expect(from_phone == _f12_settings(3, message=True), "the phone's change: version 3")
    expect(
        ctx.notifications(ctx.read_settings(member, tablet), "the tablet's read")
        == _f12_settings(3, message=True),
        "the tablet reads it at version 3",
    )
    chosen = NotificationSettings.objects.get(account_id=member.account_id)
    expect(
        (chosen.version, chosen.match_notifications, chosen.message_notifications)
        == (2, False, True),
        "the account's settings row: its second revision",
    )
    return "each change advanced all three registrations; the earlier version was stale"


# -- B1-7. the bound of active registrations (D25) --------------------------------------------


@case("notifications.bound_of_active_registrations", "D25", "AM12", "F12")
def bound_of_active_registrations(ctx: ChatContext) -> str:
    """An account holds at most 10 active registrations (provisional, D25): an eleventh is
    ``state_conflict``, with nothing saved and its reference discarded at once, so the store no
    longer holds its token and no pending discard is left (B1-C1, DM-102's AN1); a rotation at the
    bound adds none and is served; once one is revoked, the eleventh registers."""
    from glow_persistence.models import DeviceRegistration

    member = _f12_member(ctx)
    installations = [ctx.installation() for _ in range(10)]
    for installation in installations:
        ctx.notifications(ctx.register(member, installation), "a register below the bound")
    eleventh = ctx.installation()
    token = ctx.push_token()
    reply, issued = _issued_by(partial(ctx.register, member, eleventh, 0, token=token))
    _refused(ctx, reply, 409, "state_conflict", "an eleventh active registration")
    expect(_registration(member.account_id, eleventh) is None, "the eleventh saved nothing")
    expect(
        _discarded_at_once(issued) == [(True, False)],
        "the store no longer holds its token, and no pending discard is left",
    )
    rotated = ctx.notifications(ctx.register(member, installations[0], 1), "a rotation")
    expect(rotated == _f12_settings(2), "a rotation at the bound is served")
    ctx.notifications(ctx.revoke(member, installations[1], 1), "a revoke")
    ctx.notifications(ctx.register(member, eleventh), "the eleventh, after a revoke")
    active = DeviceRegistration.objects.filter(account_id=member.account_id, state="active")
    expect(active.count() == 10, "ten active registrations, the bound")
    return (
        "ten active; the eleventh refused, discarded; a rotation served; after a revoke, registered"
    )


# -- B1-8. a register refused once its session's sign-out commits (AM3, AM4, AM13) ----------------


@case("notifications.register_refused_once_its_sessions_sign_out_commits", "D18", "AM3", "AM4")
def register_refused_once_signed_out(ctx: ChatContext) -> str:
    """A register that reaches its session's row while that session's sign-out holds it (held at
    its commit; the register has passed SV1's door, which reads with no lock, and the store has
    taken its token) waits on that row at its own ``FOR SHARE`` lock (observed), and once the
    sign-out commits it finds the session revoked: ``unauthenticated``, with the challenge (AM6).
    No registration is committed for the ended session, and the token's reference, in no
    registration, is discarded at once, its outcome known: the store no longer holds the token,
    and no pending discard is left (AM4; B1-C1, DM-102's AN1)."""
    from glow_persistence.models import DeviceRegistration

    member = _f12_member(ctx)
    installation = ctx.installation()
    token = ctx.push_token()
    reply, references = _issued_by(
        partial(
            _ended_in_locks,
            ctx,
            member,
            partial(ctx.register, member, installation, 0, token=token),
            "the register",
        )
    )
    _refused(ctx, reply, 401, "unauthenticated", "a register whose session ended in its locks")
    expect("WWW-Authenticate: Bearer" in _last_headers(ctx), "the 401 carries the challenge")
    expect(_registration(member.account_id, installation) is None, "no registration committed")
    held = set(DeviceRegistration.objects.values_list("token_secret_ref", flat=True))
    expect(
        _discarded_at_once(references) == [(True, False)] and references[0] not in held,
        "the store took the token; it no longer holds it, and no pending discard is left",
    )
    return "the register waited on the sign-out, then was refused; its reference discarded"


# -- B1-9. two accounts register one new installation at once (AM13; D17) -------------------------


@case("notifications.two_accounts_one_new_installation", "D17", "D18", "AM13")
def two_accounts_one_installation(ctx: ChatContext) -> str:
    """Two accounts register one new installation at once: the first, held at its commit, has
    written its ``active`` row; the second, through the route, finds no holder and waits at its
    own row on the one-``active``-row constraint (observed); once the first commits, the second is
    ``state_conflict``. One ``active`` row, the first's; none for the second, whose reference is
    discarded at once, its outcome known (a failure inside its transaction): the store no longer
    holds its token, and no pending discard is left (B1-C1, DM-102's AN1)."""
    from glow_persistence.models import DeviceRegistration

    first, second = _f12_member(ctx), _f12_member(ctx)
    installation = ctx.installation()
    body = ctx.device_body(installation, "register", 0, token=ctx.push_token())
    token = ctx.push_token()
    caller = _f12_caller(first, installation)
    (reply, held), issued = _issued_by(
        partial(
            _while_held,
            lambda hold: _adapter().device(caller, body, probe=hold),
            partial(ctx.register, second, installation, 0, token=token),
            "the second account's register",
        )
    )
    expect(held is not None and held.outcome == "applied", "the first account's register")
    _refused(ctx, reply, 409, "state_conflict", "the second account's register")
    rows = DeviceRegistration.objects.filter(installation_id=installation)
    active = [str(row.account_id) for row in rows.filter(state="active")]
    expect(active == [str(first.account_id)], "one active row, the first account's")
    expect(not rows.filter(account_id=second.account_id).exists(), "no row for the second")
    winner = str(_registration(first.account_id, installation).token_secret_ref)
    expect(
        _discarded_at_once([ref for ref in issued if ref != winner]) == [(True, False)],
        "the second's reference: the store no longer holds its token, no pending discard is left",
    )
    return "one active row, the first account's; the second waited, then was refused"


# -- B1-10. a transfer whose other account changes under the locks (AM13; D18) --------------------


@case("notifications.transfer_changed_under_the_locks", "D18", "AM13", "F12")
def transfer_changed_under_the_locks(ctx: ChatContext) -> str:
    """A register reads the installation's holder with no lock, then locks both accounts, the lower
    first. Here a third account's transfer of the installation holds the holder's account row at
    its commit; the register waits on it (observed), and once the transfer commits it finds the
    holder changed under its locks: refused, ``transfer_changed`` (``state_conflict``), never a
    revocation of an account it did not lock. One ``active`` row, the transfer's."""
    from glow_persistence.models import DeviceRegistration

    holder, taker, latecomer = _f12_member(ctx), _f12_member(ctx), _f12_member(ctx)
    installation = ctx.installation()
    ctx.notifications(ctx.register(holder, installation), "the holder's register")
    taking = ctx.device_body(installation, "register", 0, token=ctx.push_token())
    late = ctx.device_body(installation, "register", 0, token=ctx.push_token())
    taker_caller = _f12_caller(taker, installation)
    late_caller = _f12_caller(latecomer, installation)
    result, taken = _held_against(
        lambda hold: _adapter().device(taker_caller, taking, probe=hold),
        lambda: _adapter().device(late_caller, late),
        "the latecomer's register",
    )
    expect(taken is not None and taken.outcome == "applied", "the third account's transfer")
    expect(
        result is not None and (result.outcome, result.reason) == ("refused", "transfer_changed"),
        f"the latecomer: refused, transfer_changed ({getattr(result, 'reason', None)})",
    )
    rows = DeviceRegistration.objects.filter(installation_id=installation)
    active = [str(row.account_id) for row in rows.filter(state="active")]
    expect(active == [str(taker.account_id)], "one active row, the transfer's")
    expect(not rows.filter(account_id=latecomer.account_id).exists(), "no row for the latecomer")
    expect(
        _registration(holder.account_id, installation).ended_by == "transfer",
        "the holder's row ended by the transfer it waited on",
    )
    return "the register waited on the transfer, then refused transfer_changed; one active row"


# -- B1-11. the custody rules are database constraints (D17; AM2) ---------------------------------


@case("notifications.custody_rules_are_constraints", "D17", "AM2", "D25")
def custody_rules_are_constraints(ctx: ChatContext) -> str:
    """Test data, each write in its own atomic block: the database refuses an ``active``
    registration with no reference or an empty one, a ``revoked`` one holding a reference or with
    no ending, an ``active`` one with an ending, an unknown ending, a second ``active`` row for one
    installation, a second row for one account and installation, one reference in two
    registrations, a pending discard twice or empty, a ledger row in another state, and two ledger
    rows for one event and installation."""
    from django.db import IntegrityError, transaction
    from django.utils import timezone
    from glow_persistence.models import (
        DeviceRegistration,
        NotificationLedgerEntry,
        OutboxEvent,
        PendingTokenDiscard,
    )

    member, other = _f12_member(ctx), _f12_member(ctx)
    session, other_session = session_of(member), session_of(other)
    installation = uuid4()
    refused: list[str] = []

    def refuses(what: str, write: Callable[[], Any]) -> None:
        try:
            with transaction.atomic():
                write()
        except IntegrityError:
            refused.append(what)
            return
        raise CaseFailed(f"the database refuses {what}")

    def row(**fields: Any) -> Any:
        base = {
            "account_id": member.account_id,
            "installation_id": installation,
            "session_id": session,
        }
        return lambda: DeviceRegistration.objects.create(**{**base, **fields})

    ref = f"test-data-reference-{uuid4().hex}"
    refuses("an active row with no reference", row(state="active", token_secret_ref=None))
    refuses("an active row with an empty reference", row(state="active", token_secret_ref=""))
    refuses(
        "a revoked row holding a reference",
        row(state="revoked", ended_by="revoke", token_secret_ref=ref),
    )
    refuses("a revoked row with no ending", row(state="revoked", token_secret_ref=None))
    refuses(
        "an active row with an ending", row(state="active", ended_by="logout", token_secret_ref=ref)
    )
    refuses("an unknown ending", row(state="revoked", ended_by="deleted", token_secret_ref=None))
    # Test data: one active row, kept, so the rules that compare rows have one to compare to.
    DeviceRegistration.objects.create(
        account_id=member.account_id,
        installation_id=installation,
        session_id=session,
        state="active",
        token_secret_ref=ref,
    )
    refuses(
        "a second active row for one installation",
        lambda: DeviceRegistration.objects.create(
            account_id=other.account_id,
            installation_id=installation,
            session_id=other_session,
            state="active",
            token_secret_ref=f"test-data-reference-{uuid4().hex}",
        ),
    )
    refuses(
        "a second row for one account and installation",
        row(state="revoked", ended_by="revoke", token_secret_ref=None),
    )
    refuses(
        "one reference in two registrations",
        row(installation_id=uuid4(), state="active", token_secret_ref=ref),
    )
    pending = f"test-data-reference-{uuid4().hex}"
    PendingTokenDiscard.objects.create(token_secret_ref=pending)
    refuses(
        "one reference twice in the pending discards",
        lambda: PendingTokenDiscard.objects.create(token_secret_ref=pending),
    )
    refuses(
        "an empty pending discard", lambda: PendingTokenDiscard.objects.create(token_secret_ref="")
    )
    now = timezone.now()
    event = OutboxEvent.objects.create(
        aggregate_id=uuid4(),
        aggregate_version=1,
        event_type="test_data",
        schema_version="test-data",
        dedup_key=f"test-data:{uuid4().hex}",
        payload_ref=uuid4(),
        state="delivered",
        available_at=now,
        delivered_at=now,
    )
    NotificationLedgerEntry.objects.create(event=event, installation_id=installation)
    refuses(
        "a ledger row in another state",
        lambda: NotificationLedgerEntry.objects.create(
            event=event, installation_id=uuid4(), state="queued"
        ),
    )
    refuses(
        "two ledger rows for one event and installation",
        lambda: NotificationLedgerEntry.objects.create(event=event, installation_id=installation),
    )
    return f"{len(refused)} writes refused by the database's constraints (test data)"


# =============================================================================================
# SV4 B1-C1 (B1's exact-head review, B1R-1 to B1R-3; DM-102's AN1, AN2 and AN11): the new
# reference's handle, written before the command's transaction and consumed by the save; a known
# outcome discards the reference at once, an unknown one leaves the handle to SV4 B2's sweep. Each
# failure is simulated from the suite's side (``chat_support``), with no switch in the adapter.
# They run before ``notifications.no_token_in_any_row_or_answer``, which checks their references.
# =============================================================================================


# -- B1-C1-1. a failed discard waits for the sweep (B1R-3) ----------------------------------------


@case("notifications.a_failed_discard_waits_for_the_sweep", "D18", "B1R-3", "DM-102")
def a_failed_discard_waits(ctx: ChatContext) -> str:
    """B1's review's B1R-3: with the store's discard made to fail once (the fixture's
    ``fail_next_discard``), a rotation, a revoke and a transfer are each served and each leave the
    reference it retired in the pending discards, its token still held by the store, and the
    registration's row without it, for SV4 B2's sweep (D24)."""
    store = token_store().fixture
    member, taker = _f12_member(ctx), _f12_member(ctx)
    installation, other = ctx.installation(), ctx.installation()
    ctx.notifications(ctx.register(member, installation), "the register")
    ctx.notifications(ctx.register(member, other), "the second installation's register")

    def retired_waits(what: str, account: Any, held_at: str, step: Callable[[], Any]) -> None:
        old = str(_registration(account, held_at).token_secret_ref)
        store.fail_next_discard()
        step()
        row = _registration(account, held_at)
        expect(old in _pending(), f"{what}: the retired reference waits in the pending discards")
        expect(_token_of(old) is not None, f"{what}: its token is still held by the store")
        expect(row.token_secret_ref != old, f"{what}: the registration's row no longer holds it")

    retired_waits(
        "the rotation",
        member.account_id,
        installation,
        lambda: ctx.notifications(ctx.register(member, installation, 1), "the rotation"),
    )
    retired_waits(
        "the revoke",
        member.account_id,
        installation,
        lambda: ctx.notifications(ctx.revoke(member, installation, 2), "the revoke"),
    )
    retired_waits(
        "the transfer",
        member.account_id,
        other,
        lambda: ctx.notifications(ctx.register(taker, other, 0), "the transfer"),
    )
    return "a rotation, a revoke and a transfer, each discard failed: each retired one pending"


# -- B1-C1-2. the handle's write fails (B1R-1; AN1) ------------------------------------------------


@case("notifications.a_failed_handle_write_discards_at_once", "D18", "AN1", "B1R-1")
def a_failed_handle_write(ctx: ChatContext) -> str:
    """B1's review's B1R-1, under AN1: the handle's write fails (simulated, ``handle_write_fails``:
    the database unreachable for that one statement), so the store discards the reference at
    once; nothing is saved, no row holds the reference, and the command answers
    ``provider_unavailable`` (503, retryable), as every lost connection does since SV5 B (the SV5
    brief's D10)."""
    from glow_persistence.models import DeviceRegistration

    member = _f12_member(ctx)
    installation = ctx.installation()
    with handle_write_fails() as refused:
        reply, issued = _issued_by(partial(ctx.register, member, installation))
    expect(refused == [1], "the handle's write failed once (simulated)")
    _refused(ctx, reply, 503, "provider_unavailable", "a register whose handle's write failed")
    expect((reply.body or {}).get("retryable") is True, "retryable")
    expect(len(issued) == 1, "the store took the token")
    expect(_discarded_at_once(issued) == [(True, False)], "the store discarded it at once")
    expect(
        not DeviceRegistration.objects.filter(token_secret_ref=issued[0]).exists()
        and _registration(member.account_id, installation) is None,
        "nothing saved: no registration holds the reference",
    )
    return "the handle's write failed: the reference discarded at once, no row, 503 retryable"


# -- B1-C1-3. a known refusal discards at once (AN1) -----------------------------------------------


@case("notifications.a_known_refusal_discards_at_once", "D18", "AN1", "D25")
def a_known_refusal(ctx: ChatContext) -> str:
    """AN1: a register refused inside its transaction, by a stale version and by the bound (D25),
    and a replay, each with its outcome known, discard the reference the store took for it at once:
    the store no longer holds its token, and no pending discard is left. The saved reference is
    held, and its handle was consumed."""
    member = _f12_member(ctx)
    installations = [ctx.installation() for _ in range(10)]
    first = installations[0]
    body = ctx.device_body(first, "register", 0, token=ctx.push_token())
    device = partial(ctx.notification_call, member, "POST", DEVICE, installation=first)
    ctx.notifications(device(body), "the register")
    for installation in installations[1:]:
        ctx.notifications(ctx.register(member, installation), "a register below the bound")
    seen: dict[str, list[str]] = {}
    reply, seen["a stale version"] = _issued_by(partial(ctx.register, member, first, 5))
    _refused(ctx, reply, 409, "stale_version", "a stale version")
    eleventh = ctx.installation()
    reply, seen["the bound"] = _issued_by(partial(ctx.register, member, eleventh, 0))
    _refused(ctx, reply, 409, "state_conflict", "an eleventh active registration")
    reply, seen["a replay"] = _issued_by(partial(device, body))
    ctx.notifications(reply, "the replay")
    for what, references in seen.items():
        expect(
            _discarded_at_once(references) == [(True, False)],
            f"{what}: the store no longer holds its token, and no pending discard is left",
        )
    saved = str(_registration(member.account_id, first).token_secret_ref)
    expect(
        _token_of(saved) is not None and saved not in _pending(),
        "the saved reference is held, its handle consumed",
    )
    return "a stale version, the bound and a replay: each reference discarded at once"


# -- B1-C1-4. an unknown outcome after the commit (B1R-2; AN1) ------------------------------------


@case("notifications.an_unknown_outcome_leaves_the_handle", "D18", "AN1", "B1R-2")
def an_unknown_outcome(ctx: ChatContext) -> str:
    """B1R-2's proof: a register whose commit takes effect and whose acknowledgement is then lost
    (simulated, ``commit_answer_lost``, as B1's review simulated it) answers ``error``, served
    ``provider_unavailable``, retryable, as every lost connection is since SV5 B (the SV5 brief's
    D10); its outcome is unknown, so nothing is discarded. The registration is ``active`` with the
    reference, the reference is not pending (the save consumed its handle), and the store still
    holds its token. A later revoke by the owner is accepted, and discards the token."""
    member = _f12_member(ctx)
    installation = ctx.installation()
    token = ctx.push_token()
    body = ctx.device_body(installation, "register", 0, token=token)
    caller = _f12_caller(member, installation)
    with commit_answer_lost() as lost:
        result, issued = _issued_by(lambda: _adapter().device(caller, body))
    expect(lost == [1], "the commit took effect, then its answer was lost (simulated)")
    expect(
        (result.outcome, result.reason) == ("error", "OperationalError"),
        f"the register answers error ({result.outcome})",
    )
    expect(_served(result) == ("provider_unavailable", True), "provider_unavailable, retryable")
    row = _registration(member.account_id, installation)
    expect(
        len(issued) == 1
        and row is not None
        and row.state == "active"
        and row.token_secret_ref == issued[0],
        "the registration committed, active with the reference",
    )
    expect(issued[0] not in _pending(), "the reference is not pending: its handle was consumed")
    expect(_token_of(issued[0]) == token, "the store still holds its token")
    revoked = ctx.notifications(ctx.revoke(member, installation, 1), "the owner's revoke")
    expect(revoked == _f12_settings(2, "revoked"), "the owner's later revoke is accepted")
    expect(_discarded_at_once(issued) == [(True, False)], "and discards the token")
    return "the commit's answer lost: the registration active, not pending; a later revoke served"


# -- B1-C1-5. a save that finds its handle gone refuses (AN1, AN2) ---------------------------------


@case("notifications.a_save_whose_handle_is_gone_refuses", "D18", "AN1", "D24")
def a_save_whose_handle_is_gone(ctx: ChatContext) -> str:
    """AN1's first condition: a register held at its transaction's start (``BeginHold``, the
    probe's ``on_begin``) has written its handle; another connection removes the handle's row, as
    SV4 B2's sweep would (D24); the save then finds it gone and refuses (``token_handle_missing``,
    served ``state_conflict``), and no registration holds the reference, which the command, its
    outcome known, has discarded. The case then discards it through the store, as the sweep would
    after removing the row (AN2), which changes nothing (AN11), so no token is held by no row."""
    from glow_domain.notifications import TokenReference
    from glow_persistence.models import DeviceRegistration, PendingTokenDiscard

    from glow_ordering_proof.discovery_cases import _Worker

    member = _f12_member(ctx)
    installation = ctx.installation()
    body = ctx.device_body(installation, "register", 0, token=ctx.push_token())
    caller = _f12_caller(member, installation)
    before = len(token_store().issued)
    held = BeginHold()
    worker = _Worker(lambda: _adapter().device(caller, body, probe=held))
    try:
        worker.start()
        expect(held.reached.wait(REACH_SECONDS), "the register holds at its transaction's start")
        issued = token_store().issued[before:]
        expect(len(issued) == 1, "the store took the token")
        expect(issued[0] in _pending(), "its handle was written before the transaction")
        removed, _ = PendingTokenDiscard.objects.filter(token_secret_ref=issued[0]).delete()
        expect(removed == 1, "another connection removes the handle's row, as the sweep would")
    finally:
        held.free()
        expect(worker.done(HOLD_SECONDS + 30), "the register ended")
    expect(worker.error is None, "the register raised nothing")
    result = worker.result
    expect(
        (result.outcome, result.reason) == ("refused", "token_handle_missing"),
        f"the save refuses ({result.outcome})",
    )
    expect(_served(result) == ("state_conflict", False), "state_conflict")
    expect(
        not DeviceRegistration.objects.filter(token_secret_ref=issued[0]).exists()
        and _registration(member.account_id, installation) is None,
        "no registration holds the reference",
    )
    expect(_token_of(issued[0]) is None, "the command discarded it at once")
    token_store().discard(TokenReference(issued[0]))
    expect(
        _discarded_at_once(issued) == [(True, False)],
        "the sweep's discard changes nothing: no row, no token",
    )
    return "the handle removed at the transaction's start: the save refused, nothing held"


# -- B1-C1-6. a reused reference is refused (AN1, AN11) -------------------------------------------


@case("notifications.a_reused_reference_is_refused", "D18", "AN1", "AN11", "B1R-5")
def a_reused_reference(ctx: ChatContext) -> str:
    """AN1's second condition, against a store that breaks AN11 (the fixture's ``reuse_next_put``:
    its next ``put`` returns a reference it already gave out). A register given a reference an
    active registration holds, or one a pending discard holds, is the store's refusal
    (``token_store_refused``: ``provider_unavailable``, 503, retryable), with nothing written and
    nothing discarded: the earlier holder's row and its pending discards are unchanged, and its
    token is still held. Under concurrency too: a register given the reference that a first
    registration's save is committing waits on the pending discards' uniqueness (observed), writes
    its handle once the save commits, reads the registrations again, and is refused, its handle's
    row removed, the first registration's token still held."""
    from glow_domain.notifications import TokenReference
    from glow_persistence.models import IdempotencyRecord, PendingTokenDiscard

    store = token_store().fixture
    holder, other = _f12_member(ctx), _f12_member(ctx)
    mine = ctx.installation()
    ctx.notifications(ctx.register(holder, mine), "the holder's register")
    row = _registration(holder.account_id, mine)
    reference = str(row.token_secret_ref)
    token = _token_of(reference)

    def refused_reuse(what: str) -> None:
        pending = PendingTokenDiscard.objects.count()
        installation = ctx.installation()
        store.reuse_next_put(TokenReference(reference))
        reply = ctx.register(other, installation)
        _refused(ctx, reply, 503, "provider_unavailable", what)
        expect((reply.body or {}).get("retryable") is True, f"{what}: the store's refusal")
        expect(_registration(other.account_id, installation) is None, f"{what}: nothing saved")
        expect(PendingTokenDiscard.objects.count() == pending, f"{what}: no handle written")
        expect(_token_of(reference) == token, f"{what}: the holder's token is still held")

    refused_reuse("a reference an active registration holds")
    after = _registration(holder.account_id, mine)
    expect(
        (after.state, after.version, after.token_secret_ref) == ("active", 1, reference),
        "the holder's registration is unchanged",
    )
    store.fail_next_discard()
    ctx.notifications(ctx.revoke(holder, mine, 1), "the holder's revoke, its discard failed")
    expect(reference in _pending(), "the revoked reference waits in the pending discards")
    refused_reuse("a reference a pending discard holds")
    expect(reference in _pending(), "its pending discard is unchanged")
    expect(
        not IdempotencyRecord.objects.filter(
            actor_id=other.account_id, operation="notifications.device"
        ).exists(),
        "no record written for the refused registers",
    )
    # Under concurrency: the first registration's save holds at its commit, its handle deleted
    # and its row written; the second register is given the same reference.
    first, second = _f12_member(ctx), _f12_member(ctx)
    one, two = ctx.installation(), ctx.installation()
    first_body = ctx.device_body(one, "register", 0, token=ctx.push_token())
    second_body = ctx.device_body(two, "register", 0, token=ctx.push_token())
    first_caller, second_caller = _f12_caller(first, one), _f12_caller(second, two)
    given: list[str] = []

    def reused() -> Any:
        given.append(token_store().issued[-1])
        store.reuse_next_put(TokenReference(given[0]))
        return _adapter().device(second_caller, second_body)

    result, saved = _held_against(
        lambda hold: _adapter().device(first_caller, first_body, probe=hold),
        reused,
        "the second register's handle",
    )
    expect(saved is not None and saved.outcome == "applied", "the first registration's save")
    expect(
        result is not None
        and (result.outcome, result.reason) == ("refused", "token_store_refused"),
        f"the second register: the store's refusal ({getattr(result, 'outcome', None)})",
    )
    held_row = _registration(first.account_id, one)
    expect(
        held_row.state == "active" and str(held_row.token_secret_ref) == given[0],
        "the first registration holds the reference",
    )
    expect(given[0] not in _pending(), "no pending discard is left: the handle's row removed")
    expect(_token_of(given[0]) is not None, "the first registration's token is still held")
    expect(_registration(second.account_id, two) is None, "nothing saved for the second")
    return "a reused reference refused, alone (a registration's, a pending one's) and concurrently"


# -- B1-C1-7. a failure inside the transaction is known (AN1) -------------------------------------


@case("notifications.a_failure_inside_the_transaction_is_known", "D18", "AN1", "AM13")
def a_failure_inside_the_transaction(ctx: ChatContext) -> str:
    """AN1's third condition, in case 9's race (two accounts register one new installation): the
    losing command's failure, the one-``active``-row constraint's ``IntegrityError``, is raised
    inside its transaction's body, so its outcome is known. It answers ``error``, served
    ``state_conflict``, and its reference is discarded at once: the store no longer holds its
    token, and no pending discard is left. The winner's reference is held, its handle consumed."""
    first, second = _f12_member(ctx), _f12_member(ctx)
    installation = ctx.installation()
    first_body = ctx.device_body(installation, "register", 0, token=ctx.push_token())
    second_body = ctx.device_body(installation, "register", 0, token=ctx.push_token())
    first_caller = _f12_caller(first, installation)
    second_caller = _f12_caller(second, installation)
    (result, won), issued = _issued_by(
        partial(
            _held_against,
            lambda hold: _adapter().device(first_caller, first_body, probe=hold),
            lambda: _adapter().device(second_caller, second_body),
            "the second account's register",
        )
    )
    expect(won is not None and won.outcome == "applied", "the first account's register")
    expect(
        result is not None
        and result.outcome == "error"
        and str(result.reason).startswith("IntegrityError"),
        f"the second: a database error inside its transaction ({getattr(result, 'outcome', None)})",
    )
    expect(_served(result) == ("state_conflict", False), "state_conflict")
    winner = str(_registration(first.account_id, installation).token_secret_ref)
    expect(len(issued) == 2 and winner in issued, "the store took both tokens")
    expect(
        _discarded_at_once([ref for ref in issued if ref != winner]) == [(True, False)],
        "the loser's reference: the store no longer holds its token, no pending discard is left",
    )
    expect(
        _token_of(winner) is not None and winner not in _pending(),
        "the winner's reference is held, its handle consumed",
    )
    return "the loser's IntegrityError, inside its transaction: known, its reference discarded"


# -- B1-12. no token in any row, log line or answer; each reference's custody (D29; AM4) ---------


@case("notifications.no_token_in_any_row_or_answer", "D29", "AM4", "DM-101 11")
def no_token_in_any_row_or_answer(ctx: ChatContext) -> str:
    """After every other F12 case: no push token the cases drew is in any row of any table (the
    database search names each ``table.column`` it finds one in, never the value), nor in any
    served answer, nor any reference or installation identifier; every ``put`` ran before its
    command's transaction (AM4); and every reference the store issued is held by exactly one
    active registration or pending discard while its token is held, and by no row once it is
    discarded. The log lines and the results JSON are the suite's scan's, which holds every token
    of the pool among the run's secrets, and the job's own check's."""
    from glow_persistence.models import DeviceRegistration

    from glow_ordering_proof.profile_cases import _found_in_database, _named

    tokens = tuple(ctx.drawn_tokens)
    expect(len(tokens) >= 10, f"the F12 cases drew their push tokens ({len(tokens)})")
    found = _found_in_database(tokens)
    expect(not found, f"no push token in any row{_named(found)}")
    store = token_store()
    references = tuple(store.issued)
    served = json.dumps(ctx.profiles.served)
    for kind, values in (
        ("a push token", tokens),
        ("a token reference", references),
        ("an installation identifier", tuple(ctx.installations)),
    ):
        expect(not any(value in served for value in values), f"{kind} in no served answer")
    expect(
        bool(store.inside_a_transaction) and not any(store.inside_a_transaction),
        "every put ran before its command's transaction",
    )
    active = set(
        DeviceRegistration.objects.filter(state="active").values_list("token_secret_ref", flat=True)
    )
    pending = _pending()
    for reference in references:
        held = (reference in active) + (reference in pending)
        expect(
            held == (0 if _token_of(reference) is None else 1),
            "each reference held exactly once while its token is, by no row once discarded",
        )
    where = set(_found_in_database(references))
    expect(
        where
        <= {
            "glow_persistence_deviceregistration.token_secret_ref",
            "glow_persistence_pendingtokendiscard.token_secret_ref",
        },
        f"a reference only in a registration or a pending discard{_named(sorted(where))}",
    )
    return (
        f"{len(tokens)} tokens in no row and no answer; {len(references)} references, each held"
        " once or discarded; every put before its transaction"
    )


# -- 16. AR-13: a publication of chat.history during a read (after every read-only case) ----


@case("ar13.history_publication_during_a_read", "AR-13", "D5", "D19")
def ar13(ctx: ChatContext) -> str:
    """A1's review's AR-13. A read and a publication of ``chat.history`` cannot cross: a
    publication waits on a read that holds the setting's pointer (observed), and the read is served
    as the setting stood; a read waits on a publication that holds it (observed), and then reads
    the new setting, so a cause just published ``hidden`` hides the conversation."""
    from glow_domain import profile_settings as ps
    from glow_domain.chat_reads import HistoryRequest, ReadProbe
    from glow_profiles import staff

    from glow_ordering_proof.discovery_cases import _Worker
    from glow_ordering_proof.observe import observe_lock_wait

    reader, other, match = _pair(ctx)
    ctx.sent(other, match.id)
    _visibility(ctx, reader, "pause")
    expect(ctx.conversations(reader)[str(match.id)]["state"] == "read_only", "read-only first")
    request = HistoryRequest(session_of(reader), UUID(str(match.id)))

    def publication(probe: Any, **changes: str) -> Callable[[], Any]:
        content = ctx.discovery.current(ps.HISTORY)
        content.update(changes)
        return partial(
            staff.publish_setting,
            ps.HISTORY,
            content,
            staff_subject="staff:chat-proof",
            reason="SV4-proof",
            request_id=uuid4(),
            probe=probe,
        )

    # The read holds the pointer at its final check; a publication (a cause that is not this
    # conversation's) waits on it; the read is served as the setting stood.
    holding, publishing = Hold("after_locks"), Hold()
    read = _Worker(partial(route_reads().read_history, request, probe=ReadProbe(final=holding)))
    publish = _Worker(publication(publishing, restriction="hidden"))
    waited = None
    try:
        read.start()
        expect(holding.reached["after_locks"].wait(REACH_SECONDS), "the read holds the pointer")
        publish.start()
        pid = publishing.wait_pid()
        assert holding.pid is not None
        waited = observe_lock_wait(
            pid, holder_pid=holding.pid, finished=publish.ended, timeout=REACH_SECONDS
        )
    finally:
        holding.free()
        expect(read.done(HOLD_SECONDS + 30) and publish.done(HOLD_SECONDS + 30), "both finished")
    expect(waited is not None and waited.observed, "the publication waited on the read")
    expect(read.result is not None and read.result.outcome == "read", "the read was served")
    expect(publish.result is not None and publish.result.outcome == "applied", "then published")
    expect(ctx.conversations(reader)[str(match.id)]["state"] == "read_only", "still read-only")
    # The publication holds the pointer at its commit; the read waits on it, then reads it.
    held, reading = Hold("before_commit"), Hold()
    publish = _Worker(publication(held, own_pause="hidden"))
    read = _Worker(partial(route_reads().read_history, request, probe=ReadProbe(first=reading)))
    waited = None
    try:
        publish.start()
        expect(held.reached["before_commit"].wait(REACH_SECONDS), "the publication holds it")
        read.start()
        pid = reading.wait_pid()
        assert held.pid is not None
        waited = observe_lock_wait(
            pid, holder_pid=held.pid, finished=read.ended, timeout=REACH_SECONDS
        )
    finally:
        held.free()
        expect(read.done(HOLD_SECONDS + 30) and publish.done(HOLD_SECONDS + 30), "both finished")
    expect(waited is not None and waited.observed, "the read waited on the publication")
    expect(publish.result is not None and publish.result.outcome == "applied", "published")
    expect(
        read.result is not None
        and (read.result.outcome, read.result.reason) == ("refused", "conversation_hidden"),
        f"the read saw it: hidden ({read.result.outcome if read.result else None})",
    )
    _refused(ctx, ctx.history_reply(reader, match.id), 404, "not_found", "hidden through the route")
    expect(str(match.id) not in ctx.conversations(reader), "and not listed")
    return "each waited on the other; the read served as it stood, then saw the new setting"


# -- 17. each D5 cause hidden once the setting says so (after AR-13) -----------------------------


@case("d5.each_cause_hidden", "D5", "D9", "OD-60 H")
def each_cause_hidden(ctx: ChatContext) -> str:
    """With each cause published ``hidden`` in ``chat.history`` (in turn, each staying hidden),
    every conversation with that cause is hidden on every read: the history, the cursor and the
    matched person's page (AC3-A) are ``not_found`` and the list leaves it out, with one code for
    every cause; a conversation with no cause is still served ``open``, and its page is given."""
    from glow_domain import profile_settings as ps

    key = {
        "own_pause": "own_pause",
        "other_pause": "other_pause",
        "own_incomplete": "own_pause",
        "other_incomplete": "other_pause",
        "own_restriction": "restriction",
        "other_restriction": "restriction",
        "other_suspension": "suspension",
        "own_withdrawal": "withdrawn_consent",
        "other_withdrawal": "withdrawn_consent",
        "own_withdrawal_alone": "withdrawn_consent",
        "other_withdrawal_alone": "withdrawn_consent",
    }
    bodies = set()
    for name, apply in _cause_writers(ctx):
        cause = key[name]
        if ctx.discovery.current(ps.HISTORY)[cause] != "hidden":
            _publish_history(ctx, **{cause: "hidden"})
        reader, other, match = _pair(ctx)
        theirs = ctx.sent(other, match.id)
        apply(reader, other)
        history = ctx.history_reply(reader, match.id)
        cursor = ctx.cursor_reply(reader, match.id, theirs)
        _refused(ctx, history, 404, "not_found", f"{name}: the history is hidden")
        _refused(ctx, cursor, 404, "not_found", f"{name}: the cursor is hidden")
        expect(str(match.id) not in ctx.conversations(reader), f"{name}: not listed")
        person = ctx.person_reply(reader, match.id)
        _refused(ctx, person, 404, "not_found", f"{name}: the person's page is hidden")
        bodies.add(_error_body(history))
        bodies.add(_error_body(cursor))
        bodies.add(_error_body(person))
    expect(len(bodies) == 1, "one code for every hidden cause")
    one, two, match = _pair(ctx)
    ctx.sent(two, match.id)
    expect(ctx.conversations(one)[str(match.id)]["state"] == "open", "no cause: served open")
    expect(ctx.person(one, match.id)["profile_id"], "and the other person's page is given")
    return f"{len(key)} causes hidden by the setting, one code; no cause still open"


# -- 18. a conversation's reads with a session ended in their locks (last) -------------------------


@case("reads.session_ended_in_locks_answers_as_hidden", "D8", "D5", "AK1", "AK2")
def reads_session_ended(ctx: ChatContext) -> str:
    """The history read, the read cursor and, since AC3-A, the matched person's page, each with a
    valid session and with a session ended once they hold their locks, answer the same
    under a cause published ``hidden`` (the other's
    pause) as under an unmatch: ``not_found``, one body (DM-99's AK1). The read rule checks the
    match before the session and the causes after it, so the session's refusal must not be
    ``unauthenticated`` there. It runs last, after ``d5.each_cause_hidden``, which the pinned plan
    keeps before it and which leaves every cause published ``hidden``, the other member's own pause
    among them, which its last check reads (the paused member lists the conversation no more). Its
    own publication below then changes nothing; run without that case before it, the case would
    fail at that check, since that publication hides the reader's cause only (A2-C1's delta review,
    F4)."""
    from glow_domain import profile_settings as ps

    if ctx.discovery.current(ps.HISTORY)["other_pause"] != "hidden":
        _publish_history(ctx, other_pause="hidden")
    bodies: set[str] = set()
    checked = 0
    for route in ("history", "cursor", "person"):
        for cause in ("the other's pause, hidden", "an unmatch"):
            reader, other, match = _pair(ctx)
            theirs = ctx.sent(other, match.id)
            if cause == "an unmatch":
                _unmatch(ctx, other, match)
            else:
                _visibility(ctx, other, "pause")
            routes: dict[str, Callable[[], Reply]] = {
                "history": partial(ctx.history_reply, reader, match.id),
                "cursor": partial(ctx.cursor_reply, reader, match.id, theirs),
                "person": partial(ctx.person_reply, reader, match.id),
            }
            call = routes[route]
            what = f"{route}, {cause}"
            for name, reply in (
                ("a valid session", call()),
                ("a session ended in its locks", _ended_in_locks(ctx, reader, call, what)),
            ):
                _refused(ctx, reply, 404, "not_found", f"{what}: {name}")
                bodies.add(_error_body(reply))
                checked += 1
            expect(str(match.id) not in ctx.conversations(other), f"{what}: not listed")
    expect(len(bodies) == 1, f"one body for both causes and both sessions ({len(bodies)})")
    return f"{checked} reads (history, cursor, person): hidden and unmatched alike, ended too"


# -- the run ------------------------------------------------------------------------------------


def run_case(ctx: ChatContext, entry: Case) -> tuple[bool, str]:
    """One case, isolated as the discovery suite's are (``discovery_cases.run_case``'s steps), and
    begun on a connection that works: this suite's outlives a case (``chat_settings``), and SV5 B's
    cases drop it."""
    from django.core.cache import cache
    from glow_server.connections import usable_connection

    usable_connection()
    cache.clear()
    profiles = ctx.profiles
    profiles.identity.case_id = entry.case_id
    profiles.watch_store()
    ctx.discovery.hide_everyone()
    try:
        outcome = True, entry.run(ctx)
    except CaseFailed as failed:
        outcome = False, f"FAILED: {failed}"
    except BaseException as exc:  # noqa: BLE001 - recorded by type only; never a value
        outcome = False, f"ERROR: {type(exc).__name__}"
    try:
        usable_connection()
        profiles.hold_media()
        ctx.hold_provider_ids()
    except BaseException as exc:  # noqa: BLE001 - recorded by type only; never a value
        return False, f"ERROR: the value ledger's held values: {type(exc).__name__}"
    return outcome


def plan() -> tuple[str, ...]:
    return tuple(entry.case_id for entry in CASES)
