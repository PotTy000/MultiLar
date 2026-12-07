# E2E design gap resolution — active continuation inventory
2026-12-07 ICT. Baseline 5b7f740c40246ecd50e4ca981abf7650e8aea3b6. Mode RESEARCH_AND_DESIGN_ONLY. Gate NOT PASSED.
The first design run delivered a conditional blueprint, not a complete implementation-ready specification. RD01–RD10 retain their completed baseline scope; they do not close the following finer-grained gaps. D01 is delegated; B06 has feasible design work and separate runtime resource prerequisites. Neither blocks independent tasks. This inventory is the active extension of e2e-verification.md; update it rather than creating a parallel roadmap.

## Canonical task status registry
This file is the sole authoritative task-status register for both RD and G IDs. The verification document retains historical evidence and acceptance criteria, not competing live statuses. Progress is a resume pointer; blockers describe constraints, not task completion. READY means at least one feasible independent subset; DONE means only the stated scope is complete. Update this registry first, then linked evidence and the single progress checkpoint.

| ID | Scope | Status | Evidence / next action |
|---|---|---|---|
| RD01 | Baseline product/scope research | DONE | [Baseline review](../design/e2e-verification.md); detailed updates tracked in G tasks. |
| RD02 | Baseline EVM/messaging research | DONE | Phase 0 and wire evidence; G03/G04 extensions remain open. |
| RD03 | Baseline receipt/controller research | DONE | Source-level baseline only; RD11/G06 remain open. |
| RD04 | Baseline lending selection | DONE | ADR 006; RD12/G01/G02 remain open. |
| RD05 | Baseline oracle/liquidation research | DONE | Historical synthetic baseline, superseded for demo by ADR 011; G05 remains open. |
| RD06 | Baseline backend research | DONE | ADR 014 and operations baseline; G08/G09 remain open. |
| RD07 | Baseline frontend research | DONE | G10/G14 remain open. |
| RD08 | Baseline infra/license research | DONE | G07/G11/G14 and RD13 remain open. |
| RD09 | Baseline cross-component review | DONE | G13 final review remains open. |
| RD10 | Baseline validation matrix | DONE | G12 detailed cases remain open. |
| RD11 | Receipt interface selection and compatibility | READY | D01 reclassified as delegated rights-preserving technical choice; select restricted ordinary burn baseline, validate exact upstream compatibility, disclose partial SEP-41 conformance. Escalate only a concrete rights change. |
| RD12 | Independent fixture feasibility | READY | B06 design work: source/artifact/license lineage, exact independent threshold, initializer, roles and budget. Runtime funding/activation remains unverified; no deployment authorized. |
| RD13 | Submission research and publication boundary | READY | Separate technical license/eligibility evidence from RELEASE_ONLY publication authorization (D02). Continue eligibility, attribution and sanitized release design. |
| RD14 | Final design review | READY | Independent checklist review may proceed; final PASS depends on G13, RD11/RD12 and all critical design evidence. D02 is release-only. |

