# E2E master plan

> Owner decision D08 / AUD04 (2026-12-08 ICT): the required hackathon demo is the healthy V3.c lifecycle (lock TEST-USTRY, authenticated mint, supply, borrow TUSD using actual D05 Reflector-derived prices, repay, withdraw, holder redemption and finalized source release/reconciliation). Liquidation V4.c, including AUD03 residual borrower exit, and recovery/failure cases remain required for full technical E2E validation but are not required live demo/submission flows. Do not condition healthy-demo readiness on a queued/matured reserve change, funded maker, liquidation occurrence or the one-week timelock. No synthetic price substitution or weakening of upstream guards; keep the existing liquidation actor model, source-reviewed design and separate validation plan. Defer the liquidation lane to a separately scheduled authorized validation window if necessary. Report actual achieved evidence and outstanding technical cases explicitly; a healthy demo alone is not full E2E validation or production readiness. D06 design-only boundary and D02 publication approval remain binding. This is an owner scope decision, not a claim about organizer eligibility.

## Stage separation (owner clarification)

1. DESIGN: final architecture/specification, compatibility/security source review and implementation/acceptance plans. 2. IMPLEMENTATION: separately authorized code, compile, local/unsigned simulations, deployment preflight, actual IDs and fees, and Testnet deployment. 3. E2E VALIDATION: execute normal/liquidation/failure paths and reconcile actual evidence. No automatic transition. B06 runtime checks are in stage 2/3, not stage 1.
2026-12-07 ICT. Execution policy: [autonomous R&D](autonomous-rd.md). Current checkpoint: [progress](progress.md).

## Active stage: continuous full-system research and design
[Mandatory E2E design protocol](e2e-design-gate.md) passed under D06. The [final design review](../design/e2e-verification.md#d06-final-design-gate-review) closes stage 1. The phase table below describes future implementation milestones, not the current execution sequence. Research all domains now, synthesize, design and validate the entire MVP in one continuous run; refine with supplemental research. Skip owner-blocked tasks and continue independent work. Stop only on complete design, all remaining tasks blocked, or actual limits. Product implementation requires gate PASS and a separate explicit owner execution request.

## Future implementation milestones

| Phase | Dependency | Acceptance evidence |
|---|---|---|
| 0 Connectivity | existing endpoints | Both live directions, planned security checks, [actual fees/latency evidence](../validation/phase0-receipts.md) — verified for original round trip |
| 1 Collateral | ADR 005 implementation gate; delegated technical review; applicable owner decisions | Exact spec, tested ERC-20/vault/receipt/controller, invariant/security tests, actual lock/mint/transfer/partial burn/release, reconciliation and recovery |
| 2 Lending | Phase 1 receipt compatibility; verified oracle interface and test price setup before reserve listing/borrow; research can start now | Existing protocol chosen via documented comparison; genuine testnet supply/borrow/repay/withdraw, recorded balances/transactions |
| 3 Oracle/liquidation | Phase 2 protocol semantics; oracle interface/setup is a prerequisite of Phase 2, not deferred | Explicit pricing/freshness, actual protocol liquidation with test maker, receipt redemption and debt/collateral reconciliation |
| 4 Infrastructure | stable contract/event APIs | Minimal indexer/API/SDK as justified, durable transaction tracking, safe recovery and reconciliation; no mint authority |
| 5 Application | stable APIs and protocol integration | Wallets, lock/mint, supply/borrow, repay/withdraw, redeem, actual status/errors; no fake success |
| 6 E2E/demo | prior implemented flows | Required healthy hackathon demo; separate full technical acceptance of normal, liquidation and recovery/failure lifecycles, reproducible setup, license/eligibility review and honest evidence |

Parallelize research into receipt standards, lender interfaces, pricing and liquidation now. During the active design run, prefer dependency-ready research/design only; no premature production architecture or custom lending pool. Each work package needs acceptance criteria, evidence, commit and progress update. Production launch is separate and unapproved.

Phase numbers describe milestones, not a rigid serial schedule. Research and prerequisite oracle work run ahead of lending where required. Keep PoC build/deployment paths independent from new product contracts; add separate product CI and reproducible dependency locks before product deployment.
