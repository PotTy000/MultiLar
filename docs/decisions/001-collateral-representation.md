# ADR 001 — Collateral receipt tokens

> **D06 applicability:** Active stage is research and system design only. Actual execution, signing, simulation, measured fees and deployment evidence described here are future implementation/validation requirements, not current design prerequisites. See [canonical design gate](../project/e2e-design-gate.md) and [live task registry](../project/e2e-gap-worklist.md).

Date: 2026-12-06
Status: Accepted (product direction only)

## Decision
Issue asset-backed collateral receipt tokens on Stellar against eligible RWA locked on source chains. Use existing partner lending pools rather than operating a MultiLar pool. No governance or fundraising token is implied.

## Rationale
Reduce partner integration friction compared with registry-only collateral, which requires changes to solvency and liquidation logic in examined Blend and XOXNO implementations. Receipt tokens can potentially use existing token-based collateral interfaces, subject to listing, pricing and enforceable redemption.

## Alternatives
Direct remote collateral: rejected for current direction due to partner code changes. Delegated local collateral: not selected because it requires additional capital. Both remain documented research alternatives.

## Consequences and open questions
Define receipt standard and asset granularity, authenticated mint/burn, exclusive backing, redemption rights, transfer and issuer restrictions, pricing/haircuts, liquidation and cross-chain settlement. Never release backing while an outstanding receipt claim exists. For production, the partner must approve listing, confirm existing borrow liquidity and validate liquidation compatibility. For the hackathon only, [ADR 003](003-zero-partnership-dependency.md) allows a team-configured testnet fixture using an existing lending protocol and test funds; this does not prove production capital access. No partner acceptance, on-chain test, or implementation verified. Example token names and ratios are illustrative only.

## Evidence
See [lending research](../research/lending-pool-integration.md), [tokenless alternatives](../research/tokenless-collateral-architecture.md), and [XOXNO feasibility](../research/xoxno-remote-collateral-feasibility.md).
