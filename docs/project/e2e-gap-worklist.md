# E2E design gap resolution — active continuation inventory

> Active continuation is TDD-R01–TDD-R08 below. The completed architecture gate and its original ledger retain their scope. Earlier stop-after-architecture-PASS instructions do not terminate the reopened TDD revision.


> Technical Design Gate PASS at design level after AUD01–AUD06 and final consistency review (2026-12-08 ICT). Reviewed main 732b1597772f8a4a457a6b180ff185bff21e7173. No runtime evidence added; full implementation and technical E2E validation require separate authorization. D02 final product publication remains release-only; G14.b optional; B06 deferred. No unresolved design contradiction identified in the reviewed scope. G13.b/RD14.b and parent rollups reassessed; task counts unchanged.

## Current stage boundary

Design-only owner clarification: B06 runtime validation is deferred. The selected fixture, manifest, acceptance and final reviews are complete. Technical Design Gate PASS. Owner clarification (2026-12-08 ICT): the active stage is strictly research and system design. Design acceptance requires a coherent, sufficiently precise blueprint supported by official documentation, pinned source/ABI and existing verified evidence; resolve actual architecture, interface, security, accounting and compatibility contradictions. No new code (including feasibility harnesses), builds/compilation, contract-execution simulations, local host experiments, live deployment, wallet creation/provisioning, signing, funding, actual gas measurement or E2E execution is required or authorized in this stage. Read-only research of public data and existing artifacts is allowed; do not execute contract simulations as a prerequisite. Symbolic role/contract identifiers, exact parameter schemas, deterministic binding rules, dependency order, fee methodology and explicit assumptions/acceptance criteria are sufficient design artifacts; actual addresses, runtime auth traces, resource limits, fee measurements and live behavior are future implementation/validation prerequisites. Record them with owner/role, timing, pass/fail criteria and consequences; do not claim runtime verification or silently relax security. A genuine unresolved design contradiction still blocks design closure; absence of future execution evidence alone does not. Preserve all approved product/trust boundaries and existing evidence. Technical Design Gate PASS stops design work; implementation requires a separate explicit owner request, and actual E2E validation is a separate later gate.
2026-12-08 ICT. Reviewed design checkpoint 0a0806c986182f04d8e497fd324e30cfab4b7458. Technical Design Gate PASS in RESEARCH_AND_DESIGN_ONLY. B06 runtime validation deferred.
[D05 public source and selected mock design](../design/e2e-credit-fixture.md#d05-observed-prices-and-selected-fixture--2026-12-08-ict), [auction](../design/e2e-credit-fixture.md#d05-auction-and-reserve-feasibility) and [writer operations](../design/e2e-operations.md#d05-isolated-oracle-relayer-operations) complete at design level. Earlier native Testnet and signed-provider checks remain historical evidence. B06 selected-fixture execution verification is deferred; RD12.b design specification is actionable. Release-only D02 and optional bonus substantiation remain independent.

## TDD revision tasks

Owner clarification, 2026-12-08 ICT. The following eight tasks extend this single registry. The earlier 59 architecture tasks retain their scoped statuses and evidence. TDD acceptance is pending revision; current ACTIVE task is TDD-R01. No prior TDD closure or architecture stop instruction cancels these new tasks.

| ID | Scope | Status | Hard dependencies | Acceptance evidence / next action |
|---|---|---|---|---|
| TDD-R01 | TOSBI format/depth gap inventory | READY | Approved baseline | Read every current TDD file; map gaps to the [format/rubric](pre-implementation-workflow.md). Record concrete locations, required correction and affected flow, using a review section in the TDD. Retain valid content. |
| TDD-R02 | Flows, architecture and exact interfaces | WAITING_DEPENDENCY | TDD-R01 | Readable component/call/lifecycle Mermaid, complete owned interface definitions and pinned upstream mappings. Trace healthy, liquidation/residual exit, cancellation and recovery; document assumptions and delegated rationale. |
| TDD-R03 | Database design revision | WAITING_DEPENDENCY | TDD-R02 | Exact schema, typed records, writer/reader/retention, ERD, event mapping, transactions, replay, gap/reset and restoration. |
| TDD-R04 | Backend, API and oracle design revision | WAITING_DEPENDENCY | TDD-R03 | Component algorithms and input/output/dependency contracts, complete per-route examples/errors, field provenance and isolated publisher rules with compatible producers/consumers. |
| TDD-R05 | Frontend design revision | WAITING_DEPENDENCY | TDD-R04 | Routes/components/state and exact interface mapping, wallet/fee/auth review, lifecycle confirmation and failure/recovery UX. |
| TDD-R06 | Deployment, testing and handoff revision | WAITING_DEPENDENCY | TDD-R02 | Ordered setup with roles/config/limits and future evidence; concrete scenario-to-interface matrix, expected outcomes and implementation package references. |
| TDD-R07 | Cross-component consistency review and fixes | WAITING_DEPENDENCY | TDD-R03, TDD-R04, TDD-R05, TDD-R06 | Trace every required flow end to end, producer/consumer types/auth/units/errors/events, format checklist and finding dispositions. Resolve all critical design gaps. |
| TDD-R08 | Revised TDD acceptance assessment | WAITING_DEPENDENCY | TDD-R07 | Assess [acceptance rubric](pre-implementation-workflow.md#acceptance-rubric-and-evidence) on immutable reviewed content; record pass/fail with reasons, remaining runtime obligations, commit/readback and exact next checkpoint. |

Revision ledger at bootstrap: 1 READY (TDD-R01), 7 WAITING_DEPENDENCY, 0 IN_PROGRESS/DONE/BLOCKED_OWNER/BLOCKED_EXTERNAL/DEFERRED_VALIDATION. Update this ledger from the live task table during execution. Architecture ledger remains 57 DONE, 1 DEFERRED_VALIDATION (G14.b), 1 BLOCKED_OWNER (RD13.b/D02 release-only); total registry 67 tasks. D02, G14.b and B06 runtime obligations are outside the revision design acceptance. Promote hard-dependent tasks automatically and continue independent ready work; the revision ledger is not a second registry.

## Canonical task status registry
This file is the sole authoritative task-status register for RD, G and TDD-R IDs. The verification document retains historical evidence and acceptance criteria, not competing live statuses. Progress is a resume pointer; blockers describe constraints, not task completion. READY means at least one feasible independent subset; DONE means only the stated scope is complete. Update this registry first, then linked evidence and the single progress checkpoint.

| ID | Scope | Status | Evidence / next action |
|---|---|---|---|
| RD01 | Baseline product/scope research | DONE | [Baseline review](../design/e2e-verification.md); detailed updates tracked in G tasks. |
| RD02 | Baseline EVM/messaging research | DONE | Phase 0 and wire evidence; G03/G04 design extensions DONE; runtime pending. |
| RD03 | Baseline receipt/controller research | DONE | Source-level baseline; RD11/G06 detailed closure is linked below. |
| RD04 | Baseline lending selection | DONE | ADR 006; RD12/G01/G02 track the detailed outcomes below. |
| RD05 | Baseline oracle/liquidation research | DONE | Historical synthetic baseline, superseded for demo by ADR 011; see G05. |
| RD06 | Baseline backend research | DONE | ADR 014 and operations baseline; see G08/G09. |
| RD07 | Baseline frontend research | DONE | See detailed G10/G14 design below. |
| RD08 | Baseline infra/license research | DONE | See G07/G11/G14 and RD13 below. |
| RD09 | Baseline cross-component review | DONE | See G13 final review dependencies. |
| RD10 | Baseline validation matrix | DONE | See G12 detailed cases below. |
| RD11 | Receipt interface selection and compatibility | DONE | [Pinned receipt call-path proof](../research/receipt-lending-compatibility.md#rd11-source-closure); V2/V3 product runtime acceptance remains future. |
| RD12 | Independent fixture feasibility | DONE | [Selected fixture specification](../design/e2e-credit-fixture.md#selected-fixture-specification-rd12b) closes source/ABI, atomic setup, fees and role design. B06 runtime awaits separate authorization. |
| RD13 | Submission research and publication boundary | DONE | [Technical eligibility/provenance review](hackathon-criteria.md#technical-eligibility-and-ecosystem-selection--2026-12-07-ict); RD13.b is RELEASE_ONLY. |
| RD14 | Final design review | DONE | [Final criterion review](../design/e2e-verification.md#post-audit-final-design-gate-review--2026-12-08-ict); Technical Design Gate PASS under D06. |

## Active tasks
| ID | Priority | Dependency | Status | Concrete completion evidence / next action |
|---|---|---|---|---|
| G01 | P0 | RD04 | DONE | [Source-to-release manifest and independent setup](../design/e2e-credit-fixture.md#independent-fixture-specification-and-external-feed-checks--2026-12-07-ict); runtime activation in V2.b. |
| G02 | P0 | G01, RD05 | DONE | [Selected live-source liquidation design and pinned integer proof](../design/e2e-credit-fixture.md#d05-auction-and-reserve-feasibility); runtime V4.c is future. |
| G03 | P0 | RD02,RD03 | DONE | [Exact READY/CANCEL/ACK](../design/e2e-collateral-control.md#route-bootstrap-and-wire); message/dedup/auth vectors V1/V5. |
| G04 | P1 | RD02,RD03 | DONE | [Gas identities and bounded recovery](../design/e2e-collateral-control.md#gas-identities-and-bounded-recovery); pinned interfaces/route confirmed; live product fee checks in V5.c. |
| G05 | P1 | RD03,RD05 | DONE | [D05 source qualification, USTRY selection and isolated adapter](../design/e2e-credit-fixture.md#d05-observed-prices-and-selected-fixture--2026-12-08-ict); actual Testnet publication and Blend consumption are future acceptance. |
| G06 | P1 | RD03 | DONE | [Persistent schema/restoration](../design/e2e-collateral-control.md#receipt-and-persistent-state); runtime V1.c. |
| G07 | P1 | G03,G04,G06 | DONE | [Selected deployment manifest](../design/e2e-collateral-control.md#selected-deployment-manifest-g07b) closes schema, deterministic bindings, recovery and stage DAG. |
| G08 | P1 | RD06 | DONE | [Observer projections and recovery](../design/e2e-operations.md#detailed-projection-and-api-contract--2026-12-07-ict); V6.a. |
| G09 | P2 | RD06,G08 | DONE | [Database and read API contract](../design/e2e-operations.md#postgresql-17-schema-contract); V6.a. |
| G10 | P2 | RD07,G08 | DONE | [Core wallet signing and UI design](../design/e2e-operations.md#client-signing-and-operations); optional bonus runtime separately tracked. |
| G11 | P2 | RD08 | DONE | [Isolated writer operations](../design/e2e-operations.md#d05-isolated-oracle-relayer-operations); runtime fee and identity preflight are tracked separately under B06. |
| G12 | P2 | G02–G11 | DONE | [Manifest-bound acceptance](../design/e2e-verification.md#manifest-bound-acceptance-g12b); execution deferred. |
| G14 | P1 | G05,RD07,RD08 | DONE | [All four categories compared and scoped](hackathon-criteria.md#technical-eligibility-and-ecosystem-selection--2026-12-07-ict); optional bonus claim depends on G14.b and integration. |
| G13 | P0 | G01–G12,G14,RD11,RD12 | DONE | [Final compatibility and security review](../design/e2e-verification.md#post-audit-final-design-gate-review--2026-12-08-ict); no design contradictions open. |

READY on a parent with prerequisites is an aggregate hint only. Before dispatch, create stable child IDs (e.g. G02.a) in this same registry with scope, hard dependencies, acceptance evidence, status and next action; dispatch only READY children whose hard dependencies are satisfied. Soft dependencies permit explicitly conditional analysis but not final closure. Parent DONE requires all required children and closure evidence; release-only children are tagged RELEASE_ONLY and excluded from technical gate closure. Record subtask IDs when only part is blocked. Do not mark an entire task blocked if its source review, conditional analysis, test design or fallback comparison can still proceed.

## Stable execution children

Dependency IDs in this table are hard for closure. Conditional design uses explicitly separate children. WAITING_DEPENDENCY denotes unmet internal design dependencies. Promote to READY as soon as all hard design prerequisites are DONE. DEFERRED_VALIDATION denotes later-stage obligations excluded from the design gate. BLOCKED_EXTERNAL denotes only unavailable external design prerequisites. D02 is an owner decision reference, not a technical task. G14.b can remain open without blocking mandatory review.

| ID | Hard dependencies | Status | Acceptance evidence / next action |
|---|---|---|---|
| G01.a | RD04 | DONE | [LP threshold, roles and init order](../design/e2e-credit-fixture.md#fixture-ordering-init-hazards-and-threshold). |
| G01.b | G01.a | DONE | [Six official releases, exact hashes, license and Wasm ABI](../design/e2e-credit-fixture.md#source-to-release-manifest). |
| G02.a | RD05 | DONE | [Integer and auction reference quantities and independent budgets](../design/e2e-credit-fixture.md#reserve-and-auction-parameters); no protocol simulation. |
| G02.b | G01.b, G02.a, G05.b | DONE | [Timelocked collateral-factor scenario, exact selected pair and auction shares](../design/e2e-credit-fixture.md#d05-auction-and-reserve-feasibility) verified by pinned source and local integer reference; no chain fixture execution. |
| G03.a | RD02, RD03 | DONE | [Bootstrap and wires](../design/e2e-collateral-control.md#route-bootstrap-and-wire); [reference vectors](../design/e2e-verification.md#wire-reference-vectors). |
| G04.a | G03.a | DONE | [Fee and payer contract](../design/e2e-collateral-control.md#gas-identities-and-bounded-recovery). |
| G04.b | G04.a | DONE | [Pinned calls and observed transport identity](../design/e2e-collateral-control.md#route-source-cross-check); ACK settlement remains future V5.c. |
| G05.a | RD03, RD05 | DONE | [Public unsigned feed observations and guarded paths](../design/e2e-credit-fixture.md#external-price-evidence-and-integration-rules). |
| G05.b | G05.a, G05.c | DONE | [Two advancing public price observations, exact identity and Testnet adapter design](../design/e2e-credit-fixture.md#d05-observed-prices-and-selected-fixture--2026-12-08-ict); B08 closed at design level. |
| G05.c | G05.a | DONE | [Catalog, official enrollment/terms, deployed ABI, signer, historical positive and negative verification, conditional adapter and operations](../design/e2e-credit-fixture.md#option-a-execution-evidence). |
| G06.a | G03.a | DONE | [Persistent keys, expiry and authorization](../design/e2e-collateral-control.md#receipt-and-persistent-state). |
| G07.a | G03.a, G04.a, G06.a | DONE | [Deployment checks and recovery](../design/e2e-collateral-control.md#deployment-stage-checks). |
| G07.b | G07.a, G01.b, G04.b, G05.b, RD12.b | DONE | [Selected deployment manifest](../design/e2e-collateral-control.md#selected-deployment-manifest-g07b) closes schema, deterministic bindings, recovery and stage DAG. |
| G08.a | RD06 | DONE | [Reconciliation table](../design/e2e-operations.md#detailed-projection-and-api-contract--2026-12-07-ict). |
| G09.a | G08.a | DONE | [Schema, leases and API](../design/e2e-operations.md#postgresql-17-schema-contract). |
| G10.a | RD07, G08.a | DONE | [Core wallet/UX contract](../design/e2e-operations.md#client-signing-and-operations). |
| G11.a | RD08 | DONE | [Publisher and guardian isolation, cadence, stale behavior, durable outbox and role recovery](../design/e2e-operations.md#d05-isolated-oracle-relayer-operations). |
| G12.a | RD10 | DONE | [Independent detailed test designs](../design/e2e-verification.md#expanded-acceptance-design). |
| G12.b | G02.b, G04.b, G07.b, G12.a, G12.c | DONE | [Manifest-bound acceptance](../design/e2e-verification.md#manifest-bound-acceptance-g12b); execution deferred. |
| G12.c | G02.b, G05.b, G11.a, G12.a | DONE | [D05-focused verification design](../design/e2e-verification.md#d05-selected-route-review--2026-12-08-ict): V2.d, V3.c, V4.c, V6.c and optional V7.c; final exact manifest binding is G12.b. |
| G14.a | RD07, RD08 | DONE | [All four categories and a scoped second choice](hackathon-criteria.md#technical-eligibility-and-ecosystem-selection--2026-12-07-ict). |
| G14.b | G14.a, G05.b | DEFERRED_VALIDATION | OPTIONAL_BONUS: source design complete; evidence of live oracle consumption and actual smart-wallet user flow still needed. Excluded from mandatory technical gate. |
| RD11.a | RD03, RD04 | DONE | [Pinned source proof](../research/receipt-lending-compatibility.md#rd11-source-closure). |
| RD12.a | G01.a | DONE | [Independent release and capital design](../design/e2e-credit-fixture.md#independent-fixture-specification-and-external-feed-checks--2026-12-07-ict). |
| RD12.b | G01.b, RD12.a, G05.b | DONE | [Selected fixture specification](../design/e2e-credit-fixture.md#selected-fixture-specification-rd12b) closes source/ABI, atomic setup, fees and role design. B06 runtime awaits separate authorization. |
| RD13.a | RD08 | DONE | [Organizer requirements and attribution design](hackathon-criteria.md#technical-eligibility-and-ecosystem-selection--2026-12-07-ict); exact deadline time and treatment of pre-kickoff work remain release qualifications. |
| RD13.b | D02 | BLOCKED_OWNER | RELEASE_ONLY: D02 approval for public artifact and Passport submission. |
| G13.a | RD09 | DONE | [Cross-boundary review](../design/e2e-verification.md#cross-boundary-and-evidence-review). |
| G13.b | G01.b, G02.b, G03.a, G04.b, G05.b, G06.a, G07.b, G08.a, G09.a, G10.a, G11.a, G12.b, G14.a, RD11.a, RD12.b, RD13.a, G13.a | DONE | [Final compatibility and security review](../design/e2e-verification.md#post-audit-final-design-gate-review--2026-12-08-ict); no design contradictions open. |
| RD14.a | G13.a | DONE | [Gate criterion review and prototype assessment](../design/e2e-verification.md#dependency-driven-gate-review--2026-12-07-ict). |
| RD14.b | G13.b, RD14.a | DONE | [Final criterion review](../design/e2e-verification.md#post-audit-final-design-gate-review--2026-12-08-ict); Technical Design Gate PASS under D06. |

## Historical static review findings and initial design constraints (not live dispatch)
These findings explain the baseline prototype gaps. Current design closure is recorded above; runtime checks are future acceptance.
- Vault source at baseline has no activation flag; lock checks gas/amount then transfers and sends. It can accept locks before destination binding is verified. Operational token distribution alone is not a contract guarantee. Owner selected authenticated one-time READY bound to exact domain/peer/config (ADR 008); wire details are specified in the canonical control-plane design. Existing release behavior and custody boundaries must remain intact. G03 completed the design; future acceptance must verify no activation bypass or new asset-control privilege.
- Existing redeem signature uses gas_max_stroops but exact gas charge versus authorized maximum is not specified. G04 must bind actual payment and refund recipient to the signed intent and exact SDK behavior, and distinguish a source rollback from a committed pending message.
- The baseline Blend estimate uses sampled public Comet balances, not available team inventory. No purchase of real BLND/USDC is authorized. G01/G02 should derive the isolated fixture's own threshold rather than copy the public pool ratio; model separate maker and lender budgets and fresh oracle prices.
- Existing oracle baseline returns None on stale data. G05 must assess actual protocol repay/withdraw and liquidation behavior under None; do not promise repayment availability without evidence.
- Existing observer schema and routes are baseline rather than exact implementation contracts. G08–G11 remain independent of fixture funding and ordinary burn selection; conditional fields may be reserved without finalizing D01.
- Unresolved runtime tests belong in the future validation matrix; resolve genuine design incompatibility using source/specification review, not new execution. Do not treat a future test as evidence of a resolved design contradiction.

## Autonomous execution clarification
G01–G14 are delegated engineering tasks within approved ADRs. Do not request A/B selections for routine technical alternatives. Select, document and continue; significant choices may be flagged REVIEW_ONLY without blocking. Escalate only concrete out-of-scope decisions using the backlog filter in autonomous-rd.md. D01 is a delegated rights-preserving interface choice; RD11 source evidence is recorded above. D02 publication and B06 final fixture prerequisites remain separate. No weakening of evidence gates.

## Closure and termination
For every task record precise source links/commit, alternatives, decision or conditional result, changed design sections, compatibility impact, acceptance cases and evidence level. Merely listing questions, proposing a future test or creating a file is not closure. Mark DONE only when required design deliverable exists and reviewed. For blocked tasks name the exact missing input, attempted authorized research/checks, reason alternatives cannot proceed, dependent subtasks and remaining independent work. Runtime verification is deferred with explicit rationale and acceptance test; unresolved design incompatibilities remain open.
Follow the sole [controller dispatch and termination algorithm](autonomous-rd.md#dispatch-anti-loop-and-termination-algorithm). Before returning a terminal result, rescan RD01–RD14, G01–G14 and TDD-R01–TDD-R08, including all child tasks, risk register, blockers, acceptance matrix and newly found gaps. Persist a termination ledger with counts and IDs of READY/IN_PROGRESS/WAITING_DEPENDENCY/BLOCKED_OWNER/BLOCKED_EXTERNAL/DEFERRED_VALIDATION/DONE, reason and evidence for each remaining blocked task, and actual runtime limit if applicable. If any feasible task remains, continue in the same run. A successful commit, completed baseline blueprint, RD11 or B06 alone is not a stop condition. Never claim a limit that was not encountered. No additional product implementation, deployment, signing or publication is authorized.
