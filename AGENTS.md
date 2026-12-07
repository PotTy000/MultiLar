# MultiLar — Collaboration rules

> Owner decision D08 / AUD04 (2026-12-08 ICT): the required hackathon demo is the healthy V3.c lifecycle (lock TEST-USTRY, authenticated mint, supply, borrow TUSD using actual D05 Reflector-derived prices, repay, withdraw, holder redemption and finalized source release/reconciliation). Liquidation V4.c, including AUD03 residual borrower exit, and recovery/failure cases remain required for full technical E2E validation but are not required live demo/submission flows. Do not condition healthy-demo readiness on a queued/matured reserve change, funded maker, liquidation occurrence or the one-week timelock. No synthetic price substitution or weakening of upstream guards; keep the existing liquidation actor model, source-reviewed design and separate validation plan. Defer the liquidation lane to a separately scheduled authorized validation window if necessary. Report actual achieved evidence and outstanding technical cases explicitly; a healthy demo alone is not full E2E validation or production readiness. D06 design-only boundary and D02 publication approval remain binding. This is an owner scope decision, not a claim about organizer eligibility.

## Binding design-only stage boundary (2026-12-08 ICT)

Owner clarification (2026-12-08 ICT): the active stage is strictly research and system design. Design acceptance requires a coherent, sufficiently precise blueprint supported by official documentation, pinned source/ABI and existing verified evidence; resolve actual architecture, interface, security, accounting and compatibility contradictions. No new code (including feasibility harnesses), builds/compilation, contract-execution simulations, local host experiments, live deployment, wallet creation/provisioning, signing, funding, actual gas measurement or E2E execution is required or authorized in this stage. Read-only research of public data and existing artifacts is allowed; do not execute contract simulations as a prerequisite. Symbolic role/contract identifiers, exact parameter schemas, deterministic binding rules, dependency order, fee methodology and explicit assumptions/acceptance criteria are sufficient design artifacts; actual addresses, runtime auth traces, resource limits, fee measurements and live behavior are future implementation/validation prerequisites. Record them with owner/role, timing, pass/fail criteria and consequences; do not claim runtime verification or silently relax security. A genuine unresolved design contradiction still blocks design closure; absence of future execution evidence alone does not. Preserve all approved product/trust boundaries and existing evidence. Technical Design Gate PASS stops design work; implementation requires a separate explicit owner request, and actual E2E validation is a separate later gate.

## Current binding Oracle exception — D05

