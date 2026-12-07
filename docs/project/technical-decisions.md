# Technical decision index
2026-12-07 ICT. Detailed rationale belongs in linked ADR/design/research; avoid duplication.

| Decision | Status | Source |
|---|---|---|
| Asset-specific Stellar collateral receipts; external capital | OWNER APPROVED | [001](../decisions/001-collateral-representation.md), [002](../decisions/002-receipt-token-granularity.md) |
| Zero Partnership Dependency and isolated fixture | OWNER APPROVED | [003](../decisions/003-zero-partnership-dependency.md) |
| Stocks/ETFs, mock TEST-AAPL 18 decimals | OWNER APPROVED | [004](../decisions/004-mvp-collateral-category.md) |
| Sepolia/Stellar Axelar GMP | OWNER APPROVED for MVP validation; testnet delivery verified | [005](../decisions/005-source-chain-messaging.md), [evidence](../validation/phase0-final.md) |
| Custom SEP-41 vs SAC; receipt decimals; exact normalization/backing; libraries | PROPOSED / delegated research pending | [Phase 1](../design/phase1-collateral.md), [receipt research](../research/receipt-token-technical-design.md) |
| Wire schema, state machine, TTL, auth and recovery | PROPOSED / delegated engineering pending | [Phase 1](../design/phase1-collateral.md) |
| Testnet lending protocol, oracle and liquidation adapter | Research candidates only | [lending research](../research/lending-pool-integration.md) |

For future delegated decisions record date, alternatives, choice, rationale, pinned sources, E2E compatibility, risks, acceptance tests and implementation/verification status. Material owner decisions go to backlog, not this table as accepted.
