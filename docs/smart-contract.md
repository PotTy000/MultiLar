# Smart contracts

The vault holds the test asset on Sepolia. The Stellar controller authorizes minting and redemption. The receipt contract stores balances and allowances. [Transport](bridge-delivery.md) is authoritative for exact wire bytes, peers, fee method and units.

## Sepolia token and vault

`TestUstry(address initialHolder)` has name `MultiLar USTRY`, symbol `USTRY`, ERC-20 18 decimals and mints exactly 100000 tokens once to a nonzero initial holder. No fee, rebase, further issuance, issuer clawback or custody administrative override. TEST-AAPL was used in the prototype.

| Solidity entry point | Expected behavior |
|---|---|
| `constructor(address token,address gateway,address gasService,string stellarAlias,string controller,bytes32 expectedReadyDigest)` | Verify Sepolia, deployed code and exact canonical config, set immutable refs and domain, zero backing/counter, ready=false. |
| `lock(uint256 amount,uint8 recipientKind,bytes32 recipient,uint256 feeMaxWei,uint64 validUntil) payable returns (uint64)` | User caller. Require ready, exact amount/recipient/allowance and authorized gas/deadline. Allocate next lock nonce, add raw backing, persist original record and debit token exactly. Submit LOCK atomically. |
| `requestCancel(uint64 lockNonce,uint256 feeMaxWei,uint64 validUntil) payable` | Original depositor, state LOCKED, chain time at or after `createdAt + 3600`, exact capped fee. Mark CANCEL_REQUESTED and submit matching encoded body. |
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

All Rust named structs use Soroban contracttype SCMap with field-name Symbols sorted in canonical host order. Tagged variants use the contracttype SCVec of variant Symbol followed by one named payload SCMap. Optional read None is SCV_VOID; no ad hoc JSON encodings on-chain. The indexer uses the transaction event position to match records. Controller event topics are `(Symbol,BytesN<32> domain,u64 nonce)`. Data is tuple-encoded SCVec in declared order:

| Symbol | Data |
|---|---|
| mint_v1 | (holder:Address,units:u64) |
| redeem_v1 | (holder:Address,evm_recipient:BytesN<20>,units:u64) |
| cancel_v1 | (digest:BytesN<32>,units:u64) |
| ack_v1 | (digest:BytesN<32>,units:u64,payer:Address) |
| ready_v1 | (config_digest:BytesN<32>,payer:Address) with nonce 1 |

