# Smart contracts

The vault holds the test asset on Sepolia. The Stellar controller authorizes minting and redemption. The receipt contract stores balances and allowances. [Transport](bridge-delivery.md) is authoritative for exact wire bytes, peers, fee method and units.

## Sepolia token and vault

`UstryToken(address initialHolder)` has name and symbol `USTRY`, ERC-20 18 decimals and mints exactly 100000 tokens once to a nonzero initial holder. No fee, rebase, further issuance, issuer clawback or custody administrative override.

| Solidity entry point | Expected behavior |
|---|---|
| `constructor(address token,address gateway,address gasService,string stellarAlias,string controller,bytes32 expectedReadyDigest)` | Verify Sepolia, deployed code and exact canonical config, set immutable refs and domain, zero backing/counter, ready=false. |
| `lock(uint256 amount,uint8 recipientKind,bytes32 recipient,uint256 feeMaxWei,uint64 validUntil) payable returns (uint64)` | User caller. Require ready, exact amount/recipient/allowance and authorized gas/deadline. Allocate next lock nonce, add raw backing, persist original record and debit token exactly. Submit LOCK atomically. |
| `requestCancel(uint64 lockNonce,uint256 feeMaxWei,uint64 validUntil) payable` | Original depositor, state LOCKED, chain time at or after `createdAt + 3600`, exact capped fee. Mark CANCEL_REQUESTED and submit matching encoded body. |
| Axelar inherited `execute(bytes32,string,string,bytes)` | SDK auth and nonreentrant handler for READY, RELEASE and ACK. |
| `getLock(uint64 nonce) view returns (address depositor,uint64 units,bytes32 digest,uint64 createdAt,uint8 state)` | Unrestricted read. State 0 absent (all other fields zero), 1 LOCKED, 2 CANCEL_REQUESTED, 3 REFUNDED. This state describes the deposit or its cancellation, independent of later holder changes. |
| `accountedBacking() view returns (uint256)`, `lastLockNonce() view returns (uint64)`, `released(uint64) view returns (bool)`, `ready() view returns (bool)`, `domainId() view returns (bytes32)`, `expectedReadyDigest() view returns (bytes32)` | Exact view readback. Backing stays in original source raw units and is divided exactly for reconciliation. Existing gateway/token/gasService/stellarChain/stellarController views remain. |

**Storage**

| Record | Value |
|---|---|
| Lock | Nonce maps to `getLock` tuple; original payload SHA-256 and creation time in block seconds |
| Release | Redemption nonce maps to processed flag |
| Domain | Immutable per vault |

**Execution**

