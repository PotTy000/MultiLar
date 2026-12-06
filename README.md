# MultiLar

**Multi-chain Assets. Stellar Credit.**

MultiLar is a proposed cross-chain RWA collateral infrastructure built on Stellar. It aims to let users borrow stablecoins on Stellar against tokenized stocks, ETFs and bonds locked on their original supported blockchains, without selling or bridging the underlying collateral to open a loan.

## Product direction

- Category: DeFi infrastructure.
- Hackathon challenge: Build your Bridge — DeFi & Savings.
- Core product: reusable cross-chain collateral infrastructure, with a user-facing lending demo for the MVP.
- Capital model (approved): use existing lending pools on Stellar; MultiLar will not operate its own lending pool in the intended product.
- Collateral representation (approved): issue asset-backed receipt tokens on Stellar representing enforceable claims against eligible RWA locked on their source chain. These are not governance or fundraising tokens.
- Receipt granularity (approved): asset-specific receipt tokens, not a pooled multi-asset basket. Exact source-chain and issuer identity mapping remains to be specified.
- Hackathon delivery principle (approved): Zero Partnership Dependency. The MVP must be demonstrable without third-party partnership approval, private API access, or real third-party capital. See [ADR 003](docs/decisions/003-zero-partnership-dependency.md).
- MVP collateral category (approved): tokenized stocks / ETFs (Option B). Initial demo uses a clearly labelled team-issued mock Apple-stock-like asset (TEST-AAPL) and its asset-specific receipt (mlAAPL); no real equity backing or issuer integration is claimed. See [ADR 004](docs/decisions/004-mvp-collateral-category.md).
- MVP messaging route (approved for validation): Ethereum Sepolia to Stellar Testnet and back via Axelar GMP, with Solidity and Soroban Rust endpoints. Bidirectional proof of concept is a gate, not a verified integration. See [ADR 005](docs/decisions/005-source-chain-messaging.md).
- Vision: make Stellar a credit hub for cross-chain tokenized assets.

## Hackathon vs production

For the hackathon, use publicly accessible testnet infrastructure or permitted self-deployments of existing open-source lending protocol contracts. A team-configured, isolated testnet pool seeded with test funds is allowed strictly as an integration fixture, not a MultiLar lending product or evidence of access to existing commercial liquidity. A team-controlled funded demo maker may execute the liquidation path without Octarine approval; it is not a real Octarine maker. Blend is a candidate for this fixture, not a finalized partner. Public dependencies must have accessible endpoints, applicable licenses and a fallback that is clearly labelled. Mock assets, price feeds, relayers or counterparties must be disclosed; simulations alone do not establish real cross-chain or lending execution.

For production, the approved capital model remains existing external lending pools and actual external liquidity. Pool listing, oracle configuration, funded liquidation capacity, issuer eligibility and any restricted service authorization remain launch gates. No partnership, listing or production liquidity is claimed.

## Intended workflow

1. Lock an eligible RWA token in a vault on its source chain.
2. Verify the collateral and its value on Stellar.
3. Mint a receipt token only after authenticated, finalized collateral lock verification; supply the receipt to a pool using an external lending protocol, configured to accept it as collateral.
4. Borrow stablecoins from the configured testnet pool (demo) or existing partner pool (production), subject to its liquidity and risk limits.
5. Monitor collateral health and loan obligations.
6. On repayment, withdraw the receipt from the pool and burn it to request authenticated collateral release. On liquidation, the entitled holder obtains an enforceable receipt claim and can redeem or liquidate source-chain collateral; settlement follows partner-specific debt and liquidation accounting.

## Proposed system boundaries

Remote collateral vault, cross-chain verification, receipt-token contract, lending adapter, settlement-risk assessment, and liquidation orchestration (proposed; not a second lending risk engine). External lending protocols supply capital and account for debt and interest under their own rules. The receipt-token approach is approved; its token standard, backing invariant, redemption, transfer restrictions, pricing, and liquidation design remain open. Pool listing and compatibility are not verified. Existing bridges/messaging, oracles and DEX aggregators should be evaluated for integration rather than rebuilt unnecessarily. Reflector and Passkey Kit / smart wallets are candidates for the hackathon ecosystem-tool bonus; support and feasibility remain to be validated.

## Status

Product discovery and Phase 0 connectivity prototype. Endpoint source and mock test suites are added; compilation and testnet delivery are not yet verified. No collateral implementation, supported production assets, verified integrations, or mainnet deployment are claimed. Detailed MVP scope beyond the approved delivery principle, production chain/asset eligibility, messaging runtime validation, oracle coverage, liquidation execution, partner pool selection, receipt-token specification, collateral listing and technology stack remain open decisions. Cross-chain RWA lending already has adjacent competitors; novelty of the full workflow has not been conclusively verified.

See [AGENTS.md](AGENTS.md) for collaboration rules.

## Phase 0 connectivity prototype
See [implementation and test instructions](docs/validation/phase0-implementation.md). The [live bidirectional validation gate](docs/validation/axelar-ping-pong.md) remains open.
