# ADR 006 — Self-contained Blend v2 testnet fixture

> **D06 applicability:** This document specifies the design and future execution requirements; any deployment, signing, simulation, measured fee, live auth trace or actual address requirement is implementation/validation only. The [design gate](../project/e2e-design-gate.md) and [registry](../project/e2e-gap-worklist.md) govern current work. TEST-USTRY/mlUSTRY is selected; earlier AAPL examples are historical unless explicitly retained as generic wire vectors.
Date: 2026-12-07 ICT
Status: OWNER APPROVED — route selection only; feasibility and deployment unverified.

## Decision
The owner explicitly selected Option B: deploy an independent testnet fixture using unmodified upstream Blend v2 contracts and compatible Comet infrastructure, with team-issued valueless test BLND and test stablecoin assets, an oracle for the testnet fixture (external pricing under subsequent ADR 011; synthetic feed only for isolated deterministic tests), and team-funded test-only lender/backstop/liquidator roles. Do not depend on inventory or listing approval in the published Blend deployment. Option A (published Factory/Backstop/Comet with externally issued test tokens) is historical comparison, not an automatic fallback.

## Scope and rationale
This is the test-only exception in ADR 003, not a new MultiLar lending protocol, production pool, partnership or claim of access to existing lending liquidity. Preserve upstream lending, liquidation and backstop rules; no threshold bypass or unauthorized assets. Use distinct mock asset identities and labels, not representations of real BLND or USDC. Production external-capital requirements remain unchanged.

## Evidence and remaining conditions
See [credit fixture design](../design/e2e-credit-fixture.md) for pinned sources, prior artifact hashes and initializer review. The public Comet threshold estimate is not a budget for the independent fixture. Derive its own LP allocation and integer threshold from actual upstream rules; trace every artifact to source/license, specify exact initialization, reserve and oracle configuration, symbolic roles, address binding rules, test gas methodology and separate lender/maker/backstop budgets. Verify permissions, reproducibility and hackathon eligibility. B06 remains open until critical feasibility is established. If the chosen route fails, document evidence and alternatives rather than silently changing the owner-selected route.

## Execution boundary
RESEARCH_AND_DESIGN_ONLY remains active. This approval is not permission to deploy, sign, fund, implement product code or publish a repository. D01 is delegated restricted ordinary burn; RD11 pinned source-level compatibility is DONE; product runtime acceptance remains pending. D02 is publication-only. RD12.b design specification is READY; B06 runtime verification is deferred under D06. Continue independent design tasks under the E2E protocol; implementation requires gate PASS and a separate explicit execution request.
