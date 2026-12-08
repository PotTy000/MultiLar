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

## Architecture diagrams

These diagrams are normative illustrations of the existing design, not evidence of deployment. Arrows denote calls or evidence flow as labelled; a read arrow conveys no signing authority. Setup C0–C3 and F0–F6 are prerequisites to the healthy user journey.

### Overall system architecture

```mermaid
flowchart TB
  U["User / independent wallets"]
  UI["Next.js browser"]
  API["NestJS read API"]
  OBS["NestJS observer"]
  DB[("PostgreSQL observer DB")]
  subgraph E["Ethereum Sepolia"]
    V["Collateral vault"]
    T["TEST-USTRY"]
    EG["Axelar Gateway / Gas Service"]
  end
  AX["Axelar GMP transport"]
  subgraph S["Stellar Testnet"]
    SG["Axelar Gateway / Gas Service"]
    C["Controller"]
    R["mlUSTRY receipt"]
    B["Unmodified Blend V2"]
    K["Comet / Backstop"]
    USD["TUSD"]
    O["SEP-40 adapter"]
  end
  subgraph P["Isolated oracle writer"]
    W["Publisher process + scoped key"]
    OD[("Separate oracle DB")]
  end
  M["Stellar Mainnet Reflector"]
  U --> UI
  UI -->|"GET /v1"| API
  UI -->|"wallet-authorized EVM call"| V
  UI -->|"wallet-authorized Stellar call"| C
  UI -->|"wallet-authorized loan call"| B
  V -->|"lock / release / refund"| T
  V <-->|"approved payload / outbound gas"| EG
  EG <-->|"message transport"| AX
  AX <-->|"message transport"| SG
  SG <-->|"approved payload / outbound gas"| C
  C -->|"mint / explicit redemption burn"| R
  B -->|"hold / transfer collateral"| R
  B -->|"loan / repayment"| USD
  B --> K
  B -->|"SEP-40 reads"| O
  W -->|"read exact source frames"| M
  W -->|"authorized publish on Testnet"| O
  W --> OD
  OBS -->|"read finalized evidence"| E
  OBS -->|"read closed-ledger evidence"| S
  OBS -->|"write observations / projection"| DB
  API -->|"SELECT only"| DB
  API -->|"bounded read-only views"| S
  UI -->|"independent RPC preflight"| E
  UI -->|"independent RPC preflight"| S
```

### Who calls whom — authority boundaries

```mermaid
flowchart LR
  E["EVM signer"] -->|"approve"| T["TEST-USTRY"]
  E -->|"lock / requestCancel"| V["Vault"]
  S["Stellar holder signer"] -->|"redeem"| C["Controller"]
  S -->|"transfer"| R["Receipt"]
  L["Borrower / lender signer"] -->|"submit requests"| B["Blend pool"]
  MK["Maker signer"] -->|"auction fill / repay / withdraw"| B
  PA["PoolAdmin signer"] -->|"reserve policy / activation"| B
  P["OraclePublisher signer"] -->|"publish"| O["SEP-40 adapter"]
  G["OracleGuardian signer"] -->|"pause / rotate / reviewed resume"| O
  F["Separate fee payer"] -->|"announce_ready / send_cancel_ack"| C
  V <-->|"exact authenticated GMP"| C
  C -->|"controller-only mint / redeem burn"| R
  B -->|"token custody / transfer"| R
  B -->|"lastprice / decimals"| O
  A["Public API / observer"] -.->|"read-only"| V
  A -.->|"read-only"| C
  A -.->|"read-only"| B
  A -.->|"read-only"| O
```

The vault/controller edge abbreviates the Axelar Gateway-mediated path in the overall diagram; it is never a direct cross-chain invocation. PoolAdmin and maker actions belong to the isolated fixture, not ordinary user privileges. Fee payment grants no custody rights.

### Lock and mint lifecycle

```mermaid
sequenceDiagram
  actor U as Depositor
  participant UI as Browser / EVM wallet
  participant T as TEST-USTRY
  participant V as Sepolia vault
  participant A as Axelar gateways / transport
  participant C as Stellar controller
  participant R as Receipt
  participant O as Observer
  U->>UI: Confirm amount and Stellar beneficiary
  UI->>V: Read verified READY / route
  UI->>T: Read balance and allowance
  opt Insufficient allowance
    UI->>T: Wallet-authorized exact approve
    T-->>UI: Verified approval receipt
  end
  UI->>V: Signed lock with exact fee and deadline
  V->>T: Transfer exact source raw amount
  V->>A: Atomic outbound LOCK and gas
  V-->>UI: Transaction hash / Locked
  A->>C: Approved LOCK for exact peer and bytes
  alt Nonce untouched and valid
    C->>R: Controller-authorized mint
    C-->>A: Atomic Minted / mint_v1
  else Cancelled or already consumed or invalid
    C-->>A: Reject without mint
  end
  O->>V: Read finalized lock evidence
  O->>C: Read closed-ledger terminal evidence
  Note over O: Correlate original payload and causal coverage; no signing
```

