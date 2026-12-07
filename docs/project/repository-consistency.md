# Repository consistency and E2E readiness review
Date: 2026-12-07 ICT. Reviewed baseline 4ca79c129a112ef4230ece9bcdda80eb3c50353f (48 tracked files). Static review, not a security audit or new runtime validation.

| ID | Finding | Resolution / status |
|---|---|---|
| CF-01 | Historical owner review conflicts with autonomous delegation | RESOLVED in current gate and receipt research; material approval boundaries preserved |
| CF-02 | Earlier GMP security observations stale | Historical status labelled in AGENTS, README, ADR 005; final validation canonical. Other dated validation records remain historical. |
| CF-03 | Actual fee/latency evidence incomplete at baseline | RESOLVED for the original two directions. See [receipt reconciliation](../validation/phase0-receipts.md). |
| CF-04 | Ordinary burn may forfeit backing claim | Historical finding; D01 is delegated restricted burn, RD11 compatibility remains open; no owner gate |
| CF-05 | Oracle prerequisite for lending | RESOLVED roadmap dependency; actual oracle selection/configuration unverified |
| CF-06 | PoC/product separation | Product EVM and Stellar wire have independent builds and CI under `product/`. Existing probes and deployment artifacts preserved. |
| CF-07 | Duplicated project status | Precedence clarified; progress canonical, historical evidence preserved |
| CF-08 | Foundry stable, generated Cargo lockfile, npm install without package lock | Product EVM sources, actions, Foundry and Solc pinned; product Stellar wire Rust version and Cargo.lock pinned. Local verification passed. Historical PoC workflow pinning remains a separate maintenance task. |
| CF-09 | phase0.yml watches all contracts/** | Product EVM and Stellar wire are outside the historical glob. |
| CF-10 | phase0-deploy.yml testnet job lacks explicit main guard (depends on guarded checks job) | Explicit main guard added in this work package; the existing checks dependency continues to apply. |
| CF-11 | .gitignore lacks node_modules and generated phase0 evidence JSON patterns | Resolved with narrow exclusions and product dependency checkout ignore. Canonical docs and lockfiles remain tracked. |
| CF-12 | ping-pong script can return delivery_pending with successful workflow exit | Operational interpretation recorded; use receipt evidence and final state, never the successful workflow exit alone. The existing manual probe retains its polling behavior. |
| CF-13 | security.mjs limitations describe only its own original suite and say mock-only | Historical suite limitation; later approved-message tests separate; do not infer full system security from either alone. |
| CF-14 | PoC Stellar tests mock_all_auths; production TTL/restoration and auth not proved | OPEN product tests; enforced admin RPC simulation is separate evidence. No blind reuse of probe TTL policy. |

## Inspected scope
Latest tree inventory; collaboration rules, README, project policy/progress/roadmap/backlog/blockers, final validation, ADR 005, Phase 1 design, receipt/lending research; all five workflow definitions; EVM probe contracts, Stellar probe library/wire, test files and four runtime scripts (targeted static inspection), package/Cargo/Foundry configs and gitignore. Remaining historical research/ADR/validation documents require full consistency pass; no claim of exhaustive line-by-line audit. Connector call limits constrain review. Existing test results referenced from final evidence, not rerun.

## Safety
No contract code/workflow changes, deployments, transaction submissions, key access, deletion or gate waiver. Testnet transaction workflows are manual; main guards and shared concurrency observed. No assertion of production security. Current product architecture remains proposed. Historical next action (superseded): original fees have since been reconciled. Current continuation is exclusively the Work controller and active registry; product code remains gated. No owner approval request needed for routine documentation cleanup.


## Follow-up (2026-12-07 ICT)
Read the current gate and historical PoC runbook and implementation evidence, reviewed workflow and product build separation, and cross-checked the original receipt logs against chain reads. The earlier static findings above record their original scope. The positive fixture destination receipt was recovered. Historical PoC-only tooling hygiene and product controller tests remain independent follow-up tasks. No original tests or deployments were repeated.
 
## Historical documentation consistency pass (2026-12-07 ICT)

Reviewed all ADR, research and validation documents in the GitHub comparison against the repository root. Scope reconciliation notes distinguish tokenless and RFQ alternatives, historical partner gates and the approved zero-partnership fixture. Dated validation notes retain their original observations; current summaries link to the final receipt evidence. Confirmed product EVM and Stellar wire workflows succeeded. PoC toolchain pinning, product-level controller auth/TTL verification, and full live product validation remain tracked separately.

## Governance and product-boundary follow-up (2026-12-07 ICT)
Reviewed main 1ba2cb7dcf0b83ffbaf5419ab50b01b7edca3b61; confirmed nine governance files by read-back. Corrected active D01/B06 references in design/verification, isolated historical status tables, aligned external-oracle deployment runbook, and linked the single task registry. D01 restricted burn is selected at design level only; RD11 compatibility remains READY. No gate waiver.
Static review directly read product EVM token/vault/wire, EVM test suites, Rust wire library/tests, product EVM and Rust CI and read-only Blend preflight CI. Existing vault lock accepts positive gas without READY; no original lock record suitable for cancellation/refund; inbound execute only decodes RELEASE; gas refund destination is msg.sender. Solidity/Rust wire share LOCK/RELEASE lengths, domain and vectors, not READY/CANCEL/CANCEL_ACK. Existing local tests use mock gateway/gas; Rust build is a library, not a controller. These are known design-to-prototype gaps to resolve in G03/G04/G06/G07/G08/G12, not new verified vulnerabilities in a deployed product. No tests rerun, no code/workflow changes, no deployment. Remaining repository-wide historical research/ADR/probe scripts and workflows require further review; no exhaustive audit claim.

## Work execution controller normalization (2026-12-07 ICT)
Reviewed baseline 7d171bb. W01–W06: direct controller entrypoint, one launch prompt, single dispatch/termination authority, executable child task rules, separation of technical gate from release authorization, and evidence-aware anti-loop policy. All are documentation changes; no new research evidence or task closure. Earlier findings and prototype limitations remain historical or open as indicated. This is not a full runtime validation of ChatGPT Work or an exhaustive code audit.

## D05 consistency reconciliation (2026-12-08 ICT)
Baseline 4697208316de98b497091a9460cd4517a6edc257. CF01–CF03 active policy/dispatch corrected and historical oracle evidence explicitly scoped; CF04 risks R21–R26; CF05 selected mock placeholder in architecture and runbook; CF06 live RD11 status corrected in verification and remaining ADR sweep tracked separately; CF07 isolated relayer operational design and G11 reopened; CF08 acceptance/gate updated; CF09 unchanged source-chain approval, explicit cross-chain economic identity vs mock distinction; CF10 conditional bond-specific risk/price derivation added, actual factors/auction budgets remain G02.b pending live price. No code or runtime evidence changed. Gate NOT PASSED. Remaining ADR/history sweep is part of this reconciliation; no claim full runtime compatibility.

## Strict design-only stage boundary (2026-12-08 ICT)
Owner clarified that current work is architecture and design, not execution. Baseline e8f775d976ebbe4a2e39be0ef3696a385a15d3f0. D06 updates governance, gate, task registry, checkpoint and B06 classification. Remaining design specification is actionable; actual initializer/auth/fee/runtime checks deferred with explicit acceptance. No new runtime evidence or gate PASS. Preserve existing source and historical evidence.

## D06 instruction and status normalization (2026-12-08 ICT)
Baseline 08fb5d60ff5812a3d7ab4feb1163d0d23f4b537e. Reconciled controller, registry, checkpoint, gate, README, risk/decision and hackathon instructions. Added WAITING_DEPENDENCY for internal design edges and DEFERRED_VALIDATION for later-stage optional evidence. B06 execution is not a design blocker; 47 DONE, 2 READY, 8 WAITING_DEPENDENCY, 1 DEFERRED_VALIDATION, 1 release-only BLOCKED_OWNER, zero BLOCKED_EXTERNAL/IN_PROGRESS. No task completion, gate PASS, implementation or runtime evidence asserted.

### D06 specification and ADR sweep
Follow-up to 4fada7e: reconciled current fixture/verification references, selected USTRY asset, architecture, ADRs and operations. Existing historical Phase 0, prior provider evidence and future runtime test plans preserved. B06 remains IMPLEMENTATION_VALIDATION_REQUIRED, no external design blocker recorded. This is a documentation consistency pass, not execution of RD12.b or final technical review.

## D06 final design closure (2026-12-08 ICT)

Reconciled active AAPL-vs-USTRY wording and native Testnet-oracle fallback with the selected D05 route; clarified B06 runtime obligations, reserve queue/apply authority, backstop constructor order, and exact role/manifest boundaries. Final [gate assessment](../design/e2e-verification.md#d06-final-design-gate-review) passes at design evidence level. Prior checkpoints and prototype artifacts retain their timestamps and evidence labels.

## Independent audit — AUD01 / D07 (2026-12-08 ICT)
Baseline e1d80f1817401779a4f7be65b0bdf57c7c9c0c47. Owner chose removal rather than normalizing UUID to 32 bytes. Retain domain, exact network/contract addresses, plan digest for setup only and per-contract salts. Reconcile DB/API, oracle publish/outbox and bootstrap; no new implementation. Other independent audit issues are not closed by this decision.

### AUD02 — operation projection consistency
Owner approved Option B. Reconciled singular DB overlay with array API, canonical enum set and evidence-based independent clearing, atomic projection versioning and future V6.a criteria. Fixed duplicate config domain after D07. AUD02 addressed at design level; remaining audit findings and final gate reassessment are not closed. No runtime execution.

### AUD03 — complete partial liquidation acceptance
Owner approved Option B. Added residual borrower exit and full scenario accounting to V4.c; existing architecture, upstream guards and bounded test budgets unchanged. Design gap addressed, no execution. AUD04–AUD06 and final audit reassessment remain open.

### AUD04 — separate demo scope from full E2E validation
Owner approved D08. Healthy V3.c is the required demo, V4.c/AUD03 and recovery remain full technical acceptance. Timelock no longer gates the healthy demo. Updated governance, fixture, manifest, acceptance, operations, hackathon and risk documents. No runtime execution or eligibility claim. AUD05–AUD06 and final audit reassessment remain open.

### AUD05 — oracle validity boundary
D09 removes unsupported market-price deviation gating and economic price bands; retains checked arithmetic, exact source identity, freshness and trusted publisher disclosure. Lending risk policy remains external. AUD06 and final reassessment remain open. Design only.

### AUD06 — synchronize ADRs and current specifications
Reconciled ADRs 008–011 and 013–014, wire/phase1, route manifest and acceptance references to approved policy. 3600-second cancellation is request eligibility only, CANCEL user-funded and ACK separately funded subject to existing attribution. Historical source evidence retained. AUD01–AUD06 addressed in documentation: D07 removes standalone epoch; AUD02 canonical multi-overlay projection; AUD03 residual borrower exit; D08 healthy demo separate from full technical E2E; D09 oracle data validity only; AUD06 ADR and reference consistency. No code or runtime execution. Prior D06 PASS is retained as historical evidence; independent post-audit gate reassessment is pending. Do not transition to implementation without explicit owner authorization.

## Final post-audit review
Technical Design Gate PASS at design level after AUD01–AUD06 and final consistency review (2026-12-08 ICT). Reviewed main 732b1597772f8a4a457a6b180ff185bff21e7173. No runtime evidence added; full implementation and technical E2E validation require separate authorization. D02 final product publication remains release-only; G14.b optional; B06 deferred. No unresolved design contradiction identified in the reviewed scope.
Resolved remaining README, event/ABI and partial-correlation semantics and D08 readiness references in 732b1597772f8a4a457a6b180ff185bff21e7173. See [eight criteria](../design/e2e-verification.md#post-audit-final-design-gate-review--2026-12-08-ict).
