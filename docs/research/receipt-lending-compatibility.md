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

## Published testnet preflight

Blend's [deployment documentation](https://docs.blend.capital/mainnet-deployments) points to [the published testnet configuration at b05242d](https://github.com/blend-capital/blend-utils/blob/b05242df30b6b6caf9d317646f754541824a5a8b/testnet.contracts.json). `scripts/testnet/check-blend.py` verifies the testnet passphrase and reads contract-instance keys for the published factory, backstop, sample pool, test BLND/USDC, Comet and mock oracle. The keys follow the [Stellar ledger XDR](https://github.com/stellar/stellar-xdr/tree/4f524bbac80c781c06e4fb5fc93a2d0d331d6705) and [RPC guide](https://developers.stellar.org/docs/build/guides/rpc/retrieve-contract-code). The initial Python HTTP transport failed with HTTP 403 both locally and in [run 47724356281](https://github.com/PotTy000/MultiLar/actions/runs/47724356281). The same public JSON-RPC read succeeded via standard cURL. The script now reproduces that transport and checks published executable hashes.

The pinned factory's `deploy` requires the new pool admin's authorization. The public utility's deploy routine configures the pool and reserves but does not demonstrate an activated pool. The pinned [status logic](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/status.rs) enforces a funded backstop threshold for admin activation. Measure the required test LP balance before designing a fixture deployment. Continue with a team-owned backstop and test funds under ADR 003 if the published route is usable.

### Live read results

At ledger 6,116,151 all seven instances were live. The published hashes matched for factory, backstop, sample pool, Comet, and mock oracle. BLND and USDC were live Stellar Asset Contracts. The factory and backstop hashes are `31328050548831f63d2b72e37bcfd0bb7371b7907135755dbe09ed434d755ca9` and `c1f4502a757e25c611f5a159bc1ab0eef64085adac6c68123dca66e87faffbc2`. The published BLND instance TTL ended earliest at ledger 6,212,878; recheck at execution time.

At ledger 6,116,160 the sample pool's instance data decoded with Stellar SDK 14.4.2 showed status 0, the published v2 backstop and the published mock oracle. The source defines status 0 as Admin Active. This establishes neither availability of disposable BLND/USDC/Comet inventory for our team nor permission to modify the sample pool. The tested fixture path still needs a fresh team-configured pool, specific assets and inventory and runtime authorization. No pool action was submitted.

GitHub Actions [run 47724832104](https://github.com/PotTy000/MultiLar/actions/runs/47724832104) repeated the corrected read-only preflight successfully at ledger 6,116,172. All seven manifest checks passed. This is a testnet instance and executable identity check, not a pool integration transaction.
