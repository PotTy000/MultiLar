# MultiLar end-to-end MVP architecture

2026-12-07 ICT. RESEARCH_AND_DESIGN_ONLY. Conditional design. See the [current gate review](e2e-verification.md#dependency-driven-gate-review--2026-12-07-ict) and [registry](../project/e2e-gap-worklist.md) for exact evidence and open criteria. The detailed specifications linked here supersede baseline interface sketches. This entry point supersedes proposal-era design choices where explicitly identified, subject to ADRs 001–014.

## Scope and actor model

Demonstrate testnet credit against TEST-AAPL, a valueless 18-decimal ERC-20 on Sepolia, represented by a transferable 7-decimal asset-specific receipt (mlAAPL) on Stellar Testnet. The vault keeps backing on Sepolia. Use the owner-selected Option B self-contained Blend v2 testnet fixture with unmodified upstream contracts, team-issued mock assets and independently provisioned backstop, conditional on feasibility ([ADR 006](../decisions/006-isolated-blend-fixture.md)). A team lender seeds test stablecoin, a borrower supplies mlAAPL and borrows, and an owner-approved separate team-funded demo maker is intended to perform genuine testnet liquidation ([ADR 007](../decisions/007-team-test-liquidator.md)); execution remains unverified. The pool owns deposited tokens and Blend records position entitlements. The owner selected external oracle pricing, prioritizing Reflector subject to exact coverage (ADR 011); synthetic prices are isolated test scenarios only. The app and observer have no authority over either network's assets. Mainnet, real securities, real partner capital, third-party maker integration, speculative rewards, unilateral timeout refunds and production administration are out of scope.

## Boundaries and flows

| Step | Authority and effect | Observable completion |
|---|---|---|
| Fund and connect | Team allocates test asset; user connects Sepolia and Stellar wallets independently and confirms destination. | Chain IDs, wallet addresses, balances and receipt/vault identity match test manifest. No identity equivalence is inferred. |
| Lock | EVM holder approves exact TEST-AAPL allowance to vault then calls lock(amount, recipientKind, recipient, feeMaxWei, validUntil) with exact signed test gas value. | Finalized vault Locked event identifies domain, lock nonce, amount and recipient. Approval alone is not a lock. |
| Mint | Axelar approved exact route and payload, then Stellar controller consumes persistent business nonce and atomically mints to recipient. Relayer may submit approved delivery. | Stellar MintCommitted event, consumed lock, positive token delta and matching source evidence. |
| Transfer or borrow | Holder may transfer receipt or use Blend submit to supply as collateral and borrow fixture stablecoin. | Token balances, underlying reserve and position state; receipt held in pool cannot be redeemed by former wallet holder. |
| Healthy exit | Borrower repays current debt and obtains underlying mlAAPL via Blend withdrawal; holder may redeem whole or partial amount. | Actual position and withdrawal receipt settle. Repay alone is not withdrawal. |
| Liquidation exit | A verified price scenario qualifies for liquidation; funded maker fills qualifying Blend auction, assumes debt, repays and withdraws actual tokens. Maker redeems as holder. | Auction/positions, explicit repayment and underlying token delta. Auction fill alone does not deliver redeemable tokens. |
| Redeem | Stellar holder signs redeem(holder, units, evmRecipient, feeStroops, feeMax, validUntilLedger); controller atomically burns under holder authorization and submits RELEASE with funded gas. | Recorded redemption, burn event and outbound message. Pending release can survive a browser or indexer restart. |
| Cancel and refund | After 3600s, original depositor may request cancel; Stellar records terminal unmintable state or prior mint wins. A separate payer can send exact ACK from a cancelled record. Only authenticated ACK pays original depositor. | Original source lock, terminal destination Cancelled and finalized refund correlate exactly. |
| Release | Axelar approves exact controller; EVM vault accepts authenticated release once, decrements backing and transfers exact source raw units. | Finalized Released event and matching recipient/balance; operation reaches complete only after both chains reconcile. |

## Component decisions and alternatives

| Domain | Delegated design selection and evidence |
|---|---|
| Collateral | Retain the single capped exact-quantity asset and [wire v1](phase1-wire-v1.md). A registry/tokenless representation breaks current lender token flows. A shared receipt basket loses collateral identity. No rebasing, transfer-fee or issuer integration. |
| Messaging | Retain approved Axelar GMP route and Phase 0 evidence. The application consumes both gateway approval and its own business nonce. No separate validator, custom optimistic bridge or team-trusted proof. Use relayer first, same-intent authorized manual execution as recovery. |
| Stellar receipt and controller | Custom SEP-41 transfer/authorization surface plus controller-bound mint and explicit cross-chain redemption. SAC issuer behavior doesn't solve burn rights. D01 delegates restricted ordinary burn (reject positive ordinary burn/burn_from), preserving explicit redemption rights; Source-level Blend call-site compatibility is established; runtime auth remains future acceptance. Details in [collateral and message contract](e2e-collateral-control.md). |
| Lender | Self-contained Blend v2 Option B is owner approved at route-selection level; official release/source identity and isolated threshold are verified at design level. Final fixture feasibility depends on remaining oracle/resource evidence. XOXNO is a production discovery candidate whose reviewed listing path assumes existing governance; Peridot lacks equivalent verified fixture evidence. An app-owned lending protocol and shared-pool listing dependency violate approved constraints. See [comparison](../research/lending-pool-integration.md) and [credit fixture](e2e-credit-fixture.md). |
| Oracle and liquidation | A Reflector USDC/USD public read is verified. A qualifying AAPL/USD on-chain source is unresolved, blocking the final external oracle/Blend path; the adapter is conditional. Synthetic feed is isolated test-only. Direct funded maker avoids RFQ/flash liquidity dependency. |
| App and ops | Owner-approved Option B: web app plus a supervised read-only observer backed by PostgreSQL ([ADR 014](../decisions/014-read-only-cross-chain-indexer.md)). Static-only polling cannot guarantee two-chain catch-up after browser closure. Managed webhooks or a custody backend would add credentials/trust to the required path. See [application and operations](e2e-operations.md). |
| Infrastructure and validation | Reuse existing pinned product toolchain, add no runtime dependencies to Phase 0. Verify manifests and source, then run separate product acceptance phases if authorized. See [validation](e2e-verification.md). |

## Trust and cross-boundary invariants

Axelar is a verified-message trust and liveness dependency, with allowed exact peers and bounded exposure on one test route. Sepolia/Stellar consensus determine transaction inclusion; the observer is eventual and untrusted for authorization. A valid on-chain release requires an authorized burn-derived intent or authenticated terminal cancellation of a never-minted lock under ADR 009, never an API claim. Blend owns debt, collateral factors, position accrual and liquidation rules. The isolated synthetic test price operator is trusted for test scenario inputs only; forbid giving that role receipt mint, release or app custody rights. Reserve and pool admin keys are separate test roles with no vault power. Production legal, market/liquidity, issuer corporate actions and ownership restrictions need separate evidence and approval.

Reconcile finalized, causally aligned chain snapshots. Let L be accounted backing in normalized units, S transferable receipt supply, M locked but unminted, R authorized burned units awaiting source release, and C residual redemption claims (zero in the selected restricted-burn baseline; retained as a historical alternative accounting term). Let Q be cancelled unminted backing awaiting refund under ADR 009. Then L = S + M + R + C + Q, excluding direct unaccounted donations from L. A new lock increases L/M, mint moves M to S, redeem moves S to R, release reduces R/L. Other receipt transfers, Blend positions and auctions never change S. If a cross-chain snapshot is skewed, report pending evidence or a discrepancy; never compensate by minting or refunding. A same-intent retry never creates a new business nonce. Cancellation moves M to Q, and authenticated refund reduces Q and L. See [ADR 009](../decisions/009-safe-lock-cancellation.md).

## Evidence and access limits

[Research synthesis and worklist](e2e-verification.md) link Stellar Raven observations, pinned source, eligibility and current gaps. Historical deployed PING/PONG and prior CI are preserved as feasibility evidence. Source review, read-only live checks and unsigned simulation are separately labelled. No new execution, deploy, funding or asset movement is part of this design.

## Approved bootstrap readiness
The vault accepts locks only after authenticated one-way READY activation from the bound Stellar controller ([ADR 008](../decisions/008-authenticated-vault-readiness.md)). This is a design requirement, not implemented behavior. Initial readiness does not guarantee ongoing message delivery or Blend pool activeness.

## Approved hybrid gas responsibility
[ADR 010](../decisions/010-hybrid-gas-payment.md): users fund ordinary lock/redeem and user-attributable shortfalls; team funds initialization and conditionally supports MultiLar-attributable recovery within bounded test budgets. Exact cancellation/ACK fee attribution, scope, budget and same-intent recovery are specified in the collateral control design. The read-only observer does not sign or control backing.

## Approved durable state policy
[ADR 012](../decisions/012-persistent-storage-ttl.md) requires persistent critical per-key state and durable instance configuration/counters as appropriate, with restoration-aware execution. Never infer unused message identity from unavailable archived state; no temporary terminal cancellation or replay markers. The collateral control design specifies lifetimes and restore policy.

## Approved deployment strategy
[ADR 013](../decisions/013-sequential-deployment.md) selects sequential MultiLar deployment, authenticated one-time binding, then verified READY. Upstream-required deterministic bootstrap remains permitted. Collateral readiness and lending readiness are separate. The collateral control and credit fixture designs specify the dependency sequence and manifest schema. The final integration manifest awaits external price and exact fixture prerequisites; no deployment performed.

## Asset-selection continuation note (2026-12-07 ICT)
TEST-AAPL/mlAAPL remains the existing conditional mock baseline; a different single illustrative stock/ETF reference may be selected under ADR 004/011 and the [asset-first oracle resolution protocol](e2e-credit-fixture.md#asset-first-oracle-resolution). No alternative has been selected. If selection changes, reconcile all affected identity, accounting, oracle, fixture, application, and acceptance specifications before final gate review; retain historical evidence and do not modify product code in this mode.
