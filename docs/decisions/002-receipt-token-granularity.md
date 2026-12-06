# ADR 002 — Asset-specific receipt tokens

Date: 2026-12-06
Status: Accepted (product direction)

## Decision
Use asset-specific receipt tokens rather than a unified multi-asset basket receipt. Each supported collateral asset has its own receipt class on Stellar, subject to an explicit asset identity specification.

## Rationale
Independent pricing, risk limits, lending market listing, redemption and liquidation. Avoid basket-level NAV, composition and redemption allocation complexity for the MVP.

## Alternative
A unified basket token (mRWA) was not selected. It may reduce listing count but introduces basket pricing and redemption complexity.

## Open design questions
Define canonical identity including source chain, issuer and token contract/mint; whether equivalent assets can ever share a receipt class is not decided. Specify token standard, decimals, backing ratio, mint/burn, redemption, eligibility and collateral valuation. Token names are illustrative only. Choose one eligible asset for initial MVP as a recommendation, not an approved scope. No partner listing, deployment or testing verified.

Related: [ADR 001](001-collateral-representation.md).

Scope clarification: [ADR 003](003-zero-partnership-dependency.md) removes external partnership approval from the hackathon critical path without changing receipt granularity or production listing requirements.
