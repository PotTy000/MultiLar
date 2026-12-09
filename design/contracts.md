# Collateral contract specification

One vault holds the fixed mock source asset. One Stellar controller owns issuance/redemption, and one custom token owns standard receipt balances and allowances. [Transport](transport.md) is authoritative for exact wire bytes, peers, fee method and units.

## Sepolia token and vault

`TestUstry(address initialHolder)` has name `MultiLar Test USTRY`, symbol `TEST-USTRY`, ERC-20 18 decimals and mints exactly 100000 tokens once to a nonzero initial holder. No fee, rebase, further issuance, issuer clawback or custody administrative override. Approved TEST-AAPL source is prototype evidence.

| Solidity entry point | Expected behavior |
|---|---|
| `constructor(address token,address gateway,address gasService,string stellarAlias,string controller,bytes32 expectedReadyDigest)` | Verify Sepolia, deployed code and exact canonical config, set immutable refs and domain, zero backing/counter, ready=false. |
| `lock(uint256 amount,uint8 recipientKind,bytes32 recipient,uint256 feeMaxWei,uint64 validUntil) payable returns (uint64)` | User caller. Require ready, exact amount/recipient/allowance and authorized gas/deadline. Allocate next lock nonce, add raw backing, persist original record and debit token exactly. Submit LOCK atomically. |
| `requestCancel(uint64 lockNonce,uint256 feeMaxWei,uint64 validUntil) payable` | Original depositor, state LOCKED, chain seconds ≥ stored createdAt+3600, exact capped fee. Mark CANCEL_REQUESTED and submit matching encoded body. |
| Axelar inherited `execute(bytes32,string,string,bytes)` | SDK auth and nonreentrant handler for READY, RELEASE and ACK. |
| `getLock(uint64 nonce) view returns (address depositor,uint64 units,bytes32 digest,uint64 createdAt,uint8 state)` | Unrestricted read. State 0 absent (all other fields zero), 1 LOCKED, 2 CANCEL_REQUESTED, 3 REFUNDED. This state describes the deposit or its cancellation, independent of later holder changes. |
| `accountedBacking() view returns (uint256)`, `lastLockNonce() view returns (uint64)`, `released(uint64) view returns (bool)`, `ready() view returns (bool)`, `domainId() view returns (bytes32)`, `expectedReadyDigest() view returns (bytes32)` | Exact view readback. Backing stays in original source raw units and is divided exactly for reconciliation. Existing gateway/token/gasService/stellarChain/stellarController views remain. |

Persistent Solidity records are `lockNonce -> getLock tuple` and `redeemNonce -> bool released`. Domain is immutable per instance. On LOCK record SHA-256 of original payload and block seconds. Address verification is as defined in wire plus app control. Verify vault credit and depositor debit equal the requested source amount. For RELEASE require unused redeem nonce, positive capped quantity, valid payout and sufficient accounted backing. Mark used, debit and transfer exactly; no per-origin lock update. READY requires expected digest and original false flag. CANCEL_ACK requires exactly a requested lock, verifies original units and digest, marks REFUNDED and debits like RELEASE, with destination determined only by recorded depositor. On payout compare vault debit and recipient credit. Exclude unsolicited deposits from backing. Use checks-effects-interactions and one reentrancy guard on the asset methods and inner Axelar business handler, not nested around both wrapper and handler. Revert effects on any synchronous token, Gateway or gas call failure. Unrelated balance is neither claim collateral nor spendable gas.

| Solidity event | Indexed fields |
|---|---|
| `Locked(uint64 nonce,address depositor,uint64 units,uint8 recipientKind,bytes32 recipient)` | nonce, depositor |
| `Ready(bytes32 domain,bytes32 digest,bytes32 commandId)` | domain |
| `Released(uint64 nonce,address recipient,uint64 units,bytes32 commandId)` | nonce, recipient |
| `CancelRequested(uint64 nonce,bytes32 digest,uint64 units)` | nonce |
| `CancelRefunded(uint64 nonce,address depositor,uint64 units,bytes32 commandId)` | nonce, depositor |

