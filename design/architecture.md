# System architecture

## System boundary

The supported lane is TEST-USTRY on Sepolia → mlUSTRY on Stellar Testnet → TUSD in Blend V2. TEST-USTRY is a valueless 18-decimal mock with fixed supply. mlUSTRY is a transferable 7-decimal quantity claim on TEST-USTRY only. Etherfuse USTRY is a market price reference, with no security ownership or issuer redemption rights. The route needs public testnet endpoints and self-provisioned valueless fixture inventory. Base and other assets, mainnet lending, production trust/custody policy, partner listing and user-facing token economics require separate scope.

### Custody and messaging

```mermaid
flowchart TB
  User["User wallets"]
  Executor["Axelar executor or recovery caller"]
  subgraph Sepolia["Ethereum Sepolia"]
    Token["TEST-USTRY ERC-20"]
    Vault["CollateralVault"]
    VG["Axelar EVM Gateway and Gas Service"]
    Vault -->|"Exact ERC-20 transfer"| Token
    Vault -->|"LOCK or CANCEL plus fee"| VG
  end
  subgraph Stellar["Stellar Testnet"]
    SG["Axelar Stellar Gateway and Gas Service"]
    Controller["Receipt controller"]
    Receipt["mlUSTRY receipt"]
    Controller -->|"Controller-authorized mint or burn"| Receipt
    Controller -->|"READY, RELEASE or ACK plus fee"| SG
  end
  User -->|"Approve and lock or cancel"| Vault
  User -->|"Holder redeem or payer ACK"| Controller
  Executor -->|"Execute approved Stellar message"| Vault
  Executor -->|"Execute approved Sepolia message"| Controller
  Controller -->|"Consume exact approval"| SG
  Vault -->|"Consume exact approval"| VG
```

Axelar observes outbound gateway events and establishes approval on the other chain. Approval validates the source alias, source peer, destination and full payload. Endpoint business guards determine which approved messages can change state. Gas services fund delivery. A fee payer or keeper never gains payout authority. Custody authenticity depends on Axelar consensus approval on Sepolia, the Stellar Amplifier verifier/Gateway and the respective deployed governance/upgrade authorities. A compromised approval for the configured peer and exact domain can pass the bridge trust boundary, subject to endpoint business checks. Gas Service failure affects funding or delivery. An app-side hold on upgrade drift does not stop direct on-chain operations.

### Credit, pricing and observation

```mermaid
flowchart TB
  subgraph Offchain["Off-chain processes"]
    Wallet["Browser and wallet"]
    Publisher["Scoped Testnet publisher"]
    Observer["Read-only worker"]
    API["Read HTTP API"]
    DB[("PostgreSQL")]
    Wallet -->|"Evidence and positions"| API
    API -->|"Select"| DB
    Observer -->|"Event facts and projections"| DB
  end
  Mainnet["Reflector Pulse on Stellar Mainnet"]
  Sepolia["Vault and EVM Gateway"]
  subgraph Stellar["Stellar Testnet"]
    Adapter["SEP-40 adapter"]
    Pool["Blend V2 pool"]
    Backstop["Backstop"]
    Assets["mlUSTRY and TUSD"]
    Bridge["Controller and Stellar Gateway"]
    Pool -->|"Fresh reserve prices"| Adapter
    Pool -->|"Underlying transfers"| Assets
    Pool -->|"Pool status and backstop"| Backstop
  end
  Publisher -->|"Qualified read-only pair"| Mainnet
  Publisher -->|"Signed price frame"| Adapter
  Wallet -->|"User-authorized Blend submit"| Pool
  Observer -->|"Closed-ledger events"| Bridge
  Observer -->|"Finalized log and receipt evidence"| Sepolia
  Observer -->|"Reserve and position reads"| Pool
  Observer -->|"Frame and pause readback"| Adapter
```

## Responsibilities and custody

| Role | Authorized operation | Persistent authority |
|---|---|---|
| Depositor | Approve and lock own token, request original cancellation | Own source token and potential authenticated never-minted refund |
| Stellar receipt holder | Transfer or authorize redeem for an independently confirmed EVM address | Own receipt balance only |
| Blend borrower/lender | Sign all actor roles for own direct pool actions | Own loan/position share records. Pool owns deposited assets. |
| Separate fixture maker | Fill permitted auction and settle assumed debt under its own wallet | Own settled wallet receipts; no access to borrower residual claim |
| Setup and pool admin | One-shot bridge binding or fixture configuration within assigned role | No discretionary vault release, receipt mint, or oracle authority |
| Publisher/guardian | Attest qualified Testnet frames or pause/rotate scoped publisher | No publisher power over custody or Blend policy |
| Observer/API | Read finalized evidence and project public status | Derived data only |
| Sponsor/executor | Pay or recover exact existing leg with own funds | No privilege to change nonce, payload, recipient or units |

