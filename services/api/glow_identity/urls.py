"""SV1's URL configuration (sealed until P11): allauth's headless API for the ``app`` client,
under ``_allauth/app/v1/``, and the one Glow route. No browser client, specification or
headed allauth view is served.

SV5 A2 (its brief's D8) puts Glow's own view of the password reset route before allauth's include
(``glow_identity.reset``). Django takes the first pattern that matches, so allauth's own pattern
for that path, which the include still holds, is never reached."""

from django.urls import include, path

from glow_identity.reset import reset_password
from glow_identity.views import AccountAccessView

urlpatterns = [
    path("_allauth/app/v1/auth/password/reset", reset_password, name="glow_reset_password"),
    path("_allauth/", include("allauth.headless.urls")),
    path("api/v1/account/access", AccountAccessView.as_view(), name="glow_account_access"),
]