Custom errors (zero args unless given): InvalidConfiguration, NotReady, InvalidAmount (precision/limit/backing), MissingGasPayment, InvalidFee (cap/deadline), InvalidPayload (format/domain/config), UnexpectedSource, ReleaseAlreadyProcessed(uint64 nonce), InvalidReleaseRecipient, AlreadyReady, NotDepositor, CancelTooEarly, InvalidLockState, NonceExhausted, InexactTransfer. Rejected upstream auth/transfer returns underlying failure. Derive vault domain from the manifest emitter for events without domain.

## Stellar controller

The constructor fixes setup signer, gateway, gas service, XLM SAC, Sepolia alias and intended Testnet network. All contract amounts passed into receipt internal APIs are positive u64 and converted to i128 exactly. `Result<_,ControllerError>` denotes contract success or atomic typed error.

| Entry | Authority and effects |
|---|---|
| `__constructor(setup:Address, gateway:Address, gas_service:Address, xlm_sac:Address, sep_alias:String)` | Bind config with code/address and exact network/alias checks. State UNBOUND. |
| `bind(vault:BytesN<20>,source_token:BytesN<20>,receipt:Address,stellar_alias:String,wire_config_digest:BytesN<32>)->Result<(),ControllerError>` | Exact one-time setup auth. Check positive canonical refs, receipt controller and decimals, derive local domain/fingerprint and compare digest. Verify foreign deployment via signed setup preflight. Permanently consume setup capability. |
| `announce_ready(payer:Address,fee_stroops:i128,fee_max:i128,valid_until_ledger:u32)->Result<(),ControllerError>` | Bound, not sent. Payer auth on exact fee tuple and XLM spend; set ready_sent and atomically submit READY. Retry original approved transport when delayed. |
| `execute(source_chain:String,message_id:String,source_address:String,payload:Bytes)->Result<(),ControllerError>` | Pinned derive-only Axelar wrapper, approval before inner business handler. Bound and exact peer. Accept LOCK/CANCEL only. |
| `send_cancel_ack(lock_nonce:u64,payer:Address,fee_stroops:i128,fee_max:i128,valid_until_ledger:u32)->Result<(),ControllerError>` | Only terminal Cancelled with ack_sent=false. Exact payer auth. Set sent and submit deterministically reconstructed ACK atomically. |
| `redeem(holder:Address,units:u64,evm_recipient:BytesN<20>,fee_stroops:i128,fee_max:i128,valid_until_ledger:u32)->Result<u64,ControllerError>` | Exact holder auth including actual receipt burn intent and gas spend. Check on-wallet balance, amount and recipient, allocate redeem nonce, persist full commitment, atomically burn, fund and submit RELEASE. Return nonce. |

Public views `route()->Option<Route>`, `ready_sent()->bool`, `lock_terminal(nonce:u64)->Option<LockTerminal>`, `redemption(nonce:u64)->Option<Redemption>`, `gateway()->Address`, `gas_service()->Address`, `xlm_sac()->Address` and `sep_alias()->String`. Config, bound state, ready flag and counter live in instance storage. `Route={domain:BytesN<32>,vault:BytesN<20>,source_token:BytesN<20>,receipt:Address,stellar_alias:String,wire_config_digest:BytesN<32>}`. Persist keys `Lock(u64)` and `Redemption(u64)` in the immutable domain. Values:

- `LockTerminal::Minted(MintedLock)` or `LockTerminal::Cancelled(CancelledLock)`. `MintedLock={digest:BytesN<32>,holder:Address,units:u64}`, `CancelledLock={digest:BytesN<32>,units:u64,ack_sent:bool}`.
- `Redemption{holder:Address,evm_recipient:BytesN<20>,units:u64,digest:BytesN<32>}`.

Authorized LOCK requires unused terminal key. Decode exact address arm and reject controller, receipt, Gateway and Gas Service destinations. Write Minted and mint atomically. Authorized CANCEL also requires unused terminal key; persist Cancelled immediately without funding ACK. Once one wins, the other fails for that nonce even on an otherwise exact delivery. Multiple out-of-order source nonces are independent. Terminal records cannot be unset or changed to another terminal state.

All Rust named structs use Soroban contracttype SCMap with field-name Symbols sorted in canonical host order. Tagged variants use the contracttype SCVec of variant Symbol followed by one named payload SCMap. Optional read None is SCV_VOID; no ad hoc JSON encodings on-chain. Type names in logs/interfaces do not replace positional metadata in observer evidence. Controller event topics are `(Symbol,BytesN<32> domain,u64 nonce)`. Data is tuple-encoded SCVec in declared order:

