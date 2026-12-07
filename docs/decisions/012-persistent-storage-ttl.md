# ADR 012 — Persistent security and asset state

> **D06 applicability:** Active stage is research and system design only. Actual execution, signing, simulation, measured fees and deployment evidence described here are future implementation/validation requirements, not current design prerequisites. See [canonical design gate](../project/e2e-design-gate.md) and [live task registry](../project/e2e-gap-worklist.md).
Date: 2026-12-07 ICT
Status: OWNER APPROVED — storage policy and TTL design specified; runtime validation deferred.

## Decision
The owner selected Option B: use Soroban persistent storage for critical per-key asset rights and security records, including balances, live allowances, lock terminal states (MINTED/CANCELLED), redemption records, replay markers and residual claims only if a later justified design selects them (none in the current delegated restricted-burn baseline). Fixed configuration, aggregate supply and counters may use durable instance storage where appropriate, with code/instance lifetime explicitly maintained. Temporary storage is permitted only for reconstructible, non-authoritative data whose loss cannot affect custody, rights, replay protection or settlement.

## Constraints
Persistent storage is not permanently live without TTL management. Archived state must be restored through the applicable network footprint/restore mechanism; never equate an unavailable or archived record with a never-existing record. Fail closed when required state cannot be safely read or restored. Preserve terminal cancellation and consumed-operation markers across archival and restoration; never delete them merely because a transaction is old. Preserve allowance expiry semantics independently of storage TTL. No arbitrary administrator mint, burn, refund or release; no new custody authority from a maintenance operation. Backend copies and logs are supplementary evidence, not authorization.

## Remaining engineering
G06 design (DONE in registry) defines exact keys/types, instance versus persistent allocation, lifetime targets and network bounds, bounded upkeep and sponsorship budgets, restoration-aware transaction preparation, missing/archived distinction, concurrency and safe cleanup. Coordinate G04/G07/G08/G12 for fees, deployment, recovery and tests. Verify archived MINTED/CANCELLED records, replay rejection after restoration, live balance restoration, expired allowances, unavailable state, and mint/cancel race invariants. Existing source-level baseline and historical wire tests are not proof of controller behavior. Sources: https://developers.stellar.org/docs/learn/fundamentals/contract-development/storage/state-archival and https://developers.stellar.org/docs/learn/fundamentals/contract-development/authorization (previously recorded design references; no new runtime checks in this decision).

## Execution boundary
RESEARCH_AND_DESIGN_ONLY; design gate PASS under D06. G06 detailed design is DONE in the canonical registry; runtime acceptance remains pending. D01 is delegated; RD11 pinned source-level compatibility is DONE; product runtime acceptance and B06 verification are deferred to implementation/validation under D06. D02 is publication-only. No code, signing, deployment or transactions authorized.
