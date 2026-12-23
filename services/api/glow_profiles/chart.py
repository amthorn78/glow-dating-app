"""The worker's chart step (the SV5 brief's D12; DM-107; F03 ``system``).

A profile is visible only with a resolved chart (``requirements``), and this is the one place of
``services/api`` that writes one. ``resolve_chart`` takes one birth input revision through the port
``glow_domain.provider_contracts.ChartResolver``:

1. **Reads** the revision with the account row held ``FOR SHARE``, and stops unless it is one to
   ask about: the account ``active``, the revision still the account's current one and still
   ``pending``, and the onboarding consent current.
2. **Asks,** outside any transaction, under the revision's own key, so that a retry repeats the
   same call.
3. **Accepts,** in one transaction in SV2's order, the account row first: checks the same facts
   again under the locks, writes the mapping and the input's state, and ends with D9's recompute.
   If a fact no longer holds, nothing is written.

**What each answer does** (F03's system transitions). ``resolved``: the mapping and the input's
state. ``ambiguous`` and ``unsupported``: the input's state. Every other answer, an answer about
another input and an expected failure of the provider leave the input ``pending``, for the sweep
(``awaiting_chart``) to ask again. **Nothing writes** ``unavailable``: only the member leaves it, so
writing it for an outage would strand them.

**The port** comes from the factory a settings module names in ``GLOW_PROFILES_CHART_RESOLVER``, or
from a caller that passes its own. There is no default: with neither, the step refuses
(``no_chart_resolver``) before it reads anything. The one adapter is a stand-in for development and
test, and this decides nothing about HDE (OD-80).

Nothing here logs. The birth details leave the database only as the port's own input, which hides
them from its ``repr``, and no reason, event or exception of this module holds one of them, the
engine's reference or an identifier.
"""

from __future__ import annotations

from collections.abc import Callable
from datetime import datetime
from typing import Any
from uuid import UUID

from django.conf import settings as django_settings
from django.db.models import Exists, OuterRef, Subquery
from django.utils.module_loading import import_string

from glow_domain import profile_settings as ps
from glow_domain import provider_contracts as pc
from glow_domain.chat import ONBOARDING_CONSENT_PURPOSE, TransactionProbe
from glow_domain.identity import AccountId
from glow_persistence.models import BirthInput, ConsentDecision, EngineIdentity
from glow_profiles import recompute, requirements, settings_store
from glow_profiles.media import _page
from glow_profiles.tx import (
    FORBIDDEN,
    NOT_FOUND,
    PROVIDER_UNAVAILABLE,
    STATE_CONFLICT,
    Refused,
    Result,
    Tx,
    clock,
    lock_account,
    read_account_shared,
    run,
    signal,
)
from glow_server.connections import usable_connection

# The dotted path to the factory of this process's ``ChartResolver``.
CHART_RESOLVER_SETTING = "GLOW_PROFILES_CHART_RESOLVER"
NO_CHART_RESOLVER = "no_chart_resolver"
# The answers that end a pending input, and the state each leaves.
SETTLES: dict[pc.ChartResolutionState, str] = {
    pc.ChartResolutionState.RESOLVED: "resolved",
    pc.ChartResolutionState.AMBIGUOUS: "ambiguous",
    pc.ChartResolutionState.UNSUPPORTED: "unsupported",
}


def chart_resolver() -> pc.ChartResolver | None:
    """The resolver the setting's factory returns, or ``None`` when no factory is named. Read at
    each step, as ``media.media_ports`` reads its own."""
    path = getattr(django_settings, CHART_RESOLVER_SETTING, None)
    if not isinstance(path, str) or not path:
        return None
    factory: Callable[[], pc.ChartResolver | None] = import_string(path)
    return factory()


def _to_ask_about(row: Any, birth_input_id: UUID, policy_version: str) -> None:
    """Refuses a revision that is no longer one to ask about, or to accept an answer for."""
    if row is None or row.id != birth_input_id:
        raise Refused(STATE_CONFLICT, "not_the_current_revision")
    if row.state != "pending":
        raise Refused(STATE_CONFLICT, "not_pending")
    if not requirements.onboarding_current(row.account_id, policy_version):
        raise Refused(FORBIDDEN, "onboarding_consent_required")


def _port_input(row: Any) -> pc.BirthInput:
    return pc.BirthInput(
        account_id=AccountId(str(row.account_id)),
        input_version=str(row.version),
        birth_date=row.birth_date,
        local_time=row.local_time,
        time_precision=pc.TimePrecision(row.time_precision),
        place_label=row.place_label,
        timezone_name=row.timezone_name,
        timezone_provenance=row.timezone_provenance,
        consent_version=row.consent_version,
        consent_granted=True,
    )