### Supply and borrow lifecycle (V3.c)

```mermaid
sequenceDiagram
  actor U as Borrower
  participant UI as Browser / Stellar wallet
  participant API as Read API
  participant B as Blend
  participant R as mlUSTRY
  participant O as SEP-40 adapter
  participant T as TUSD
  UI->>API: GET config / positions / health
  API-->>UI: Advisory snapshot and coverage
  UI->>B: Independent live preflight
  U->>UI: Review exact 100 receipt collateral and 40 TUSD loan
  UI->>B: Signed submit SupplyCollateral request 2
  B->>R: Authorized transfer into pool
  UI->>B: Fresh preflight and signed Borrow request 4
  B->>O: decimals / lastprice for required assets
  alt Upstream health and liquidity checks pass
    B->>T: Transfer borrowed TUSD to borrower
  else Upstream rejects
    B-->>UI: Atomic failure; no MultiLar override
  end
  Note over UI,B: Confirm successful metadata and actual position / token deltas
```

### Repay, withdraw and redeem lifecycle (V3.c)

```mermaid
sequenceDiagram
  actor U as Borrower / holder
  participant UI as Browser / Stellar wallet
  participant B as Blend
  participant T as TUSD
  participant R as Receipt
  participant C as Controller
  participant A as Axelar gateways / transport
  participant V as Sepolia vault
  participant E as TEST-USTRY
  UI->>B: Read current liability and guards
  U->>UI: Approve actual repayment and withdrawal
  UI->>B: Signed repay request 5
  B->>T: Transfer actual repayment
  UI->>B: Verify zero debt / auction state; signed withdraw collateral 3
  B->>R: Return actual receipt units to wallet
  UI->>R: Verify owned receipt balance
  U->>UI: Confirm EVM beneficiary and exact fee
  UI->>C: Holder-authorized redeem
  C->>R: Atomic controlled burn
  C->>A: Atomic RELEASE and gas
  A->>V: Approved RELEASE
  V->>E: Transfer exact raw backing to signed beneficiary
  Note over C,V: Final release and matched origin required for reconciliation
```

### Liquidation lifecycle (V4.c / AUD03, separate validation)

```mermaid
sequenceDiagram
  actor PA as Fixture PoolAdmin
  actor K as Authorized auction operator
  actor M as Maker
  actor U as Borrower
  participant B as Blend
  participant O as SEP-40 adapter
  participant C as Controller
  participant A as Axelar
  participant V as Vault
  Note over U,B: Separate lane after V3.c; 100 receipts and 50 TUSD debt
  PA->>B: Queue selected collateral factor change
  Note over PA,B: Native one-week timelock; verify loan and unlock
  K->>B: Apply committed reserve update after unlock
  B->>O: Fresh genuine external price reads as required
  K->>B: new_auction type 0, selected 40 percent
  alt Valid unhealthy position and auction guards
    M->>B: Fresh preflight; fill 100 percent of partial auction, repay, withdraw
    B-->>M: Actual owned receipt and zero maker liability
    M->>C: Redeem maker-owned units
    C->>A: RELEASE
    A->>V: Final maker payout
    U->>B: Verify inactive auction; repay actual residual debt
    U->>B: Withdraw actual residual receipt
    U->>C: Redeem independently owned units
    C->>A: RELEASE
    A->>V: Final borrower payout
    Note over B,V: Reconcile both exits, shares, debt and backing
  else Guards, budget or timing fail
    B-->>K: Pending / reject; no synthetic price or bypass
  end
```

The maker target age and allowed window, exact request vector and raw share/rounding acceptance remain defined in the fixture and testing documents; the diagram is not a substitute for those rules.

### Cancellation and same-intent recovery

```mermaid
sequenceDiagram
  actor U as Original depositor
  actor P as Independent ACK payer
  participant V as Vault
  participant A as Axelar
  participant C as Controller
  participant R as Receipt
  Note over U,V: Final LOCK exists; wait at least 3600 source seconds
  U->>V: Signed requestCancel with bounded fee
  V->>A: CANCEL with original nonce, units, digest
  A->>C: Approved CANCEL competes with original LOCK
  alt LOCK wins
    C->>R: Mint once (original LOCK)
    C-->>A: CANCEL rejected; no refund ACK
    Note over U,R: Actual holder can use ordinary redemption
  else CANCEL wins
    C->>C: Persist terminal Cancelled tombstone
    Note over C: Later LOCK must fail
    P->>C: send_cancel_ack with own exact fee
    C->>A: Atomic ACK from immutable tombstone
    A->>V: Approved matching ACK
    V->>V: Refund original depositor once
  end
  Note over V,C: Delay / outage / fee shortage: recover original intent only
  Note over V,C: No timeout payout; unknown outcome requires evidence before retry
```


