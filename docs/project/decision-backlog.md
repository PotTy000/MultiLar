# Product Owner decision backlog
2026-12-07 ICT. This is the only consolidated queue for actual material approval requests. Do not create approval requests for routine engineering. Queue material questions with dependency IDs, then continue independent research/design; stop only when no feasible task remains, complete design, or actual limits. See e2e-design-gate.md.

## Escalation filter (owner clarification, 2026-12-07 ICT)
Only concrete decisions outside approved authority belong here. A routine or significant in-scope technical choice is delegated; retrospective review belongs in technical-decisions.md and is never blocking. Every new approval request must identify the exact product/rights/custody/cost/publication boundary affected, explain why an in-scope solution is inadequate, and isolate dependent actions. Reassess existing entries: D01's rights-preserving restricted MVP interface can be finalized by delegated engineering if compatibility is established; any actual change to holder rights remains pending owner authorization. D02 publication authorization remains pending. Do not treat these entries as a reason to stop independent work.

## Pending
### D01 — Ordinary receipt burn / Phase 1 / PENDING (2026-12-07 ICT)

- [SEP-41 and Blend source review](../research/receipt-lending-compatibility.md) confirms that the standard burn calls lack a destination and that relevant Blend settlement consumes transfer interfaces. A standard destructive burn with no separate claim would permanently remove the holder's redemption right. Existing bearer redemption rights remain the baseline.
- Recommended for the MVP: preserve every backing claim. Use explicit authorized redemption with an EVM recipient, and reject positive ordinary burn calls. Disclose partial SEP-41 conformance and prove that the targeted lending paths work.
- If full SEP-41 burn behavior is required, evaluate a nontransferable residual redemption claim credited to the original holder (including delegated burn), with independent authorization and liability reconciliation. This extends redemption rights and adds state and custody complexity. An irreversible waiver of the burned quantity is another policy option with direct holder loss risk and is not recommended.
- Owner decision: confirm the deliberately restricted MVP token interface, or prioritize full burn behavior with preserved claims. This blocks positive ordinary burn semantics and receipt finalization only. Under the active E2E research/design mode, continue all independent research and design; preserve existing source token, vault and authenticated wire code and assess compatibility. Do not implement further product code. No forfeiture or special admin scope is authorized.

### D02 — Public submission boundary / Release / PENDING (2026-12-07 ICT)

- [Organizer rules](https://www.risein.com/programs/build-your-bridge-hackathon) require a public repository linked on Stellar Passport and connected GitHub profiles for every member. GitHub metadata confirms the canonical repository is private. No owner approval to change its visibility exists.
- Options: publish a separate reviewed, sanitized submission repository; authorize making the existing repo public after reviewing history and rights; or defer submission if a compliant public artifact is unavailable. Recommend the first option, subject to organizer acceptance and explicit owner approval of contents/license. Preserve attribution and provenance of copied material, protect private history and remove secrets, private endpoints and nonpublic traces from the release. Review upstream AGPL obligations for any distributed or modified Blend software.
- Affects RD13 and V7 only. Architecture, private documentation and future isolated test planning may proceed. Registration, Passport profile status and exact submission time zone/preexisting work treatment are unverified. No publishing, account changes or organizer contact occurred.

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
