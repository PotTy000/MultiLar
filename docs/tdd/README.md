# MultiLar Technical Design Document

## Current revision status — revision pending

Owner feedback reopened TDD format, depth and compatibility review on 2026-12-08 ICT. The earlier v1.0 acceptance and diagram supplement below describe prior work. Current TDD acceptance is pending; resume [TDD-R01–TDD-R08](../project/e2e-gap-worklist.md#tdd-revision-tasks) under the [TOSBI-style format and acceptance specification](../project/pre-implementation-workflow.md). The approved architecture and product decisions remain inputs. This status update configures the revision; substantive document revisions are still pending. [Progress](../project/progress.md) supplies the current resume point.


Revision 1.0 · 2026-12-08 ICT · Design baseline `95124f788532f28efc2807e2f9c51b2d26f139bd`. See [current checkpoint](../project/progress.md) for the immutable reviewed package commit and gate status. This document set specifies the D06 design boundary. Runtime validation and implementation require separate execution authority.

| Document | Integration authority |
|---|---|
| [Architecture](architecture.md) | Actor/call boundaries and healthy, liquidation and recovery lifecycles |
| [Database](database.md) | SD1 PostgreSQL types, facts, projections, transactions and migration/retention |
| [Backend](backend.md) | SD2 process topology, RPC, index ingestion, reconciliation, access and operations |
| [Read API](api.md) | SD2 exact public request, response, error and pagination contract |
| [Frontend](frontend.md) | SD3 routes, wallet and action contracts, pending-state UX |
| [Smart contracts](smart-contract.md) | Product and pinned upstream ABI, event, error and storage reference map |
| [Oracle](oracle.md) | D05 isolated publisher, D09 validity and audit readback |
| [Deployment](deployment.md) | Versions, manifests, deployment order, testnet configuration |
| [Testing](testing.md) | Acceptance cases, expected evidence and future execution roles |
| [Decisions and risks](decisions-and-risks.md) | Delegated choices, scope, trust/validation dependencies |
| [Implementation plan](implementation-plan.md) | Dependency-ordered future work and authorization boundary |

## Conventions and change control

TDD owns app schema/HTTP/frontend and narrowly added read-only ABI details. Existing approved decisions and architecture retain product and authority rules. Wire v1, the control-plane event contract and pinned upstream source own chain semantics. Where historical Vite or preliminary SD/API tables conflict, this package owns the current app handoff. Explicitly review authority/type conflicts against [owner decisions](../project/decision-backlog.md), [technical decisions](../project/technical-decisions.md) and pinned evidence before revising. Update producer and consumer together; regenerate contract codecs from the accepted ABI when implementation is authorized. Put new material owner decisions in the existing backlog. The TDD does not change approved custody/control powers or organizer claims.

Domain = immutable 32-byte bridge identity. Operation = domain/kind/business nonce, distinct from transaction, Axelar transport and event IDs. READY = authenticated single activation. ACK = attestation of terminal never-minted lock. Reconciled = matching final verified evidence with applicable complete coverage. As-of = verified chain observation watermark/time. B/d shares = Blend position quantities; UI displays separate from wallet token units. Use exact integer math: TEST-USTRY 18, mlUSTRY/TUSD 7, oracle 14, native gas Wei/stroops. Fiat display is formatting only.

## Static cross-component acceptance

Historical v1.0 review. These rows must be reassessed under the active revision rubric before new acceptance.

| Criterion | Review evidence and disposition |
|---|---|
| SD1 complete | Manifest and event identity from canonical ABI mapped to required PostgreSQL types, compound domain keys, exact integer validations and replay-safe evidence/work transactions. Partial records preserve missing values without lifting custody. |
| SD2 complete | Read-only observer and API, fenced isolated publisher, versioned projection, explicit error/coverage semantics, same-domain hash and position lookups. APIs trace through tables or named authoritative chain checks. |
| SD3 complete | Wallet/manifest/actor/asset/fee verification precedes signing. All in-flight, stale, wrong-wallet, history-gap and cancellation paths use API states or direct fresh evidence. |
| Interface compatibility | Exact amounts and fee denomination across ABI→DB→JSON→browser. EVM source/receipt share conversion remains 10^11, oracle values never become receipt amounts, and auction percentage never becomes raw units. Payload digest and transport identity remain distinct. No new signing/asset power in DB/API. |
| Finality and recovery compatibility | Receipt/backend/frontend agree on verified terminal event roles, source-first or destination-first correlation, READY stage scope, cancelled ACK/refund sequence and no timeout payout. Audited coverage and overlay rules preserve finalized evidence without premature completion. |
| Deploy/test/risk trace | C0–C3, F0–F6, D1, V0–V7 and IV-B06 link to pinned design sources, owner/role gates and concrete future evidence. V3.c is the required healthy demo, V4.c/AUD03 and failure/recovery are full technical E2E. D02/G14.b remain separate. |
| Source and review | Reviewed against current approved architecture, pinned upstream ABI and official version/support documents. Context7 version availability and remaining runtime evidence are identified in deployment/testing. Relevant paths and anchors are checked at package review. |

Static acceptance covers the design. Passing acceptance authorizes no migrations, implementations, builds, simulations, live deployments, transactions or publication. After the reopened TDD review passes, a separate explicit owner implementation request may resume I0.

## Visual architecture supplement (2026-12-08 ICT)

The owner requested TOSBI-style Mermaid diagrams in the accepted TDD. The package now includes 13 diagrams: [system and lifecycle views](architecture.md#architecture-diagrams) (7), [ERD](database.md#entity-relationship-diagrams), [backend modules](backend.md#backend-module-architecture), [operation projection](backend.md#operation-state-machine), [frontend components](frontend.md#frontend-component-architecture), [oracle flow](oracle.md#oracle-price-flow), and [deployment graph](deployment.md#deployment-dependency-graph). The exact previously accepted specifications govern; the diagrams do not create new components, API endpoints, signing authority, or deployment prerequisites. See progress for review evidence and rendering limitations.