def resolve_chart(
    birth_input_id: UUID,
    *,
    probe: TransactionProbe | None = None,
    resolver: pc.ChartResolver | None = None,
) -> Result:
    """The step for one birth input revision. ``probe`` observes the accepting transaction."""
    adapter = resolver if resolver is not None else chart_resolver()
    if adapter is None:
        return Result("refused", PROVIDER_UNAVAILABLE, NO_CHART_RESOLVER)
    found = BirthInput.objects.filter(pk=birth_input_id).values_list("account_id", flat=True)
    owner = found.first()
    if owner is None:
        return Result("refused", NOT_FOUND, "birth_input_missing")
    account_id = UUID(str(owner))
    asked: list[pc.BirthInput] = []

    def read(tx: Tx) -> Result:
        read_account_shared(tx, account_id)
        onboarding = settings_store.read_unlocked(ps.ONBOARDING_CONSENT)
        row = requirements.current_birth_input(account_id)
        _to_ask_about(row, birth_input_id, onboarding.policy_version)
        asked.append(_port_input(row))
        return Result("read")

    ready = run(read)
    if not ready.ok:
        return ready
    (entered,) = asked
    try:
        # A key of the revision's own. An exception no adapter declares is a defect: it is raised.
        answer = adapter.resolve(entered, entered.input_version, str(birth_input_id))
    except pc.ExpectedProviderFailure:
        return Result("error", PROVIDER_UNAVAILABLE, "provider_failed")
    if (
        not isinstance(answer, pc.ChartResolution)
        or answer.account_id != entered.account_id
        or answer.input_version != entered.input_version
    ):
        return Result("error", PROVIDER_UNAVAILABLE, "another_inputs_answer")
    if answer.state not in SETTLES:
        return Result("no_change", reason="left_pending")

    def accept(tx: Tx) -> Result:
        lock_account(tx, account_id)
        onboarding = settings_store.read_shared(tx, [ps.ONBOARDING_CONSENT])[ps.ONBOARDING_CONSENT]
        current = (
            BirthInput.objects.select_for_update()
            .filter(account_id=account_id)
            .order_by("-version")
            .first()
        )
        signal(tx.probe, "after_locks")
        now = clock(tx)
        _to_ask_about(current, birth_input_id, onboarding.policy_version)
        if answer.mapping is not None:
            _map(account_id, current, answer)
        current.state = SETTLES[answer.state]
        current.save(update_fields=["state", "updated_at"])
        # D9: the shared recompute (F04 ``requirements_met`` when this meets the last one).
        change = recompute.recompute(tx, account_id, now, writer=recompute.OTHER_FLOW)
        return Result("applied", detail={"state": current.state, "profile": change.after})

    # The call may have outlived the connection.
    usable_connection()
    return run(accept, probe)


def _map(account_id: UUID, revision: Any, answer: pc.ChartResolution) -> None:
    """The account's one mapping, resolved for ``revision``: made by the first answer, changed by
    a later one."""
    assert answer.mapping is not None and answer.mapping.engine_reference is not None
    mapping = EngineIdentity.objects.select_for_update().filter(account_id=account_id).first()
    if mapping is None:
        mapping = EngineIdentity(account_id=account_id)
    else:
        mapping.version += 1
    mapping.state = "resolved"
    mapping.birth_input = revision
    mapping.engine_reference = answer.mapping.engine_reference.value
    mapping.engine_version = answer.provenance.simulated_engine_version
    mapping.contract_version = answer.provenance.simulated_engine_contract_version
    mapping.adapter_version = answer.provenance.adapter_version
    mapping.save()


def awaiting_chart(*, after: UUID | None, before: datetime, limit: int) -> list[str]:
    """A worker's page, in primary-key order, of the birth inputs still ``pending`` since
    ``before``. It leaves out what the step would only refuse: an account that is not ``active``, a
    revision a later one replaced (which stays ``pending``) and an onboarding consent that is not
    current."""
    current = settings_store.read_unlocked(ps.ONBOARDING_CONSENT).policy_version
    later = BirthInput.objects.filter(
        account_id=OuterRef("account_id"), version__gt=OuterRef("version")
    )
    decision = ConsentDecision.objects.filter(
        account_id=OuterRef("account_id"), purpose=ONBOARDING_CONSENT_PURPOSE
    ).order_by("-version")
    rows = (
        BirthInput.objects.filter(~Exists(later), state="pending", account__state="active")
        .annotate(
            decided=Subquery(decision.values("state")[:1]),
            decided_policy=Subquery(decision.values("policy_version")[:1]),
        )
        .filter(decided="accepted", decided_policy=current)
    )
    return _page(rows, after, before, limit)
