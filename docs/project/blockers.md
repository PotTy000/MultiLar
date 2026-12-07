# Blockers and external actions
2026-12-07 ICT.

| ID | Condition | Affected work | Independent work | Status |
|---|---|---|---|---|
| B01 | Original Phase 0 transaction fees and timings reconciled | ADR 005 collateral implementation gate | See [receipt evidence](../validation/phase0-receipts.md) | CLOSED |
| B02 | Pinned Blend receipt settlement source-level compatibility and controller/storage design now recorded | Future integrated controller, token and live authorization checks | Retain partial SEP-41 disclosure; execute V1–V3 only when separately authorized. | CLOSED AT DESIGN SOURCE LEVEL |
| B03 | Current connector can read/write repo but workflow dispatch has not been available in prior sessions | Runtime verification if dispatch required | Prepare safe CI/workflows and review logs; recheck capabilities | CONDITIONAL |
| B05 | Full E2E design gate not passed; separate implementation execution request not yet given | All further product implementation/deployment | All feasible research/design, read-only checks, limited isolated feasibility experiments | OPEN |
| B06 | Independent release, source, threshold, selected oracle and reference auction evidence available; combined fresh-fixture initialization and exact role/fee budget still unverified | RD12.b → G07.b → G12.b → G13.b → RD14.b | [Manifest and authorized unsigned preflight](../design/e2e-credit-fixture.md#selected-manifest-inputs-and-remaining-feasibility); read exact fixture setup auth, limits and state without broadcasting | OPEN_FEASIBILITY |
| B08 | Both bond markets and USDC/USD read via open Mainnet Pulse and observed to advance; TEST-USTRY/mlUSTRY and isolated Testnet adapter selected | D05 G05.b design closed; G14.b still needs actual consumption and organizer interpretation | [Quote evidence and selection](../design/e2e-credit-fixture.md#d05-observed-prices-and-selected-fixture--2026-12-08-ict) | CLOSED AT DESIGN LEVEL |
| B07 | Canonical repository is private; public submission route needs D02 | RD13/V7 publication only | Continue private design and eligibility checklist | BLOCKED_OWNER |
| B04 | Production issuer/listing/capital/liquidation/legal gates | Production only | Testnet MVP | OUT OF SCOPE |

B06 does not establish that test funds are unavailable. Its independent source/design package is complete; the combined manifest check depends on available finalized oracle configuration, test-role identities and an authorized feasibility environment. Do not treat absence of repo-disclosed signers as proof of lack of inventory.

No manual action requested in this setup package. When needed record exact workflow URL, branch, inputs, expected output, prerequisites and whether action sends a transaction. Preserve hashes, do not resend. Owner decisions tracked separately.

Unsigned read-only RPC simulation reached SDF testnet under standard cURL. The computed backstop threshold is an estimate, and neither fixture provisioning nor test inventory was verified. See [fixture evidence](../design/e2e-credit-fixture.md#fixture-route-inventory-and-dependencies).
