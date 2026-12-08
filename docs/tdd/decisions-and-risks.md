# Decisions, constraints and residual risk

[Owner and delegated decisions](../project/technical-decisions.md) · [Owner backlog](../project/decision-backlog.md) · [Risk register](../project/risk-register.md) · [Blockers](../project/blockers.md)

| Decision | Selected design and rationale |
|---|---|
| SD-D01 | Keep PostgreSQL 17 with node-postgres and explicit SQL. Numeric bounds prevent coercion drift; durable dirty-work queue handles at-least-once ingest without adding broker/ORM. Preserve hash, domain and original event identity. |
| SD-D02 | NestJS modular API and two standalone workers. Observer is read-only toward chains; price writer uses isolated DB and key. Simpler than separate services per reader or reusing a privileged signer in the backend. |
| SD-D03 | Next.js App Router replaces historical Vite shell. Small browser-only wallet adapter boundary, same-origin read API, direct chain preparation. Retain approved G-account and optional independent C-account lanes. |
| SD-D04 | Config domain/history and bounded tx-hash lookup use GET semantics. Preserve null partials and all diagnostics. Canonical latest oracle audit read and event add observability without new custody or price powers. |
| SD-D05 | Docker Compose for reproducible local/test profiles; PostgreSQL/Node retained. Dependency selection and official support details in [deployment](deployment.md). |

D02 remains release-only. D05 trust exception, D06 execution restriction, D07 no epoch, D08 healthy scope and D09 oracle validity-only remain binding. Add no product-level credit restrictions, clearing, loan accounting or pooled fund management. No new material decision has been identified.

| Risk / dependency | Containment and remaining validation |
|---|---|
| Trusted publisher or compromised source/RPC (D05) | Testnet mock scope only; exact pair/freshness/metadata, pause/rotation, pinned chain checks. Validate signer integrity and V6.c before trial. This design offers no Mainnet proof. |
| Retention/reset/finality divergence | Freeze affected authority, retain immutable old domains, recover via archive or visible gap; B06/V6.a verify actual provider behavior, archive restore and fences. |
| Partial SEP-41 and TTL budget | Source compatibility and storage design accepted. Confirm actual Blend transfers, auth tree, tooling and restore behavior with pinned runtime before integration claims. |
| Actual fees/fee sponsor/resources and blind initializers (B06) | Measure later against caps and exact role inventory; verify atomic initializers with pinned artifacts. If over cap or any authority mismatch, stop that execution stage. |
| Public unmodified pool state, keeper and maker funding | Preserve upstream risk and execution policy, verify status/liquidity at each action. V4.c depends on timed reserve flow and maker budget separately from D08. |
| Framework patches and relevant advisories | Tags establish design compatibility. Future install/release evidence requires patched exact lock, artifacts and dependency integrity check. |
| Licensing, external eligibility, publication (D02/G14.b) | Carry upstream notices and actual integration evidence; owner determines final release. No publication or enrichment of technical gate from optional claims. |

## Revision findings inventory — TDD-R01

Reviewed baseline `816fe835010fdc9437600149b757f6ba7ea021e2` on 2026-12-08 ICT against the [format and acceptance rubric](../project/pre-implementation-workflow.md). Read all twelve TDD documents and the approved control-plane, fixture, operations and verification specifications. Earlier approved architecture is retained. A finding is closed only with the linked corrected specification and producer/consumer review.

| ID | Location | Severity | Concrete gap | Revision tasks | Disposition |
|---|---|---|---|---|---|
| REV01 | README.md / How to use it, status | Major | No usable task reading order, old acceptance dominates revision scope. | TDD-R02,TDD-R08 | OPEN |
| REV02 | architecture.md / components and diagrams | Major | Component locations missing; sequences exceed five participants; calls and handoff identities cannot be checked at a glance. | TDD-R02 | OPEN |
| REV03 | smart-contract.md / entry points and Types | Critical | Owned constructors, getter schemas, return values and error registry incomplete; controller internal invocation interface underspecified. | TDD-R02 | OPEN |
| REV04 | smart-contract.md / Storage, Parameters, Events | Critical | Behavior is compressed into external references; exact event indexed fields, storage values and validation order absent from handoff. | TDD-R02 | OPEN |
| REV05 | database.md / schema and outbox | Critical | Dense table hides constraints, stream cursor versus covered range, partial evidence and per-row access contracts; JSON payload schemas and writer/reader/retention need explicit definitions. | TDD-R03 | OPEN |
| REV06 | api.md / Routes | Major | Only partial JSON excerpts; no complete per-endpoint request/response/validation/error sections. | TDD-R04 | OPEN |
| REV07 | backend.md / projection and positions | Critical | Dependency signatures and exact source-to-API mappings incomplete; health scalar named ambiguously; stream coverage and queue retries need explicit observable rules. | TDD-R04 | OPEN |
| REV08 | oracle.md / ABI and recording | Critical | Config/history types, readback fields, exact publish/guardian errors and restart/fencing transitions insufficiently specified. | TDD-R04 | OPEN |
| REV09 | frontend.md / action and wallet state | Major | Screens lack field-by-field action contracts, failure-to-UI mapping, complete example for each operation and narrow sequence boundaries. | TDD-R05 | OPEN |
| REV10 | deployment.md / setup and environment | Major | Proposed roles/variables and exact ordered stage outputs are compressed; future release pins and authorizations need a concrete handoff. | TDD-R06 | OPEN |
| REV11 | testing.md / scenario matrix | Major | Grouped case families omit per-operation input, boundary and exact expected result; no explicit design trace for every user action. | TDD-R06 | OPEN |
| REV12 | decisions-and-risks.md / known gaps | Major | No revision findings inventory, disposition or criterion-level acceptance evidence. | TDD-R01,TDD-R07,TDD-R08 | OPEN |
| REV13 | implementation-plan.md / package handoff | Major | Packages need exact spec dependencies and observable completion, connected to the revised validation contract. | TDD-R06 | OPEN |
| REV14 | database/api/backend / fee correlation | Critical | A transaction fee can be associated with several operation records; aggregate de-duplication and failed-attempt evidence behavior unspecified. | TDD-R03,TDD-R04 | OPEN |
| REV15 | api/backend / position scalar and withdrawal | Critical | Effective collateral/liability values lack explicit scale; withdrawable_units has no deterministic safe definition for indebted positions. | TDD-R04 | OPEN |
| REV16 | smart-contract/frontend / unknown submission | Critical | Generated ABI artifacts are deferred but owned signatures and recovery reads must be fixed in design; hashless submission recovery needs persisted identity and no blind replacement. | TDD-R02,TDD-R05 | OPEN |