## Active tasks
| ID | Priority | Dependency | Status | Concrete completion evidence / next action |
|---|---|---|---|---|
| G01 | P0 | RD04 | READY | Owner selected self-contained unmodified Blend/Comet Option B (ADR 006); complete feasibility research using pinned sources; public route comparison is historical. Trace each artifact to source/license, initializer roles and funding; compute independent manifest and exact status predicates. If selected path fails, document evidence and research alternatives without silently changing owner-approved route; distinguish unknown inventory from proven unavailable inventory. B06 blocks actual funded execution, not this research. |
| G02 | P0 | G01, RD05 | READY | ADR 007 resolves the actor/funding-model choice (team mock-funded liquidator), not feasibility. Derive integer reserve config and scenario ledger for supply, borrow, interest, repayment, partial/full auction, maker debt/withdraw and redemption; inspect exact pinned source for rounding, fill window and combined submit semantics. Give explicit capital budgets (backstop/lender/maker/gas separately), no double counting. Actual simulation/deployment depends on B06; finish conditional math and call plan first. |
| G03 | P0 | RD02,RD03 | READY | ADR 008 resolves the choice in favor of authenticated one-way activation; document exact authenticated activation path, message/domain/version and nonce implications, authority, no ability to drain/disable release, deployment ordering, preactivation/duplicate tests. Escalate material privileges only. |
| G04 | P1 | RD02,RD03 | READY | Specify per-direction gas quote/maximum/payment/refund identities, SDK exact APIs, signed amount semantics, same-intent top-up/manual execution, approval/failed submission decision table. Separate protocol fees from native execution fees. ADR 009 adds cancellation request/ACK funding and bounded retry window. ADR 010 resolves hybrid payer policy; exact deadline, fault attribution (including unknown/mixed causes), per-intent/aggregate sponsorship caps, CANCEL/ACK coverage, signed payer/refund semantics and exhaustion/manual recovery remain to design. |
| G05 | P1 | RD03,RD05 | READY | ADR 011 selects external oracle pricing; prioritize Reflector, verify exact testnet underlying and denomination, SEP-40 mapping, provenance, precision and reproducible liquidation scenario. Finalize stale/missing-price behavior by actual protocol action (new exposure, repay, withdraw, liquidation), including recovery and timestamp monotonicity. Do not assume frontend checks enforce on-chain restrictions. |
| G06 | P1 | RD03 | READY | ADR 012 resolves persistent critical state policy (Option B). Detail exact keys/types, instance allocation, persistent key lifetimes, network bounds, archival restore, missing versus archived state, bounded TTL maintenance/budget, replay, supply/allowance authorization and concurrent accounting. RD11 is delegated interface research; only a concrete rights-changing branch requires approval. Include persistent cancellation tombstones under ADR 009. |
| G07 | P1 | G03,G04,G06 | READY | ADR 013 selects sequential MultiLar deployment and authenticated one-time binding; upstream-required deterministic bootstrap remains permitted. Finalize dependency DAG, exact constructor/bind APIs, immutable epoch manifest, artifact hashes, roles, readiness preflight, partial deployment recovery (no assumed cross-chain rollback), testnet reset, recipient address validation. Design now; no deployment. |
| G08 | P1 | RD06 | READY | ADR 014 resolves backend indexer versus frontend-only polling in favor of read-only indexer and PostgreSQL. Finalize exact cross-chain reconciliation and recovery transition table including destination-first, finality, pending forever, wrong recipient, unavailable gateway, retention gap, conflicting evidence and operator actions. No unilateral timeout refund or replacement lock nonce. ADR 009 requires terminal cancellation proof, persistent mutually exclusive mint/cancel states, exact source refund accounting and pending cancellation UX. |
| G09 | P2 | RD06,G08 | READY | Specify SQL types, keys, foreign keys, checks, transaction/lease semantics, migration/backfill and exact API request/response/error contracts; provide sample payloads with decimal strings, epoch and evidence. |
| G10 | P2 | RD07,G08 | READY | Specify user screen states, wallet adapter methods and decoded signing checks, reconnect, stale state and failure UX. Pin feasible dependency versions with compatibility/maintenance evidence; isolated read-only adapter investigation allowed. |
| G11 | P2 | RD08 | READY | Choose minimal hosting topology, network/security/secret boundaries, pinned builds, monitoring thresholds with rationale, incident runbook and backup/restore. No paid service signup or deployment. |
| G12 | P2 | G02–G11 | READY | Expand V0–V7 to concrete test cases, input/pre-state/expected post-state, evidence levels and negative cases; explicitly tag cases dependent on RD11/B06/D02. Draft independently wherever possible. |
| G14 | P1 | G05,RD07,RD08 | READY | Research all four listed ecosystem tool categories under hackathon-criteria.md; compare meaningful integration, access, security, schedule and test evidence. Select feasible second category autonomously; target at least two, do not force redundant integrations. |
| G13 | P0 | G01–G12,G14,RD11,RD12 | READY | Reconcile blueprint and gate per criterion, review all open risks and inventory for newly discovered independent work. Finish independent review while RD11/RD12 evidence remains open; final gate cannot pass until material design decisions and critical evidence are closed. |

