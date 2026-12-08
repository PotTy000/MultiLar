# Smart contracts

The Sepolia vault holds TEST-USTRY backing. The Stellar controller authenticates bridge messages and explicit holder redemptions. The receipt records transferable claims. Blend owns lending state and lending policy. The oracle adapter is specified in [oracle.md](oracle.md).

This is the proposed product interface revision. The existing [vault prototype](../../product/evm/src/CollateralVault.sol) implements only its historical three-argument lock and release subset. The accepted LOCK/RELEASE wire and approved custody rules are preserved. Types and behavior below are implementation targets. Future generated ABI must match them before any app pins it.

## Vault entry points

Solidity ABI notation omits visibility. All signatures are exact proposed ABI. Constructor arguments follow the approved sequential binding. Gateway executable is inherited from the pinned upstream executable. A return value exists only for a successful local call.

| Function | Returns | Auth | Effect | Errors |
|---|---|---|---|---|
| constructor(token_:address,gateway_:address,gasService_:address,chain_:string,controller_:string,expectedConfigDigest_:bytes32) | deployed vault | deployer | Check Sepolia/token/services/peer, set immutable route and digest, compute domainId, ready=false | InvalidConfiguration |
| lock(amount:uint256,recipientKind:uint8,recipient:bytes32,feeMaxWei:uint256,validUntil:uint64) payable | uint64 lock nonce | msg.sender controls source tokens and pays msg.value | Exact transfer in, store LockIntent, increase backing, send LOCK/gas atomically | NotReady, InvalidAmount, InvalidStellarRecipient, MissingGasPayment, FeeExceeded, Expired, NonceExhausted, InexactTransfer |
| requestCancel(lockNonce:uint64,feeMaxWei:uint256,validUntil:uint64) payable | () | original depositor | Record request after delay, send original CANCEL/gas | LockNotFound, Unauthorized, CancelTooEarly, CancelAlreadyRequested, MissingGasPayment, FeeExceeded, Expired |
| execute(commandId:bytes32,sourceChain:string,sourceAddress:string,payload:bytes) | () | pinned gateway approval consumed by inherited wrapper | Dispatch approved READY, RELEASE or ACK to atomic business handler | upstream NotApprovedByGateway, UnexpectedSource, wire/state errors below |

The token's approve(vault,rawAmount) is a separate user transaction. No token permit, pool custody override, vault upgrade, owner release or emergency sweep is introduced. Unaccounted direct donations remain outside accountedBacking and cannot authorize mint.

### Vault views

| Function | Returns | Interpretation |
|---|---|---|
| token(), gasService(), gateway() | address each | Bound local dependencies |
| stellarChain(), stellarController() | string each | Exact destination alias and canonical controller StrKey |
| domainId(), expectedConfigDigest() | bytes32 each | Wire domain versus READY configuration fingerprint |
| ready() | bool | Authenticated one-way activation flag |
| accountedBacking() | uint256 | Source raw token units, always divisible by 10^11 |
| lastLockNonce() | uint64 | Highest committed lock nonce, initially zero |
| released(nonce:uint64) | bool | Successful RELEASE consumed this redemption nonce |
| lockIntent(nonce:uint64) | LockIntent flattened as tuple | Missing lock returns zero-valued tuple; a valid record has nonzero depositor and units |

## Controller entry points

Soroban notation omits Env. Successful mutable operations return the value shown. Domain logic returns ContractError on failure; host authorization and upstream errors also abort.

