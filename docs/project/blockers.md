# Blockers and external actions

> Technical Design Gate PASS at design level after AUD01–AUD06 and final consistency review (2026-12-08 ICT). Reviewed main 732b1597772f8a4a457a6b180ff185bff21e7173. No runtime evidence added; full implementation and technical E2E validation require separate authorization. D02 final product publication remains release-only; G14.b optional; B06 deferred. No unresolved design contradiction identified in the reviewed scope.
2026-12-07 ICT.

| ID | Condition | Affected work | Independent work | Status |
|---|---|---|---|---|
| B01 | Original Phase 0 transaction fees and timings reconciled | ADR 005 collateral implementation gate | See [receipt evidence](../validation/phase0-receipts.md) | CLOSED |
| B02 | Pinned Blend receipt settlement source-level compatibility and controller/storage design now recorded | Future integrated controller, token and live authorization checks | Retain partial SEP-41 disclosure; execute V1–V3 only when separately authorized. | CLOSED AT DESIGN SOURCE LEVEL |
| B03 | Current connector can read/write repo but workflow dispatch has not been available in prior sessions | Future implementation/validation only | Document future CI/workflow plan; no dispatch or runtime check during design | CONDITIONAL |
| B05 | Technical Design Gate PASS under D06; separate implementation authorization not granted | Future product implementation/deployment | [Final design review](../design/e2e-verification.md#d06-final-design-gate-review) | DESIGN_CLOSED; EXECUTION_AUTHORIZATION_REQUIRED |
| B06 | Exact fresh-fixture initialization, actual role IDs, auth/resource traces and measured fees not verified | Future implementation/validation only | RD12.b and G07.b finalized symbolic manifest, initialization contract, security and fee policy; see [handoff](../design/e2e-credit-fixture.md#design-only-fixture-handoff) | IMPLEMENTATION_VALIDATION_REQUIRED |
| B08 | Both bond markets and USDC/USD read via open Mainnet Pulse and observed to advance; TEST-USTRY/mlUSTRY and isolated Testnet adapter selected | D05 G05.b design closed; G14.b still needs actual consumption and organizer interpretation | [Quote evidence and selection](../design/e2e-credit-fixture.md#d05-observed-prices-and-selected-fixture--2026-12-08-ict) | CLOSED AT DESIGN LEVEL |
| B07 | Canonical repository is private; public submission route needs D02 | RD13/V7 publication only | Continue private design and eligibility checklist | BLOCKED_OWNER |
| B04 | Production issuer/listing/capital/liquidation/legal gates | Production only | Testnet MVP | OUT OF SCOPE |

B06 does not establish that test funds are unavailable. Its source/ABI and threshold evidence is retained; the design manifest is complete. Actual combined initializer checks, role addresses and measured fees belong to separately authorized implementation. Do not treat absence of repo-disclosed signers as proof of lack of inventory.

No manual action requested in this setup package. When needed record exact workflow URL, branch, inputs, expected output, prerequisites and whether action sends a transaction. Preserve hashes, do not resend. Owner decisions tracked separately.

Unsigned read-only RPC simulation reached SDF testnet under standard cURL. The computed backstop threshold is an estimate, and neither fixture provisioning nor test inventory was verified. See [fixture evidence](../design/e2e-credit-fixture.md#fixture-route-inventory-and-dependencies).
