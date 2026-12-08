# Pre-implementation System Design and Technical Design Document workflow

## Current scope and authority

Owner clarification, 2026-12-08 ICT. The owner reopened the TDD for insufficient specification depth and format fidelity. The revision ran in RESEARCH_AND_DESIGN_ONLY and is now accepted at design level; see the reviewed content and criterion evidence in progress.md. Architecture Design Gate PASS and approved product/security decisions remain inputs. The previous v1.0 PASS and Mermaid supplement are historical evidence. Revised acceptance is recorded in [the criterion assessment](../tdd/decisions-and-risks.md#revised-acceptance-assessment). Task status lives only in [the canonical registry](e2e-gap-worklist.md#tdd-revision-tasks). [Progress](progress.md) is the resume pointer and [the controller](autonomous-rd.md#chatgpt-work--dependency-driven-execution-controller-2026-12-07-ict) governs dispatch.

The owner-supplied `tosbi-tdd-main.zip` reference is archive revision `ba7e8bbf93fe3e7350a0a583646bc9a7b00adec5`. Its README calls it a Technical Design Document. The following self-contained format specification transcribes the relevant document organization and review lessons, so future Work runs can proceed without retrieving the archive or conversation. Use MultiLar's approved behavior, units, stack and roles for content. TOSBI's sprint/issues, single-chain protection economics, upgrade/freeze policy and implemented-code precedence are specific to that product.

## Interface design before implementation

For a MultiLar-owned interface, derive the call from an approved user/system flow. Identify caller, consumer, ownership/authority, exact request and return types, units/encoding, preconditions in order, atomic state changes, asset/fee movements, events, failure semantics, replay/idempotency and recovery. Freeze producer and consumer definitions together after static compatibility review. Examples must be explicitly illustrative. Record alternatives and rationale for material routine choices in technical-decisions.md. An interface specification may use typed signatures and schema examples without creating executable product code.

For external interfaces (Blend, Axelar, Reflector, wallets and SDKs), pin the source/specification and match actual method names, types, serialization and authorization. Use Stellar Raven for ecosystem research, Context7 for version-specific docs when available, and authoritative documentation/pinned source for critical claims. Context7 unavailability does not block feasible work. Prefer PostgreSQL, NestJS, Next.js, Node.js/TypeScript and Docker where suitable. Reuse valid existing evidence. Clearly distinguish source-verified external interfaces, existing prototype implementation, proposed product interfaces and future runtime obligations. Generated ABI/selector artifacts and measured resources belong to later implementation validation, while function signatures and behavior must be sufficiently resolved in the design.

## Required TOSBI-style document format

Use short component-specific sections, explicit tables and fenced typed/JSON/schema examples. Explain each table's context and avoid compressing an entire subsystem into one long cell. Cross-references provide context; a canonical interface should be complete at its documented location. Maintain exact matching names across diagrams, schema, API, errors and consumer documents. Reuse existing authoritative definitions where complete; remove competing definitions or explicitly mark superseded history.

| Document | Required section order and content |
|---|---|
| docs/tdd/README.md | Purpose and scope; baseline/reviewed revision and status; How to use it; Contents table (document / covers); Glossary. Include explicit current/proposed/verified labels and change procedure. |
| architecture.md | Opening responsibility statement; Components table (component / location or planned path / role); Who calls whom Mermaid; lifecycle sequences; Units and encoding. Show custody, data and signing paths using exact calls. Planned paths are labelled planned. |
| smart-contract.md | Contract boundaries; entry-point table Function / Returns / Auth / Effect / Errors per contract; read views; Types with exact fields/enum values; Storage (key / kind / value / lifecycle); Parameters (name / value or binding / meaning); stepwise state-changing operations and validation order; Events (name / topics / data); Errors (symbol or stable code / raised by); external protocol interfaces and mock differences. |
| database.md | Authority of chain versus off-chain data; storage/schema with exact types, keys/FKs, constraints and indexes; value/request shapes; writer/reader/retention per entity; access operations; transaction/idempotency/concurrency rules; migrations, backfill and restoration. Include ERD with matching real keys and cardinality. |
| api.md | Conventions (encoding, methods, units, nullability and error envelope); one section per endpoint with purpose, complete request/query example and validation, success JSON example, response field semantics and errors; shared types may be referenced precisely; operational triggers and environment where applicable. Never label a partial excerpt as a complete response. |
| backend.md | Components and planned locations; module/call diagram; per-process algorithm; exact dependencies/input-output contracts; evidence-to-projection and API field mapping; recording/checkpoint rules; failure/retry/concurrency and operating limits. Split into component documents when needed for readability and index every document. |
| oracle.md | Role and scope; exact source/destination interfaces; field derivation and checked arithmetic/rounding; provenance and signing payload; polling/publication algorithm; outbox/recording rules; pause/rotation/reset; operating limits and remaining assumptions. |
| frontend.md | Screens/routes and components; connected roles and queries; action-to-interface mapping; state transitions; wallet preparation/review/sign/submit/confirm; validation, loading/empty/error/recovery; responsive/accessibility behavior. Sequence diagrams must match actual planned calls. |
| deployment.md | Components/artifacts and symbolic IDs; roles / permissions; config and secrets boundaries; ordered deploy-from-scratch steps and dependencies; resume/unknown outcome; migrations and recovery; CI triggers/required checks; future runtime evidence. Assign proposed IDs symbolically until authorized runtime. |
| testing.md | Workflow; layers and future execution environments; evidence state; scenario matrix linking requirement, interface, normal/boundary/error/concurrent/recovery case and expected result/evidence. Identify planned tests versus executed historical tests. |
| decisions-and-risks.md | Open decisions (ID / question / options / needed by); selected delegated decisions with rationale/evidence; Risks (risk / effect / mitigation); known defects/gaps (issue / location / required correction) with links to existing task IDs. |
| implementation-plan.md | Dependency-ordered Markdown work packages with scope, contract/schema/API references and definition of done. Point to the existing registry; no GitHub issues/milestones or duplicate task board. |

Typed interface, schema and JSON snippets in documents are design notation. D06 prohibits executable implementation/configuration creation, migrations, builds, simulations, deployments, new wallets, signing, funding or transactions in this revision.

## Dependency-ordered execution

| Stage | Task / deliverable | Hard prerequisite |
|---|---|---|
| Reference and gap inventory | TDD-R01 maps every current document against the format and depth requirements above; record concrete missing or contradictory elements and retain valid content. | Existing approved baseline |
| Flows, architecture and interfaces | TDD-R02 traces healthy, separate liquidation/residual exit, cancellation and recovery; designs exact owned interfaces and pins external ones. Resolve routine technical details and producer/consumer needs. | TDD-R01 |
| Database System Design | TDD-R03 completes schema and evidence/projection data contracts, including exact chain event inputs and reset/domain binding. | TDD-R02 |
| Backend System Design | TDD-R04 completes backend, read API and oracle component contracts from schema and chain definitions; maps every field to its source. | TDD-R03 |
| Frontend System Design | TDD-R05 completes screens, state, exact action preparation and wallet boundaries against SD2. | TDD-R04 |
| Deployment, tests and handoff | TDD-R06 details setup, role/config boundaries and acceptance matrices; work may proceed independently once its actual input interfaces are ready. | TDD-R02 |
| Cross-component review | TDD-R07 performs full producer/consumer and lifecycle review, fixes inconsistencies and updates trace evidence. | TDD-R03, TDD-R04, TDD-R05, TDD-R06 |
| TDD acceptance | TDD-R08 evaluates every requirement with linked evidence and records reviewed revision; publish exact remaining design/runtime obligations. | TDD-R07 |

Write and refine the TDD throughout these stages. Discovering a contradiction reopens the affected design and dependent review without restarting completed valid research. Rank feasible independent tasks using the controller. Document/schema/API order is distinct from physical C0–C3/F0–F6 setup order.

## Acceptance rubric and evidence

For each required flow, document actor and intent, exact UI action/call, request and validation, required signer, producer/consumer types and units, state/asset/fee effects, resulting events/response, error behavior, retry/replay and restoration/unknown-outcome behavior, plus a future test's expected observable result. Review the two endpoints of every boundary and provide at least one complete worked example for each user-facing operation. A worked example may be design arithmetic and illustrative JSON, with no runtime claim.

Review DB event mapping and atomic frontier/projection updates, null partials and diagnostic overlays; API field provenance and pagination; frontend freshness/sequence/manifest invalidation; authenticated READY and cancellation race; holder rights, backing/receipt units and message identity; D05 trusted publisher and D09 validity-only pricing; unmodified Blend lending/risk ownership; D08 healthy V3.c versus full technical V4.c/AUD03 and recovery. Preserve D07 no epoch, fixed route identity and approved custody powers.

Mermaid is stored in Markdown. Split overview, call graphs, sequences, ERD and state diagrams into readable views. Limit horizontally arranged participants to five by splitting sequences at explicit matching message/operation boundaries. Arrows use exact calls or clearly named evidence flow. Check diagram definitions/labels against text and record whether rendering was visually verified. A diagram count or syntax check alone does not establish architecture completeness.

Each review finding must identify location, affected producer/consumer or requirement, severity, resolution and evidence. A critical design ambiguity, contradiction or unassigned owned interface behavior blocks acceptance. Official/source compatibility and static reasoning may close design requirements. Actual signer IDs, fees, gas/resource traces, runtime auth and E2E receipts remain future validation with role, timing, expected outcome and failure consequence. Do not delay design for those deferred measurements or close a substantive design gap by labelling it future validation.

Acceptance requires format fidelity, sufficiently precise implementable specifications and consistent complete flows. File existence, link checks, byte-for-byte readback and successful commits prove persistence only. Final review records the immutable reviewed content commit, checklist/finding dispositions and pending obligations. Commit and read back the gate record separately when needed to avoid a self-referential hash. After TDD acceptance PASS stop; later implementation requires a separate explicit owner request.
