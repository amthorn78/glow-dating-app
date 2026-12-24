"""One foreground consumer of the composed server's outbox (SV5 D11-D13)."""

from __future__ import annotations

import threading
import time
from collections.abc import Callable
from datetime import timedelta
from functools import partial
from typing import Any
from uuid import UUID

from django.conf import settings
from django.db import DatabaseError, InterfaceError, OperationalError, connection
from django.db.models import F
from django.db.models.functions import Now
from django.utils import timezone
from django.utils.module_loading import import_string

from glow_chat.delivery import OutboxDelivery
from glow_domain import profile_settings as ps
from glow_notifications.delivery import NotificationDelivery
from glow_notifications.sweeps import run_sweeps
from glow_persistence.models import OutboxEvent, SettingVersion
from glow_profiles import chart, media, settings_store
from glow_server import connections, diagnostics, loader, registry
from glow_server.identity import ForeignDatabase
from glow_server.retention import run_retention

# Provisional. Bound chat latency when idle, and leave room for the other lanes when busy.
# Cheap, one-statement settlement can empty a larger page. Costlier photo calls
# get a smaller budget per step. Give an event a minute to run before state recovery.
SETTLEMENTS = 100
PHOTO_EVENTS = 5
WAKE_SECONDS = 60
PHOTO_PAGE = 5
PHOTO_AGE = timedelta(minutes=1)
PHOTO_SECONDS = 60
# The chart's own. One provider call each, so a page holds the other lanes for five of the seconds
# a call has (``CALL_SECONDS``). A minute leaves a new input to its event, and is how soon an input
# is asked about again after an outage. That asks about 300 an hour, few enough for a provider whose
# limits are not known (A01).
CHART_PAGE = 5
CHART_AGE = timedelta(minutes=1)
CHART_SECONDS = 60
PHOTO_STEPS: dict[str, Callable[[UUID], Any]] = {
    "review": media.review,
    "check": media.run_check,
    "purge": media.request_purge,
    "recheck": media.recheck,
}
IDLE_SECONDS = 1
DELIVERIES = 10
# Expiry and discard catch-up within a minute. Storage reclamation can wait an hour.
SWEEP_SECONDS = 60
RETENTION_SECONDS = 3600


def chat_wait(attempts: int) -> timedelta:
    """Four waits span 450 seconds. A restart reads the same deadline from the row."""
    return timedelta(seconds=30 * 2 ** min(3, max(0, attempts - 1)))


class StopFlag:
    """A stop a signal's handler can ask for: nothing here takes a lock (DM-114)."""

    asked = False

    def set(self) -> None:
        self.asked = True

    def is_set(self) -> bool:
        return self.asked

    def wait(self, seconds: float) -> None:
        time.sleep(seconds)


type Stop = threading.Event | StopFlag


class SessionLost(OperationalError):  # type: ignore[misc]
    """A step or a settlement lost its session, whether it raised or answered ``error``: its lane's
    turn ends, not the pass (DM-117). The later lanes take a new connection, and the lock, first."""