Owner-approved D05 (2026-12-07 ICT): prioritize real Reflector Stellar Mainnet public Pulse price reads for CETES and USTRY, using a narrowly authorized MultiLar-operated price relayer to publish those observations to an isolated Stellar Testnet SEP-40 adapter for valueless mock collateral and test stablecoins only. The relayer is a trusted price publisher, not an independently verified Mainnet proof. This explicitly supersedes the independent on-chain provider-proof requirement for this test-only path; D03 remains available for signed-provider alternatives. No real fees, paid RPC/subscription, Mainnet writes, production reliance on the relayer, custody/release/admin override, or product implementation are authorized. The approved Ethereum Sepolia/Axelar route and one-asset required MVP remain unchanged; Base is a research candidate only. Qualify both assets, select one on evidence; no final ticker or live quote is verified by approval. See [qualification](docs/design/e2e-credit-fixture.md#mainnet-reflector-relayer-qualification). Earlier statements mandating independent Testnet verification or prohibiting any team price publisher are historical or apply outside this exact exception.

## Purpose

This repository is the canonical source of truth for MultiLar. The human owner retains product and material decision authority; AI collaborators autonomously research, design, implement and verify routine engineering under [the autonomous R&D policy](docs/project/autonomous-rd.md).

## Working agreement

- Read this file, README.md and relevant existing documents before proposing or editing anything.
- Current execution mode is RESEARCH_AND_DESIGN_ONLY. Execute the sole [Work execution controller](docs/project/autonomous-rd.md#chatgpt-work--dependency-driven-execution-controller-2026-12-07-ict), subject to the [mandatory E2E design gate](docs/project/e2e-design-gate.md): full-system research first, synthesis, complete system design, compatibility/security review and refinement in one continuous run. Do not implement product modules until the design gate passes AND a separate implementation execution request is received. Historical next-implementation instructions are superseded.
- Independently research, choose and document routine technical decisions within approved scope; no individual owner approval needed. Material changes to product, capital, custody/trust, user rights, real funds or irreversible actions require owner approval. Queue actual questions in docs/project/decision-backlog.md; continue independent work.
- Distinguish proposed, approved, implemented and verified work. Do not describe planned integrations as working features.
- For delegated work or after material approval, update the relevant repository documentation or code directly. Preserve existing decisions and unrelated changes; use focused commits with descriptive messages. Inspect the current branch and files before editing. Verify the committed changes by reading them back; report file paths, commit SHAs, tests performed and blockers honestly.
- Use authoritative sources and current documentation for research. Record source links and dates when relevant. Do not claim market novelty solely from an unsuccessful search.
- Evaluate RWA transfer restrictions, liquidity, oracle freshness, messaging trust, replay protection, liquidation delays and failure recovery before claiming safety or production readiness.
- Never commit secrets, private keys or credentials. Do not deploy mainnet contracts, transfer funds, change repository visibility, or perform destructive operations without explicit authorization.
- Use Vietnamese for project discussions by default; keep technical terms clear. Repository documentation may be written in English for international collaboration; confirm language preference if needed.

## Hackathon delivery rule — Zero Partnership Dependency (approved)

- Read [hackathon criteria](docs/project/hackathon-criteria.md) before selecting integrations. Aim for two meaningful listed ecosystem tool categories where feasible; bonus is not a mandatory provider requirement. ADR 011 selects external oracle pricing, prioritizing Reflector subject to verified coverage. Autonomous tool selection must preserve approved scope and security.

- Owner-approved ADR 006 selects a self-contained unmodified Blend v2/Comet testnet fixture with team-issued valueless mock assets. Public Blend inventory is not the required route. Selected fixture design and manifest are approved at the design gate; B06 execution verification is deferred under D06. No deployment or implementation authorization.

- Do not make the required MVP path depend on a partner response, listing approval from an external admin, restricted/manual-approval API credentials, real market maker or third-party capital. The narrow self-service oracle credential exception in ADR 003/011 applies; no other credential dependency is approved.
- Prefer public testnet contracts, open-source SDKs and permitted self-deployed integration fixtures. A team-configured testnet pool using an existing lending protocol and test funds is allowed only for the demo; never reinterpret this as approval to operate a production lending pool.
- ADR 007 selects a separate team-controlled funded demo maker/liquidator for genuine testnet liquidation when execution is separately authorized. Octarine network/API and real makers are optional production candidates, not MVP blockers. Do not bypass access controls or use anyone else's capital.
- Distinguish actual testnet transactions, team-operated demo actors, mock dependencies and planned integrations. Do not claim partnership, production liquidity, supported assets or trustless messaging based on a fixture. Verify license, attribution and hackathon eligibility before submission.
- Keep production launch gates separate: existing external capital, asset listing and pricing approval, executable funded liquidation, issuer restrictions, security and restricted service permissions remain required where applicable.
- If a required public dependency is unavailable, document the blocker and an explicitly labelled fallback; do not silently downgrade an end-to-end integration to a simulation or assert success.

## Historical initial design status

- ADR 014 selects a read-only backend cross-chain indexer backed by PostgreSQL. Chain evidence is authoritative; database projections never authorize asset movement. Exact reconciliation and recovery remain delegated design work.

- ADR 013 selects sequential MultiLar deployment, authenticated one-time binding and verified READY activation. Preserve immutable routes and resume from finalized evidence; no blind redeployment. Upstream-required deterministic bootstrap remains permitted.

- ADR 012 selects persistent storage for critical per-key asset/security state and durable instance storage where suitable; no temporary replay or cancellation records. Restore archived entries safely, fail closed when unavailable, and preserve terminal states. Exact TTL upkeep and tests remain delegated.

- ADR 010 selects hybrid gas payment: user-funded ordinary operations and user-attributable gas shortfalls, bounded team sponsorship for MultiLar-attributable recovery and team-funded infrastructure setup. Detailed fee attribution, cancellation coverage and budgets remain open; no custody override or real spend authorization.

- ADR 009 permits bounded retry followed by authenticated destination cancellation and refund of never-minted locks to the original depositor. Timeout alone never authorizes release. See the cancellation wire and recovery design.

- ADR 008 requires authenticated one-way vault activation via READY from the bound Stellar controller before any lock. The wire design is complete and runtime verification is deferred. No admin bypass or new custody powers.

The agreed product direction is cross-chain RWA collateral infrastructure on Stellar, with collateral remaining on its source chain and a lending demo. The owner has approved using existing Stellar lending pools rather than operating a MultiLar lending pool. The owner has approved issuing collateral receipt tokens on Stellar as the collateral representation approach. Asset-specific receipt tokens have also been approved instead of a unified basket token. Token standard, mint/burn/redeem semantics, exact source-chain and issuer mapping, partner listing, risk parameters and technical integration remain open; no collateral or lending integration is verified. Tokenless research remains historical alternative analysis. Zero Partnership Dependency and the test-only fixture exception are approved in ADR 003; the owner has reaffirmed stocks, ETFs and bonds as the eligible MVP categories in ADR 004, with one qualifying mock asset and TEST-AAPL/mlAAPL as the existing conditional prototype; gold/commodities are excluded. The owner selected Ethereum Sepolia + Stellar Testnet and Axelar GMP as the first MVP route to validate (ADR 005); bidirectional runtime delivery and planned security checks passed; original transaction fees and timing are verified; Phase 1 technical review applies. Production asset, token standard, backing ratio, lending protocol, liquidation path, remaining stack and detailed scope are open. Proposed integrations must be validated before adoption.

## Documentation convention

Create additional documents under docs/ as needed. Record significant decisions with rationale, alternatives, consequences, evidence and status. Persist all substantive research, designs, questions, progress and blockers in the repository; avoid redundant documents.

## Historical live round trip evidence (2026-12-07 ICT)

Historical snapshot; superseded for current status by docs/validation/phase0-final.md and docs/project/progress.md.
Run #8 https://github.com/PotTy000/MultiLar/actions/runs/47700554217: exact gateway-approved PING message 0x4a0615c1d186a5f2217de480df77ef99675cc7ffcd7116383467579e4a8bafd5-3; manual Stellar execute tx 3e13e9b9b3581676e6fc73b647a4a541fefcbc102d0468573a471785ef1fb06f succeeded and gateway executed flag verified. Assembled fee 0.1663196 test XLM, not actual charged fee. Run #9 https://github.com/PotTy000/MultiLar/actions/runs/47700888343: PONG source tx d01c00ebbd49cabea1048f008cb2ea31553468a7037526b4bbcae8bc88814ef7; payment 0.0536807 test XLM; final state 2/true/true at 20:59:36 UTC, about 77 seconds after submission. Bidirectional live delivery PASS; automatic recovery of PING not established. Added separate read-only security simulation workflow; no secrets, no transaction submission. It locates the unique Ethereum PongReceived event and tests specific error codes on deployed endpoints. Wrong-peer/malformed after genuine approval and business replay using new approved ID remain mock-only; Stellar admin auth is not established by recording-mode simulation. Full Phase 0 gate remains open pending security evidence and fees. No runtime test executed by this commit.

## Phase 0 final review (2026-12-07 ICT)
The planned testnet messaging and security checks passed. See [final evidence](docs/validation/phase0-final.md) for run IDs, transaction identifiers and limitations. The [original receipt reconciliation](docs/validation/phase0-receipts.md) closes the Phase 0 prerequisite; Phase 1 design review and applicable material decisions still apply. No production approval.

## Phase 1 source precision (2026-12-07 ICT)
Owner approved 18 decimals for TEST-AAPL ERC-20. Do not force source assets to match Stellar precision. The current delegated baseline uses 7-decimal receipts, exact 1:1 normalized backing and restricted ordinary burn with explicit redemption; pinned Blend source-level compatibility is recorded under RD11, with product runtime validation pending. See docs/design/e2e-collateral-control.md. Existing source token/vault/wire feasibility code and local tests are recorded in docs/project/progress.md; no product deployment. Reassess against the complete design.

## Autonomous delegation (2026-12-07 ICT)
The owner explicitly delegates routine technical design, research, implementation and testing and requests all designs/questions be recorded in the repository. This supersedes prior routine owner-review requirements in historical design documents, not material approval boundaries or evidence gates such as ADR 005. Start at [project control center](docs/project/README.md). Maintain the backlog and checkpoint each work package. Do not claim background execution or fabricate verification.

## Autonomous by default — owner clarification

- The owner explicitly delegates technical trade-offs, including architecture, security engineering within approved rights, storage, deployment, integration, database, API, frontend, infrastructure and tests. Research, choose, document, continue; do not ask routine A/B questions or stop for review. Follow the [decision classification and escalation rules](docs/project/autonomous-rd.md#autonomous-by-default--owner-clarification-2026-12-07-ict).
- Record significant authorized technical choices for retrospective review in the decision index/design docs; review-only is non-blocking. Queue only concrete decisions outside approved authority in the owner backlog, block only affected actions, and continue independent work. Preserve all approved ADRs and execution restrictions.

## Continuous research and design

- Active continuation inventory: [E2E design gap worklist](docs/project/e2e-gap-worklist.md). Baseline RD completion does not close detailed gaps. Before stopping, reconcile both inventories, newly discovered gaps and the termination ledger; continue any feasible independent subset.

- Queue material owner decisions, skip only dependent tasks, and continue every feasible independent research/design task. Use the execution controller's dispatch and termination algorithm; no routine review or phase/document stop.
- Discussion is not execution. Preserve prior code and evidence; research and design only. Do not build or execute new feasibility experiments in this stage.

## Canonical document precedence
The sole live RD/G task registry is docs/project/e2e-gap-worklist.md; progress.md has one current resume checkpoint and historical records. The design gate defines completion criteria, not another status registry. D01 is delegated restricted ordinary burn design; RD11 closes pinned source compatibility and runtime validation is separate. The registry records completed design scope. B08 and G05 are closed at design level, B06 is implementation validation only. No routine review pauses.
Owner-approved ADRs govern product constraints; AGENTS.md and docs/project/autonomous-rd.md govern delegation; docs/project/progress.md is the resume pointer, not a task-status register; validation documents govern test evidence. Historical observations do not override later verified evidence. Research proposals do not override ADRs. Routine evidence review is delegated; actual evidence gates must still pass. Preserve Phase 0 as test-only; no automatic probe redeployment or resend.

## Asset-first oracle continuation
The [D06 final design review](docs/design/e2e-verification.md#d06-final-design-gate-review) records Technical Design Gate PASS and closes this run. TEST-USTRY/mlUSTRY is selected. Reopen design only on changed scope or material contradictory evidence; separate authorization governs future implementation.
