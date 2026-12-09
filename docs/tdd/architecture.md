# Architecture

MultiLar keeps backing custody in the Sepolia vault and transferable receipt rights on Stellar Testnet. The controller alone converts authenticated bridge messages into minting or holder-authorized redemption. The MultiLar browser prepares user-authorized transactions targeting the unmodified Blend fixture for credit; Blend owns debt, interest and risk decisions. The observer and API provide evidence and read models. The isolated D05 publisher provides trusted Testnet prices for valueless mocks.

This document describes the proposed product. Existing Phase 0/prototype evidence retains its original scope. Planned paths below are implementation locations, not claims that code exists.

## Components

| Component | Where | Role |
|---|---|---|
| TEST-USTRY | Planned product/evm mock source contract | Fixed 18-decimal valueless token; exact quantity backing |
| CollateralVault | Existing prototype product/evm/src/CollateralVault.sol, revised ABI planned | Hold backing, immutable route, READY gate, lock/cancel, approved release/refund |
| Controller | Planned product/stellar/controller | One-shot bind, approve exact inbound peer/message, retain Minted/Cancelled, burn for redeem, send READY/ACK/RELEASE |
| Receipt | Planned product/stellar/receipt | 7-decimal mlUSTRY balances/allowances/supply and restricted controller mint/redeem burn |
| Axelar Gateway/Gas Service | External pinned services on both target networks | Message approval/transport and native fee deposits; independent business replay remains in MultiLar |
| Blend v2 | External unmodified pinned contract in isolated fixture | Supply/credit, rates, collateral/liability factors, positions, auctions |
| Comet/backstop/emitter/factories | Unmodified pinned fixture dependencies | Upstream deployment, backstop capital and activation; no MultiLar custody authority |
| TUSD/TBLND/CPAL | Valueless fixture assets | Debt unit, backstop inputs and LP accounting, with distinct issuers/roles |
| Reflector sources | Stellar Mainnet read-only references | Public USTRY/USDC and USDC/USD observations under exact configured identities |
| SEP-40 adapter | Planned product/stellar/oracle | Authorized D05 atomic pair publication, original timestamps, 600s validity; guardian pause/rotation |
| Oracle publisher | Planned apps/oracle-publisher | Mainnet reads and Testnet-only signed publication under durable fenced outbox |
| Observer | Planned apps/observer | Read finalized/closed-ledger evidence, ingest/checkpoint/project/reconcile |
| HTTP read API | Planned apps/api | Config, operations, positions and health GET routes; DB SELECT and bounded read-only RPC |
| Observer / publisher databases | PostgreSQL, separate databases and roles | Evidence/projections versus isolated publication bookkeeping |
| Browser | Planned apps/web, Next.js | Read UI, exact unsigned builders, wallet review/sign/confirmation and recovery |
| Shared codecs | Planned packages/protocol | Pure wire, schema and integer serialization definitions, without keys/RPC sender |
| Operators | Separately authorized wallet/CLI | Setup, guardian, keeper, maker, TTL and bounded recovery roles |

## Who calls whom

### System overview