## Business flows

### Healthy lifecycle

1. Setup validates the manifest and two-way peer bindings. A Stellar payer announces READY and an executor delivers it. Finalized evidence on both chains enables new locks. Credit separately needs active Blend reserves, funded lender cash and a fresh price pair.
2. The depositor authorizes exact ERC-20 allowance to the vault and signs LOCK plus payer fee. The vault records the deposit and submits the original intent. Approval alone moves no funds.
3. Stellar controller validates approved LOCK and an untouched nonce. It atomically marks Minted and credits the named holder. There is no expiry-driven mint rollback. Independent holders may transfer, keep, or pledge portions of the balance.
4. The borrower sends two ordered Blend requests, supply collateral then borrow. Pool validation and token transfers run atomically. Only the amount actually received is borrowed, and the position holds shares.
5. The borrower repays accrued liability and withdraws available receipt underlying. When debt is zero and the auction path permits exit, withdrawal returns actual receipt units to the holder. Repayment itself does not withdraw.
6. Any holder signs a redeem for all or part of current wallet balance and exact EVM beneficiary. The controller burns, persists intent and submits RELEASE atomically. The vault verifies and releases exact source units. Finalized EVM payment plus matched Stellar burn proves release. Reconciliation also requires complete source and receiver evidence.

### Lock-to-mint custody handoff

```mermaid
sequenceDiagram
  actor D as Sepolia depositor
  participant T as TEST-USTRY token
  participant V as Sepolia vault
  participant X as Axelar gateways
  participant C as Stellar controller
  D->>T: Approve exact vault allowance
  D->>V: Lock exact amount and signed fee
  V->>T: TransferFrom depositor to vault
  V->>X: Publish LOCK and fund delivery
  Note over V,X: Source state is finalized before matched destination evidence
  X-->>C: Approve original peer and exact payload
  C->>X: Consume destination approval
  C->>C: Store terminal Minted and invoke receipt mint
```

The executor submits the controller transaction. Controller and receipt changes roll back together on local failure. Exact token and gateway callees are shown in the custody topology above.

### Cancellation race

```mermaid
stateDiagram-v2
  [*] --> Untouched
  Untouched --> Minted: Approved LOCK wins
  Untouched --> Cancelled: Approved CANCEL wins
  Cancelled --> AckSubmitted: Authorized payer sends recorded ACK
  AckSubmitted --> Refunded: Vault verifies ACK and pays depositor
```

Allow cancellation request only after the vault clock reaches 3600 seconds since LOCK. The Stellar terminal winner is final. If mint wins, holder redemption is the remaining route. If cancel wins, ACK preparation must use the persisted tombstone. An asynchronous approval or fee failure leaves existing facts pending; recovery never creates a replacement claim or infers a refund from timeout.

### Liquidation

An isolated fixture reserve change matures by the upstream one-week timelock. Blend creates an eligible auction on a verified unhealthy position. Maker assumes the auction share lot/debt, repays and withdraws owned receipts, then redeems. Borrower independently repays residual debt, withdraws and redeems owned receipts. Upstream configuration and auction guards determine success. [Credit](credit.md)

## Conservation

Normalize all terms to receipt raw units. At an anchored causally closed finalized cut, vault backing L equals receipt supply S plus source locks unminted/uncancelled M, authorized burns awaiting source release R, and terminal never-minted cancellations awaiting source refund Q.

| Effect | Normalized change |
|---|---|
| Lock | +L, +M |
| Mint | −M, +S |
| Transfer/Blend pledge or loan | No change |
| Holder redemption commits | −S, +R |
| Source release | −R, −L |
| Stellar cancel wins | −M, +Q |
| Source refund | −Q, −L |

Direct vault donations are excluded from accounted backing. A skewed observation gives an incomplete view and cannot authorize asset movement. Verified receipts have no provenance by originating lot.

## Technical decisions

| Decision | Design consequence |
|---|---|
| External capital and asset-specific receipts (ADR 001–004, D01/D04) | Single mock security, interoperable transfer ABI and restricted ordinary burn to protect redemption rights |
| Axelar, readiness and cancellation (ADR 005/008/009/010/013, D07) | Immutable actual peers/domain, sequential one-time binding, exact business replay fence, same-intent retry and hybrid fees |
| Isolated credit (ADR 006/007, D08) | Unmodified external contract fixture and separate maker lane; healthy demo never needs maker funding or maturity |
| External prices (ADR 011, D03/D05/D09) | D05 trusted Testnet exception, immutable price mapping, source-validity gates, pool-owned lending risk |
| Storage and observer (ADR 012/014, AUD02) | Persistent chain rights and terminal state; read-only observation with one lifecycle plus independent overlays |

[Decision history](https://github.com/PotTy000/MultiLar/tree/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/decisions) · [Approved fixture scope](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/AGENTS.md)