| Function | Returns | Auth | Effect | Errors |
|---|---|---|---|---|
| __constructor(setup:Address,gateway:Address,gas_service:Address,xlm_sac:Address,source_alias:String) | () | deployer transaction | Store immutable unbound config and counter=0 | InvalidConfiguration |
| bind(vault:BytesN<20>,source_token:BytesN<20>,receipt:Address,stellar_alias:String,wire_config_digest:BytesN<32>) | () | setup.require_auth on exact invocation | Compute domain/config digest, verify receipt controller/precision, store binding and consume setup capability | AlreadyBound, InvalidConfiguration, DigestMismatch |
| announce_ready(payer:Address,fee_stroops:i128,fee_max:i128,valid_until_ledger:u32) | () | payer full invocation and gas transfer | Set ready_sent and send READY/gas atomically | NotBound, AlreadySent, InvalidFee, Expired |
| execute(source_chain:String,message_id:String,source_address:String,payload:Bytes) | () | generated Axelar executable validates approval | Accept exact LOCK or CANCEL, write terminal state, mint on LOCK | upstream NotApproved, NotBound, UnexpectedSource, InvalidWire, InvalidAmount, InvalidRecipient, Replay, ConflictingTerminal, DigestMismatch |
| send_cancel_ack(lock_nonce:u64,payer:Address,fee_stroops:i128,fee_max:i128,valid_until_ledger:u32) | () | payer full invocation and gas transfer | Set ack_sent and send ACK/gas from stored Cancelled record | NotBound, NotFound, ConflictingTerminal, AlreadySent, InvalidFee, Expired |
| redeem(holder:Address,units:u64,evm_recipient:BytesN<20>,fee_stroops:i128,fee_max:i128,valid_until_ledger:u32) | u64 redemption nonce | holder full invocation, receipt burn subtree and gas spend | Burn actual holder balance, save intent, send RELEASE/gas atomically | NotBound, InvalidAmount, InvalidRecipient, InvalidFee, Expired, InsufficientBalance, NonceExhausted, ArithmeticOverflow |

Use the [pinned generated executable interface](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gateway/src/executable.rs). Its custom __execute is internal, excluded from contractimpl/public ABI. It is reached only after validate_message for current contract/source/message/payload Keccak. Passing arbitrary execute arguments never grants approval.

### Controller views

| Function | Returns | Meaning |
|---|---|---|
| gateway() | Address | Axelar executable gateway |
| config() | ControllerConfig | Immutable dependencies, optional binding and readiness-sent flag |
| get_lock(nonce:u64) | Option<LockState> | None only for genuinely absent restored storage; otherwise terminal record |
| get_redeem(nonce:u64) | Option<RedeemIntent> | Original burn/recipient/units/payload digest |
| last_redeem_nonce() | u64 | Highest committed redeem nonce |

## Receipt entry points

