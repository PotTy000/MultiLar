# Architecture and lifecycles

[Approved E2E architecture](../design/e2e-architecture.md) and [post-audit review](../design/e2e-verification.md#post-audit-final-design-gate-review--2026-12-08-ict) establish the trust boundaries. This document maps them to detailed app components.

| Actor or component | Direct calls and effects |
|---|---|
| Sepolia depositor | Authorizes exact TEST-USTRY approval and vault lock; alone requests cancellation when eligible. Axelar transports the immutable payload to authenticated Stellar controller. |
| Bound Stellar controller and receipt | Accept authenticated untouched LOCK/CANCEL, commit terminal state and mint if LOCK wins. Ordinary receipt transfer changes holder. Redeem burns wallet-held receipt with holder auth and sends Stellar→EVM RELEASE. |
| Bound Sepolia vault | READY permits new locks. Only authenticated RELEASE or ACK with exact state and peers debits backing. Release uses redeem destination; refund uses original lock depositor. |
| Borrower, lender and Blend | Wallet submits direct request vector to unmodified pool, which owns supply, borrower debt, rates, health, reserve policy and liquidation. Comet/backstop protect the selected test fixture per upstream logic. |
| Oracle publisher | Reads Mainnet Reflector and publishes a coherent pair to isolated Testnet SEP-40 adapter under D05/D09. Blend reads that adapter. Guardian can pause/rotate in scope. |
| Observer, PostgreSQL, Nest HTTP | Chain evidence → read-only observer → durable evidence/projection → public read API. No authority for balances, loan actions, mint, burn, release or signing. |
| Next.js and user wallets | API state is advisory. Browser checks pinned manifest and live state, prepares exact unsigned input, wallet authorizes. Observer independently confirms later. |

Healthy V3.c: bind verified C0–C3 and F0–F6. Lock 100 mock TEST-USTRY, mint 1,000,000,000 raw mlUSTRY, supply to Blend, borrow 400,000,000 raw TUSD, repay actual liability, withdraw the resulting receipt, redeem from wallet and verify finalized exact EVM release. Confirm valid D05 prices only where protocol action requires them. Collateral and debt never share a unit. Unchanged existing dependencies/isolated fixture and no partner/listing assumption.

V4.c standalone: after healthy exit, position with 100 receipts and 50 TUSD owes debt; follow the approved active-state reserve-change timelock and valid real-price frame. Unmodified Blend owns the unhealthy result and auction. Maker assumes scoped position shares, repays debt, withdraws receipt, redeems; original borrower exits actual residual debt/collateral in AUD03 after auction. Both payouts reconcile against finalized custody independently. This separate validation has its own maker allocation and timelock. See [exact fixture](../design/e2e-credit-fixture.md#selected-fixture-specification-rd12b) and [AUD03 residual exit](../design/e2e-credit-fixture.md#aud03--residual-borrower-exit-after-partial-liquidation).

Recovery: prove actual finalized original intent, classify gap/outage/fees/auth separately, restore if applicable, offer a valid user-authorized same-intent action. CANCEL after threshold is permission to request destination cancellation. ACK attests terminal never-minted state; only final EVM refund completes return. Independent operators may sponsor an exact bounded transport cost. Neither database nor timeout is evidence of payout.

Source token 18 decimals, receipts and TUSD 7, price pair 14, native fees test Wei/stroops. Bridge domain and immutable route bind original operation identity. Supply and backing satisfy L=S+M+R+Q at the causally aligned cut; pool shares and auction legs use upstream math, separate from custody. Prices enforce provenance and validity under D09, with no MultiLar lending thresholds.
