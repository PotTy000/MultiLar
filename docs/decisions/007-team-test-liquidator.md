# ADR 007 — Team-operated testnet liquidator

> Owner decision D08 / AUD04 (2026-12-08 ICT): the required hackathon demo is the healthy V3.c lifecycle (lock TEST-USTRY, authenticated mint, supply, borrow TUSD using actual D05 Reflector-derived prices, repay, withdraw, holder redemption and finalized source release/reconciliation). Liquidation V4.c, including AUD03 residual borrower exit, and recovery/failure cases remain required for full technical E2E validation but are not required live demo/submission flows. Do not condition healthy-demo readiness on a queued/matured reserve change, funded maker, liquidation occurrence or the one-week timelock. No synthetic price substitution or weakening of upstream guards; keep the existing liquidation actor model, source-reviewed design and separate validation plan. Defer the liquidation lane to a separately scheduled authorized validation window if necessary. Report actual achieved evidence and outstanding technical cases explicitly; a healthy demo alone is not full E2E validation or production readiness. D06 design-only boundary and D02 publication approval remain binding. This is an owner scope decision, not a claim about organizer eligibility.

> **D06 applicability:** Active stage is research and system design only. Actual execution, signing, simulation, measured fees and deployment evidence described here are future implementation/validation requirements, not current design prerequisites. See [canonical design gate](../project/e2e-design-gate.md) and [live task registry](../project/e2e-gap-worklist.md).
Date: 2026-12-07 ICT
Status: OWNER APPROVED — actor and funding model; execution unverified.

## Decision
The owner selected liquidation Option B: a separate team-controlled testnet liquidator wallet funded with the mock stablecoin issued for the independent Blend v2 fixture (ADR 006). Use genuine unmodified Blend liquidation auctions, assume and repay the applicable debt, withdraw only legitimately acquired receipt collateral, then redeem it through MultiLar's authenticated cross-chain route. No external market maker, Octarine integration, flash loan or partnership is required for the MVP.

## Boundaries
This is a test-only actor, not a production liquidation service, guaranteed liquidation capacity or real capital commitment. Keep lender liquidity, backstop inventory, maker repayment funds and native gas budgets separate. The liquidator receives no privileged mint, release, oracle or pool administration authority. No bypass of protocol health, auction or authorization rules. Production liquidation capacity and economics remain separate unresolved gates.

## Remaining engineering
G02 design (DONE in registry) derives exact auction eligibility, partial/full fill amounts, debt accrual and rounding, maker budget, combined versus sequential settlement, failure recovery and acceptance cases from pinned upstream code. Verify actual testnet fill, repayment, wallet receipt balance, redemption and source release when separately authorized. Actor selection alone does not close G02 or B06.

## Execution boundary
RESEARCH_AND_DESIGN_ONLY remains active. No signing, funding, deployment or product implementation is authorized by this decision. D01 is delegated; RD11 pinned source-level compatibility is DONE; product runtime acceptance remains pending. D02 is publication-only.
