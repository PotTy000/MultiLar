# Receipt and Blend v2 compatibility review

2026-12-07 ICT. Source-level verification. No deployed pool, listing, oracle, loan or liquidation was exercised.

## Stellar token interface

Stellar Raven official documentation and [SEP-41 at f00668e](https://github.com/stellar/stellar-protocol/blob/f00668e450b9df6f541061f78d104d095cce8ee9/ecosystem/sep-0041.md) establish the transfer, allowance, delegated transfer, metadata, burn and delegated burn interface. In particular, the standard burn signatures do not accept an EVM recipient. Standard transfer compatibility alone does not prove full SEP-41 conformance. A classic Stellar Asset Contract has independently specified issuer, mint and burn semantics, so selecting SAC would not resolve the redemption-rights decision by itself. Use the current [Stellar token interface](https://developers.stellar.org/docs/tokens/token-interface) and [SAC docs](https://developers.stellar.org/docs/tokens/stellar-asset-contract) when comparing libraries.

A controller-only custom mock receipt is the working design direction. Positive-value ordinary burn remains gated by [D01](../project/decision-backlog.md). Receipt code, choice of library and interface claims remain open. Retain issuer-independent transfers and controller-bound redemption. Review supported allowance expiration and events against the pinned SEP before integration.

## Blend evidence

Reviewed the released Blend v2 pool tag at [c19abee5](https://github.com/blend-capital/blend-contracts-v2/tree/c19abee5b9be4f49e0cda9057e87d343e5dcc095), MIT. It remains the lead test fixture candidate.

- [Submit implementation](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/submit.rs) uses SEP-41 `transfer` for standard settlement and `transfer_from` for pull settlement. The inspected paths do not burn underlying collateral. Verify exact behavior with the eventual token at runtime.
- [Requests](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/actions.rs) assign 2 to collateral supply, 3 to collateral withdrawal, 4 to borrow, 5 to repay and 6 to user liquidation auction fill. Auction fill transfers pool positions and assumed debt rather than delivering immediately redeemable receipt tokens to the wallet. The funded test maker must account for assumed liabilities, repay or maintain health as required, then withdraw actual receipt tokens before redeeming on MultiLar. Inspect [auction settlement](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/auctions/user_liquidation_auction.rs) and reconcile both positions at each step.
- [Pool configuration](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/config.rs) queues reserve configuration and applies a one-week timelock outside setup status 6. Use the permitted isolated Blend fixture under ADR 003. No listing on an external administrator's testnet or production pool is assumed. Match reserve metadata precision to the receipt and stablecoin used by the fixture.
- [Pool price loading](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/pool.rs) calls `decimals` and `lastprice(Asset::Stellar(contract_address))`; it rejects nonpositive prices and prices more than 24 hours old. An isolated, clearly labelled test feed can exercise healthy and liquidation scenarios and enforce stricter freshness. Oracle resolution, active pool/backstop prerequisites, accessible testnet addresses, funded fixture configuration, and eligible fixture dependencies remain unverified. See [SEP-40](https://github.com/stellar/stellar-protocol/blob/f00668e450b9df6f541061f78d104d095cce8ee9/ecosystem/sep-0040.md).

## Next evidence

Verify the fixture factory, backstop and pool activation on Stellar Testnet, and whether the hackathon permits self-deploying the relevant release assets. Exercise both submit modes used by the app, supply/borrow/repay/withdraw, then user liquidation, debt assumption/repay and collateral withdrawal with recorded balances. Partner-controlled listings and production liquidity are separate gates.
