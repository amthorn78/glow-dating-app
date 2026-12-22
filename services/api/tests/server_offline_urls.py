"""The composed server's URL file, whole, with a few views of the tests' own beside it (SV5 A2).

Each added view stands for something a real route can do, where the offline settings have no
database to do it with: read a body Django refuses, fail with an error nothing catches, or answer
with a page or an empty error of a library's own. The four handlers are the server's.
"""

from django.core.exceptions import BadRequest, PermissionDenied, SuspiciousOperation
from django.http import (
    HttpRequest,
    HttpResponse,
    HttpResponseBadRequest,
    HttpResponseNotAllowed,
    JsonResponse,
)
from django.urls import path

from glow_server.urls import handler400, handler403, handler404, handler500
from glow_server.urls import urlpatterns as server_routes

__all__ = ["handler400", "handler403", "handler404", "handler500", "urlpatterns"]

SENTINEL = "SYNTHETIC_PRIVATE_BIRTH_LOCATION_CHAT_TOKEN"


def reads_its_body(request: HttpRequest) -> HttpResponse:
    return JsonResponse({"read": len(request.body)})


def raises(request: HttpRequest) -> HttpResponse:
    raise RuntimeError(SENTINEL)


def refuses(request: HttpRequest) -> HttpResponse:
    raise PermissionDenied(SENTINEL)


def malformed(request: HttpRequest) -> HttpResponse:
    raise BadRequest(SENTINEL)


def suspicious(request: HttpRequest) -> HttpResponse:
    raise SuspiciousOperation(SENTINEL)


def a_page(request: HttpRequest) -> HttpResponse:
    return HttpResponse(f"<html><h1>{SENTINEL}</h1></html>", status=502)


def an_empty_refusal(request: HttpRequest) -> HttpResponse:
    # As allauth answers a body that is not JSON: no body, and a text/html content type.
    return HttpResponseBadRequest()


def another_method(request: HttpRequest) -> HttpResponse:
    return HttpResponseNotAllowed(["GET"])


def with_a_parameter(request: HttpRequest, value: str) -> HttpResponse:
    return JsonResponse({"ok": True})


def its_own_json_error(request: HttpRequest) -> HttpResponse:
    response = JsonResponse({"its": "own"}, status=409)
    response["X-Its-Own"] = "kept"
    return response


urlpatterns = [
    *server_routes,
    path("test/body", reads_its_body, name="test_body"),
    path("test/raises", raises, name="test_raises"),
    path("test/refuses", refuses, name="test_refuses"),
    path("test/malformed", malformed, name="test_malformed"),
    path("test/suspicious", suspicious, name="test_suspicious"),
    path("test/page", a_page, name="test_page"),
    path("test/empty", an_empty_refusal, name="test_empty"),
    path("test/method", another_method, name="test_method"),
    path("test/own", its_own_json_error, name="test_own"),
    path("test/parameter/<str:value>", with_a_parameter, name="test_parameter"),
]
