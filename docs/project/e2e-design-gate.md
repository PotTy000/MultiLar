# Mandatory E2E research and system design gate

> Owner-directed pre-implementation sequence (2026-12-08 ICT): retain the completed architecture-level Technical Design Gate; next complete detailed System Design in order Database → Backend → Frontend, with explicit smart-contract, messaging and external protocol interface dependencies reconciled at every step. Then produce and review the indexed Technical Decision Document (TDD) package as the implementation baseline, following the supplied TOSBI TDD repository's documentation style, not its product-specific rules. No GitHub issues or issue-based task board. Use repository Markdown and existing checkpoint/decision records. Implementation requires completed TDD acceptance and a separate explicit execution request; no code, migration execution, build, simulation, deployment or transaction in these preparatory stages. See [handoff workflow](pre-implementation-workflow.md).

> Technical Design Gate PASS at design level after AUD01–AUD06 and final consistency review (2026-12-08 ICT). Reviewed main 732b1597772f8a4a457a6b180ff185bff21e7173. No runtime evidence added; full implementation and technical E2E validation require separate authorization. D02 final product publication remains release-only; G14.b optional; B06 deferred. No unresolved design contradiction identified in the reviewed scope. See [post-audit assessment](../design/e2e-verification.md#post-audit-final-design-gate-review--2026-12-08-ict).

## Binding design-only stage boundary (2026-12-08 ICT)

Owner clarification (2026-12-08 ICT): the active stage is strictly research and system design. Design acceptance requires a coherent, sufficiently precise blueprint supported by official documentation, pinned source/ABI and existing verified evidence; resolve actual architecture, interface, security, accounting and compatibility contradictions. No new code (including feasibility harnesses), builds/compilation, contract-execution simulations, local host experiments, live deployment, wallet creation/provisioning, signing, funding, actual gas measurement or E2E execution is required or authorized in this stage. Read-only research of public data and existing artifacts is allowed; do not execute contract simulations as a prerequisite. Symbolic role/contract identifiers, exact parameter schemas, deterministic binding rules, dependency order, fee methodology and explicit assumptions/acceptance criteria are sufficient design artifacts; actual addresses, runtime auth traces, resource limits, fee measurements and live behavior are future implementation/validation prerequisites. Record them with owner/role, timing, pass/fail criteria and consequences; do not claim runtime verification or silently relax security. A genuine unresolved design contradiction still blocks design closure; absence of future execution evidence alone does not. Preserve all approved product/trust boundaries and existing evidence. Technical Design Gate PASS stops design work; implementation requires a separate explicit owner request, and actual E2E validation is a separate later gate.

## Historical gate disposition — D06

**Technical Design Gate PASS** on 2026-12-08 ICT. The [final review](../design/e2e-verification.md#d06-final-design-gate-review) evaluates every mandatory criterion, including the selected USTRY fixture, exact symbolic deployment manifest, external reference, component compatibility and acceptance contracts. The [canonical architecture](../design/e2e-architecture.md), [registry](e2e-gap-worklist.md) and [checkpoint](progress.md) record the finished design and evidence. B06 stays deferred for implementation and validation. D02 publication and optional G14.b are separate. Design execution stops here under D06. Subsequent implementation requires a new explicit authorization, and E2E validation remains a separate gate.

## Continuous execution
The sole execution/dispatch/termination authority is the [Work controller](autonomous-rd.md#chatgpt-work--dependency-driven-execution-controller-2026-12-07-ict). The following describes required deliverables, not a second scheduler.
1. Discover latest repository, approved ADRs, evidence, existing implementation, pending decisions and scope.
2. Research ALL MVP domains before synthesizing and selecting the architecture. Use Stellar Raven plus official specs, pinned original source, deployed interfaces and reproducible evidence. Reuse verified findings; do not restart or duplicate completed research. Record coverage and missing evidence. Research across domains, not build one component before researching its downstream dependencies.
3. Synthesize alternatives, requirements, incompatibilities, dependencies and tradeoffs; design complete business flows and system architecture from this evidence.
4. Select technologies, specify interfaces, data/state, roles, operations, accounting, failure/recovery and acceptance tests.
5. Validate cross-component compatibility, review security and failure modes, iterate back to research/design wherever evidence or consistency is inadequate.
6. Persist the final technical blueprint, review results, traceability, unresolved issues and checkpoint. Stop this design run at completion; implementation is a separate execution request.

## Dependency-driven continuation
Maintain the sole live RD/G task inventory in e2e-gap-worklist.md with stable IDs, dependencies, evidence, status, blockers and next action. Progress is a single resume pointer, not a competing registry. At each checkpoint inspect the full inventory, select the next feasible task and continue in the same run. A phase boundary, completed document, report, or isolated pending decision is not a stop condition. When a material owner decision arises, record options, recommendation, evidence, affected dependencies and unblocked work in decision-backlog.md. Leave the dependent choice unresolved; conditional alternatives may be analyzed without selecting or implementing them. Continue independent research and design across all domains, including later stages. Do not invent an approval or use an unresolved assumption as a finalized interface.
Apply the controller's dispatch and termination algorithm. A checkpoint does not pass the gate. Do not claim background activity or schedule work unless explicitly requested.

## Mandatory gap closure and termination evidence
The canonical [task registry](e2e-gap-worklist.md) contains RD01–RD14 and G01–G14. Baseline coverage is not final specification. Require concrete design artifacts, evidence and per-task closure, not just an acceptance test deferred to implementation. Split partially blocked tasks and continue independent subsets. Before stopping, record the termination ledger defined in the worklist. Any READY or feasible IN_PROGRESS task, including newly promoted WAITING_DEPENDENCY children, requires continuation unless an actual documented execution limit prevents it. Re-open previously completed criteria when review finds unresolved design issues.

## Required blueprint coverage
Use existing detailed documents where appropriate; create a canonical docs/design/e2e-architecture.md entrypoint linking actual specifications. Organize business flows, integration contracts, stack, security and recovery as sections or separate linked documents; avoid duplicate truth. Each domain must have researched alternatives, evidence, decisions, precise interfaces, dependencies, failure states and acceptance criteria, or a justified exclusion consistent with MVP.
| Domain | Required research and design |
|---|---|
| Product/business | Actors, normal lifecycle, partial amounts, transfers, liquidation, capital model, assumptions, demo vs production, user journeys |
| Ethereum | Mock token, vault, exact amount normalization, asset identity, lock/release, peer binding, auth, events, limits and deployment |
| Messaging | Axelar chain identities, wire format, gateway verification, finality, gas, retries, replay, asynchronous recovery and transaction evidence requirements |
| Stellar | Receipt/controller interfaces, SEP-41/SAC compatibility, mint/burn/redeem rights, storage/TTL, auth and invariant accounting |
| Lending | Compare protocols, exact pinned reserve/pool/backstop/factory calls, collateral token behavior, oracle listing, funding, stablecoin, supply/borrow/repay/withdraw, actual liquidation/debt assumptions; no custom production pool |
| Oracle and liquidation | Actual Mainnet feed coverage, exact issuer/NAV/FX mapping, trusted Testnet publisher disclosure and least privilege, precision/freshness/replay/key recovery, risk parameters, actual auction/settlement semantics, liquidator funding plan, receipt ownership and redemption |
| Backend/operations | Justified minimal indexer/API/DB/SDK, schema, state transitions, retries/idempotency, reconciliation, monitoring, secrets and no unauthorized custody |
| Frontend | Wallet/network/identity mapping, transaction construction/signing, UI routes and states, errors/recovery, lending/repay/redeem/liquidation visibility |
| Infrastructure | Pinned stack, deployment/config sequence, symbolic identities and binding rules, funding plan, CI design, security, reproducibility, licenses and hackathon eligibility |
| Validation | Requirements-to-interface-to-test traceability; local, simulation and real testnet acceptance criteria; negative and cross-component tests |

## Gate checklist
This is the technical design gate. D02/publication-only RD13 actions and V7 publication execution do not block technical PASS. Necessary dependency license, attribution, technical eligibility and reproducibility design evidence remain mandatory. Implementation requires separate explicit execution authorization; public release requires separate owner authorization. Neither is implied by technical PASS.
All criteria must have concrete linked evidence, not merely file existence. Mark PASS/OPEN/BLOCKED individually with rationale and reviewer self-check; retain unresolved material decisions as BLOCKED.
- Complete full-system research coverage and synthesis, with sources/versions and remaining uncertainty.
- Complete blueprint covers normal and liquidation flows, failure paths and all required domains.
- Exact interfaces/data contracts and dependencies are reconciled across boundaries: identifiers, amounts, decimals, auth, events, timestamps, state and error semantics.
- Lending/oracle/receipt/liquidation compatibility established at appropriate design evidence level; distinguish source review, read-only live checks and actual integration tests; no unverified capability presented as proved.
- Security/trust model, accounting invariants, replay/TTL/recovery, operational and test-fund prerequisites reviewed.
- All material decisions necessary for a finalized design resolved; no critical unresolved design-level compatibility or safety contradictions; implementation/runtime evidence requirements are separately tracked.
- Existing token/vault/wire code assessed against the complete blueprint; list retain/change/retest decisions, no silent architectural lock-in.
- Implementation plan and E2E test matrix are derived from the complete design; actual product integration remains unverified until executed.

## Implementation restriction
While mode is RESEARCH_AND_DESIGN_ONLY, do not add/extend product contracts, backend or frontend, deploy new product contracts or submit new asset transactions. Preserve existing code, CI and evidence. Read-only document/source/ABI and public-data research is allowed. New code, compilation, execution simulations and isolated host experiments are deferred; do not use an earlier feasibility exception to bypass this owner clarification. Preserve existing experiment evidence as historical evidence.
Even after gate PASS, stop and report the completed blueprint. Start implementation only on a separate explicit owner execution request, with gate PASS and existing material/evidence gates intact. No additional routine owner approval required during research/design. This mode supersedes older instructions to implement dependency-ready packages now.

## Hackathon tool review extension
Evaluate G14 alongside G01–G13 and RD01–RD14. External oracle ADR 011 and the [hackathon criteria](hackathon-criteria.md) require meaningful tool feasibility review and evidence planning; two listed categories earn a bonus, not mandatory eligibility. Do not sacrifice core security or misrepresent a mock as a live integration.

## Autonomous decision enforcement (owner clarification)
Apply the autonomous-by-default classification in autonomous-rd.md. Routine and significant in-scope technical decisions are chosen and recorded without approval gates; REVIEW_ONLY never blocks continuation. Escalate only actual authority-boundary changes with isolated dependencies. D01 is delegated. RD11 closes pinned Blend source-level compatibility only; product integration requires future runtime evidence, and rights changes still require owner approval. D02 still requires explicit publication authorization. Neither a review-only decision nor a completed phase is a valid termination condition. Preserve the design gate, execution mode and separate implementation authorization.

## Securities scope reaffirmation (2026-12-07 ICT)
Historical: G05.b reopened for [securities/bond research](../design/e2e-credit-fixture.md#securities-and-bond-continuation). Gold excluded; one qualifying stock/ETF/bond only. Existing Ethereum Sepolia route remains approved. Gate NOT PASSED; no verification requirement waived.

Historical D05 consistency follow-up (2026-12-08 ICT): qualify actual prices and finalize the asset-specific fixture; require G11 relayer role/recovery review and G12 negative acceptance cases before G13/RD14 closure. No production trust waiver, no synthetic price presented as external evidence. No requirement to prove two live collateral markets in the required one-asset MVP. Gate NOT PASSED.
