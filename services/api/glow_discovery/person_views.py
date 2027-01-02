"""A matched person's page, as its route serves it (AC3's D2), sealed until integration.

``GET api/v1/matches/<match_id>/person`` answers ``MatchedPerson`` in the ``AppResponse``
envelope, through ``person.read``. It takes its actor from SV1's ``GlowActorAuthentication`` only
(an ``active`` account with a ``valid``, unexpired session at the current epoch;
``unauthenticated``, 401, otherwise), so from the access token, which stands in a header, and from
no other header and not the path. It hands that actor's session to the read, whose rule is chat's.

A query string or a body is ``invalid_request`` (400), and another method ``invalid_request``
(405). The answer is JSON whatever ``Accept`` or a ``format`` override says, as chat's routes
answer (A2R-4). **Every refusal of the read is the history read's,** in code, status and
``retryable``: a stranger's match, an ended one, a hidden or a read-only one, one that does not
exist and a person with no card answer ``not_found`` (404) with one body, and a session missing
at its read ``unauthenticated`` (401) with its challenge. A compatibility port that raises is
``provider_unavailable`` (503, retryable). A page whose charts, settings or photos changed while it
was made is ``state_conflict`` (409, retryable). Every refusal is the contract's ``Error``, which
names a code and never a value; a refusal is logged by its internal code only. Nothing is cached
(``Cache-Control: no-store``).

The read is one of chat's own transactions and refuses any that its caller holds, so this view is
``non_atomic_requests``, as chat's are.
"""

from __future__ import annotations

import logging
from typing import Any
from uuid import UUID

from django.core.exceptions import RequestDataTooBig
from django.db import transaction
from rest_framework.exceptions import AuthenticationFailed, MethodNotAllowed, NotAuthenticated
from rest_framework.permissions import IsAuthenticated
from rest_framework.renderers import JSONRenderer
from rest_framework.response import Response
from rest_framework.views import APIView

from glow_chat.views import JsonOnlyNegotiation
from glow_discovery import person
from glow_discovery.views import _BadRequest, _no_store
from glow_identity.authentication import Actor, GlowActorAuthentication
from glow_profiles.contract import app_response, error, new_request_id
from glow_profiles.tx import INVALID_REQUEST, PROVIDER_UNAVAILABLE, STATUS, UNAUTHENTICATED

logger = logging.getLogger("glow_discovery.person_views")


class MatchedPersonView(APIView):  # type: ignore[misc]
    """AC3's D2: ``MatchedPerson`` by the match's ID, for a participant whose conversation is
    open; one refusal otherwise."""

    authentication_classes = [GlowActorAuthentication]
    permission_classes = [IsAuthenticated]
    # As chat's routes (A2R-4): JSON always, so neither ``Accept`` nor the ``format`` override is
    # answered by the framework before the route's own checks.
    content_negotiation_class = JsonOnlyNegotiation
    renderer_classes = [JSONRenderer]
    http_method_names = ["get"]

    @classmethod
    def as_view(cls, **initkwargs: Any) -> Any:
        # The read is one of chat's transactions, and refuses any that its caller holds.
        return transaction.non_atomic_requests(super().as_view(**initkwargs))

    def get(self, request: Any, match_id: UUID) -> Response:
        actor = request.auth
        if not isinstance(actor, Actor):
            raise NotAuthenticated()
        if request.META.get("QUERY_STRING"):
            raise _BadRequest()
        try:
            sent = request._request.body
        except RequestDataTooBig:
            raise _BadRequest() from None
        if sent:
            raise _BadRequest()
        result = person.read(actor.session_id, match_id)
        request_id = new_request_id()
        if result.data is not None:
            return _no_store(Response(app_response(result.data, request_id)))
        logger.info("person route refused: %s", result.reason)
        code = result.code or PROVIDER_UNAVAILABLE
        response = Response(
            error(code, request_id, retryable=result.retryable), status=STATUS.get(code, 503)
        )
        if code == UNAUTHENTICATED:
            response["WWW-Authenticate"] = "Bearer"
        return _no_store(response)

    def handle_exception(self, exc: Exception) -> Response:
        request_id = new_request_id()
        if isinstance(exc, NotAuthenticated | AuthenticationFailed):
            response = Response(error(UNAUTHENTICATED, request_id), status=401)
            response["WWW-Authenticate"] = "Bearer"
            return _no_store(response)
        if isinstance(exc, MethodNotAllowed):
            return _no_store(Response(error(INVALID_REQUEST, request_id), status=405))
        if isinstance(exc, _BadRequest):
            logger.info("person route refused: %s", INVALID_REQUEST)
            return _no_store(Response(error(INVALID_REQUEST, request_id), status=400))
        return super().handle_exception(exc)
