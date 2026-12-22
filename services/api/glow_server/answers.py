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
  (an empty 400 from a library, a 405 from Django's own view class). A JSON answer is never touched.

**The codes** are the contract's (``gapp-api-v1``, ``Error``); it has none for a server's own fault,
so an uncaught error answers 500 with ``provider_unavailable``, not retryable: no repeat helps until
the server changes. ``request_id`` is new for each answer.
"""

from __future__ import annotations

import uuid
from collections.abc import Callable
from typing import Any

from django.http import HttpRequest, HttpResponse, JsonResponse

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


def code_of(status: int) -> str:
    if status >= 500:
        return PROVIDER_UNAVAILABLE
    return CODE_OF.get(status, INVALID_REQUEST)


def error(status: int) -> JsonResponse:
    """The fixed body for a status: the contract's ``Error``, and no detail."""
    response = JsonResponse(
        {
            "contract_version": CONTRACT_VERSION,
            "request_id": str(uuid.uuid4()),
            "code": code_of(status),
            "retryable": False,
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


def server_error(request: HttpRequest) -> HttpResponse:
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
