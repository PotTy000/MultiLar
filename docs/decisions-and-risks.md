# Decisions and risks

## Product and technical decisions

| Decision | Rationale and design consequence |
|---|---|
| Use one securities mock on Sepolia | The route uses the Sepolia USTRY test token as collateral and Reflector's Stellar Mainnet USTRY/USDC feed as the price reference. Stocks, ETFs and bonds define the product category. Base and other assets remain research scope. See [asset scope and route decisions](https://github.com/PotTy000/MultiLar/tree/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/decisions). |
| Issue a transferable asset-specific receipt | S-USTRY isolates custody from lending and carries the right to redeem backing. Holder-authorized redemption preserves that claim. Ordinary positive burns are disabled. The [receipt ABI](smart-contract.md#receipt-token-and-archival) records the selected SEP-41 subset. |
| Use Axelar and a one-time setup binding | Fixed peers, authenticated READY, exact message matching and replay keys protect the route. Cancellation requires a terminal no-mint acknowledgment. See [Bridge delivery](bridge-delivery.md). |
| Derive deployment identity from actual chain and contract bindings | Persist the [route domain](bridge-delivery.md#route-identity-and-units) and verified chain anchors with evidence. The plan digest identifies setup records only. A chain reset requires a new deployment and a new domain. |
| Use unmodified Blend with isolated test capital | The lender and liquidation buyer fund their own roles. The pool owns debt, interest, lending limits and liquidation. The initial pool configuration supports the healthy demo without maker liquidity or a matured reserve change. See [Blend integration](smart-contract.md#blend-pool-interfaces-and-ownership). |
| Trust a scoped Testnet publisher for external prices | Relay the raw USTRY/USDC observation from Reflector on Stellar Mainnet and use the Testnet USDC reserve as the price base. The Testnet adapter trusts its appointed publisher to report source values. Accept valid representable price changes and let Blend apply lending risk. See [Oracle](oracle.md). |
| Use NestJS, Next.js, PostgreSQL, Node.js and Docker | Keep the existing read-only API and browser wallet boundaries; package application services with Docker Compose. See [Deployment](deployment.md#dependencies). |
| Use five PostgreSQL tables | Owner-approved: events, operations, messages, checkpoints and positions. Keep deployment configuration outside SQL; derive reconciliation from verified chain data and preserve audit evidence in existing logs. See [Database](database.md). |
| Keep Ethereum and Stellar contracts authoritative | The indexer and HTTP API report finalized evidence and projections. Wallets validate the live state before signing. See [Database](database.md) and [Frontend](frontend.md). |

The [owner decision record](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/project/decision-backlog.md) records the approved scope and superseding clarifications. Public submission approval remains pending. The current authorization covers technical design.

## Risks

| Risk | Containment and acceptance |
|---|---|
| Axelar delay, missing original ID, or retained-history gap | Keep the original signed request and escrow records. Offer recovery only after verifying the route. Test the full lending flow and the separate recovery cases. |
| Trusted publisher integrity, source inactivity or signer exposure | Verify publisher and asset identities. Use a separate guardian and a single active publishing session. Pause publication or rotate the key if needed, and isolate the affected deployment. Use the actual Reflector USTRY/USDC price in the borrowing demo. |
| Public pool-state or auction drift | Check finalized pool state and respect the gross repayment limit. Treat an undersized lot or remaining debt as a failed liquidation test. |
| Test wallet allocation, init resources or fee availability | Verify contract addresses, code, signers, resource limits and available test funds before running the deployment. |
| Production scope and release | No claim of production eligibility, listing, real capital, custody or pricing acceptance. Public submission requires the owner's approval and verified test results; deployment and runtime require separate authority. |
