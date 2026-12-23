"""A fixed JSON body for every answer no slice gives (the SV5 brief's D2; DM-107's AT13).

The app's client reads JSON. Django's own answers are HTML pages: for an address no URL names, for
a request Django refuses itself (a host it does not serve, a body too large, a malformed request)
and for an error nothing caught. The slices answer with the contract's ``Error`` already; here the
same shape is given to everything else, with no detail: a code, and nothing of the request, the
exception or the path.

- ``bad_request``, ``permission_denied``, ``not_found`` and ``server_error`` are the URL file's four
  handlers, which Django calls in place of its pages.
- ``JsonAnswersMiddleware`` stands outside every other middleware but telemetry's: any answer of
  status 400 or more that is not JSON is replaced by the fixed body for its status, whoever made it
  (an empty 400 from a library, a 405 from Django's own view class). A JSON answer is never touched,
  allauth's own errors among them, which are in allauth's shape and not the contract's.

**The codes** are the contract's (``gapp-api-v1``, ``Error``); it has none for a server's own fault,
so an uncaught error answers 500 with ``provider_unavailable``, not retryable: no repeat helps until
the server changes. ``request_id`` is new for each answer.

**A timeout or a lost connection is not that fault** (the brief's D10). Inside a slice's own
transaction the slice answers it, 503 ``provider_unavailable``, retryable. Where nothing of a slice
catches it (the read of the session, a read before the locks, allauth's own routes), it reaches
``server_error``, which gives the same answer (``database_unavailable``). A deadlock is retryable
too: 409 ``state_conflict`` from chat and F12, and that 503 elsewhere. Every command of Glow's own
slices is safe to repeat under its own key. allauth's routes have no request key, so a repeat there
may not complete.
"""

from __future__ import annotations

import sys
import uuid
from collections.abc import Callable
from typing import Any

from django.db import InterfaceError, InternalError, OperationalError
from django.http import HttpRequest, HttpResponse, JsonResponse

from glow_domain.chat_projections import DATABASE_UNAVAILABLE

CONTRACT_VERSION = "gapp-api-v1"
INVALID_REQUEST = "invalid_request"
UNAUTHENTICATED = "unauthenticated"
FORBIDDEN = "forbidden"
NOT_FOUND = "not_found"
STATE_CONFLICT = "state_conflict"
RATE_LIMITED = "rate_limited"
PROVIDER_UNAVAILABLE = "provider_unavailable"
# The code for each status an answer can have; any other 4xx is a request the server will not
# take, and any 5xx is the server's.
CODE_OF: dict[int, str] = {
    400: INVALID_REQUEST,
    401: UNAUTHENTICATED,
    403: FORBIDDEN,
    404: NOT_FOUND,
    405: INVALID_REQUEST,
    409: STATE_CONFLICT,
    429: RATE_LIMITED,
}
# The headers of a replaced answer that are kept: they say what the caller may do next, and hold
# nothing of the request.
KEPT_HEADERS = ("Allow", "WWW-Authenticate", "Retry-After")
# PostgreSQL's code for a connection it ended because its transaction was left idle. The driver
# raises it as an ``InternalError``, where every other timeout and drop is an ``OperationalError``
# or an ``InterfaceError``. Read by its code: this package installs no driver.
IDLE_IN_TRANSACTION = "25P03"


def code_of(status: int) -> str:
    if status >= 500:
        return PROVIDER_UNAVAILABLE
    return CODE_OF.get(status, INVALID_REQUEST)


def error(status: int, *, retryable: bool = False) -> JsonResponse:
    """The fixed body for a status: the contract's ``Error``, and no detail."""
    response = JsonResponse(
        {
            "contract_version": CONTRACT_VERSION,
            "request_id": str(uuid.uuid4()),
            "code": code_of(status),
            "retryable": retryable,
        },
        status=status,
    )
    response["Cache-Control"] = "no-store"
    return response


def bad_request(request: HttpRequest, exception: Any = None) -> HttpResponse:
    return error(400)


def permission_denied(request: HttpRequest, exception: Any = None) -> HttpResponse:
    return error(403)


def not_found(request: HttpRequest, exception: Any = None) -> HttpResponse:
    return error(404)


def database_unavailable(exception: BaseException | None) -> bool:
    """Whether ``exception`` is a timeout, a lost connection or a deadlock, by its type; or SV1's
    ``RevocationError`` for a step that ended in one (a sign-out, a password change), whose repeat
    completes it. ``ForeignDatabase`` is none: a repeat reaches the same other database."""
    if isinstance(exception, OperationalError | InterfaceError):
        return True
    if isinstance(exception, InternalError):
        return getattr(exception.__cause__, "sqlstate", None) == IDLE_IN_TRANSACTION
    # Imported here: it loads the models, which an installed app alone can.
    from glow_identity.revocation import RevocationError

    if not isinstance(exception, RevocationError):
        return False
    outcome, _, reason = exception.code.partition(":")
    return outcome == "deadlock" or (outcome == "error" and reason in DATABASE_UNAVAILABLE)


def server_error(request: HttpRequest) -> HttpResponse:
    # Django calls this handler while it handles the error nothing caught.
    if database_unavailable(sys.exception()):
        return error(503, retryable=True)
    return error(500)


def is_json(response: Any) -> bool:
    content_type = str(response.get("Content-Type", "")) if hasattr(response, "get") else ""
    return content_type.split(";")[0].strip().lower() == "application/json"


class JsonAnswersMiddleware:
    def __init__(self, get_response: Callable[[Any], Any]) -> None:
        self.get_response = get_response

    def __call__(self, request: Any) -> Any:
        response = self.get_response(request)
        status = getattr(response, "status_code", 500)
        if status < 400 or is_json(response):
            return response
        replaced = error(status)
        for name in KEPT_HEADERS:
            if name in response:
                replaced[name] = response[name]
        if hasattr(response, "close"):
            response.close()
        return replaced