| Symbol | Data |
|---|---|
| mint_v1 | (holder:Address,units:u64) |
| redeem_v1 | (holder:Address,evm_recipient:BytesN<20>,units:u64) |
| cancel_v1 | (digest:BytesN<32>,units:u64) |
| ack_v1 | (digest:BytesN<32>,units:u64,payer:Address) |
| ready_v1 | (config_digest:BytesN<32>,payer:Address) with nonce 1 |

Controller error codes: 1 InvalidConfig, 2 NotBound, 3 AlreadyBound, 4 InvalidPayload, 5 UnexpectedPeer, 6 InvalidRecipient, 7 InvalidAmount, 8 TerminalLock, 9 InvalidAckState, 10 AlreadyAnnounced, 11 InvalidFee, 12 NonceExhausted, 13 NotApproved. Axelar derive maps unsuccessful approval to NotApproved. Missing signature, host archive and downstream failures remain their own errors. READY/ACK events establish submission only; [app](application.md) correlates actual delivery.

## Receipt token and archival

`__constructor(controller:Address)` fixes issuership, name `MultiLar USTRY Receipt`, symbol `mlUSTRY`, decimals 7. Store controller and total supply (i128) in instance. Store positive balance i128 under `Balance(Address)` and `Allowance(from,spender)` with amount i128 and inclusive expiry ledger u32 in persistent storage. Zero/expired holdings may be removed only after authoritative access. View methods: `controller()->Address`, `balance(id:Address)->i128`, `allowance(from:Address,spender:Address)->i128`, `total_supply()->i128`, `decimals()->u32`, `name()->String` and `symbol()->String`. Return zero for authoritative absence or exhausted/expired allowance. A missing restore is a failure.

| Function | Authorization and mutation |
|---|---|
| `approve(from:Address,spender:Address,amount:i128,live_until_ledger:u32)` | from. Reject negative and positive allowance with expiry earlier than current ledger. Replace amount; zero revokes. |
| `transfer(from:Address,to:Address,amount:i128)` | from. Valid G/C addresses and sufficient balance, nonnegative amount and checked deltas. Self transfer checks funds without net mutation. |
| `transfer_from(spender:Address,from:Address,to:Address,amount:i128)` | spender. For positive amount require nonexpired sufficient allowance and balance, consume allowance even for self transfer. |
| `mint(holder:Address,units:u64)` | Exact controller invocation only. Positive and supply cap. |
| `burn_for_redeem(holder:Address,units:u64)` | Exact controller invocation from holder-authenticated redeem. Positive units, sufficient holder balance and supply. |
| `burn(from:Address,amount:i128)`, `burn_from(spender:Address,from:Address,amount:i128)` | Reject positive or negative amount. Zero authenticated no-op by from/spender respectively. |

Token errors 1 InvalidAmount, 2 InsufficientBalance, 3 InsufficientAllowance, 4 InvalidExpiry, 5 SupplyCap, 6 OrdinaryBurnDisabled. Token events use legacy SEP-41 encodings. Topics are (approve,from,spender) and data SCVec(i128,u32), (transfer,from,to) with i128, (mint,holder) with i128, (burn,holder) with i128. Direct and delegated transfers, including zero amount, use transfer. Zero ordinary burns emit nothing. Mint and holder redeem each emit one supply-change event. The receipt's SEP-41 subset supports base Address transfer and excludes muxed address input and ordinary positive burn. [SEP-41](https://github.com/stellar/stellar-protocol/blob/f00668e450b9df6f541061f78d104d095cce8ee9/ecosystem/sep-0041.md) · [Pinned Blend token compatibility](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/research/receipt-lending-compatibility.md)

Critical instance/persistent data still owns rights after archival. Restore exact required ledger keys with prepared restore list or explicit restoration before resimulation where necessary. Never interpret archival or failed provider access as unused. Extend loaded keys and code/instance below 17,280 ledgers toward 120,960, capped by host limits with threshold < target. Require bounds sufficient for one operating day. Maintain ≤25 indexed keys per upkeep batch from verified evidence. Prioritize code/instance, live claims and terminal rights. Terminal records are permanent. [Stellar restoration](https://developers.stellar.org/docs/learn/fundamentals/contract-development/storage/state-archival)
