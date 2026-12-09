# MultiLar Technical Design Document

MultiLar locks a mock tokenized security on Ethereum Sepolia, issues a backed receipt on Stellar Testnet and lets its holder borrow test TUSD from a dedicated Blend V2 fixture. A receipt remains transferable and redeemable for the corresponding quantity of the source mock. The external pool owns credit, interest, and liquidation.

| Document | Canonical responsibility |
|---|---|
| [Architecture](design/architecture.md) | Component topology, business flows, privileges, accounting and technical scope decisions |
| [Cross-chain transport](design/transport.md) | Binary protocol, route commitment, fees, approval and replay |
| [Collateral contracts](design/contracts.md) | Contract ABI, events, storage, exact custody transitions and archival behavior |
| [Oracle adapter](design/oracle.md) | Mainnet source mapping, Testnet SEP-40 contract and publisher |
| [Credit fixture](design/credit.md) | Upstream Blend interfaces, reserve constraints, healthy and liquidation lanes |
| [Application](design/application.md) | Read-only observer, database, API, wallet actions and signed-intent recovery |
| [Deployment](design/deployment.md) | Source directories, release pins, manifest, authorized stages and risk controls |
| [Acceptance](design/acceptance.md) | Observable pass conditions and dependency-ordered development tasks |

The design applies to the isolated Testnet fixture. The reconciled healthy lifecycle is the required demo. Liquidation and recovery are mandatory separate technical validation cases. [Approved decision provenance](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/project/decision-backlog.md)
