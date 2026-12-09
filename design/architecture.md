# System architecture

## System boundary

Users lock TEST-USTRY on Sepolia, receive mlUSTRY on Stellar Testnet and borrow TUSD from Blend V2. TEST-USTRY is a valueless 18-decimal mock with fixed supply. mlUSTRY is a transferable 7-decimal quantity claim on TEST-USTRY only. Etherfuse USTRY is a market price reference, with no security ownership or issuer redemption rights. The test deployment uses public RPC endpoints and test assets funded by the team. Base and other assets, mainnet lending, production trust/custody policy, partner listing and user-facing token economics require separate scope.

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

Axelar observes outbound gateway events and establishes approval on the other chain. Approval validates the source alias, source peer, destination and full payload. The vault and controller check their own state before applying an approved message. Gas services fund delivery. A fee payer or keeper never gains payout authority. Custody authenticity depends on Axelar consensus approval on Sepolia, the Stellar Amplifier verifier/Gateway and the respective deployed governance/upgrade authorities. A compromised approval for the configured peer and exact domain can pass the bridge trust boundary, subject to endpoint business checks. Gas Service failure affects funding or delivery. If a gateway upgrade changes the verified deployment, the app pauses transaction preparation. The contracts are still callable directly.

### Credit, pricing and observation

```mermaid
flowchart TB
  subgraph Offchain["Off-chain processes"]
    Wallet["Browser and wallet"]
    Publisher["Scoped Testnet publisher"]
    Observer["Read-only worker"]
    API["Read-only HTTP API"]
    DB[("PostgreSQL")]
    Wallet -->|"Evidence and positions"| API
    API -->|"Select"| DB
    Observer -->|"Events and derived balances"| DB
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
  Publisher -->|"Read paired prices"| Mainnet
  Publisher -->|"Signed price frame"| Adapter
  Wallet -->|"User-authorized Blend submit"| Pool
  Observer -->|"Closed-ledger events"| Bridge
  Observer -->|"Finalized log and receipt evidence"| Sepolia
  Observer -->|"Reserve and position reads"| Pool
  Observer -->|"Latest price and pause status"| Adapter
```

## Responsibilities and custody

### People using MultiLar

- **Depositor.** Locks their own TEST-USTRY in the Sepolia vault and names a Stellar address to receive the receipt. If the lock qualifies for cancellation and no receipt was minted, the original depositor can request cancellation and receive the refund.
- **Receipt holder.** Holds mlUSTRY on Stellar. They can transfer it or redeem it to release the corresponding TEST-USTRY to a confirmed Sepolia address. The depositor becomes the receipt holder if they name their own Stellar wallet. If they transfer the receipt, the right to redeem it passes to the recipient.
- **Borrower.** Supplies mlUSTRY as collateral in Blend and borrows TUSD. They sign their own pool transactions and can withdraw the receipt tokens once Blend allows the withdrawal.
- **Lender.** Supplies TUSD to the Blend pool and can withdraw their available balance under the pool's rules.
- **Liquidation buyer (maker).** Uses a separate wallet and its own funds in the liquidation test. They take on the debt and collateral shares allocated by the auction, repay the debt they took on, and withdraw and redeem the receipt tokens they receive. The borrower keeps any collateral left in their position.

The Sepolia vault holds the original asset. Blend holds tokens supplied to its pool and records each user's position in shares. A borrower must withdraw their receipts from Blend before redeeming those receipts through MultiLar.

### People running the test deployment

- **Bridge setup operator.** Links the Sepolia vault and the Stellar controller once.
- **Pool admin.** Configures the Blend test pool and its reserves. Bridge setup and pool administration give no authority to release vault assets, mint receipts at will or publish oracle prices.
- **Oracle publisher operator.** Runs the service that checks Reflector prices and publishes them on Stellar Testnet using its assigned key.
- **Oracle guardian.** Can pause price publication, change the publisher key while paused and resume publication. Oracle roles give no authority over custody or Blend lending rules.
- **Recovery sponsor.** May use their own budget to pay eligible recovery fees.
- **Message executor.** Submits a message that the destination gateway has already approved. The sponsor and executor cannot change the message, its nonce, recipient or amount.

### Indexer and API

The indexer reads confirmed transactions and events from both chains. The API shows that data to users, including the status of deposits, releases and refunds. Both services are read-only with respect to the chains.

