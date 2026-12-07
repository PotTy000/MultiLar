# ADR 014 — Read-only cross-chain indexer and reconciliation

> **D06 applicability:** Active stage is research and system design only. Actual execution, signing, simulation, measured fees and deployment evidence described here are future implementation/validation requirements, not current design prerequisites. See [canonical design gate](../project/e2e-design-gate.md) and [live task registry](../project/e2e-gap-worklist.md).
Date: 2026-12-07 ICT
Status: OWNER APPROVED — architecture and detailed projection design specified; runtime unverified.

## Decision
The owner selected Option B: a continuously supervised backend indexer observing Ethereum Sepolia, Stellar Testnet and relevant Axelar transport evidence, with PostgreSQL persistence and a read-only application API. Frontend RPC reads and transaction simulations remain necessary for signing and current on-chain state; frontend-only polling is not the primary durable tracking mechanism.

## Security and accounting boundaries
Finalized on-chain state and authenticated contract execution are authoritative for asset rights. The database is a derived projection, not custody authority. The indexer holds no asset or signing keys and cannot mint, burn, release, cancel or refund. Isolate any separately authorized gas sponsorship worker under ADR 010 and the separately scoped D05 Testnet-only Oracle Relayer under ADR 011. Neither extends indexer authority; price publisher cannot control asset rights. Never compensate for a discrepancy by issuing or transferring assets. Track immutable bridge domain, network/contract identities, verified anchors and operation identity (domain, kind, nonce), without standalone epoch/UUID, exact integer quantities, canonical event evidence and causal dependencies. Reconcile L = S + M + R + C + Q as defined in the architecture and ADR 009 only over causally aligned finalized evidence; C = 0 under the delegated restricted-burn baseline; residual claims are not selected. Pending cross-chain effects are not inherently discrepancies.

## Operational constraints
Persist checkpoints atomically with idempotent event ingestion; tolerate duplicates, out-of-order observations, restarts and tentative EVM reorgs. Never interpret missing events, expired RPC history, archived state or an unavailable provider as proof that an operation did not occur. Fail closed on conflicting evidence or incomplete history, expose freshness and uncertainty, and alert operators without changing asset rights. Cancellation eligibility is distinct from destination cancellation and finalized refund. Keep the original operation and linked transport attempts under recovery; no replacement lock nonce or unilateral timeout refund.

## Remaining engineering
G08 completed design specifies exact reconciliation transitions, finalized snapshot alignment, checkpoint/backfill and recovery rules; G09 completed design specifies PostgreSQL schema/constraints and API contracts; G10/G11/G12 cover UX, hosting, operational alerts and restart/reorg/history-gap/cancellation acceptance tests. Existing design in e2e-operations.md is the baseline, not proof of a functioning indexer. Backend/API/framework choices beyond the existing baseline remain delegated routine technical decisions.

RESEARCH_AND_DESIGN_ONLY; design gate PASS under D06. No product implementation, deployment, signing or transactions authorized. D01 is delegated; RD11 pinned source-level compatibility is DONE; product runtime acceptance and B06 verification are deferred to implementation/validation under D06. D02 is publication-only.

AUD02: the operation projection stores one evidence-derived lifecycle status and a non-null canonical enum array of independent diagnostic overlays, returned as `overlays` by the API. See [operations](../design/e2e-operations.md#operation-status-and-overlays-aud02). No new signing or custody authority.
