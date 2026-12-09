# Sprints

Each work package lists its prerequisites and the acceptance cases to verify.

| Work package | Prerequisites | Deliverables and acceptance |
|---|---|---|
| 1. Bridge and custody | Approved route, custody model and fixture asset | Implement the [bridge message format](bridge-delivery.md#message-format), vault, controller and S-USTRY token. Verify reference bytes, exact backing, READY, terminal mint/cancel behavior and restored replay keys in [Bridge and collateral](testing.md#bridge-and-collateral). |
| 2. Oracle and Blend fixture | Receipt and controller interfaces, pinned Blend and Comet artifacts | Implement the [oracle adapter and publisher](oracle.md) and prepare the Blend fixture in [deployment order](deployment.md#deployment-order). Meet pool initialization, accounting and valid-price cases in [Testing](testing.md#pool-setup-and-borrowing). |
| 3. Indexer, database and read API | Contract events, bridge bytes, Blend positions and oracle data | Deliver PostgreSQL migrations, both indexers, projection and the NestJS read API. Evidence deduplication, checkpoint replay and reconciliation must satisfy [Application and oracle](testing.md#application-and-oracle). |
| 4. Frontend and wallets | Application read contracts, verified deployment configuration and wallet interfaces | Deliver the Next.js pages, adapters and journal in [Frontend](frontend.md). Verify signer identity, both chain milestones, duplicate prevention and reload recovery. |
| 5. End-to-end validation | Completed components, verified deployment, authorized actors and test funding | First prove the required healthy lifecycle. Verify the independent liquidation, borrower exit, cancellation and delivery recovery cases in [Testing](testing.md). Record finalized transactions, signed bounds and balance reconciliation. |

A release requires a reproducible build, verified bindings and roles, shareable test evidence and applicable license compliance. Public submission requires separate approval, as described in [owner decision record](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/project/decision-backlog.md).