Receipt name is MultiLar USTRY Test Receipt, symbol mlUSTRY, decimals=7. Controller binding is immutable. This is the selected partial SEP-41 plain-Address surface, with positive ordinary burn disabled. The pinned SDK 25.3.1 token interface uses MuxedAddress for transfer, while its [union representation](https://github.com/stellar/rs-soroban-sdk/blob/v25.3.1/soroban-sdk/src/muxed_address.rs) accepts ordinary Address values unchanged. Pinned Blend passes ordinary Address arguments, which are the supported path. M-address destinations are outside the selected receipt interface. Document this limitation alongside the burn restriction.

| Function | Returns | Auth | Effect | Errors |
|---|---|---|---|---|
| __constructor(controller:Address) | () | deployment transaction | Immutable controller, metadata, supply=0 | InvalidConfiguration |
| approve(from:Address,spender:Address,amount:i128,expiration_ledger:u32) | () | from | Replace allowance, zero revokes | InvalidAmount, Expired |
| transfer(from:Address,to:Address,amount:i128) | () | from | Exact balance move; self-transfer still checks balance/auth | InvalidAmount, InsufficientBalance, ArithmeticOverflow |
| transfer_from(spender:Address,from:Address,to:Address,amount:i128) | () | spender | Spend nonexpired allowance and exact balances; delegated self-transfer consumes allowance | InvalidAmount, InsufficientBalance, InsufficientAllowance, ArithmeticOverflow |
| burn(from:Address,amount:i128) | () | from | Positive rejects; authenticated zero no-op | InvalidAmount, OrdinaryBurnDisabled |
| burn_from(spender:Address,from:Address,amount:i128) | () | spender | Positive rejects; authenticated zero no-op | InvalidAmount, OrdinaryBurnDisabled |
| mint(to:Address,amount:i128) | () | bound controller contract invocation | Increase balance/supply only from authenticated controller LOCK execution | InvalidAmount, SupplyCap, ArithmeticOverflow |
| burn_for_redeem(from:Address,amount:i128) | () | bound controller and from authorization | Decrease owned balance/supply within holder-authorized redeem | InvalidAmount, InsufficientBalance |

Views (no auth): controller()→Address, balance(id:Address)→i128, allowance(from:Address,spender:Address)→i128, decimals()→u32, name()→String, symbol()→String, total_supply()→i128. Missing balance reads zero only after required restoration. Expired allowance reads zero. There is no issuer clawback, freeze, arbitrary balance edit or independent minting key.

## Types

All structures below are exact design shapes. Soroban structs encode as ScMap with field names and exact SCVal types; tagged enums encode by their declared names and positional variant arguments. Separate JSON types are defined in [api.md](api.md).

```text
LockIntent (Solidity tuple order)
  depositor:address, units:uint64, digest:bytes32, createdAt:uint64,
  cancelRequested:bool, refunded:bool

ControllerConfig
  setup:Option<Address>, gateway:Address, gas_service:Address,
  xlm_sac:Address, source_alias:String, binding:Option<Binding>,
  ready_sent:bool
Binding
  vault:BytesN<20>, source_token:BytesN<20>, receipt:Address,
  stellar_alias:String, domain:BytesN<32>, wire_config_digest:BytesN<32>
LockState
  Minted(digest:BytesN<32>, holder:Address, units:u64)
  Cancelled(digest:BytesN<32>, units:u64, ack_sent:bool)
RedeemIntent
  holder:Address, evm_recipient:BytesN<20>, units:u64,
  digest:BytesN<32>
Allowance
  amount:i128, expiration_ledger:u32
```

Store EVM recipient kind/bytes for each original lock as immutable companion fields used to rebuild the exact original LOCK; the public LockIntent tuple retains the fields above. Store LOCK digest as SHA-256 of entire original LOCK bytes. RedeemIntent digest is SHA-256 of original RELEASE bytes. Hashes from transport services use their upstream Keccak/ID format and are recorded independently.

## Storage

| Contract / key | Kind | Value | Lifetime |
|---|---|---|---|
| Vault immutable route | EVM immutable/state | token, gateway, gasService, stellarChain/controller, domainId, expectedConfigDigest | Entire deployment |
| Vault ready, accountedBacking, lastLockNonce | EVM state | bool, uint256 raw source backing, uint64 | Entire deployment |
| Vault locks[nonce] and original recipients[nonce] | EVM mapping | LockIntent and (uint8,bytes32) original recipient | Retain terminal history |
| Vault released[nonce] | EVM mapping | bool | Never clear |
| Controller config, next counter | Soroban instance | ControllerConfig, u64 last redeem nonce | Durable; bind once; setup=None after binding |
| Controller Lock(nonce) | persistent | LockState | Never delete terminal replay/cancellation records |
| Controller Redeem(nonce) | persistent | RedeemIntent | Never delete |
| Receipt controller/metadata/supply | instance | Address, String/String/u32, i128 | Durable |
| Receipt Balance(address) | persistent | i128 | Delete zero only after authoritative load |
| Receipt Allowance(owner,spender) | persistent | Allowance | May remove revoked/expired allowance after authoritative load |

Critical keys never use temporary storage. Maintenance threshold 17,280 ledgers, target 120,960, capped by actual network TTL bounds with threshold<target. Restore unknown archived entries before reads/writes. Extend code and instance together, and accessed critical keys when below threshold. Later operator upkeep targets at most 25 indexed eligible keys/batch with fee bounds. An RPC failure or unavailable historical key does not establish absence. Restoration failure aborts the state-changing operation.

## Parameters

| Parameter | Value / binding | Meaning |
|---|---|---|
| chain ID | 11155111 | Sepolia only |
| source / receipt decimals | 18 / 7 | Exact quantity backing |
| SCALE | 100000000000 | Source raw per receipt raw |
| MAX_UNITS | 1000000000000 | Aggregate receipt cap per domain |
| lock/redeem nonce | u64, positive, monotonic local counter | Separate namespaces, no required delivery order |
| cancellation delay | 3600 source-chain seconds | Original depositor may request terminal cancellation |
| EVM deadline | now ≤ validUntil | Signed call validity |
| Stellar deadline | current ledger ≤ valid_until_ledger | Invocation validity, inclusive |
| gas payment | 0 < exact payment ≤ signed fee cap | Fee-only authority, no deduction from collateral |
| G/C recipient | kind 0/1 and 32 raw nonzero bytes | CRC-checked StrKey at app boundary; mapped to canonical ScAddress |

## State-changing operations

### Bind and READY

1. Verify setup authorization, unbound state, nonzero EVM token/vault and canonical Stellar aliases/dependencies. Check receipt.controller()==current controller and decimals()==7.
2. Recompute the approved domain and configuration fingerprint. Require equality to wire_config_digest. Store binding and consume setup in one transaction.
3. announce_ready verifies binding, not ready_sent, payer auth, deadline and exact positive capped fee. Set sent, pay_gas and call_contract with READY atomically.
4. Approved EVM READY verifies exact controller peer, domain, nonce=1 and expected fingerprint; require ready=false, set true and emit Ready. Duplicate valid READY aborts. Delay recovers the original transport.

### Lock and mint

EVM lock, requestCancel and the business _execute handler use one reentrancy guard per invocation. Do not guard both the inherited execute wrapper and its nested handler. Use checks-effects-interactions, checked amount/counter/deadline conversions and exact source-token deltas; any failure unwinds both local state and synchronous gateway/gas calls.


1. EVM verifies READY, payment, deadline, source amount>0, exact divisibility by SCALE, aggregate cap and canonical recipient kind/bytes. Increment counter with overflow check.
2. Write lock/recipient/digest/time, increase accountedBacking. Transfer exact amount from depositor and require exact vault balance delta.
3. Pay EVM Gas Service with vault as sender and depositor as refundAddress; call Gateway with exact LOCK. Emit Locked and return nonce. Any local failure rolls back token, state and gas calls.
4. Stellar generated execute consumes valid approval, then requires exact source alias/normalized EVM peer, bound domain/wire and untouched nonce. Reject controller, receipt, gateway or gas service as destination.
5. Store Minted and invoke receipt.mint(holder,i128(units)) atomically with mint_v1. If Cancelled already exists, reject ConflictingTerminal. Same finalized digest/nonce rejects Replay, never mints again.

### Request cancellation, tombstone and refund

1. Original EVM depositor alone can requestCancel on existing unrequested/unrefunded lock when timestamp≥createdAt+3600 and fee/deadline pass.
2. Reconstruct original CANCEL from units and stored LOCK digest, mark request, send gas/message and emit CancelRequested atomically.
3. Stellar authenticates CANCEL exactly as LOCK. Untouched nonce becomes Cancelled immediately. Minted→CANCEL rejects ConflictingTerminal. Existing Cancelled exact digest rejects Replay. Changed digest/units rejects DigestMismatch. No ACK is funded in this receive transaction.
4. Any separate payer may call send_cancel_ack, authorizing exact fee/deadline. Require Cancelled and ack_sent=false. Reconstruct immutable ACK, mark sent and send gas/message atomically.
5. Approved EVM ACK requires requested original lock, matching units/digest and refunded=false. Mark refunded, decrement backing by units×SCALE, transfer exact source quantity to original depositor and emit CancelRefunded. Require exact vault and recipient deltas. Failure reverts; timeout alone has no effect.
6. ACK delay recovers the original outbound message. Mint winning the race preserves the holder's ordinary redeem rights; no source cancellation refund follows.

### Redeem and release

1. Restore original holder balance and controller records. Validate holder auth on full invocation, positive bounded units, canonical nonzero EVM recipient excluding vault, fee and deadline. Check nonce counter.
2. Save RedeemIntent, invoke receipt.burn_for_redeem(holder,units) with controller authorization and holder burn subtree. Holder pays Stellar Gas Service. Send immutable RELEASE and emit redeem_v1 atomically, returning redeem nonce.
3. EVM approved RELEASE checks exact Stellar peer/route/domain/wire, units, recipient, unconsumed released[nonce] and sufficient accountedBacking.
4. Mark released, subtract exact source backing, perform exact transfer and emit Released. RELEASE never consumes an original lock record; receipts can be transferred and pooled.
5. Signed holder/destination/units/payer cannot change during retry. Failed local invocation has no committed redemption. A committed burn with delayed release remains an outstanding claim.

### Receipt transfers and allowances

Check required signer before any balance/allowance write. Reject negative amount. Nonexpired allowance is valid through expiration_ledger inclusive; zero approval may revoke at an older ledger. transfer_from checks spender allowance and balance, decrements allowance even for self-transfer, then performs checked balance changes. Zero standard transfers may emit the normal event after auth. Positive mint and burn_for_redeem require controller-scoped invocation. Positive ordinary burn/burn_from rejects atomically; zero is authenticated no-op without a burn event.

## Events

EVM event fields preserve historical layouts and indexed nonce/depositor or recipient. The new control events use the indexed fields below as the exact proposed ABI.

| Event | Topics / indexed fields | Data |
|---|---|---|
| Locked | signature, nonce:uint64, depositor:address | units:uint64, recipientKind:uint8, recipient:bytes32 |
| Released | signature, nonce:uint64, recipient:address | units:uint64, commandId:bytes32 |
| Ready | signature, domain:bytes32 | digest:bytes32, commandId:bytes32 |
| CancelRequested | signature, nonce:uint64 | digest:bytes32, units:uint64 |
| CancelRefunded | signature, nonce:uint64, depositor:address | units:uint64, commandId:bytes32 |

Stellar controller topics are [Symbol(event),domain:BytesN<32>,nonce:u64]. READY uses nonce=1.

| Symbol | Data tuple |
|---|---|
| mint_v1 | (holder:Address,units:u64) |
| redeem_v1 | (holder:Address,evm_recipient:BytesN<20>,units:u64) |
| cancel_v1 | (digest:BytesN<32>,units:u64) |
| ack_v1 | (digest:BytesN<32>,units:u64,payer:Address) |
| ready_v1 | (config_digest:BytesN<32>,payer:Address) |

Receipt topics/data use the plain-Address SEP-41 events: [transfer,from,to]→i128 amount; [approve,from,spender]→(i128 amount,u32 expiration); [mint,controller,to]→i128 amount; [burn,from]→i128 amount. Emit burn only for actual controlled positive redemption. Token events are corroboration, never the bridge operation ID. Successful READY/ACK controller events prove outbound submission only. The original payload and gateway metadata supply missing digests/transport IDs for verified correlation.

## Errors

The following Soroban ContractError u32 codes are the exact proposed product error registry, shared for code generation across controller, receipt and adapter. Each contract exposes only applicable cases. Unknown host/RPC/upstream errors retain their original namespace.

| Code | Name | Raised by |
|---|---|---|
| 1 | InvalidConfiguration | Constructors and bind |
| 2 | Unauthorized | Explicit role mismatch; host require_auth may abort earlier |
| 3 | NotBound | Controller state-changing calls |
| 4 | AlreadyBound | Repeated bind |
| 5 | AlreadySent | Repeated READY/ACK send |
| 6 | UnexpectedSource | Wrong source alias/peer |
| 7 | InvalidWire | Header/version/kind/length/domain/nonce decode |
| 8 | InvalidAmount | Zero/out-of-cap bridge units; negative token amount |
| 9 | InvalidRecipient | Invalid or excluded destination |
| 10 | InvalidFee | Zero/negative/excess fee or invalid cap |
| 11 | Expired | Deadline/positive allowance expiry validation |
| 12 | NonceExhausted | Counter overflow |
| 13 | Replay | Already consumed same terminal business message |
| 14 | ConflictingTerminal | Mint versus cancellation, or ACK against Minted |
| 15 | DigestMismatch | Inconsistent immutable digest/units |
| 16 | InsufficientBalance | Token/holder balance |
| 17 | InsufficientAllowance | Missing/expired/insufficient delegated allowance |
| 18 | ArithmeticOverflow | Checked arithmetic or normalized zero/overflow |
| 19 | SupplyCap | Receipt supply would exceed cap |
| 20 | OrdinaryBurnDisabled | Positive burn/burn_from |
| 21 | NotFound | Missing lock for ACK or missing required stored intent |
| 22 | Paused | Oracle publish while paused |
| 23 | InvalidFrame | Source time, frame, precision/identity validation |
| 24 | NonMonotonicFrame | Duplicate/older time or decreasing source ledger |
| 25 | NotPaused | Publisher rotation while live |
| 26 | StageAlreadyComplete | Repeated fixed bootstrap stage |
| 27 | StagePrerequisite | Missing prerequisite for bootstrap emitter |
| 28 | UnexpectedAddress | Created child differs from fixed predicted address |

EVM custom errors have these exact proposed signatures: InvalidConfiguration(), InvalidAmount(), MissingGasPayment(), InexactTransfer(), UnexpectedSource(), ReleaseAlreadyProcessed(uint64), InvalidReleaseRecipient(), InvalidStellarRecipient(), NotReady(), ReadyAlreadyProcessed(), FeeExceeded(), Expired(), NonceExhausted(), LockNotFound(uint64), Unauthorized(), CancelTooEarly(uint64), CancelAlreadyRequested(uint64), RefundAlreadyProcessed(uint64), DigestMismatch(), InvalidWire(). Existing seven prototype error signatures retain their meaning. Token allowance/balance and gateway failures propagate their pinned upstream errors. Reentrancy rejection preserves full rollback. For all decoders reject unknown kind/version/domain and trailing bytes before any asset effect.

## Fixture bootstrap interface

The fixture-only bootstrap is a proposed immutable Setup-authorized helper for the two unguarded upstream initializers. It has no arbitrary dispatcher, token-transfer, bridge or pool-policy authority.

| Function | Returns | Auth | Effect | Errors |
|---|---|---|---|---|
| __constructor(plan:BootstrapPlan) | () | deployment transaction | Bind exact setup, hashes, salts and predicted local dependencies | InvalidConfiguration |
| deploy_comet_factory() | Address | plan.setup | Atomic deploy pinned factory + init(comet_pool_hash), verify predicted address, consume stage 1 | StageAlreadyComplete, UnexpectedAddress, upstream init failure |
| deploy_emitter() | Address | plan.setup | After stage 1 and configured CPAL presence, atomic deploy pinned emitter + initialize(blnd,backstop,cpal), consume stage 3 | StageAlreadyComplete, StagePrerequisite, UnexpectedAddress, upstream init failure |
| plan() | BootstrapPlan | none | Immutable public plan |
| comet_factory(), emitter() | Option<Address> each | none | Confirmed local stage result |

```text
BootstrapPlan = {
  setup:Address,comet_factory_hash:BytesN<32>,comet_pool_hash:BytesN<32>,
  emitter_hash:BytesN<32>,comet_factory_salt:BytesN<32>,emitter_salt:BytesN<32>,
  expected_comet_factory:Address,expected_emitter:Address,
  blnd:Address,backstop:Address,cpal:Address
}
```

All addresses are predicted from exact plan/network/factory salt rules before construction; expected backstop may be a forward reference. deploy_emitter requires committed stage 1 and the configured CPAL token reporting decimals 7 and total_supply=1000000000 before initialization; the operator additionally verifies factory registration and pinned bytes in F2. Each helper uses fixed configured arguments and compares actual created address. Deploy+init+result marker+stage_v1 event share one transaction. A failing nested call leaves no committed child or marker. Storage is durable instance plan plus completed stage/address values. stage_v1 topics=[symbol,stage:u32] data=Address, where stage is 1 or3. Repeated completed stage rejects StageAlreadyComplete. Actual call/auth/resource traces remain IV-B06 validation.

## Wire and identity

Common prefix is ASCII MLAR (4), version u8=1, kind u8, domain Bytes32 (32), all exact bytes. Integers are unsigned big-endian; no delimiters/padding beyond fixed widths.

| Kind | Suffix after 38-byte prefix | Total bytes | Direction |
|---|---|---|---|
| 1 LOCK | nonce:u64, units:u64, recipient_kind:u8, recipient:32 | 87 | Sepolia→Stellar |
| 2 RELEASE | nonce:u64, units:u64, EVM recipient:20 | 74 | Stellar→Sepolia |
| 3 READY | nonce:u64=1, config digest:32 | 78 | Stellar→Sepolia |
| 4 CANCEL | lock nonce:u64, original units:u64, SHA-256 original LOCK:32 | 86 | Sepolia→Stellar |
| 5 CANCEL_ACK | Same CANCEL suffix | 86 | Stellar→Sepolia |

Domain = SHA-256(ASCII MultiLar collateral v1 || Sepolia chain ID BE-u64 || source token (20 bytes) || vault (20 bytes) || SHA-256(Stellar alias UTF8) || SHA-256(controller canonical StrKey UTF8)). Fingerprint = SHA-256(ASCII MultiLar ready config v1 || seven SHA-256 terms in order [Stellar passphrase, source alias, Stellar alias, Stellar Gateway, Stellar Gas Service, XLM SAC, receipt] || SCALE BE-u64 || MAX_UNITS BE-u64 || version u8). Domain, fingerprint, plan digest and transport hash have different definitions. D07 adds no epoch.

## External interfaces and mocks

| Provider | Exact boundary and ownership |
|---|---|
| EVM Axelar | [AxelarExecutable](https://github.com/axelarnetwork/axelar-gmp-sdk-solidity/blob/30196ca7cb9479fd5f79f0668523bd2a488093ed/contracts/executable/AxelarExecutable.sol) owns approval. Vault owns business replay, custody and recipient checks. Gas Service payNativeGasForContractCall(vault,stellarAlias,controller,payload,refundAddress) receives msg.value. |
| Stellar Axelar | call_contract(caller:Address,destination_chain:String,destination_address:String,payload:Bytes); is_message_approved(source_chain,message_id,source_address,contract_address,payload_hash)→bool; is_message_executed(source_chain,message_id)→bool. [Pinned messaging interface](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gateway/src/messaging_interface.rs). |
| Stellar gas | pay_gas(sender,destination_chain,destination_address,payload,spender,Token{address,amount},metadata) and add_gas(sender,message_id,spender,Token), with spender auth. [Pinned source](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gas-service/src/interface.rs). refund requires service operator, so refunds are separately observed rather than promised by MultiLar. |
| Blend | submit(from:Address,spender:Address,to:Address,requests:Vec<Request>)→Positions. Request={request_type:u32,address:Address,amount:i128}. Positions={liabilities:Map<u32,i128>,collateral:Map<u32,i128>,supply:Map<u32,i128>}. [Pinned interface](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/contract.rs). Baseline all three caller addresses are actor; normal submit transfers directly under auth. |
| Blend requests | 0 supply stable; 1 withdraw lender supply; 2 supply collateral receipt; 3 withdraw collateral; 4 borrow TUSD; 5 repay. Requests 0–5 use underlying raw quantities and exact reserve address. Request 6 uses liquidatee address and whole percentage of current auction. No standing allowance is required by baseline submit. |
| Blend auction | new_auction(auction_type:u32,user:Address,bid:Vec<Address>,lot:Vec<Address>,percent:u32)→AuctionData; get_auction(auction_type:u32,user:Address)→AuctionData, may fail if absent. AuctionData={bid:Map<Address,i128>,lot:Map<Address,i128>,block:u32}. Map quantities for user liquidation are position shares. V4.c creates 40% borrower auction then fills 100% of that auction. |
| Test fixtures | Selected TEST-USTRY is a fixed-supply 18-decimal mock; TUSD/TBLND are valueless issued SACs. Unmodified Blend/Comet/backstop and exact setup remain [RD12.b](../design/e2e-credit-fixture.md#selected-fixture-specification-rd12b). No issuer redemption claim. Synthetic oracle is limited to separately labelled guard tests. |

[Approved control-plane specification](../design/e2e-collateral-control.md#detailed-v1-control-plane-specification--2026-12-07-ict) · [Original byte vectors](../design/phase1-wire-v1.md#golden-vectors)
