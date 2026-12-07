# Pre-implementation System Design and Technical Decision Document workflow

## Technical documentation tooling (2026-12-08 ICT)

GitHub is the canonical project source of truth. Use Stellar Raven for Stellar ecosystem research, Soroban and integration discovery. Prefer Context7 for version-specific framework, SDK and library documentation during detailed System Design, TDD and subsequent authorized implementation (including PostgreSQL, NestJS, Next.js, Node.js, Docker and selected SDK/ORM dependencies where covered). Resolve the exact library and intended version; compare compatibility and supported versions before pinning. Do not assume the newest version is appropriate. Confirm material API, security and compatibility claims against official documentation or pinned upstream source; retrieved examples are not runtime evidence. Record relevant source links, versions and unresolved uncertainties in the canonical design/TDD. Reuse existing verified evidence rather than repeating completed research. If Context7 is unavailable or lacks coverage, use official documentation and pinned source directly; report the limitation but continue feasible work. Context7 is an optional research aid, not an application dependency, deployment requirement, or design gate blocker. Never send secrets, signing keys, private connection strings or proprietary payloads in documentation queries. No change to approved architecture, D06 design-only boundary, TDD acceptance or implementation authorization.

> Owner technology preference (2026-12-08 ICT): prioritize PostgreSQL, NestJS, Next.js, Docker and Node.js where technically appropriate. This is a preference, not a mandatory stack constraint or implementation authorization. Existing PostgreSQL and Node.js/TypeScript design remains compatible; evaluate NestJS for backend modules/workers, Next.js for the React frontend, and Docker/Compose for reproducible local services. Select supported compatible versions and justify choices during SD1–SD3/TDD. Do not add unnecessary services or change Solidity/Soroban Rust, Axelar, Blend, Reflector or approved trust boundaries merely to match this preference. Routine stack choices remain delegated; document any deviations with rationale.

Owner direction, 2026-12-08 ICT. Baseline 7f013fa62f5b50ea73aaa300114ed4ce3f97b495. Architecture gate PASS is preserved as prior evidence; the following additional handoff is required before implementation. The active mode remains RESEARCH_AND_DESIGN_ONLY.

## Reference format

Owner-supplied archive `tosbi-tdd-main.zip` (archive revision ba7e8bbf93fe3e7350a0a583646bc9a7b00adec5) identifies its contents as the TOSBI Technical Design Document: indexed README, component boundaries/lifecycle, exact contract interfaces/types/storage/events/errors, database keys/schema, HTTP routes/request/response/errors, component operations, deployment, testing, and decisions/risks. Adopt that documentation pattern, not TOSBI's protection model, 7-decimal price convention, vault freeze/upgrade rule, issue board, sprint milestones or code-over-design precedence. MultiLar's approved requirements govern; discrepancies require review, not silent override. Do not create issues, milestones or a separate task-board repository.

## Dependency-ordered detailed design

| Stage | Deliverable and acceptance | Status |
|---|---|---|
| SD1 Database | Exact PostgreSQL tables, types, keys/FKs, constraints, indexes, lifecycle/overlay rules, nullable partial observations, event identity, transactions, idempotency, migration and retention design. Identify chain-authoritative versus derived data; reconcile contract event fields and D07. No SQL execution. | COMPLETE |
| SD2 Backend | Derive modules and data flows from SD1; explicit indexer, RPC/Axelar adapters, price relayer isolation, projection and reconciliation, API routes/types/errors, concurrency/recovery, signing boundaries, configuration and security. Trace every API field to DB/chain evidence. | COMPLETE |
| SD3 Frontend | Derive routes, screens, wallet roles, components, state, query/action contracts, unsigned transaction preparation and signing, loading/error/recovery, responsive demo journey from SD2; no API-derived asset authority. | COMPLETE |
| TDD | Consolidate the reviewed SD1–SD3 and existing contract/fixture specifications into an indexed implementation baseline; resolve interface contradictions, trace all required cases, preserve design evidence, verify links and record reviewed commit. | REVIEWED |
| Implementation | Separate explicit owner execution authorization after TDD acceptance; dependency-driven work with tests and documented deviations. | NOT AUTHORIZED |

The requested ordering is documentation/design order, not physical on-chain deployment order. Smart-contract ABI, events, storage and authorization are upstream inputs to SD1, not postponed until UI design. Preserve C0–C3/F0–F6 dependencies, D08 healthy demo scope, D09 oracle validity only, and D02 release boundary.

## TDD package plan

The [indexed package](../tdd/README.md) is the implementation design handoff within the canonical MultiLar repo. The [current checkpoint](progress.md) records the reviewed commit and acceptance. Prefer links to exact existing specifications for facts that should not be duplicated; the package must be usable without guessing which interface version is authoritative.

| Document | Scope |
|---|---|
| README.md | Version/reviewed commit, index, glossary, conventions, status, authority and change procedure |
| architecture.md | Component and call graph, healthy and separate liquidation/recovery lifecycles, trust and units |
| database.md | SD1 complete schema and projection contract |
| backend.md | SD2 modules, observer, transaction and recovery boundaries |
| api.md | Exact HTTP route, payload, response, error and examples |
| frontend.md | SD3 screens, wallet and interaction contracts |
| smart-contract.md | EVM vault, Stellar receipt/controller, wire, ABI, types, storage, events/errors, upstream calls |
| oracle.md | Reflector relayer/SEP-40, provenance, precision, freshness and operating limits |
| deployment.md | Pinned dependencies, symbolic IDs, roles, configuration, ordered deployment, future preflight and CI |
| testing.md | Design-derived unit/integration/E2E cases, positive and negative acceptance, evidence level |
| decisions-and-risks.md | Approved decisions, alternatives, residual trust, blockers and future validation |
| implementation-plan.md | Dependency-ordered work packages and definition of done in Markdown, no issues |

Use English repository documentation. Design in exact integer units (source 18 decimals, receipt/TUSD 7, selected oracle 14), not the TOSBI uniform precision. Preserve the existing bridge domain, no extra epoch. No new risk policy for lending.

## TDD acceptance gate

All three detailed design stages complete; each interface has canonical type/units/auth/error semantics and matching consumer; DB projection and API/frontend contract trace to authoritative chain facts; all required lifecycle and failure paths trace to future tests; explicit deployment and risk handoff; no unresolved critical design contradiction; no duplicate authoritative definitions. Record reviewed commit, disposition and remaining runtime obligations in progress.md. Stop before implementation until separate owner request. No claim of actual compile, deployment, testing, or integration.