Controller error codes: 1 InvalidConfig, 2 NotBound, 3 AlreadyBound, 4 InvalidPayload, 5 UnexpectedPeer, 6 InvalidRecipient, 7 InvalidAmount, 8 TerminalLock, 9 InvalidAckState, 10 AlreadyAnnounced, 11 InvalidFee, 12 NonceExhausted, 13 NotApproved. Axelar derive maps unsuccessful approval to NotApproved. Missing signature, host archive and downstream failures remain their own errors. READY/ACK events establish submission only; [indexer](database.md#matching-gateway-and-contract-events) correlates actual delivery.

## Receipt token and archival

`__constructor(controller:Address)` fixes issuership, name `MultiLar USTRY Receipt`, symbol `S-USTRY`, decimals 7. Store controller and total supply (i128) in instance. Store positive balance i128 under `Balance(Address)` and `Allowance(from,spender)` with amount i128 and inclusive expiry ledger u32 in persistent storage. Zero/expired holdings may be removed only after authoritative access. View methods: `controller()->Address`, `balance(id:Address)->i128`, `allowance(from:Address,spender:Address)->i128`, `total_supply()->i128`, `decimals()->u32`, `name()->String` and `symbol()->String`. Return zero for authoritative absence or exhausted/expired allowance. A missing restore is a failure.

| Function | Authorization and mutation |
|---|---|
| `approve(from:Address,spender:Address,amount:i128,live_until_ledger:u32)` | from. Reject negative and positive allowance with expiry earlier than current ledger. Replace amount; zero revokes. |
| `transfer(from:Address,to:Address,amount:i128)` | from. Valid G/C addresses and sufficient balance, nonnegative amount and checked deltas. Self transfer checks funds without net mutation. |
| `transfer_from(spender:Address,from:Address,to:Address,amount:i128)` | spender. For positive amount require nonexpired sufficient allowance and balance, consume allowance even for self transfer. |
| `mint(holder:Address,units:u64)` | Exact controller invocation only. Positive and supply cap. |
| `burn_for_redeem(holder:Address,units:u64)` | Exact controller invocation from holder-authenticated redeem. Positive units, sufficient holder balance and supply. |
| `burn(from:Address,amount:i128)`, `burn_from(spender:Address,from:Address,amount:i128)` | Reject positive or negative amount. Zero authenticated no-op by from/spender respectively. |

Token errors 1 InvalidAmount, 2 InsufficientBalance, 3 InsufficientAllowance, 4 InvalidExpiry, 5 SupplyCap, 6 OrdinaryBurnDisabled. Token events use legacy SEP-41 encodings. Topics are (approve,from,spender) and data SCVec(i128,u32), (transfer,from,to) with i128, (mint,holder) with i128, (burn,holder) with i128. Direct and delegated transfers, including zero amount, use transfer. Zero ordinary burns emit nothing. Mint and holder redeem each emit one supply-change event. The receipt's SEP-41 subset supports base Address transfer and excludes muxed address input and ordinary positive burn. [SEP-41](https://github.com/stellar/stellar-protocol/blob/f00668e450b9df6f541061f78d104d095cce8ee9/ecosystem/sep-0041.md), [Pinned Blend token compatibility](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/research/receipt-lending-compatibility.md)

Archived contract records still define balances, allowances and completed operations. Restore exact required ledger keys with prepared restore list or explicit restoration before resimulation where necessary. Never interpret archival or failed provider access as unused. Extend loaded keys and code/instance below 17,280 ledgers toward 120,960, capped by host limits with threshold < target. Require bounds sufficient for one operating day. Maintain at most 25 indexed keys per upkeep batch from verified evidence. Prioritize code/instance, live claims and terminal rights. Terminal records are permanent. [Stellar restoration](https://developers.stellar.org/docs/learn/fundamentals/contract-development/storage/state-archival)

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

`Request={request_type:u32,address:Address,amount:i128}`. For request types 0 supply, 1 withdraw, 2 supply collateral, 3 withdraw collateral, 4 borrow and 5 repay, address identifies reserve and amount is nonnegative underlying raw quantity (7 decimals). Relevant user actions require positive amounts. Type 6 fill user auction identifies liquidatee in address and uses integer percent of remaining auction in amount, independent of creation percent. All other request types are outside the app surface.

Reserve rates already accrue through the getter invocation ledger. Confirm the same snapshot height for rates, positions, prices and pool config. Convert b shares to underlying by flooring `b*b_rate/10^12`; convert d shares by ceiling `d*d_rate/10^12`. Use upstream effective-value sequence, not a locally imposed risk model: collateral underlying and factor round down, effective debt and factor division round up, quote cross-products divide by underlying token precision with matching rounding, and numerator/denominator health ratio floors in adapter 10^14 scale. No-debt health display is unavailable/not applicable. Use exact upstream numeric order for signed preparation. The upstream submit minimum is health factor at least 1.0000100 when check_health is set and liabilities remain. [Pool ABI](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/contract.rs), [Health](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/health_factor.rs), [Request arithmetic](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/actions.rs), [Pool events](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/events.rs)

For no active auction, read the exact temporary contract data key from [pinned storage](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/storage.rs), pool address + `SCVec(Symbol("Auction"), SCMap({auct_type:SCU32(0),user:SCAddress(actor)}))` in canonical field order. Use correct current ledger and provider identity. Exact missing entry = absent, wrong network/key, stale or failed read = unknown. The getter itself can generically trap when absent. Check original signed-action preflight regardless of the positive/negative result. Active auction may prevent normal submit even when there would otherwise be debt-free exit. For an abandoned stale auction an authorized fee payer can submit del_auction(0,borrower) only against exact observed target/generation at or after start+500. Re-read the key and balances after finality and preflight any borrower action anew. Deleting an expired auction clears the restriction without moving collateral. Verify liquidation separately and obtain authorization before recreating the auction.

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

Zero liability factor is checked with upstream health path for lasting receipt debt, not a blanket protocol flash restriction. Only USDC borrowing in the app. Reserve and status logic comes from pinned Blend; do not bypass it. Blend set_status(0) requires admin, a scaled backstop threshold of at least 10000000 and queued fraction <5000000. This does not certify oracle availability or cash. Fixture credit readiness independently requires verified setup, selected 950000000 raw CPAL deposit, Active state, fresh pair and cash for the intended action. Test issue allocations are 200000 TBLND and 10000 USDC to CometController, 2000 USDC to Lender and 50 USDC to Borrower as repayment buffer. Separate 600 USDC to Maker only for liquidation. USDC cash in Comet, borrowed USDC, interest buffer and Maker funds are distinct. The borrowing demo uses the initial reserve settings and lender funds.

### Borrow and repay

1. Finalize deposit/mint of 100 receipt tokens. Caller verifies exact IDs and supply state, oracle age, selected active reserve and liquidity. Authorized borrower calls `submit(actor,actor,actor,[{2,receipt_asset,1000000000},{4,usdc_asset,400000000}])`. Confirm pool/wallet deltas from finalized events and positions.
2. Repay via request 5. Read live debt and fund gross authorized amount up to disposable USDC. Blend can transfer full signed amount first and refund the difference atomically after capping debt. Match net settled amount, shares and final wallet deltas. If remaining debt due to accrual or partial repay, re-read and calculate exact new bound. Never presume a net balance suffices for gross debit.
3. Preflight withdraw through request 3 after borrower liability closes and auction/cash guards permit it. Confirm exact owned wallet receipt delta. Holder signs independent [redeem](smart-contract.md#stellar-controller), then verify release and reconciliation. If stale price, test repay/debt-free exits under actual protocol behavior. Borrow or debt-bearing withdrawal cannot proceed on missing required price; stale price alone never promises repay or withdraw availability. No MultiLar health policy.

### Split liquidation and exits

1. After the borrower repays and releases collateral in the demo, the fixture admin queues only reserve 0 c_factor to 4500000 while active. Confirm the stored one-week unlock. Before apply, open a separate position holding 100 receipts and borrowing 50 USDC at original factor. If a permissionless caller applies early relative to scenario plans, stop and resolve rather than alter oracle values. Before creating the auction, confirm the active reserve settings, fresh prices and a health factor low enough for liquidation.
2. At or after unlock verify/apply the queued config and verify resulting position. Target `new_auction(0,borrower,[usdc_asset],[receipt_asset],40)` if exact current pinned bounds and post-partial HF (1.03 to 1.15) allow it. Capture finalized generation identity (creation tx/event, start ledger, bid/lot). If guards fail recompute viable authorized test input or hold. Interest-only threshold crossing may be explored separately, with live conditions; it does not replace the planned reserve-timelock case. Auction creation and fill rates differ.
3. Distinct maker signs `submit(maker,maker,maker,[{6,borrower,100},{5,usdc_asset,grossRepay},{3,receipt_asset,withdrawUnits}])`. Recompute current bid and lot using pinned auction age scaling (target age 200), derive gross repay and withdraw from live shares and rates, ensure maker funds all gross debit and independent network fees, simulate exact transaction. Accept age 195 to 205 only with fresh preflight, checked minLedger=start+195 and maxLedger=start+206 exclusive, valid lot/debt bounds and matching reserve/auction generation. Cap envelope maxTime inclusively at original price frame time+600. Confirm original frame and actual close time in fill evidence even when a debt-free final batch itself skips a Blend HF/quote read. The direct ABI can race with public fills and has no min-output or generation predicate. After finality compare creation/fill identities, event order, actual b/d deltas, available underlying receipt and maker's zero debt. A short lot, changed auction or incomplete repayment fails acceptance. Preserve actual wallet/position and recover using fresh bounded repay/withdraw where possible. No double-fill based on stale quote.
4. Maker independently redeems its wallet receipt. Borrower separately verifies auction absence and residual shares, repays current liability with retained 50 USDC credit proceeds plus buffer, withdraws available actual S-USTRY and redeems using own verified destination. Both branches reconcile separately. The isolated run closes only when both debts, collateral, fixture-attributable outstanding claims and backing are zero. Never discard share/raw rounding residuals.
5. Reference at unaccrued 10^12 rates under the selected pair: maker receives 240161830 receipt raw and assumes 200000000 USDC raw, residual borrower receives 759838170 receipt raw and owes 300000000 USDC raw. These values are test references; actual finalized protocol state controls.

[Liquidation guard source](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/auctions/user_liquidation_auction.rs), [Reserve timelock](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/config.rs)
