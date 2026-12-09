# MultiLar technical design

MultiLar locks a test asset on Ethereum Sepolia and issues a transferable receipt on Stellar Testnet. The holder can redeem the receipt for the corresponding amount of the original asset or use it as collateral to borrow test TUSD. Blend V2 manages the loan, interest and liquidation.

| Document | What's inside |
|---|---|
| [Architecture](design/architecture.md) | Components, user flows, permissions and collateral accounting |
| [Cross-chain messages](design/transport.md) | Message format, route verification, fees and retries |
| [Collateral contracts](design/contracts.md) | Contract methods, events, storage, custody and data restoration |
| [Oracle](design/oracle.md) | Reflector prices, the SEP-40 adapter and the Testnet publisher |
| [Blend test pool](design/credit.md) | Pool setup, borrowing, repayment and liquidation |
| [Application](design/application.md) | Indexer, PostgreSQL, read API and wallet actions |
| [Deployment](design/deployment.md) | Code locations, dependencies, configuration and deployment steps |
| [Acceptance tests](design/acceptance.md) | Test cases, expected results and development order |

The required demo follows a loan from deposit through repayment and release of the original collateral. Liquidation and recovery have separate tests. [Project decisions](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/project/decision-backlog.md)
