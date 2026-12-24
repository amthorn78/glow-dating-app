"""The worker's chart stand-in for development and test (SV5 C2; its brief's D12): a sample behind
``provider_contracts.ChartResolver``, whose shape does not change. It reaches no network, computes
no chart and says nothing about HDE.

**Its rule.** It resolves any birth input that has a time, known or approximate, with or without a
time zone, and answers ``ambiguous`` without one. ``provider_fixtures.FixtureChartResolver`` stays
as it is: it answers ``ambiguous`` for every input with no time zone, and nothing in Glow gives one
(the app always sends ``null``), so with it no profile would ever become visible.

**What it answers with.** The engine reference and the two engine versions are plainly synthetic,
differ by account and are worked out from the account's identifier alone, by a digest. They hold
nothing of the birth details. The same key with the same input gives the same answer; the same key
with another input is refused, as the port says (``idempotency_conflict``).
"""

from __future__ import annotations

import hashlib
import threading

from .compatibility import FixtureProvenance
from .identity import (
    AccountId,
    ChartMapping,
    ChartMappingState,
    EngineChartReference,
    require_nonblank,
)
from .provider_contracts import (
    BirthInput,
    ChartResolution,
    ChartResolutionState,
    ExpectedProviderFailure,
    FailureCode,
)
from .provider_fixtures import require_fixture_environment


def _tag(account_id: AccountId) -> str:
    return hashlib.sha256(f"synthetic-chart:{account_id.value}".encode()).hexdigest()[:16]


class FixtureSyntheticChartResolver:
    """Its ledger lives in this object's memory only: another process answers a key anew, and the
    same, since every answer is worked out from the input and the account."""

    def __init__(self, environment: str) -> None:
        require_fixture_environment(environment)
        self.environment = environment
        self._ledger: dict[str, tuple[BirthInput, ChartResolution]] = {}
        self._lock = threading.Lock()

    def resolve(
        self, birth_input: BirthInput, current_input_version: str, idempotency_key: str
    ) -> ChartResolution:
        require_fixture_environment(self.environment)
        if not isinstance(birth_input, BirthInput):
            raise TypeError("Resolver requires typed private birth input.")
        require_nonblank(current_input_version, "current_input_version")
        require_nonblank(idempotency_key, "idempotency_key")
        # The caller's current facts come before a replay, as the port asks.
        if birth_input.input_version != current_input_version:
            return self._answer(birth_input, ChartResolutionState.STALE)
        if not birth_input.consent_granted:
            return self._answer(birth_input, ChartResolutionState.CONSENT_REQUIRED)
        with self._lock:
            prior = self._ledger.get(idempotency_key)
            if prior is not None:
                if prior[0] != birth_input:
                    raise ExpectedProviderFailure(FailureCode.IDEMPOTENCY_CONFLICT)
                return prior[1]
            answer = self._answer(
                birth_input,
                ChartResolutionState.AMBIGUOUS
                if birth_input.local_time is None
                else ChartResolutionState.RESOLVED,
            )
            self._ledger[idempotency_key] = (birth_input, answer)
            return answer

    @staticmethod
    def _answer(birth_input: BirthInput, state: ChartResolutionState) -> ChartResolution:
        account_id, version = birth_input.account_id, birth_input.input_version
        tag = _tag(account_id)
        mapping = None
        if state is ChartResolutionState.RESOLVED:
            mapping = ChartMapping(
                account_id,
                ChartMappingState.RESOLVED,
                EngineChartReference(f"synthetic:engine-reference:{tag}"),
                version,
                f"synthetic:mapping:{tag}:{version}",
            )
        return ChartResolution(
            account_id,
            version,
            state,
            FixtureProvenance(
                fixture_set_version="synthetic-chart-1",
                adapter_version="synthetic:chart-adapter-1",
                simulated_engine_version=f"synthetic:engine-version:{tag}",
                simulated_engine_contract_version=f"synthetic:contract-version:{tag}",
            ),
            mapping,
        )
