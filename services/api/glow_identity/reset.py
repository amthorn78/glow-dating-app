"""The password reset route's own view and input (the SV5 brief's D8; SV5 A1's exact-head review,
R1; DM-108's AU1).

**The rule.** While a password reset is pending, ``auth/password/reset`` answers an address with
no active account exactly as it answers a member's, on ``GET`` and on ``POST``, in status, body
and headers, whatever is sent, until the right code arrives. Each wrong, empty or missing code
counts, and the fourth request gets 409. Otherwise the route tells a stranger which addresses have
an account: a reset can be asked for any address, and only a member's has a code to compare.

**What allauth 65.21.1 does, on its own.**

- ``GET`` (``ResetPasswordView.get``) checks the code only when the pending reset has a user. With
  none it builds its input with no code at all, and the comparison then fails with an error, a
  500, for every key; and it counts no attempt, so no request is ever refused with 409. A member's
  wrong code answers 400 three times, and then 409.
- ``POST`` (``ResetPasswordInput.clean``) checks the new password against the password rules only
  when the pending reset has a user. So with any bad code and a password the rules refuse, a
  member's answer lists the password's faults beside the code's error, and anyone else's holds the
  code's error alone. One request tells them apart.

**What Glow's two subclasses change, and nothing else.**

- ``GlowResetPasswordView.get`` checks the code for every pending reset, with or without a user,
  and counts the attempt when it is wrong, as allauth's own ``get`` does since 65.23.2. With no
  user the expected code is empty, and no code matches an empty one.
- ``GlowResetPasswordInput.clean`` leaves the password rules out while the code has an error. With
  the right code, which only the address's owner can have, a member is still told what is wrong
  with a new password.

Everything else is allauth's: the pending reset and its limits, the rate limit on the route, the
answers themselves, and what a right code does. No fork, and no change to the pin. The view is
mounted in ``urls`` before allauth's own include, so every settings module that serves SV1's
routes serves it. ``tests/test_identity_offline.py`` pins the source of the two methods replaced
here, so an upgrade of allauth makes someone read them again; with the upgrade to 65.23.2 or
later, ``get`` goes back to allauth's (the carried entry for AC1's brief).
"""

from __future__ import annotations

from typing import Any

from allauth.headless.account import response
from allauth.headless.account.inputs import ResetPasswordInput, ResetPasswordKeyInput
from allauth.headless.account.views import ResetPasswordView
from allauth.headless.constants import Client
from allauth.headless.internal.restkit.response import ErrorResponse

KEY_HEADER = "X-Password-Reset-Key"


class GlowResetPasswordInput(ResetPasswordInput):  # type: ignore[misc]
    def clean(self) -> Any:
        if "key" in self.errors:
            # The code is wrong, empty or missing: the answer says so and nothing about the
            # password, whoever the address belongs to. allauth's own ``clean`` is passed over,
            # and its base's, which checks nothing, is called in its place.
            return super(ResetPasswordInput, self).clean()
        return super().clean()


class GlowResetPasswordView(ResetPasswordView):  # type: ignore[misc]
    input_class = GlowResetPasswordInput

    def get(self, request: Any, *args: Any, **kwargs: Any) -> Any:
        process = self.process
        if process is None:
            # No reset by code: allauth's own answer (with reset by code on, ``handle`` has
            # already answered 409 where no reset is pending).
            return super().get(request, *args, **kwargs)
        user = process.user
        # With no user there is no code to match: an empty expected code matches nothing.
        expected = process.code if user else ""
        checked = ResetPasswordKeyInput({"key": request.headers.get(KEY_HEADER, "")}, code=expected)
        if not checked.is_valid():
            process.record_invalid_attempt()
            return ErrorResponse(request, input=checked)
        process.confirm_code()
        return response.PasswordResetKeyResponse(request, user)


reset_password = GlowResetPasswordView.as_api_view(client=Client.APP)
