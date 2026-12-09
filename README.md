# MultiLar Technical Design Document

MultiLar lets a borrower lock USTRY on Ethereum Sepolia, receive S-USTRY on Stellar Testnet and pledge it to borrow USDC from Blend. After repayment and collateral withdrawal, a holder can redeem S-USTRY for the corresponding USTRY.

## How to use it

Start with the architecture for the loan lifecycle and custody boundaries. Use the contract, bridge and oracle chapters for on-chain interfaces. Use the database, API and frontend chapters to follow evidence from a finalized chain event to a wallet action. Deployment defines the test environment, and testing defines what must be demonstrated.

## Contents

| Document | What it specifies |
|---|---|
| [Architecture](docs/architecture.md) | Components, callers, user flows and collateral accounting |
| [Smart contracts](docs/smart-contract.md) | Sepolia vault, Stellar controller, receipt and Blend integration |
| [Database](docs/database.md) | PostgreSQL tables, finality, event matching and projections |
| [Read API](docs/api.md) | HTTP routes, response types and errors |
| [Frontend](docs/frontend.md) | Pages, wallet selection, signing and recovery after reload |
| [Oracle](docs/oracle.md) | Reflector reads, publisher authorization and SEP-40 adapter |
| [Bridge delivery](docs/bridge-delivery.md) | Axelar message bytes, approval, replay and recovery |
| [Deployment](docs/deployment.md) | Dependencies, configuration, deployment order and fee controls |
| [Testing](docs/testing.md) | Acceptance cases and expected outcomes |
| [Decisions and risks](docs/decisions-and-risks.md) | Product boundaries, rationale and remaining risks |
| [Sprints](docs/sprints.md) | Development packages in dependency order |

## Glossary

| Term | Meaning |
|---|---|
| USTRY | Sepolia test collateral held by the vault |
| S-USTRY | Transferable token on Stellar Testnet. Each S-USTRY represents one Sepolia USTRY. |
| USDC | Testnet stablecoin borrowed from Blend. Its issuer and contract are fixed in the deployment configuration. |
| Domain | Bridge route identity derived from the configured network, contracts and alias |
| Redemption | Burn of a holder's receipts on Stellar followed by release to the authorized address on Sepolia |
| Finality | Verified chain evidence that a transaction or contract effect has committed |