READY on a parent with prerequisites is an aggregate hint only. Before dispatch, create stable child IDs (e.g. G02.a) in this same registry with scope, hard dependencies, acceptance evidence, status and next action; dispatch only READY children whose hard dependencies are satisfied. Soft dependencies permit explicitly conditional analysis but not final closure. Parent DONE requires all required children and closure evidence; release-only children are tagged RELEASE_ONLY and excluded from technical gate closure. Record subtask IDs when only part is blocked. Do not mark an entire task blocked if its source review, conditional analysis, test design or fallback comparison can still proceed.

## Stable execution children

Dependency IDs in this table are hard for closure. Conditional design uses explicitly separate children. READY with unmet dependencies is queued and is not dispatchable. D02 is an owner decision reference, not a technical task.

| ID | Hard dependencies | Status | Acceptance evidence / next action |
|---|---|---|---|
| G01.a | RD04 | READY | Independent threshold, role allocation and constructor sequence from pinned source. |
| G01.b | G01.a | READY | Artifact source/license lineage and reproducible independent manifest. |
| G02.a | RD05 | READY | Integer healthy exit and conditional auction accounting, reserve config and role budgets. |
| G02.b | G01.b, G02.a, G05.b | READY | Reconcile loan and liquidation feasibility against selected external feed and executable fixture manifest. |
| G03.a | RD02, RD03 | READY | Exact READY and CANCEL-family format, binding and authenticated state transition review. |
| G04.a | G03.a | READY | Per-leg fees, evidence attribution, immutable identity and bounded fee recovery. |
| G04.b | G04.a | READY | Verify pinned route-specific top-up/refund interfaces and funded ACK feasibility. |
| G05.a | RD03, RD05 | READY | Unsigned Reflector coverage discovery, alternative provider and action-by-action stale handling. |
| G05.b | G05.a | READY | Verify qualifying live external stock/reference prices and reproducible live liquidation scenario. |
| G06.a | G03.a | READY | Specify persistent schema, restoration, TTL upkeep, allowance and supply accounting. |
| G07.a | G03.a, G04.a, G06.a | READY | Sequential deployment and immutable manifest, per-stage recovery. |
| G07.b | G07.a, G01.b, G04.b, G05.b | READY | Exact integration manifest feasibility with selected release and route. |
| G08.a | RD06 | READY | Reconcile finalized evidence, conflicts, retention gap and recovery; conditional gas overlays. |
| G09.a | G08.a | READY | Exact relational schema, transaction boundaries and read API contract. |
| G10.a | RD07, G08.a | READY | Decoded wallet signing, network resets, custody UX and optional smart-wallet boundary. |
| G11.a | RD08 | READY | Pin candidate app/worker stack, deployment, operational budgets and runbook. |
| G12.a | RD10 | READY | Independent acceptance vectors and deferred runtime cases across all domains. |
| G12.b | G02.b, G04.b, G07.b, G12.a | READY | Review final selected-interface acceptance matrix. |
| G14.a | RD07, RD08 | READY | Compare four listed categories and define feasible bonus evidence. |
| G14.b | G14.a, G05.b | READY | Substantiate oracle plus optional second-category combination if feasible. |
| RD11.a | RD03, RD04 | READY | Exact supported transfer/burn and Blend call-path source compatibility. |
| RD12.a | G01.a | READY | Determine fixture release and budget feasibility against approved sources. |
| RD12.b | G01.b, RD12.a | READY | Close reproducible fixture identity and critical feasibility evidence (B06). |
| RD13.a | RD08 | READY | Verify technical eligibility, provenance/attribution and safe release design. |
| RD13.b | D02 | BLOCKED_OWNER | RELEASE_ONLY: public repository and Stellar Passport submission authorization. |
| G13.a | RD09 | READY | Independent review of available exact interfaces, accounting and risks. |
| G13.b | G01.b, G02.b, G03.a, G04.b, G05.b, G06.a, G07.b, G08.a, G09.a, G10.a, G11.a, G12.b, G14.b, RD11.a, RD12.b, RD13.a, G13.a | READY | Reconcile all critical interfaces and provide gate evidence. |
| RD14.a | G13.a | READY | Review each gate criterion and existing product prototype. |
| RD14.b | G13.b, RD14.a | READY | Final Technical Design Gate closure and verification. |

