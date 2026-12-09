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

| Risk | Effect | Mitigation |
|---|---|---|
| Axelar delay or missing original message ID | USTRY remains locked or redemption remains pending | Keep the original signed request and escrow evidence. Recover only the verified original route. Test lending and recovery separately. |
| RPC history gap or conflicting chain data | Operation status or backing reconciliation cannot be confirmed | Preserve verified records, replay from exact anchors, compare independent providers and mark HISTORY_GAP or CONFLICT. |
| Trusted publisher compromise or source inactivity | Incorrect or stale Testnet price may affect Blend decisions | Verify source and publisher identities; isolate signing credentials, keep one publishing session, pause on integrity failure or rotate the key. Use actual Reflector USTRY/USDC in the demo. |
| Public pool-state or auction drift | Insufficient output, failed settlement or residual debt | Check finalized pool state and gross repayment bounds. An undersized lot or remaining debt fails liquidation acceptance. |
| Test funding, initialization resources or fees | Deployment or demo cannot complete | Verify contract bindings, code, signers, resource limits and funded test balances before deployment. |
| Checkpoint header growth | JSONB history updates and chain-scoped locks may slow indexing | Review database growth and bounded updates during implementation; verify complete coverage and atomic restart without dropping header evidence. Retain the five-table design. |
| Ambiguous event attribution | A shared or unmatched event cannot establish an operation outcome | Retain raw evidence; link only uniquely matched events, preserve pending/conflict status and verify multi-call matching in testing. |
| Reconciliation logs lost | Historical audit comparisons may be unavailable | Retain deployment/test logs with cut, method, result and evidence. Recompute only from verified chain history. Mark incomplete when evidence is missing. |
| Production or public release | Unverified production or submission claims | No production eligibility, listing, real capital, custody or pricing acceptance claim. Require separate deployment/runtime authorization, verified results and owner publication approval. |

The required hackathon demo is the healthy lending lifecycle. Liquidation and recovery remain separate full-validation cases, not demo prerequisites. See [Testing](testing.md) and owner decisions D06, D08 and D09 in the linked decision record.
