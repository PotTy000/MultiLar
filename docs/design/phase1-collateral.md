# Phase 1 — collateral infrastructure design proposal
Date: 2026-12-07 ICT | Status: proposed, not approved or implemented.
Prerequisite: [Phase 0 final evidence](../validation/phase0-final.md). Existing ADRs 001–005 govern product direction. This proposal does not select a production asset or lending protocol.

## Scope and proposed decisions
- Sepolia: fixed-balance mock ERC-20 TEST-AAPL (no real stock backing), asset-specific vault, Axelar outbound LOCK and inbound RELEASE. Prefer pinned audited ERC-20/SafeERC20 library; exact dependency version to validate before implementation.
- Stellar Testnet: custom SEP-41-compatible mlAAPL with controller-only mint, standard transfer/allowance; separate receipt controller handles authenticated LOCK and user redemption. Use standard token library if compatible. No admin arbitrary mint or release. Token standard and library choice remain owner decisions.
- Propose 1:1 quantity backing and 7 decimals on both mock tokens to avoid conversion and rounding at MVP; amounts positive and <= i128::MAX, stricter bounded cap for demo. 18-to-7 conversion alternative would reject non-divisible amounts (never round up). Quantity backing is not a USD peg or LTV.
- One immutable asset identity bound to source network, token, vault and destination receipt/controller; metadata/symbol not identity. Separate token per backing vault for MVP. No pool, oracle or liquidation engine implemented in this phase.

## Architecture and user flow
1. User authorizes TEST-AAPL transfer and invokes lock(amount, stellarRecipient). Vault measures exact balance delta and rejects fee-on-transfer/rebasing behavior. Increase accounted backing, record unique lock ID, send LOCK via Axelar atomically with token transfer. If call fails, whole transaction reverts.
2. Stellar controller validates Gateway approval and exact configured source peer, version, type, asset/domain, quantity and valid recipient. Mark unique lock ID and mint mlAAPL atomically. Anyone may relay already-approved payload; nobody can independently mint. User may transfer receipt to another holder; ownership is bearer-based, not tied to original depositor.
3. Holder calls redeem(amount, ethereumRecipient) with their own authorization. Burn and record unique redemption ID atomically, then send RELEASE via Axelar. User can redeem a partial balance. Receipt held by external lending pool cannot be burned by borrower until valid withdrawal; future liquidation holder has same redemption rights.
4. Vault authenticates trusted Stellar controller and exact payload. Check unused redemption ID, amount <= accounted locked backing, valid nonzero destination, then mark used, reduce backing and safely transfer. Effects revert if transfer fails. Optional separate acknowledgement may be designed later; source release event is authoritative, UI can index it without authorizing funds.

## Proposed message schema
Separate versioned canonical binary payloads, shared Solidity/Rust vectors before deployment; not reuse PING wire version blindly. Fixed-width fields for version/kind, asset ID, unique operation ID, amount and recipient representation; explicit Stellar account/contract address discrimination and canonical validation, EVM address 20 bytes. Specify domain separators and exact widths/endianness in next review; do not commit wire implementation until approved. IDs derive from immutable domain + monotonic nonce, never user-supplied arbitrary id or transaction hash alone. Track transport ID and business ID separately.

## Accounting invariant
Let L = accounted source locked quantity, S = receipt supply, M = locked but not minted claims, R = burned redemption claims not released, D = permanently forfeited ordinary-burn surplus (if standard burn enabled). Across consistent finalized snapshots, L = S + M + R + D; actual vault balance >= L; no release exceeds accounted backing. Cross-chain observations can be stale, so no local contract assumes simultaneous remote snapshots. Keep event-index reconciliation and explicit in-flight states. Unexpected token donations do not authorize mint. Ordinary SEP-41 burn, if required by interface, never authorizes release; define disclosed forfeiture or an alternative compatible burn policy after verifying the standard and lending requirements. No permissionless surplus sweep in MVP.

## Security and recovery
- Immutable trusted peer/gateway bindings after setup; restricted setup and explicit pause policy review. No admin rescue that can drain backing or manufacture receipts. Avoid public arbitrary controller mint/burn entry points.
- Lock and redeem record + message send are atomic on originating chain; duplicate delivery may never mint/release twice. Same ID/different payload must reject. Out-of-order distinct locks/releases must not assume a global sequential destination nonce.
- A delayed message is not evidence of failure. Recover original approval with top-up/manual execute. If a source send was committed, do not refund, unlock, remint or generate a new business intent just because destination is delayed. Cancellation protocol deferred, no unsafe timeout refund.
- Persistent replay/claim storage TTL and restoration strategy required; do not treat archived state as unused. Limit resource fees; avoid unconditional max TTL extension for all writes. Test restore behavior before claiming production readiness.
- Reentrancy guard, checks-effects-interactions, exact token deltas, checked arithmetic, recipient validation, positive amounts and caps. Source and destination testnet epochs pinned and checked. No mainnet or real value.

## Implementation gates (proposed)
1. Approve standard, decimals, backing, ordinary burn policy and controller boundary; verify SEP-41 and candidate library compatibility, write exact schema and state machine.
2. Source mock token and vault; unit tests for lock/release, authorization, balance delta, duplicate IDs, wrong peer, malformed message, failure rollback.
3. Stellar receipt/controller; test SEP-41 interface, allowances/transfer, mint gate, burn/redeem auth, replay, TTL and integer limits.
4. Testnet deploy and configure new asset endpoints; do not reuse Phase 0 probes for custody. Test lock 10 -> mint 10, transfer 3 -> second holder redeems 3 -> release 3, original holder redeems remaining 7 -> release 7; check supply/backing and pending states at each stage. Test recovery and invalid messages. No collateral implementation until gate/choices reviewed.
5. Phase 2 independently validates external lending protocol compatibility, oracle, reserve listing, liquidity and liquidation. Blend remains candidate, not selected partner.

## References already recorded in repository
[Receipt design research](../research/receipt-token-technical-design.md), [ADR 001](../decisions/001-collateral-representation.md), [ADR 002](../decisions/002-receipt-token-granularity.md), [ADR 004](../decisions/004-mvp-collateral-category.md), [ADR 005](../decisions/005-source-chain-messaging.md). Interface references https://developers.stellar.org/docs/tokens/token-interface and https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0041.md require fresh implementation-level verification.
