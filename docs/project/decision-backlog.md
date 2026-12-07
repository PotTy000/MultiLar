# Product Owner decision backlog
2026-12-07 ICT. This is the only consolidated queue for actual material approval requests. Do not create approval requests for routine engineering. Queue material questions with dependency IDs, then continue independent research/design; stop only when no feasible task remains, complete design, or actual limits. See e2e-design-gate.md.

## Escalation filter (owner clarification, 2026-12-07 ICT)
Only concrete decisions outside approved authority belong here. A routine or significant in-scope technical choice is delegated; retrospective review belongs in technical-decisions.md and is never blocking. Every new approval request must identify the exact product/rights/custody/cost/publication boundary affected, explain why an in-scope solution is inadequate, and isolate dependent actions. Reassess existing entries: D01 is reclassified below as delegated; any actual change to holder rights requires owner authorization. D02 publication authorization remains pending. Do not treat these entries as a reason to stop independent work.

## Pending
### D02 — Public submission boundary / Release / PENDING (2026-12-07 ICT)

- [Organizer rules](https://www.risein.com/programs/build-your-bridge-hackathon) require a public repository linked on Stellar Passport and connected GitHub profiles for every member. GitHub metadata confirms the canonical repository is private. No owner approval to change its visibility exists.
- Options: publish a separate reviewed, sanitized submission repository; authorize making the existing repo public after reviewing history and rights; or defer submission if a compliant public artifact is unavailable. Recommend the first option, subject to organizer acceptance and explicit owner approval of contents/license. Preserve attribution and provenance of copied material, protect private history and remove secrets, private endpoints and nonpublic traces from the release. Review upstream AGPL obligations for any distributed or modified Blend software.
- Affects the release-only RD13.b and V7.b actions. Architecture, private documentation and future isolated test planning may proceed. Registration, Passport profile status and exact submission time zone/preexisting work treatment are unverified. No publishing, account changes or organizer contact occurred.

## Reclassified decisions (nonblocking owner review)
### D01 — Receipt ordinary burn / DELEGATED_DECISION
The prior owner request is superseded by the explicit autonomous delegation. Select the rights-preserving restricted MVP interface as the design baseline: reject positive ordinary burn/burn_from, use holder-authorized explicit redemption, preserve every backing claim and disclose partial SEP-41 conformance. Pinned Blend source-level call-path compatibility is now verified for the selected transfer-based lending and maker settlement flows. Future runtime integration remains unverified. A residual-claim branch remains an alternative only if required; forfeiture or a new rights/custody policy is not authorized. No owner response is required for this in-scope baseline. See [technical decision index](technical-decisions.md) and [canonical task registry](e2e-gap-worklist.md).

## Watchlist (not requests, not approved)
- Emergency pause/upgrade/rescue: if research recommends privileges changing custody or user rights, submit concrete options before implementation. Default boundary remains no arbitrary admin mint/release.
- Any material deviation from external capital model, mandatory demo scope or Axelar trust model must be queued with evidence; none currently proposed.

## Entry template
ID / title / date / affected phase / status (PENDING, APPROVED, REJECTED, SUPERSEDED)
- Context and why owner authority is required
- Alternatives, trade-offs and recommendation
- Source evidence and risks
- E2E impact and dependencies
- Safe provisional assumption, if any
- Blocking actions only; independent work to continue
- Owner response and date; resulting ADR/commit

### D03 — Self-service signed oracle API access / APPROVED (2026-12-07 ICT)
Owner explicitly selected Option A: allow free, official, self-service API credentials solely for retrieving externally signed oracle prices, no partner onboarding or manual provider approval. Independent on-chain verification mandatory. ADR 003/011 record the binding exception; no other authority expanded. G05.b reopened for research, no provider or actual credential approved/verified by this entry. Paid access, new legal commitments, new trust powers and publication remain outside this approval. This decision is closed, not a pending owner blocker.

### D04 — Securities-only scope reaffirmation / APPROVED (2026-12-07 ICT)
Owner reaffirmed product scope as tokenized stocks, ETFs and bonds only (2026-12-07 ICT); gold, commodities and other RWA categories are excluded. Permit one eligible mock security/bond for MVP, with no production asset selection. Research Ethereum and Base issuer counterparts; Ethereum Sepolia/Stellar Testnet via Axelar remains the approved deployment route. Base is research-only unless separately approved under ADR 005. Mainnet read-only reference research is allowed; independent authenticated Testnet price consumption remains mandatory under ADR 011. No trusted team price publisher, real spending, mainnet writes or implementation authorized.
No PAXG selection; no new trust authority. One MVP asset remains required. ADR 004 records the approved boundary; G05.b qualification is delegated.

D04 continuation (2026-12-07 ICT): owner selected CETES and USTRY for two-candidate testing/research and Reflector-first prioritization. This does not require two deployed MVP collateral markets or authorize a source-route/trust change. Qualify both independently; select the required MVP reference on evidence.

### D05 — Mainnet Reflector / Testnet-only trusted price relayer / APPROVED (2026-12-07 ICT)
Owner-approved D05 (2026-12-07 ICT): prioritize real Reflector Stellar Mainnet public Pulse price reads for CETES and USTRY, using a narrowly authorized MultiLar-operated price relayer to publish those observations to an isolated Stellar Testnet SEP-40 adapter for valueless mock collateral and test stablecoins only. The relayer is a trusted price publisher, not an independently verified Mainnet proof. This explicitly supersedes the independent on-chain provider-proof requirement for this test-only path; D03 remains available for signed-provider alternatives. No real fees, paid RPC/subscription, Mainnet writes, production reliance on the relayer, custody/release/admin override, or product implementation are authorized. The approved Ethereum Sepolia/Axelar route and one-asset required MVP remain unchanged; Base is a research candidate only. Qualify both assets, select one on evidence; no final ticker or live quote is verified by approval.
This is a closed owner trust decision, not an open approval gate. Production must independently qualify direct native provider pricing, asset listing and security. No partnership or bonus eligibility asserted.

### D06 — Design-only stage boundary / APPROVED (2026-12-08 ICT)
Owner clarification (2026-12-08 ICT): the active stage is strictly research and system design. Design acceptance requires a coherent, sufficiently precise blueprint supported by official documentation, pinned source/ABI and existing verified evidence; resolve actual architecture, interface, security, accounting and compatibility contradictions. No new code (including feasibility harnesses), builds/compilation, contract-execution simulations, local host experiments, live deployment, wallet creation/provisioning, signing, funding, actual gas measurement or E2E execution is required or authorized in this stage. Read-only research of public data and existing artifacts is allowed; do not execute contract simulations as a prerequisite. Symbolic role/contract identifiers, exact parameter schemas, deterministic binding rules, dependency order, fee methodology and explicit assumptions/acceptance criteria are sufficient design artifacts; actual addresses, runtime auth traces, resource limits, fee measurements and live behavior are future implementation/validation prerequisites. Record them with owner/role, timing, pass/fail criteria and consequences; do not claim runtime verification or silently relax security. A genuine unresolved design contradiction still blocks design closure; absence of future execution evidence alone does not. Preserve all approved product/trust boundaries and existing evidence. Technical Design Gate PASS stops design work; implementation requires a separate explicit owner request, and actual E2E validation is a separate later gate.
This is a closed owner process decision, not a change to custody, product, capital or source route. No implementation approval. B06 runtime validation stays open for later stages; no gate PASS implied.
