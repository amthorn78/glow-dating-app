"""Value-free background diagnostics. The slices do not import the API package."""

from datetime import timedelta

from glow_api.telemetry import Event, emit_event


def warning(code: str, *, lane: str) -> None:
    emit_event(Event.WORKER_WARNING, component="worker", lane=lane, error_code=code)


def retry(lane: str, attempts: int, delay: timedelta) -> None:
    emit_event(
        Event.WORKER_RETRY,
        component="worker",
        lane=lane,
        outcome="retry",
        attempt=attempts,
        delay_ms=int(delay.total_seconds() * 1000),
    )
