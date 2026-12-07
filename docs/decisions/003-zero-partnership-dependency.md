# ADR 003 — Zero Partnership Dependency

Date: 2026-12-06
Status: Accepted (hackathon delivery principle and test-only fixture exception)

## Decision
The required hackathon MVP must not depend on receiving approval or a response from an external partner, externally controlled asset listing, restricted API credentials, real market maker participation, or commercial capital. Prefer public testnet infrastructure and licensed open-source protocol contracts/SDKs. Team-controlled test actors and permitted self-deployments of existing protocol contracts are allowed.

## Scope boundary
An isolated team-configured testnet lending pool using an existing external protocol's implementation, funded with test tokens, is an integration fixture only. It is not a MultiLar lending product and does not establish access to existing production liquidity. A funded demo maker may directly sign liquidation transactions and redeem the receipt without Octarine API or RFQ. Subsequent ADRs 006/007 select independent unmodified Blend v2 and a direct team-funded test maker; feasibility and execution remain unverified. No external permission may be bypassed.

## Rationale
Avoid making hackathon delivery contingent on partner onboarding. Demonstrate MultiLar's actual cross-chain collateral lifecycle and integration interfaces while preserving the approved production capital and receipt-token decisions in ADR 001 and 002.

## Acceptance and evidence
- Required intended demo: lock, authenticated verification and mint, collateral supply and borrow, repay/withdraw/redeem, and a separate liquidation/redeem path. Record actual testnet transaction IDs, network, contract addresses and balances when executed.
- Distinguish real protocol execution from team-controlled fixtures, mock assets, mock pricing, relayers, simulated counterparties and unimplemented routes. A simulated cross-chain message is not proof of trustless cross-chain verification. A mock lender is not proof of lending protocol integration.
- Check public access, network/token compatibility, licensing/attribution and hackathon rules. If a public dependency fails, record the blocker and clearly label any fallback; never claim a failed integration passed.
- No mainnet deployment, real funds, partner claims or restricted access without separate authorization.

## Production gates (unchanged)
Existing external lending capital, approved collateral listing, adequate pricing, enforceable issuer-compatible redemption, funded liquidation/exit capacity, security verification and necessary service/partner permissions. Octarine RFQ, maker network and external flash liquidity are optional candidates, not commitments.

## Open decisions
MVP collateral category subsequently selected in [ADR 004](004-mvp-collateral-category.md); exact source chain and production asset, token standard and backing ratio, messaging provider/trust model, oracle, demo protocol and pool deployment, liquidation execution path, stack, and detailed scope remain open. No code or integration test has been completed by this decision.