```mermaid
flowchart TB
  U["User"]
  subgraph client["MultiLar client"]
    UI["Browser / Next.js"]
    EW["EVM wallet"]
    SW["Freighter"]
  end
  subgraph services["MultiLar off-chain services"]
    API["HTTP read API"]
    OBS["Observer"]
    DB[("Observer PostgreSQL")]
    PUB["Isolated oracle publisher"]
    PDB[("Publisher PostgreSQL")]
  end
  subgraph evm["Ethereum Sepolia"]
    T["TEST-USTRY"]
    V["CollateralVault"]
    EG["Axelar Gateway"]
    EF["Axelar Gas Service"]
  end
  subgraph stellar["Stellar Testnet"]
    C["MultiLar Controller"]
    R["mlUSTRY Receipt"]
    SG["Axelar Gateway"]
    SF["Axelar Gas Service"]
    O["SEP-40 adapter"]
    B["Blend v2 fixture"]
    D["TUSD"]
  end
  AX["Axelar transport / delivery"]
  REF["Reflector Mainnet sources"]
  GUARD["Oracle guardian"]
  U -->|"Choose action and review"| UI
  UI -->|"GET /v1"| API
  UI -->|"eth_sendTransaction"| EW
  EW -->|"User-authorized approve"| T
  EW -->|"User-authorized lock / requestCancel"| V
  UI -->|"signTransaction (unsigned XDR)"| SW
  SW -->|"Return signed XDR"| UI
  UI -->|"RPC sendTransaction: redeem / send_cancel_ack"| C
  UI -->|"RPC sendTransaction: submit"| B
  V -->|"transferFrom / transfer"| T
  V -->|"callContract"| EG
  V -->|"payNativeGasForContractCall"| EF
  C -->|"call_contract"| SG
  C -->|"pay_gas"| SF
  EG -->|"Outbound message evidence"| AX
  SG -->|"Outbound message evidence"| AX
  AX -->|"Destination approval and delivery"| V
  AX -->|"Destination approval and delivery"| C
  V -->|"Validate approval via executable"| EG
  C -->|"validate_message via executable"| SG
  C -->|"mint / burn_for_redeem"| R
  B -->|"transfer"| R
  B -->|"transfer"| D
  B -->|"decimals / lastprice"| O
  API -->|"SELECT"| DB
  API -->|"Bounded position RPC reads"| B
  OBS -->|"Finalized RPC evidence"| V
  OBS -->|"Closed-ledger RPC evidence"| C
  OBS -->|"Position RPC reads"| B
  OBS -->|"Evidence / projections"| DB
  PUB -->|"Read original price pair"| REF
  PUB -->|"Fenced outbox"| PDB
  PUB -->|"Signed publish via RPC"| O
  GUARD -->|"pause / set_publisher / resume"| O
```

Arrows to chain contracts denote transaction targets or RPC reads, not direct browser execution of contract code. The EVM wallet submits the reviewed EVM transaction; Freighter returns signed XDR to the browser, which broadcasts through allowlisted Stellar RPC. The read API never relays user transactions. Axelar delivery denotes a separately submitted destination executable call with gateway approval, not a gateway directly invoking the application. The detailed deployment-only fixture dependencies and operator actions are specified in [deployment.md](deployment.md). Shared codecs are local libraries, not network services.

### Bridge message path

```mermaid
flowchart TB
  V["Vault"]
  E["Sepolia Gateway and Gas Service"]
  A["Axelar transport and approval"]
  S["Stellar Gateway and Gas Service"]
  C["Controller"]
  V -->|"LOCK / CANCEL; exact native fee"| E
  E --> A
  A -->|"approved source peer and payload"| S
  S -->|"execute"| C
  C -->|"READY / ACK / RELEASE; exact gas"| S
  S --> A
  A -->|"approved controller peer and payload"| E
  E -->|"execute"| V
```

### Oracle boundary

```mermaid
flowchart TB
  R["Mainnet Reflector"]
  P["Isolated publisher"]
  D[("Publisher PostgreSQL")]
  O["Testnet SEP-40 adapter"]
  B["Unmodified Blend"]
  G["Separate oracle guardian"]
  P -->|"read original source pair"| R
  P -->|"fenced outbox"| D
  P -->|"publish"| O
  G -->|"pause / set_publisher / resume"| O
  B -->|"decimals / lastprice"| O
```

Source and publication metadata, signing boundaries and authority are detailed in [oracle.md](oracle.md). Publisher and guardian have no collateral role.

## Lifecycle

