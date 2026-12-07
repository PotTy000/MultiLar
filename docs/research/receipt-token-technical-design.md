# Receipt token technical design proposal

> **Current applicability (2026-12-07 ICT):** Historical design proposal. Current delegated baseline is exact normalized 1:1 18-to-7 backing, restricted ordinary burn and explicit redemption, with RD11 pinned source-level compatibility DONE; runtime pending. ADR 009 allows only authenticated cancellation/refund of never-minted locks; ADR 011 selects external oracle. Use the canonical collateral-control and architecture documents. See [active project control](../project/README.md).
Date: 2026-12-06 | Status: historical research proposal; routine choices delegated, not yet selected

> **Scope reconciliation (2026-12-06):** Proposal remains unapproved. ADR 003 permits the test deployment to be team-configured using an existing lending protocol, rather than requiring external partner authorization. Production listing and risk gates remain. Custom SEP-41, 1:1 quantity backing and exact asset identity remain open decisions. See [ADR 003](../decisions/003-zero-partnership-dependency.md).

## Approved scope
Asset-specific Stellar collateral receipt tokens backed by source-chain RWA; existing external lending pools. See ADR 001 and 002.

## Proposed implementation
Custom Soroban fungible token conforming to SEP-41, using vetted token library where feasible. Alternative: classic Stellar asset with SAC and custom contract admin; SAC may reduce custom token code but issuance paths and admin controls must be checked. SEP-41 defines interface/events, not a standard mint function. Token contract uses standard balance, transfer and allowance semantics; no transfer taxes, rebasing or discretionary clawback. Compliance restrictions must match underlying issuer and be tested with pool and liquidators.
Canonical asset key: source network identifier + token contract/mint address, with verified issuer metadata, distinct backing vault and receipt class. Do not merge across networks or issuers for MVP. Propose 1:1 by underlying quantity, normalize integer units without rounding up; source TEST-AAPL precision approved at 18 decimals (2026-12-07 ICT); receipt precision and conversion policy remain proposed. See [Phase 1 design](../design/phase1-collateral.md).

## Lifecycle and invariants
Authenticated finalized lock event identifies source network, vault, token, amount, Stellar recipient, unique nonce/event ID and destination domain. Verify authorized source, actual received amount and message authenticity; consume event once and mint atomically. No discretionary mint. Track per-asset backing and outstanding liabilities; outstanding receipts plus pending redemptions must not exceed locked backing, accounting for pending mint/release. Reconcile actual balances, not event assertions alone.
Standard burn alone must not authorize release. Explicit burn_and_redeem(holder, amount, destination) atomically burns and creates authenticated redemption intent. Persist unique redemption ID, amount, destination and state. Source vault releases once following finalized verified intent. Retry idempotently; no refund/remint unless non-release is provable and original release permanently disabled. No unilateral unlock. Define recovery for accidental ordinary burns and storage expiry.
Supply receipt into approved external pool; partner handles interest, LTV, debt and liquidation. After repay and authorized withdrawal, user can redeem. Liquidator receiving enforceable receipt can redeem underlying or request sale where permitted. Never double repay debt already settled or assumed in partner liquidation. Verify exact partner auction and payout semantics.

## Oracle and risk
Propose SEP-40-compatible price adapter mapping receipt contract to verified underlying price. Conservative value may be lower than quoted underlying due to redemption constraints, execution fees, liquidity, market hours, bridge and settlement delay. Partner chooses haircut/LTV without accidental double haircut. Reject stale or unavailable feeds for new exposure; design liquidation availability and emergency recovery. Reflector candidate only: specific RWA feed coverage and partner oracle registration not verified. Avoid thin spot DEX price as sole oracle.

## Compatibility evidence
Stellar Raven docs: https://developers.stellar.org/docs/tokens/token-interface ; https://developers.stellar.org/docs/tokens/stellar-asset-contract ; https://developers.stellar.org/docs/build/guides/tokens/custom-sac-admin ; https://developers.stellar.org/docs/data/oracles/oracle-providers ; https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0040.md
Blend scan ref 0bf9b74d22affa230554c0422d29936011c61e75: supply/withdraw uses TokenClient.transfer, reserve decimals configurable; exact listing and liquidation interface not fully confirmed. https://deepwiki.com/search/2aab6e38-f698-4b7f-bfc9-a530ebf19689
XOXNO scan ref 72879c0935502441d0ce2f9bcce4468c85d8b3b5: documented decimals 0..18, symbol and decimals checks, measured receipts, oracle setup, transfer or supply-share seizure; unusual token behavior requires listing review. https://deepwiki.com/search/ed498314-9021-4a8c-a5b0-7707766d3651
Peridot compatibility not established. No live listing, integration, tests or audit performed.

## Next gate
Delegated research and technical selection of token standard and backing implementation within approved user rights; escalate material changes only; select one exact eligible asset/source chain, confirm custody and liquidation rights, messaging trust, precision and oracle availability. Test standard token calls, duplicate/wrong-domain messages, partial redemption, failed release, supply/borrow/repay/liquidation with a permitted existing-protocol testnet fixture under ADR 003; external partner approval remains a production gate. No source code changes yet.
