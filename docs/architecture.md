# Architecture

MultiLar lets a user lock TEST-USTRY on Sepolia and borrow TUSD on Stellar Testnet. The Sepolia vault holds the original token. MultiLar issues mlUSTRY on Stellar, and the borrower supplies it to Blend as collateral. Etherfuse USTRY is the market price reference. An mlUSTRY balance is a quantity claim on mock TEST-USTRY under the configured route.

## Components

| Component | Where | Responsibility |
|---|---|---|
| Vault and TEST-USTRY | Ethereum Sepolia | Hold the mock collateral and release exact amounts after an approved redemption or cancellation. |
| Controller and mlUSTRY | Stellar Testnet | Authenticate incoming bridge actions, mint and burn receipts, and store final custody decisions. |
| Axelar gateways and Gas Services | Both chains | Approve exact cross-chain messages for destination execution and account for delivery fees. |
| Blend pool and Backstop | Stellar Testnet | Manage collateral shares, stablecoin liquidity, debt, interest and liquidation using unmodified Blend contracts. |
| Reflector, publisher and oracle adapter | Stellar Mainnet, off-chain, and Stellar Testnet respectively | Read the configured price pair, publish its verified values to Testnet and expose SEP-40 prices to Blend. |
| Browser, indexer, PostgreSQL and read API | Browser and off-chain | Request wallet signatures, index finalized evidence and show operation and position status. |

## Who calls whom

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
  User -->|"Approve vault allowance"| Token
  User -->|"Lock or request cancellation"| Vault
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

A setup operator binds the bridge once. The pool admin configures reserves. The oracle publisher signs price updates and the guardian can pause publication or rotate the key while paused. A sponsor can pay eligible delivery fees, and an executor can submit an already approved message. The [contract chapter](smart-contract.md) and [bridge chapter](bridge-delivery.md) define exactly what each of these actors may authorize.

## Loan lifecycle

1. **Lock the collateral.** The borrower connects a Sepolia wallet and chooses a verified Stellar recipient. Once READY is confirmed on both chains, the borrower approves the exact vault allowance and signs the lock and its delivery fee. The vault records the lock and publishes LOCK.
2. **Receive mlUSTRY.** A delivery transaction consumes the Axelar approval on Stellar. The controller verifies the source, route and nonce. It records the terminal mint and issues receipts to the named wallet in the same transaction. The borrower can proceed once those receipts are available in their wallet.
3. **Borrow TUSD.** The same borrower signs the ordered collateral-supply and borrow requests against Blend with their Stellar wallet. Blend holds the collateral, records shares and sends TUSD. It checks applicable prices, liquidity and lending rules. The lender separately funds Blend by supplying TUSD and can withdraw under pool rules.
4. **Repay and withdraw.** The borrower repays the current TUSD liability including accrued interest. They then withdraw the available collateral through a separate pool action once state and guards allow it.
5. **Redeem.** The holder signs a redemption of available wallet receipts to a verified Sepolia address. The controller burns them, persists the instruction and publishes RELEASE atomically. The vault verifies the approved original message and releases the exact backing. The app reports completion from matched finalized evidence.

Receipt rights follow the current holder. A person who takes a transfer of mlUSTRY can redeem that balance. Blend must return pledged receipts to the wallet before the holder can burn them.

### Cancellation before mint

The original depositor may request cancellation once the source deadline is met. The first successfully executed terminal action on Stellar decides the branch. If LOCK wins, the holder can redeem the minted receipts. If CANCEL wins, an authorized payer sends the stored cancellation acknowledgment, and the vault refunds the original depositor after verifying it. A delivery failure leaves the operation pending until the original message is recovered or its terminal branch is verified. The [bridge](bridge-delivery.md) defines the messages and the [contract](smart-contract.md#sepolia-token-and-vault) defines the deadline.

### Liquidation and both exits

In the separate liquidation test, a keeper opens the eligible auction through Blend once upstream conditions are satisfied. The liquidation buyer uses their own wallet and funds to assume the allocated auction debt and collateral. They repay their assumed debt, withdraw available mlUSTRY and redeem it. The borrower separately repays the remaining debt and withdraws and redeems the remaining collateral. The two exits reconcile independently. See [Blend liquidation](smart-contract.md#split-liquidation-and-exits).

## Units and encoding

The Sepolia ERC-20 has 18 decimals. mlUSTRY and TUSD use 7. The [bridge wire](bridge-delivery.md#route-identity-and-units) defines the exact raw-unit conversion, bounds and byte formats. The [oracle](oracle.md#contract-abi) defines the price scale and the [API](api.md) defines its JSON representation of quantities.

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
