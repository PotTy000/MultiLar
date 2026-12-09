# Architecture

MultiLar locks USTRY on Ethereum Sepolia and issues S-USTRY on Stellar Testnet. Users supply S-USTRY to Blend to borrow USDC. The original USTRY stays in the vault until redemption or cancellation. Blend owns lending and liquidation rules. The backend only reads and indexes blockchain data.

## Components

| Component | Technology / Network | Role |
|---|---|---|
| Collateral Vault | Solidity, Ethereum Sepolia | Holds USTRY and releases it after an authenticated redemption or cancellation. |
| Receipt Controller | Soroban, Stellar Testnet | Receives cross-chain messages and controls minting and burning of S-USTRY. |
| Axelar | Ethereum Sepolia and Stellar Testnet | Authenticates and delivers cross-chain messages; Gas Service handles delivery fees. |
| Blend | Stellar Testnet | Supplies lending liquidity through an isolated test pool, manages collateral, interest, repayment and liquidation. |
| Oracle | Reflector, price publisher, SEP-40 adapter | Relays the Mainnet USTRY/USDC price to Stellar Testnet for Blend. |
| Backend | NestJS, Node.js | Indexes finalized chain events and exposes a read-only API. |
| Database | PostgreSQL | Stores operation status, position snapshots, chain evidence and checkpoints. |
| Frontend | Next.js, React | Displays lending and bridge operations and prepares transactions for user wallets. |

## Who calls whom

```mermaid
flowchart TB
  User["User wallets"]
  App["MultiLar Frontend"]
  API["Backend: Read API"]
  Indexer["Backend: Indexer"]
  DB[("PostgreSQL")]
  Publisher["Price publisher"]
  Reflector["Reflector Mainnet"]
  subgraph Sepolia["Ethereum Sepolia"]
    Vault["Collateral Vault"]
    USTRY["USTRY"]
    EVM["Axelar Gateway / Gas Service"]
    Vault -->|"Hold or release"| USTRY
    Vault -->|"LOCK / CANCEL"| EVM
    EVM -->|"Approved READY / RELEASE / ACK"| Vault
  end
  subgraph Stellar["Stellar Testnet"]
    Controller["Receipt Controller"]
    Receipt["S-USTRY"]
    Pool["Blend Pool / Backstop"]
    USDC["USDC"]
    Adapter["SEP-40 Oracle Adapter"]
    Gateway["Axelar Gateway / Gas Service"]
    Gateway -->|"Approved LOCK / CANCEL"| Controller
    Controller -->|"READY / RELEASE / ACK"| Gateway
    Controller -->|"Mint / burn"| Receipt
    Pool -->|"Collateral"| Receipt
    Pool -->|"Loans / repayment"| USDC
    Pool -->|"Read prices"| Adapter
  end
  User -->|"Connect / sign"| App
  App -->|"Wallet transactions"| Vault
  App -->|"Wallet transactions"| Controller
  App -->|"Wallet transactions"| Pool
  App -->|"Read operations and positions"| API
  API -->|"Read"| DB
  Indexer -->|"Read finalized events"| Vault
  Indexer -->|"Read gateway events"| EVM
  Indexer -->|"Read gateway events"| Gateway
  Indexer -->|"Read finalized events"| Controller
  Indexer -->|"Read positions"| Pool
  Indexer -->|"Read price status"| Adapter
  Indexer -->|"Store evidence"| DB
  Publisher -->|"Read USTRY/USDC"| Reflector
  Publisher -->|"Publish original price and time"| Adapter
  EVM <-->|"Axelar delivery"| Gateway
```

Axelar approval and the destination contract's state checks are required before applying a cross-chain message. The publisher is trusted only for Testnet price updates. The backend, fee payer and keeper cannot authorize collateral release. See [Bridge delivery](bridge-delivery.md), [Oracle](oracle.md) and [Frontend](frontend.md).

## Loan lifecycle

```mermaid
sequenceDiagram
  actor U as User
  participant V as Sepolia Vault
  participant A as Axelar
  participant C as Stellar Controller
  participant B as Blend
  participant O as Oracle Adapter
  Note over U,V: Confirm bridge READY and approve USTRY allowance
  U->>V: Lock USTRY
  V->>A: LOCK
  A->>C: Execute approved LOCK
  C-->>U: Mint S-USTRY
  U->>B: Supply S-USTRY and borrow
  B->>O: Read prices
  B-->>U: USDC
  U->>B: Repay USDC and interest
  U->>B: Withdraw collateral
  B-->>U: S-USTRY
  U->>C: Redeem S-USTRY
  Note over U,C: Burn receipts and send RELEASE atomically
  C->>A: RELEASE
  A->>V: Execute approved RELEASE
  V-->>U: Release USTRY
```

The user signs transactions on the corresponding chain through the frontend. The recipient of S-USTRY owns the redemption right. The frontend shows each cross-chain result only after matching finalized evidence.

- **Cancellation:** The original depositor can request cancellation after the deadline. LOCK and CANCEL are mutually exclusive terminal outcomes on Stellar. A successful cancellation requires an authenticated ACK before the vault refunds the depositor.
- **Liquidation:** Blend controls the auction. The liquidation buyer repays the allocated debt, withdraws and redeems the acquired collateral. The borrower independently repays and redeems any remainder. This is a separate test, not a requirement for the healthy demo.

See [Smart contracts](smart-contract.md) for contract functions and [Bridge delivery](bridge-delivery.md) for message recovery.

## Units and encoding

| Value | Decimals |
|---|---:|
| USTRY | 18 |
| S-USTRY | 7 |
| USDC | 7 |
| USTRY/USDC price | 14 |

Use integer amounts. Exact conversions and message encoding are defined in [Bridge delivery](bridge-delivery.md#route-identity-and-units); HTTP quantities in [API](api.md).

## Conservation

Vault backing equals receipt supply plus pending mints, pending releases and pending refunds, measured at compatible finalized chain heights. Direct donations are excluded from accounted backing. The [database reconciliation rules](database.md#operation-status-and-balance-reconciliation) define the comparison.
