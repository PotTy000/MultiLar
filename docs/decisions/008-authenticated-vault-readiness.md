# ADR 008 — Authenticated one-way vault readiness

> **D06 applicability:** Active stage is research and system design only. Actual execution, signing, simulation, measured fees and deployment evidence described here are future implementation/validation requirements, not current design prerequisites. See [canonical design gate](../project/e2e-design-gate.md) and [live task registry](../project/e2e-gap-worklist.md).
Date: 2026-12-07 ICT
Status: OWNER APPROVED — detailed wire specified; runtime verification deferred.

## Decision
The owner selected Option B: the Sepolia collateral vault must reject locks on chain until it receives an authenticated READY message through Axelar GMP from its exact configured Stellar controller. The controller may announce readiness only after its immutable route and dedicated receipt binding are complete and validated. Activation is one-way, per deployment domain. UI restrictions and withholding test token distribution are supplementary safeguards, not the authorization boundary.

## Constraints
Authenticate the gateway approval, source chain, source controller, domain and exact READY payload before activation. Distinguish READY from LOCK and RELEASE; it must not mint, burn, transfer backing or allocate a collateral operation nonce. No admin-only activation override, arbitrary release, upgrade or new custody powers. Duplicate messages must have no additional effect. An unready vault must reject a lock before token transfer, accounting, gas payment or messaging. Failed activation remains unready; recover the original message without bypassing approval. Do not gate an otherwise valid release on frontend or operator state.

## Alternatives and residual risk
Operational-only gating was rejected because direct contract calls can bypass the app. The authenticated route adds a bootstrap message and gas cost, but reuses the approved Axelar trust model. READY attests initial configuration, not ongoing network availability, oracle freshness, lending pool activation or future successful delivery. The app must still show separate lending and transport readiness; no unilateral timeout refunds or automatic asset rescue; subsequent ADR 009 allows authenticated cancellation of never-minted locks.

## Remaining engineering
G03 design (DONE in registry) specifies version/kind/length, domain and configuration commitments, exact controller checks, immutable state transitions, duplicate and failure semantics, gas funding and golden vectors with G04/G07. Preserve existing LOCK/RELEASE evidence; review protocol compatibility before modifying wire or contracts. Test preactivation rejection without side effects, wrong peer/domain/payload, authentic activation, duplicate readiness, rollback and postactivation lock; verify actual gateway delivery on testnet when authorized. G03 is closed at design level; R15 remains a runtime risk. The canonical [control-plane specification](../design/e2e-collateral-control.md#detailed-v1-control-plane-specification--2026-12-07-ict) governs READY.

## Execution boundary
RESEARCH_AND_DESIGN_ONLY remains active. No code implementation, deployment, signing or new transaction is authorized by this decision. D01 is delegated; RD11 pinned source-level compatibility is DONE; product runtime acceptance and B06 verification are deferred to implementation/validation under D06. D02 is publication-only.
