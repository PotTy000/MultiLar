# MultiLar

**Multi-chain Assets. Stellar Credit.**

MultiLar is a proposed cross-chain RWA collateral infrastructure built on Stellar. It aims to let users borrow stablecoins on Stellar against tokenized stocks, ETFs and bonds locked on their original supported blockchains, without selling or bridging the underlying collateral to open a loan.

## Product direction

- Category: DeFi infrastructure.
- Hackathon challenge: Build your Bridge — DeFi & Savings.
- Core product: reusable cross-chain collateral infrastructure, with a user-facing lending demo for the MVP.
- Capital model (approved): use existing lending pools on Stellar; MultiLar will not operate its own lending pool in the intended product.
- Vision: make Stellar a credit hub for cross-chain tokenized assets.

## Intended workflow

1. Lock an eligible RWA token in a vault on its source chain.
2. Verify the collateral and its value on Stellar.
3. Request a stablecoin loan from an integrated external lending pool on Stellar, subject to the pool accepting and being able to enforce the collateral arrangement.
4. Monitor collateral health and loan obligations.
5. On repayment, authorize collateral release; on liquidation, sell eligible collateral through source-chain liquidity and return proceeds to the external Stellar lending pool.

## Proposed system boundaries

Remote collateral vault, cross-chain verification, lending adapter, risk engine, and liquidation orchestration. External lending protocols supply capital and account for debt and interest under their own rules. The collateral recognition and enforcement mechanism remains an open design decision. Existing bridges/messaging, oracles and DEX aggregators should be evaluated for integration rather than rebuilt unnecessarily. Reflector and Passkey Kit / smart wallets are candidates for the hackathon ecosystem-tool bonus; support and feasibility remain to be validated.

## Status

Product discovery and system design. No implementation, supported production assets, integrations, or mainnet deployment are claimed. MVP scope, source chain, collateral eligibility, messaging, oracle coverage, liquidation execution, partner pool selection, collateral acceptance mechanism and technology stack remain open decisions. Cross-chain RWA lending already has adjacent competitors; novelty of the full workflow has not been conclusively verified.

See [AGENTS.md](AGENTS.md) for collaboration rules.