- LOCK: validate the recipient as specified in [Bridge delivery](bridge-delivery.md#message-format) and in the app. Verify the exact depositor debit and vault credit.
- READY: require the expected digest and `ready=false`.
- RELEASE: require an unused redemption nonce, positive capped quantity, valid payout address and sufficient accounted backing. Mark processed, debit backing and transfer. Do not update the original lock.
- CANCEL_ACK: require CANCEL_REQUESTED and matching original units and digest. Mark REFUNDED, debit backing and refund the recorded depositor only.

Verify exact vault debit and recipient credit on payout. Use checks-effects-interactions and one reentrancy guard on asset methods and the inner Axelar business handler, not both wrapper and handler. A synchronous token, Gateway or gas failure reverts all effects. Unsolicited balances are neither claim backing nor spendable gas.

**Events**

| Solidity event | Indexed fields |
|---|---|
| `Locked(uint64 nonce,address depositor,uint64 units,uint8 recipientKind,bytes32 recipient)` | nonce, depositor |
| `Ready(bytes32 domain,bytes32 digest,bytes32 commandId)` | domain |
| `Released(uint64 nonce,address recipient,uint64 units,bytes32 commandId)` | nonce, recipient |
| `CancelRequested(uint64 nonce,bytes32 digest,uint64 units)` | nonce |
| `CancelRefunded(uint64 nonce,address depositor,uint64 units,bytes32 commandId)` | nonce, depositor |

**Errors**

| Error | Detail |
|---|---|
| `InvalidConfiguration` | |
| `NotReady` | |
| `InvalidAmount` | precision/limit/backing |
| `MissingGasPayment` | |
| `InvalidFee` | cap/deadline |
| `InvalidPayload` | format/domain/config |
| `UnexpectedSource` | |
| `ReleaseAlreadyProcessed(uint64 nonce)` | |
| `InvalidReleaseRecipient` | |
| `AlreadyReady` | |
| `NotDepositor` | |
| `CancelTooEarly` | |
| `InvalidLockState` | |
| `NonceExhausted` | |
| `InexactTransfer` | |

Custom errors take no arguments except `ReleaseAlreadyProcessed(uint64 nonce)`. Rejected upstream auth/transfer returns the underlying failure. Derive the vault domain from the configured emitter for events without domain.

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

**Views**

`route()->Option<Route>`, `ready_sent()->bool`, `lock_terminal(nonce:u64)->Option<LockTerminal>`, `redemption(nonce:u64)->Option<Redemption>`, `gateway()->Address`, `gas_service()->Address`, `xlm_sac()->Address` and `sep_alias()->String`.

**Types and storage**

| Kind | Key / value |
|---|---|
| Instance | Config, bound state, READY flag and counter |
| Persistent | `Lock(u64)` maps to `LockTerminal` |
| Persistent | `Redemption(u64)` maps to `Redemption` |

All keys belong to the immutable domain.

`Route={domain:BytesN<32>,vault:BytesN<20>,source_token:BytesN<20>,receipt:Address,stellar_alias:String,wire_config_digest:BytesN<32>}`.

- `LockTerminal::Minted(MintedLock)` or `LockTerminal::Cancelled(CancelledLock)`. `MintedLock={digest:BytesN<32>,holder:Address,units:u64}`, `CancelledLock={digest:BytesN<32>,units:u64,ack_sent:bool}`.
- `Redemption{holder:Address,evm_recipient:BytesN<20>,units:u64,digest:BytesN<32>}`.

**Execution**

1. LOCK: require an unused terminal key. Decode the exact address arm and reject controller, receipt, Gateway and Gas Service destinations. Write Minted and mint atomically.
2. CANCEL: require an unused terminal key and persist Cancelled without funding ACK.
3. LOCK and CANCEL are mutually exclusive for each nonce. Nonces can arrive out of order. Terminal records cannot be unset or changed to the other terminal state.

**Events and encoding**

Named Rust structs use Soroban contracttype SCMap with field-name Symbols sorted in canonical host order. Tagged variants use the contracttype SCVec of variant Symbol followed by one named payload SCMap. Optional read None is SCV_VOID; no ad hoc JSON encodings on-chain.

The indexer matches records by transaction event position. Controller event topics are `(Symbol,BytesN<32> domain,u64 nonce)`. Data is tuple-encoded SCVec in declared order:

| Symbol | Data |
|---|---|
| mint | (holder:Address,units:u64) |
| redeem | (holder:Address,evm_recipient:BytesN<20>,units:u64) |
| cancel | (digest:BytesN<32>,units:u64) |
| ack | (digest:BytesN<32>,units:u64,payer:Address) |
| ready | (config_digest:BytesN<32>,payer:Address) with nonce 1 |

**Errors**

| Code | Error |
|---:|---|
| 1 | `InvalidConfig` |
| 2 | `NotBound` |
| 3 | `AlreadyBound` |
| 4 | `InvalidPayload` |
| 5 | `UnexpectedPeer` |
| 6 | `InvalidRecipient` |
| 7 | `InvalidAmount` |
| 8 | `TerminalLock` |
| 9 | `InvalidAckState` |
| 10 | `AlreadyAnnounced` |
| 11 | `InvalidFee` |
| 12 | `NonceExhausted` |
| 13 | `NotApproved` |

Axelar derive maps unsuccessful approval to NotApproved. Missing signature, host archive and downstream failures remain their own errors. READY/ACK events establish submission only; [indexer](database.md#matching-gateway-and-contract-events) correlates actual delivery.

## Receipt token and archival

`__constructor(controller:Address)` fixes the controller, name and symbol `S-USTRY`, with 7 decimals.

**Storage**

| Key | Kind | Value |
|---|---|---|
| Controller | Instance | Issuance authority |
| Total supply | Instance | i128 |
| `Balance(Address)` | Persistent | Positive i128 |
| `Allowance(from,spender)` | Persistent | Amount i128, inclusive expiry ledger u32 |

Zero balances and expired allowances may be removed only after authoritative access.

**Views**

`controller()->Address`, `balance(id:Address)->i128`, `allowance(from:Address,spender:Address)->i128`, `total_supply()->i128`, `decimals()->u32`, `name()->String`, `symbol()->String`.

Return zero for authoritative absence or exhausted/expired allowance. Missing restoration is a failure.

**Entry points**

| Function | Authorization and mutation |
|---|---|
| `approve(from:Address,spender:Address,amount:i128,live_until_ledger:u32)` | from. Reject negative and positive allowance with expiry earlier than current ledger. Replace amount; zero revokes. |
| `transfer(from:Address,to:Address,amount:i128)` | from. Valid G/C addresses and sufficient balance, nonnegative amount and checked deltas. Self transfer checks funds without net mutation. |
| `transfer_from(spender:Address,from:Address,to:Address,amount:i128)` | spender. For positive amount require nonexpired sufficient allowance and balance, consume allowance even for self transfer. |
| `mint(holder:Address,units:u64)` | Exact controller invocation only. Positive and supply cap. |
| `burn_for_redeem(holder:Address,units:u64)` | Exact controller invocation from holder-authenticated redeem. Positive units, sufficient holder balance and supply. |
| `burn(from:Address,amount:i128)`, `burn_from(spender:Address,from:Address,amount:i128)` | Reject positive or negative amount. Zero authenticated no-op by from/spender respectively. |

**Errors**

| Code | Error |
|---:|---|
| 1 | `InvalidAmount` |
| 2 | `InsufficientBalance` |
| 3 | `InsufficientAllowance` |
| 4 | `InvalidExpiry` |
| 5 | `SupplyCap` |
| 6 | `OrdinaryBurnDisabled` |

**Events**

| Event | Topics after event name | Data |
|---|---|---|
| approve | from, spender | SCVec(i128,u32) |
| transfer | from, to | i128 |
| mint | holder | i128 |
| burn | holder | i128 |

Use legacy SEP-41 encoding. Direct and delegated transfers emit transfer, including zero amounts. Zero ordinary burns emit nothing. Mint and holder redemption emit one supply-change event each. Only base Address transfers are supported; no muxed-address input or positive ordinary burn.

[SEP-41](https://github.com/stellar/stellar-protocol/blob/f00668e450b9df6f541061f78d104d095cce8ee9/ecosystem/sep-0041.md), [Pinned Blend token compatibility](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/research/receipt-lending-compatibility.md)

**Storage lifetime**

- Archived balances, allowances and completed operations remain authoritative. Restore the exact required keys using the prepared restore list or explicit restoration before resimulation. Never treat an archived or unreadable key as unused.
- Extend loaded keys and code/instance below 17,280 ledgers toward 120,960, subject to host limits; threshold must be below target. Require bounds sufficient for one operating day.
- Process at most 25 indexed keys per upkeep batch, prioritizing code/instance, live claims and terminal rights. Terminal records remain permanent.

[Stellar restoration](https://developers.stellar.org/docs/learn/fundamentals/contract-development/storage/state-archival)

## Blend pool interfaces and ownership

Use unmodified Blend V2 at [c19abee5b9be4f49e0cda9057e87d343e5dcc095](https://github.com/blend-capital/blend-contracts-v2/tree/c19abee5b9be4f49e0cda9057e87d343e5dcc095). Pool owns reserves, debt/supply/collateral share accounting, cash movements, interest, liquidations and guards. All wallet calls target the exact pool and asset contract addresses from [deployment](deployment.md). Pool errors and events are authoritative. MultiLar owns only receipt issuance, redemption and quote publication. Collateral in pool possession is unavailable for holder burn until actually withdrawn.

| Pool entry | Type or use |
|---|---|
| `get_positions(address:Address)->Positions`, `get_reserve(asset:Address)->Reserve`, `get_config()->PoolConfig`, `get_reserve_list()->Vec<Address>` | Read at one verified ledger. Positions exposes `collateral`, `liabilities`, `supply`, each Map<u32,i128> by reserve index. |
| `submit(from:Address,spender:Address,to:Address,requests:Vec<Request>)->Positions` | Baseline actor signs all actor roles and required direct token auth. No standing pool allowance. |
| `new_auction(auction_type:u32,user:Address,bid:Vec<Address>,lot:Vec<Address>,percent:u32)->AuctionData` | Type 0 user liquidation. Keeper submits permissionlessly with separate fees. |
| `del_auction(auction_type:u32,user:Address)` | Pinned permissionless stale deletion. Ledger sequence must be at least `start + 500`; read exact generation and current ledger before fee confirmation. |
| `get_auction(auction_type:u32,user:Address)->AuctionData` | Positive read only. Returned bid and lot Map<Address,i128> are d/b shares, block u32 is auction's start ledger. |
| `queue_set_reserve(asset:Address,metadata:ReserveConfig)`, `set_reserve(asset:Address)->u32`, `set_status(pool_status:u32)` | Queue/status pool-admin; apply permissionless under upstream guard, including unlock. |

**Request types**

`Request={request_type:u32,address:Address,amount:i128}`

| Type | Action |
|---:|---|
| 0 | Supply |
| 1 | Withdraw supply |
| 2 | Supply collateral |
| 3 | Withdraw collateral |
| 4 | Borrow |
| 5 | Repay |
| 6 | Fill user liquidation auction |

For types 0-5, address identifies the reserve; amount is the underlying raw quantity (7 decimals), nonnegative and positive for relevant user actions. For type 6, address identifies the liquidatee and amount is the integer percentage of the remaining auction, not its creation percentage. Other request types are outside the app.

**Position calculations**

- Read reserve rates, positions, prices and pool config at the same verified ledger. Reserve rates already accrue through the getter invocation ledger.
- Supply or collateral underlying = floor(`b*b_rate/10^12`); debt underlying = ceil(`d*d_rate/10^12`).
- Use upstream effective-value arithmetic: round collateral underlying and factor down, debt and factor division up, and quote cross-products by underlying precision with corresponding rounding.
- Floor the health ratio at the adapter's 14-decimal scale. Display no-debt health as not applicable.
- Prepare transactions with the exact upstream calculation order. Blend requires health factor >= 1.0000100 when `check_health` is set and liabilities remain. MultiLar does not impose a separate lending risk model.

[Pool ABI](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/contract.rs), [Health](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/health_factor.rs), [Request arithmetic](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/actions.rs), [Pool events](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/events.rs)

**Auction state**

Read the exact temporary key from [pinned storage](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/storage.rs) at the correct pool, ledger and network:

`SCVec(Symbol("Auction"), SCMap({auct_type:SCU32(0),user:SCAddress(actor)}))`

Use canonical field order. An exact missing entry means no auction; wrong network/key, stale or failed read means unknown. The getter can trap when an auction is absent.

An active auction may block ordinary submit, including an otherwise debt-free exit. Preflight the exact signed action independently.

For a stale auction, an authorized fee payer may call `del_auction(0,borrower)` against the exact observed generation at or after start+500. After finality, read the key and balances again before preparing a new borrower action. Deletion clears the restriction without moving collateral. Verify liquidation separately and obtain authorization before recreating the auction.

### Reserve parameters and inventory

`ReserveConfig` fields use upstream contracttype. All numeric fields u32 except supply_cap i128; enabled bool. Reserve 0 is S-USTRY and reserve 1 is USDC. In the call examples, `receipt_asset` and `usdc_asset` are the contract addresses from the deployment manifest. Pass index=0 as placeholder at initial queues, then verify assigned order.

| Field | S-USTRY | USDC |
|---|---:|---:|
| decimals | 7 | 7 |
| c_factor | 6000000 | 0 |
| l_factor | 0 | 9000000 |
| supply_cap | 1000000000 | 20000000000 |
| util / max_util | 7000000 / 8500000 | 7000000 / 8500000 |
| r_base / r_one / r_two / r_three | 200000 / 500000 / 1500000 / 10000000 | 200000 / 500000 / 1500000 / 10000000 |
| reactivity / enabled | 0 / true | 0 / true |

Zero liability factor prevents lasting receipt debt through Blend's health checks; it is not a blanket flash-loan restriction. The app only supports USDC borrowing.

**Pool readiness**

- Blend `set_status(0)`: admin, scaled backstop threshold >= 10000000, queued fraction <5000000.
- App readiness additionally requires verified setup, 950000000 raw CPAL deposited, Active status, a fresh USTRY/USDC observation and sufficient cash.

**Fixture allocations**

| Account | Asset | Amount |
|---|---|---:|
| CometController | MLBLND | 200,000 |
| CometController | USDC | 10,000 |
| Lender | USDC | 2,000 |
| Borrower | USDC | 50 |
| Maker (liquidation only) | USDC | 600 |

Comet cash, borrowed USDC, repayment buffer and maker funds are separate. The healthy borrowing demo uses the initial reserves and lender funds.

### Borrow and repay

1. Finalize a deposit of 100 USTRY and the mint of 100 S-USTRY. Caller verifies exact IDs and supply state, oracle age, selected active reserve and liquidity. Authorized borrower calls `submit(actor,actor,actor,[{2,receipt_asset,1000000000},{4,usdc_asset,400000000}])`. Confirm pool/wallet deltas from finalized events and positions.
2. Repay via request 5. Read live debt and fund gross authorized amount up to disposable USDC. Blend can transfer full signed amount first and refund the difference atomically after capping debt. Match net settled amount, shares and final wallet deltas. If remaining debt due to accrual or partial repay, re-read and calculate exact new bound. Never presume a net balance suffices for gross debit.
3. Preflight withdraw through request 3 after borrower liability closes and auction/cash guards permit it. Confirm exact owned wallet receipt delta. Holder signs independent [redeem](smart-contract.md#stellar-controller), then verify release and reconciliation. If stale price, test repay/debt-free exits under actual protocol behavior. Borrow or debt-bearing withdrawal cannot proceed on missing required price; stale price alone never promises repay or withdraw availability. No MultiLar health policy.

### Split liquidation and exits

1. **Prepare the test position.** After the borrower repays and releases collateral in the demo, the fixture admin queues only reserve 0 c_factor to 4500000 while active. Confirm the stored one-week unlock. Before apply, open a separate position holding 100 S-USTRY and borrowing 50 USDC at original factor. If a permissionless caller applies early relative to scenario plans, stop and resolve rather than alter oracle values. Before creating the auction, confirm the active reserve settings, fresh prices and a health factor low enough for liquidation.
2. **Create the auction.** At or after unlock verify/apply the queued config and verify resulting position. Target `new_auction(0,borrower,[usdc_asset],[receipt_asset],40)` if exact current pinned bounds and post-partial HF (1.03 to 1.15) allow it. Capture finalized generation identity (creation tx/event, start ledger, bid/lot). If guards fail recompute viable authorized test input or hold. Interest-only threshold crossing may be explored separately, with live conditions; it does not replace the planned reserve-timelock case. Auction creation and fill rates differ.
3. **Fill and repay.** A distinct maker signs `submit(maker,maker,maker,[{6,borrower,100},{5,usdc_asset,grossRepay},{3,receipt_asset,withdrawUnits}])`.
   - Recompute current bid and lot using pinned auction age scaling (target age 200), derive gross repay and withdraw from live shares and rates, ensure maker funds all gross debit and independent network fees, simulate exact transaction.
   - Accept age 195 to 205 only with fresh preflight, checked minLedger=start+195 and maxLedger=start+206 exclusive, valid lot/debt bounds and matching reserve/auction generation. Cap envelope maxTime inclusively at original price frame time+600.
   - Confirm original frame and actual close time in fill evidence even when a debt-free final batch itself skips a Blend HF/quote read.
   - The direct ABI can race with public fills and has no min-output or generation predicate.
   - After finality compare creation/fill identities, event order, actual b/d deltas, available underlying receipt and maker's zero debt.
   - A short lot, changed auction or incomplete repayment fails acceptance. Preserve actual wallet/position and recover using fresh bounded repay/withdraw where possible. No double-fill based on stale quote.
4. **Redeem both positions.** Maker independently redeems its wallet receipt. Borrower separately verifies auction absence and residual shares, repays current liability with retained 50 USDC credit proceeds plus buffer, withdraws available actual S-USTRY and redeems using own verified destination. Both branches reconcile separately. The isolated run closes only when both debts, collateral, fixture-attributable outstanding claims and backing are zero. Never discard share/raw rounding residuals.
5. **Reconcile.** Derive expected bid and lot from the pinned Blend arithmetic, actual reserve rates and [USDC-denominated prices](oracle.md#contract-abi) at the verified ledger. Compare those results against finalized shares and settlement amounts for both actors.

[Liquidation guard source](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/auctions/user_liquidation_auction.rs), [Reserve timelock](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/config.rs)