class Worker:
    """One instance per loop. Construct on its thread. The proof shares the server's samples."""

    def __init__(self, stop: Stop, pause: Callable[[float], object] | None = None):
        self.stop = stop
        self.pause = pause or stop.wait
        self.due: dict[str, float] = {}
        self.chat: OutboxDelivery | None = None
        self.push: NotificationDelivery | None = None
        on = loader.process_configuration().adapters.on
        self.media = "media" in on
        self.charts = "compatibility" in on
        self.unknown = False
        self.recheck_due = False
        # Only this process's memory, so a restart begins again: where each state sweep's next page
        # begins; each lane's failed wakes, with the time of the next try; and the lanes whose next
        # page begins with those, since a wake that loses its session ends the page.
        self.after: dict[str, UUID | None] = {}
        self.failed: dict[str, dict[UUID, float]] = {}
        self.turned: set[str] = set()
        if "chat" in on:
            provider = import_string(settings.GLOW_CHAT_TEXT_READER)()
            if provider.name != settings.GLOW_IDENTITY_CHAT_PROVIDER:
                raise loader.ServerRefused(loader.CHAT_PROVIDER_MISMATCH)
            self.chat = OutboxDelivery(provider)
        if "push" in on:
            self.push = NotificationDelivery()

    def run(self) -> None:
        with connections.single_worker():
            while not self.stop.is_set():
                try:
                    active = self.pass_once()
                except connections.WorkerBusy:
                    active = False
                except (DatabaseError, InterfaceError):
                    diagnostics.warning("database_unavailable", lane="worker")
                    active = False
                if not active and not self.stop.is_set():
                    self.pause(IDLE_SECONDS)

    def _lane(self, name: str, work: Callable[[], bool], period: int = 0) -> bool:
        if self.stop.is_set() or (period and time.monotonic() < self.due.get(name, 0)):
            return False
        connections.usable_connection()
        try:
            return work()
        except ForeignDatabase:
            raise
        except Exception:
            diagnostics.warning("lane_failed", lane=name)
            # A statement failure belongs to this lane. Failure to reconnect ends the pass.
            connections.usable_connection()
            return False
        finally:
            if period:
                self.due[name] = time.monotonic() + period

    def _deliver(self, lane: str, take: Callable[[], Any]) -> bool:
        for _ in range(DELIVERIES):
            if self.stop.is_set():
                return False
            result = take()
            if result is None:
                return False
            if result.outcome == "error":
                # The deliverer has said it. Its count of attempts is unknown, whatever it holds.
                return False
            if result.outcome == "lost_lease":
                diagnostics.warning("lost_lease", lane=lane)
                return False
            if result.outcome == "dead_letter":
                diagnostics.warning("dead_letter", lane=lane)
            if result.outcome == "retry":
                diagnostics.retry(lane, result.attempts, chat_wait(result.attempts))
                if lane == "chat":
                    return False
        return True

    def _pending(self, lane: str) -> Any:
        return OutboxEvent.objects.filter(
            registry.selected(lane), state="pending", available_at__lte=Now()
        ).order_by("available_at", "sequence")

    @staticmethod
    def _settle(ids: list[UUID]) -> None:
        if ids:
            OutboxEvent.objects.filter(pk__in=ids, state="pending").update(
                state="delivered", delivered_at=Now(), updated_at=Now(), version=F("version") + 1
            )

    def _no_effect(self) -> bool:
        ids = list(self._pending("settle").values_list("id", flat=True)[:SETTLEMENTS])
        self._settle(ids)
        return len(ids) == SETTLEMENTS

    def _unknown(self) -> bool:
        unknown = (
            OutboxEvent.objects.filter(state__in=("pending", "leased"))
            .exclude(registry.selected())
            .exists()
        )
        if unknown and not self.unknown:
            diagnostics.warning("unknown_type", lane="registry")
        self.unknown = unknown
        return False

    def _step(self, lane: str, key: UUID) -> bool:
        connections.usable_connection()
        session = connection.connection
        result = chart.resolve_chart(key) if lane == "chart" else PHOTO_STEPS[lane](key)
        if result.reason in (media.NO_MEDIA_PORTS, chart.NO_CHART_RESOLVER):
            diagnostics.warning("provider_missing", lane=lane)
            return False
        if result.reason == "ForeignDatabase":
            raise ForeignDatabase()
        if result.outcome == "error":
            # Django has already opened a new session where a transaction lost its own.
            if connection.connection is not session or not connection.is_usable():
                raise SessionLost
            diagnostics.warning("step_failed", lane=lane)
        return True

    def _page(self, lane: str, pending: Any) -> list[Any]:
        """The lane's next wakes: those that have not failed and, in at least one of the places,
        those whose minute is over, the earliest failure first. Neither kind holds the other."""
        failed, now = self.failed.setdefault(lane, {}), time.monotonic()
        page = list(pending.exclude(pk__in=failed)[:PHOTO_EVENTS])
        due = [key for key, at in failed.items() if at <= now]
        due = due[: max(1, PHOTO_EVENTS - len(page))]
        again = sorted(pending.filter(pk__in=due), key=lambda event: due.index(event.id))
        for key in set(due) - {event.id for event in again}:
            del failed[key]  # Settled after all, or its lane's adapter is missing.
        page = page[: PHOTO_EVENTS - len(again)]
        return again + page if lane in self.turned else page + again

    def _wake(self, lane: str, event: Any) -> bool:
        """One wake's step and its settlement, or ``False`` where the lane has no adapter."""
        if lane == "policy":
            name = SettingVersion.objects.values_list("name", flat=True).get(pk=event.payload_ref)
            if name == ps.PHOTO_CHECK:
                self.recheck_due = True
        elif not self._step(lane, event.aggregate_id):
            return False
        connections.usable_connection()
        self._settle([event.id])
        return True

    def _wakes(self, lane: str) -> bool:
        """A page of wakes, each failing alone (DM-114, R7): one whose step or settlement raises is
        left out for a minute, and the later ones have their turn. The warning does not say whether
        anything was committed: a settlement can commit and its answer be lost (DM-116)."""
        pending = self._pending(lane)
        if lane == "policy" and (not self.media or media.media_ports() is None):
            # Publications unrelated to photos need no adapter. A toggle waits for its own.
            other = SettingVersion.objects.exclude(name=ps.PHOTO_CHECK).values("id")
            pending = pending.filter(payload_ref__in=other)
        events, failed = self._page(lane, pending), self.failed[lane]
        done = 0
        for event in events:
            if self.stop.is_set():
                return False
            # Taken out as it is tried, not before, and so put back behind every earlier failure.
            failed.pop(event.id, None)
            try:
                if not self._wake(lane, event):
                    return False
                done += 1
            except ForeignDatabase:
                raise
            except Exception as error:
                diagnostics.warning("step_failed", lane=lane)
                failed[event.id] = time.monotonic() + WAKE_SECONDS
                # A statement that failed belongs to its wake. A session that ended does not.
                lost = isinstance(error, SessionLost) or connection.connection is None
                if lost or not connection.is_usable():
                    self.turned ^= {lane}
                    raise SessionLost from None
        # Work done asks for another pass at once. A page of failures alone keeps the pause.
        return bool(done) and len(events) == PHOTO_EVENTS

    def _photos(self, lane: str) -> bool:
        """The photos, and the birth inputs, whose state still waits for the lane's step: a page."""
        after, limit = self.after.get(lane), PHOTO_PAGE
        if lane == "recheck":
            if not settings_store.read_unlocked(ps.PHOTO_CHECK).content["enabled"]:
                self.recheck_due = False
                return False
            # A publication wakes a page now. The periodic sweep catches the rest, including an
            # interrupted wake or undecided check. Neither asks how old the photo's row is.
            ids = media.awaiting_recheck(after=after, limit=limit)
            self.recheck_due = False
        elif lane == "chart":
            limit = CHART_PAGE
            ids = chart.awaiting_chart(after=after, before=timezone.now() - CHART_AGE, limit=limit)
        else:
            before = timezone.now() - PHOTO_AGE
            ids = media.awaiting_step(lane, after=after, before=before, limit=limit)
        for key in ids:
            if self.stop.is_set():
                return False
            self.after[lane] = UUID(key)
            if not self._step(lane, UUID(key)):
                return False
        if len(ids) < limit:
            self.after[lane] = None
        return False

    def _sweep(self) -> bool:
        run_sweeps(stopping=self.stop.is_set)
        return False

    def _retain(self) -> bool:
        run_retention(stopping=self.stop.is_set)
        return False

    def pass_once(self) -> bool:
        """Try each lane, without short circuiting. Repeat immediately for a full page."""
        connections.confirm_worker()
        active = False
        if self.chat is not None:
            take_chat = self.chat.deliver_ready
            active |= self._lane(
                "chat", lambda: self._deliver("chat", lambda: take_chat(chat_wait))
            )
        if self.push is not None:
            take_push = self.push.deliver_next
            active |= self._lane("push", lambda: self._deliver("push", take_push))
            self._lane("discard", self._sweep, SWEEP_SECONDS)
        if self.media:
            for lane in ("review", "check", "purge"):
                active |= self._lane(lane, partial(self._wakes, lane))
        if self.charts:
            active |= self._lane("chart", partial(self._wakes, "chart"))
            self._lane("chart", partial(self._photos, "chart"), CHART_SECONDS)
        active |= self._lane("policy", partial(self._wakes, "policy"))
        if self.media:
            if self.recheck_due:
                self.due.pop("recheck", None)
            for lane in PHOTO_STEPS:
                self._lane(lane, partial(self._photos, lane), PHOTO_SECONDS)
        active |= self._lane("settle", self._no_effect)
        self._lane("registry", self._unknown)
        self._lane("retention", self._retain, RETENTION_SECONDS)
        return active