Each sequence has at most five participants. Handoffs use the original immutable operation identity. The [worked operations](frontend.md#worked-user-operations) specify complete user inputs and outcomes; [contract operations](smart-contract.md#state-changing-operations) define validations and effects.

### Bootstrap and activation

C0 plan → C1 mock/controller/receipt → C2 vault/bind → C3 READY. F0–F4 upstream setup may progress independently after C0. F5/F6 depend on bound receipt and upstream setup. Healthy D1 depends on C3 and F6. Exact calls and postconditions are in [deployment.md](deployment.md#deploy-from-scratch).

```mermaid
sequenceDiagram
  actor S as BridgeSetup
  participant C as Controller
  participant R as Receipt
  participant A as Axelar
  participant V as Vault
  S->>C: bind(vault,source_token,receipt,stellar_alias,digest)
  C->>R: controller() and decimals()
  C->>C: Verify domain/fingerprint; consume setup
  S->>C: announce_ready(payer,fee,cap,deadline)
  C->>A: Atomic READY and gas
  A->>V: Approved execute READY
  V->>V: Match config; ready false to true
```

### Source lock

```mermaid
sequenceDiagram
  actor U as Depositor
  participant W as Browser and wallet
  participant T as TEST-USTRY
  participant V as Vault
  participant A as Axelar
  U->>W: Select amount and Stellar beneficiary
  W->>V: ready(), domainId(), route
  W->>T: balanceOf and allowance
  opt Allowance below exact source raw
    W->>T: approve(vault,rawAmount)
    W->>W: Verify successful approval receipt
  end
  W->>V: Signed lock(amount,kind,recipient,feeMaxWei,validUntil)
  V->>T: transferFrom depositor
  V->>A: Atomic LOCK and gas deposit
  V-->>W: nonce and Locked, confirmed from final receipt
```

### Destination mint

```mermaid
sequenceDiagram
  participant A as Stellar Axelar
  participant C as Controller
  participant R as Receipt
  participant O as Observer
  participant D as Observer DB
  A->>C: Destination transaction execute(source_chain,message_id,source_address,LOCK)
  C->>A: Generated validate_message
  alt Valid untouched nonce
    C->>C: Persist Minted
    C->>R: mint(holder,units)
    C->>C: Emit mint_v1
  else Cancelled, replay or invalid
    C-->>A: Atomic rejection
  end
  O->>C: Read closed-ledger evidence via RPC
  C-->>O: mint_v1 and payload evidence via RPC
  O->>D: Correlate final source and destination
```

Observer evidence is pulled through RPC; the response arrow denotes the RPC result, not a contract callback. A holder's current receipt balance and transfer rights remain independent of source request status.

### Supply and borrow — V3.c

```mermaid
sequenceDiagram
  actor U as Borrower wallet
  participant B as Blend
  participant R as Receipt
  participant O as SEP-40 adapter
  participant T as TUSD
  U->>B: Fresh preflight and signed submit request 2
  B->>R: transfer borrower to pool
  U->>B: Fresh preflight and signed submit request 4
  B->>O: decimals and lastprice required assets
  alt Upstream guards pass
    B->>T: Transfer loan to borrower
  else Invalid price, health, status or liquidity
    B-->>U: Atomic upstream rejection
  end
```

Required healthy example is 100 mock units → 1,000,000,000 raw mlUSTRY collateral → 400,000,000 raw TUSD credit. Blend determines actual eligibility. No queued reserve change or funded maker is prerequisite to this healthy demo.

### Repay and withdraw — V3.c

```mermaid
sequenceDiagram
  actor U as Borrower wallet
  participant B as Blend
  participant T as TUSD
  participant R as Receipt
  U->>B: Read current liabilities/rates/auction
  U->>B: Fresh preflight and signed submit request 5
  B->>T: Transfer actual repayment
  U->>B: Confirm zero debt; signed submit request 3
  B->>R: Transfer actual underlying receipt to holder
  U->>R: Confirm wallet balance delta
```

Debt-free or repayment paths still require action-specific upstream guards, including auction state. API estimates never promise unrestricted withdrawal.

### Holder redemption and source release

```mermaid
sequenceDiagram
  actor H as Receipt holder wallet
  participant C as Controller
  participant R as Receipt
  participant A as Axelar
  participant V as Vault
  H->>C: redeem(holder,units,evm_recipient,fee,cap,deadline)
  C->>R: burn_for_redeem with holder auth
  C->>C: Store immutable redeem nonce and payload
  C->>A: Atomic RELEASE and gas
  A->>V: Approved execute RELEASE
  V->>V: Consume nonce, exact source payout
  Note over C,V: Match original burn and finalized Released before reconciliation
```

### Liquidation and two independent exits — V4.c / AUD03

This separate technical-validation lane starts after healthy exit. The pool admin queues the approved c_factor change 6,000,000→4,500,000 in active state and respects the upstream one-week unlock. Current external prices remain genuine. Maker is independent and funded separately.

```mermaid
sequenceDiagram
  actor P as PoolAdmin or permitted applier
  actor M as Maker
  actor U as Borrower
  participant B as Blend
  participant R as Receipt
  P->>B: queue_set_reserve then set_reserve after unlock
  P->>B: new_auction(0,borrower,[TUSD],[mlUSTRY],40)
  M->>B: Preflight then fill current auction 100 percent
  M->>B: Repay actual assumed debt and withdraw actual lot
  B->>R: Transfer maker-owned receipt
  U->>B: Verify auction ended; repay residual liability
  U->>B: Withdraw actual residual collateral
  B->>R: Transfer borrower-owned receipt
```

Each holder independently follows the holder-redemption sequence with its own EVM beneficiary. Reference split at no accrual is 240161830 raw maker receipt and 759838170 raw borrower receipt. Actual shares/rates/rounding and source releases determine outcome. [Exact auction and residual-exit design](../design/e2e-credit-fixture.md#aud03--residual-borrower-exit-after-partial-liquidation).

### Cancellation race and ACK

```mermaid
sequenceDiagram
  actor U as Original depositor
  participant V as Vault
  participant A as Axelar
  participant C as Controller
  actor P as Separate ACK fee payer
  U->>V: requestCancel after createdAt plus 3600s
  V->>A: Original nonce, units and LOCK digest
  A->>C: Approved CANCEL races with LOCK
  alt Minted first
    C-->>A: Reject CANCEL
    Note over U,C: Current holder retains ordinary redemption path
  else Cancelled first
    C->>C: Persist terminal Cancelled
    P->>C: send_cancel_ack(original_nonce,payer,fee,cap,deadline)
    C->>A: ACK from stored tombstone
    A->>V: Approved ACK
    V->>V: Refund original depositor once
  end
```

A message delay, unknown outcome, fee shortfall, archive restore or stale observer produces diagnostic state. Recovery proves the original payload and current terminal facts before an authorized exact top-up or execution. No alternate payout or replacement nonce is inferred.

## Units and encoding

| Value | Representation | Conversion and ownership |
|---|---|---|
| TEST-USTRY | u256, 18 decimals | raw source = raw receipt×10^11 |
| mlUSTRY / TUSD | positive i128 on token API, 7 decimals | Wallet underlying differs from Blend b/d position shares |
| Wire quantity / nonce | u64 | Quantity ≤10^12, positive nonce, big-endian |
| Oracle | positive checked i128, 14 decimals | Original 300s timestamps, max age 600s |
| EVM fee / Stellar fee | Wei / stroops | Native fees and Axelar deposits separated from collateral |
| HTTP integers | Canonical decimal strings | Decode with BigInt/checked arbitrary integers, never Number for money |
| H32 / address | Lowercase 64 hex without prefix for JSON hash; 0x EVM address; canonical G/C StrKey | CRC/network/manifest checks before preparation |
| Time | Unix seconds on chain, RFC3339 UTC in API | Preserve original source frame and chain close time |

Bridge ID is domain:kind:nonce. Transaction hash, message ID, business digest, event identity, plan digest and READY fingerprint each have distinct meanings defined in [smart-contract.md](smart-contract.md#wire-and-identity).

At causally aligned chain cuts, L=S+M+R+Q in receipt raw units. L is accounted source backing/SCALE; S is receipt total supply; M is source-locked but untouched on destination; R is burned and awaiting source release; Q is terminal cancelled and awaiting refund. Mint moves M→S; redeem moves S→R; release reduces R/L; cancellation moves M→Q; refund reduces Q/L. Donations, token transfers and Blend position transfers never increase L or S. [Reconciliation](backend.md#reconciliation-and-accounting) records unavailable cuts without asset compensation.
