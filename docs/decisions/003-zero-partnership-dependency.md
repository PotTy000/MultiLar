# ADR 003 — Zero Partnership Dependency

> **D06 applicability:** Active stage is research and system design only. Actual execution, signing, simulation, measured fees and deployment evidence described here are future implementation/validation requirements, not current design prerequisites. See [canonical design gate](../project/e2e-design-gate.md) and [live task registry](../project/e2e-gap-worklist.md).

## Current binding Oracle exception — D05

Owner-approved D05 (2026-12-07 ICT): prioritize real Reflector Stellar Mainnet public Pulse price reads for CETES and USTRY, using a narrowly authorized MultiLar-operated price relayer to publish those observations to an isolated Stellar Testnet SEP-40 adapter for valueless mock collateral and test stablecoins only. The relayer is a trusted price publisher, not an independently verified Mainnet proof. This explicitly supersedes the independent on-chain provider-proof requirement for this test-only path; D03 remains available for signed-provider alternatives. No real fees, paid RPC/subscription, Mainnet writes, production reliance on the relayer, custody/release/admin override, or product implementation are authorized. The approved Ethereum Sepolia/Axelar route and one-asset required MVP remain unchanged; Base is a research candidate only. Qualify both assets, select one on evidence; no final ticker or live quote is verified by approval. See [qualification](../design/e2e-credit-fixture.md#mainnet-reflector-relayer-qualification). Earlier statements mandating independent Testnet verification or prohibiting any team price publisher are historical or apply outside this exact exception.

Date: 2026-12-06
Status: Accepted (hackathon delivery principle and test-only fixture exception)

## Decision
The required hackathon MVP must not depend on receiving approval or a response from an external partner, externally controlled asset listing, restricted or manually approved API credentials, real market maker participation, or commercial capital. Prefer public testnet infrastructure and licensed open-source protocol contracts/SDKs. Team-controlled test actors and permitted self-deployments of existing protocol contracts are allowed.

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

## Owner-approved oracle access exception — Option A (2026-12-07 ICT)
Owner-approved Option A (2026-12-07 ICT): a free, officially supported, self-service oracle API credential may be required solely to retrieve provider-authenticated signed price data for the testnet MVP. No manual approval, partnership, paid subscription, payment commitment, or restricted-access bypass is authorized. API access authenticates retrieval, not price authority: the designated on-chain verifier must independently authenticate the provider signature/proof and enforce exact economic reference, denomination, original timestamp, freshness, continuity and replay protections. No team price-signing authority or unsigned quote substitution. Verify actual self-service eligibility, terms, quotas, expiry, availability and network/feed coverage before selection. Keep credentials out of GitHub, logs, UI and on-chain state; use owner-controlled secure secret provisioning. Do not create accounts, acquire or expose secrets, accept new legal/payment commitments, or execute transactions without applicable authorization. If an actual credential is needed and unavailable, record the exact manual provisioning action and continue independent design; do not claim access or verification.
D03 supersedes only the blanket no-private-API-key rule for the specified signed oracle retrieval path; the separate D05 test-only trusted publisher exception above remains binding. Zero Partnership Dependency, mock-only funding, trust boundaries and every other approved constraint remain binding. The provider and asset remain unselected.
