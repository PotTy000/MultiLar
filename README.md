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
- Vision: make Stellar a credit hub for cross-chain tokenized assets.

## Intended workflow

1. Lock an eligible RWA token in a vault on its source chain.
2. Verify the collateral and its value on Stellar.
3. Mint a receipt token only after authenticated, finalized collateral lock verification; supply the receipt to an external lending pool that has approved it as collateral.
4. Borrow stablecoins from the existing partner pool, subject to its liquidity and risk limits.
5. Monitor collateral health and loan obligations.
6. On repayment, withdraw the receipt from the pool and burn it to request authenticated collateral release. On liquidation, the entitled holder obtains an enforceable receipt claim and can redeem or liquidate source-chain collateral; settlement follows partner-specific debt and liquidation accounting.

## Proposed system boundaries

Remote collateral vault, cross-chain verification, receipt-token contract, lending adapter, risk engine, and liquidation orchestration. External lending protocols supply capital and account for debt and interest under their own rules. The receipt-token approach is approved; its token standard, backing invariant, redemption, transfer restrictions, pricing, and liquidation design remain open. Pool listing and compatibility are not verified. Existing bridges/messaging, oracles and DEX aggregators should be evaluated for integration rather than rebuilt unnecessarily. Reflector and Passkey Kit / smart wallets are candidates for the hackathon ecosystem-tool bonus; support and feasibility remain to be validated.

## Status

Product discovery and system design. No implementation, supported production assets, integrations, or mainnet deployment are claimed. MVP scope, source chain, collateral eligibility, messaging, oracle coverage, liquidation execution, partner pool selection, receipt-token specification, collateral listing and technology stack remain open decisions. Cross-chain RWA lending already has adjacent competitors; novelty of the full workflow has not been conclusively verified.

See [AGENTS.md](AGENTS.md) for collaboration rules.