## Concrete static review findings and initial design constraints
- Vault source at baseline has no activation flag; lock checks gas/amount then transfers and sends. It can accept locks before destination binding is verified. Operational token distribution alone is not a contract guarantee. Owner selected authenticated one-time READY bound to exact domain/peer/config (ADR 008); wire details remain open. Existing release behavior and custody boundaries must remain intact. G03 must finalize the design and prove no activation bypass or new asset-control privilege.
- Existing redeem signature uses gas_max_stroops but exact gas charge versus authorized maximum is not specified. G04 must bind actual payment and refund recipient to the signed intent and exact SDK behavior, and distinguish a source rollback from a committed pending message.
- The baseline Blend estimate uses sampled public Comet balances, not available team inventory. No purchase of real BLND/USDC is authorized. G01/G02 should derive the isolated fixture's own threshold rather than copy the public pool ratio; model separate maker and lender budgets and fresh oracle prices.
- Existing oracle baseline returns None on stale data. G05 must assess actual protocol repay/withdraw and liquidation behavior under None; do not promise repayment availability without evidence.
- Existing observer schema and routes are baseline rather than exact implementation contracts. G08–G11 remain independent of fixture funding and ordinary burn selection; conditional fields may be reserved without finalizing D01.
- Do not equate future test acceptance with design proof: unresolved runtime tests belong in the future validation matrix unless essential feasibility evidence is needed to select a design. Do not weaken the gate to avoid genuine critical feasibility blockers.

## Autonomous execution clarification
G01–G14 are delegated engineering tasks within approved ADRs. Do not request A/B selections for routine technical alternatives. Select, document and continue; significant choices may be flagged REVIEW_ONLY without blocking. Escalate only concrete out-of-scope decisions using the backlog filter in autonomous-rd.md. D01 is a delegated rights-preserving interface decision; compatibility remains RD11 work; D02 publication and B06 actual feasibility remain separate. No weakening of evidence gates.

## Closure and termination
For every task record precise source links/commit, alternatives, decision or conditional result, changed design sections, compatibility impact, acceptance cases and evidence level. Merely listing questions, proposing a future test or creating a file is not closure. Mark DONE only when required design deliverable exists and reviewed. For blocked tasks name the exact missing input, attempted authorized research/checks, reason alternatives cannot proceed, dependent subtasks and remaining independent work. Runtime verification may be deferred only with explicit rationale and acceptance test; critical design feasibility remains open.
Follow the sole [controller dispatch and termination algorithm](autonomous-rd.md#dispatch-anti-loop-and-termination-algorithm). Before returning a terminal result, rescan RD01–RD14 AND G01–G14, including all child tasks, risk register, blockers, acceptance matrix and newly found gaps. Persist a termination ledger with counts and IDs of READY/IN_PROGRESS/BLOCKED/DONE, reason and evidence for each remaining blocked task, and actual runtime limit if applicable. If any feasible task remains, continue in the same run. A successful commit, completed baseline blueprint, RD11 or B06 alone is not a stop condition. Never claim a limit that was not encountered. No additional product implementation, deployment, signing or publication is authorized.