## Business flows

### Borrow, repay and release collateral

1. Setup validates the manifest and two-way peer bindings. A Stellar payer announces READY and an executor delivers it. The app enables new locks once it confirms READY on both chains. Borrowing also requires active Blend reserves, lender liquidity and fresh prices.
2. The depositor authorizes exact ERC-20 allowance to the vault and signs LOCK plus payer fee. The vault records the deposit and submits the original intent. Approval alone moves no funds.
3. Stellar controller validates approved LOCK and a nonce that has not been used. It atomically marks Minted and credits the named holder. There is no expiry-driven mint rollback. Independent holders may transfer, keep, or pledge portions of the balance.
4. The borrower sends two ordered Blend requests, supply collateral then borrow. Pool validation and token transfers run atomically. Only the amount actually received is borrowed, and the position holds shares.
5. The borrower repays accrued liability and withdraws the available receipt tokens. When debt is zero and the auction path permits exit, withdrawal returns actual receipt units to the holder. Repayment itself does not withdraw.
6. Any holder signs a redeem for all or part of current wallet balance and exact EVM beneficiary. The controller burns, persists intent and submits RELEASE atomically. The vault verifies and releases exact source units. Finalized EVM payment plus matched Stellar burn proves release. Reconciliation also requires complete source and receiver evidence.

### From lock to receipt mint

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
  Note over V,X: Confirm the source transaction before matching destination events
  X-->>C: Approve original peer and exact payload
  C->>X: Consume destination approval
  C->>C: Record Minted and mint receipts
```

The executor submits the controller transaction. Controller and receipt changes roll back together on local failure. See the custody diagram for the token and gateway calls.

### Cancellation race

```mermaid
stateDiagram-v2
  [*] --> Untouched
  Untouched --> Minted: Approved LOCK wins
  Untouched --> Cancelled: Approved CANCEL wins
  Cancelled --> AckSubmitted: Authorized payer sends recorded ACK
  AckSubmitted --> Refunded: Vault verifies ACK and pays depositor
```

Allow cancellation request only after the vault clock reaches 3600 seconds since LOCK. On Stellar, whichever message succeeds first determines whether the lock mints or is cancelled. If mint wins, holder redemption is the remaining route. If cancel wins, build the ACK from the stored cancellation record. If approval or fee payment fails, leave the operation pending. Retry the original message. A timeout does not authorize a refund.

### Liquidation

An isolated fixture reserve change matures by the upstream one-week timelock. Blend creates an eligible auction on a verified unhealthy position. Maker assumes the auction share lot/debt, repays and withdraws owned receipts, then redeems. Borrower independently repays residual debt, withdraws and redeems owned receipts. Upstream configuration and auction guards determine success. [Credit](credit.md)

## Conservation

Normalize all terms to receipt raw units. Compare finalized balances at chain heights that include the source transaction for every destination event counted. In receipt units, vault backing L equals receipt supply S plus locks awaiting mint or cancellation M, burns awaiting release R, and cancellations awaiting refund Q.

| Effect | Normalized change |
|---|---|
| Lock | +L, +M |
| Mint | −M, +S |
| Transfer/Blend pledge or loan | No change |
| Holder redemption commits | −S, +R |
| Source release | −R, −L |
| Stellar cancel wins | −M, +Q |
| Source refund | −Q, −L |

Direct vault donations are excluded from accounted backing. If the two chains are observed at mismatched heights, the balance comparison is incomplete. Receipts do not track their originating deposit.

## Technical decisions

| Decision | Design consequence |
|---|---|
| External capital and asset-specific receipts | Single mock security, interoperable transfer ABI and restricted ordinary burn to protect redemption rights |
| Axelar, readiness and cancellation | Fix the route and peer addresses at deployment. Bind the route once, reject duplicate operations and retry the original message. Users and sponsors cover their respective fees. |
| Separate test pool | Use unmodified Blend contracts. Maker funding and the reserve timelock apply only to the separate liquidation test. |
| External prices | The Testnet publisher is trusted to report Reflector data. The adapter validates the source and price mapping. Blend sets the lending risk rules. |
| Storage and indexer | Store balances and final operation states on-chain. The read-only indexer reports one operation status and any applicable warnings. |

[Decision history](https://github.com/PotTy000/MultiLar/tree/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/decisions) · [Approved fixture scope](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/AGENTS.md)
