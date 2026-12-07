# Smart-contract and upstream interface map

The [control-plane specification](../design/e2e-collateral-control.md#detailed-v1-control-plane-specification--2026-12-07-ict) and [event contract](../design/e2e-collateral-control.md#final-review--canonical-event-correlation-contract) own product definitions. Use [wire v1](../design/phase1-wire-v1.md#binary-messages) for LOCK/RELEASE and exact golden vectors. Prototype [vault](../../product/evm/src/CollateralVault.sol) and [Rust wire](../../product/stellar/wire/src/lib.rs) establish historical scope. New ABI must be generated from reviewed product implementation and checked against design before consumers pin it.

| Interface | Boundary and inputs consumed |
|---|---|
| EVM vault | Payable lock(amount:uint256,recipientKind:uint8,recipient:bytes32,feeMaxWei:uint256,validUntil:uint64); requestCancel(lockNonce:uint64,feeMaxWei:uint256,validUntil:uint64). Set canonical recipient and amount, deadline and fee, sender/refund recipient; close effects atomically with gateway/gas. Application reads readiness and immutable configuration before locking. |
| Stellar controller | One-shot authenticated bind; announce_ready(payer:Address,fee_stroops:i128,fee_max:i128,valid_until_ledger:u32); send_cancel_ack(lock_nonce:u64,payer:Address,fee_stroops:i128,fee_max:i128,valid_until_ledger:u32); redeem(holder:Address,units:u64,evm_recipient:BytesN<20>,fee_stroops:i128,fee_max:i128,valid_until_ledger:u32)→u64. Outbound submission does not prove destination effect. |
| Receipt | Pinned SEP-41 transfer/allowance/metadata surface, plus controlled mint and holder-authorized explicit redeem. Positive ordinary burn and burn_from fail. Persistent bounds/keys and TTL follow canonical spec. Pool holds and transfers receipt under upstream pool auth. |
| Axelar | Validate exact manifest chain aliases, configured gateway, normalized peer and approved bytes. Keccak transport hash is distinct from SHA-256 business LOCK digest. Business nonce, transport identity and event identity remain separate. Use [control-plane gas identities](../design/e2e-collateral-control.md#gas-identities-and-bounded-recovery). |
| Blend and fixture | [Pinned contract.rs](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/contract.rs) owns submit(from,spender,to,Vec<Request>) and loan/auction ABI. Request=(request_type:u32,address:Address,amount:i128). For 0–5 use exact reserve address/underlying units; 6 uses liquidatee and fill percentage. Share values never directly specify bridge amounts. See [RD12.b](../design/e2e-credit-fixture.md#selected-fixture-specification-rd12b) for constructor, initializer, salts, roles and activation. |
| Oracle | [Adapter contract](oracle.md) implements pinned SEP-40 shape with exact immutable pair, original timestamp and pub-only writes. |

## Correlation and capability reads

Common wire prefix is 38 bytes, with immutable SHA-256 domain. Exact lengths LOCK 87, RELEASE 74, READY 78, CANCEL/CANCEL_ACK 86. READY nonce=1 is a control marker and has no operation row. CANCEL/ACK reuse original lock nonce and digest. Never reinterpret a control message as a new claim. Parse strict bytes big-endian. The referenced event layouts are ABI authority; decode only against their matching emitter and code version. A successful EVM log links exact receipt, block and logIndex. Stellar events link canonical event ID, verified tx ordinal, successful metadata, contract and closed ledger. Correlate original invocation and gateway payload plus SHA-256 digest. Store partial observations until verified. Receipt transfer does not change backing and never creates a new LOCK or REDEEM.

Application-preflight read views are public and read-only. Use live immutable network, peer and role facts, receipt balance, oracle readback and upstream pool reads. Minimum EVM read ABI for app: token.balanceOf(address)→uint256, allowance(address,address)→uint256, vault.ready()→bool, vault.lockIntent(uint64)→(address depositor,uint64 units,bytes32 digest,uint64 createdAt,bool cancelRequested,bool refunded); absent lock returns zero depositor and zero units. Minimum Stellar controller views: binding/receipt identity from verified deployment and ready flag, and get_lock(u64)→Option<LockState> with variants Minted(digest:BytesN<32>,holder:Address,units:u64) and Cancelled(digest:BytesN<32>,units:u64,ack_sent:bool); unknown archival condition remains restoration-required. Observer and UI may verify equivalent pinned public state when no read method is required for an action. A direct getter is evidence of contract state on its verified chain only.

## Error and state compatibility

Existing prototype error selectors remain authoritative for any deployed prototype only. Product meanings below are normative; ABI-specific new error numbers/selectors are isolated from the JSON API and finalized with generated ABI plus negative tests. App displays typed error categories from verified local conditions or known data in its pinned ABI; unknown revert is generic. Projection only records failed attempts and never advances lifecycle from errors.

| Condition | Required contract effect / client interpretation |
|---|---|
| Invalid config/peer/domain/kind/payload, amount, recipient or unauthorized invocation | Revert atomically. Do not retry altered user intent as the same operation. |
| Not bound/not READY, expired deadline or missing/cap-exceeding gas | No transfer or gas side effect. Refresh manifest/quote or wait for verified state. |
| Replay/consumed nonce, Minted-vs-Cancelled conflict or early/foreign cancel | Reject without change; inspect exact indexed state and display terminal proof if available. |
| Inexact source token delta, insufficient balance/allowance, overflow, fee/subcall failure | No committed effects; verify failed outcome and exact premises before retry. |
| Unknown archive/restore or unavailable ledger reads | No assumed absent key; use restoration flow or fail closed. No tombstone deletion. |
| Blend status, fresh-price, HF, auction or liquidity rejection | Display upstream protocol result and permit separately valid actions only. MultiLar adds no lending rule. |

Use canonical TTL, replay and storage policy from the [storage table](../design/e2e-collateral-control.md#receipt-and-persistent-state). Unknown post-submit outcomes require final evidence or expiry before new authorization. Future validation verifies generated selectors, exact ABI events, authorization trees and no effect on all failed paths.
