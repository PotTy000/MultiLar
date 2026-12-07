# Blockers and external actions
2026-12-07 ICT.

| ID | Condition | Affected work | Independent work | Status |
|---|---|---|---|---|
| B01 | Original Phase 0 transaction fees and timings reconciled | ADR 005 collateral implementation gate | See [receipt evidence](../validation/phase0-receipts.md) | CLOSED |
| B02 | Pinned Blend receipt settlement source-level compatibility and controller/storage design now recorded | Future integrated controller, token and live authorization checks | Retain partial SEP-41 disclosure; execute V1–V3 only when separately authorized. | CLOSED AT DESIGN SOURCE LEVEL |
| B03 | Current connector can read/write repo but workflow dispatch has not been available in prior sessions | Runtime verification if dispatch required | Prepare safe CI/workflows and review logs; recheck capabilities | CONDITIONAL |
| B05 | Full E2E design gate not passed; separate implementation execution request not yet given | All further product implementation/deployment | All feasible research/design, read-only checks, limited isolated feasibility experiments | OPEN |
| B06 | Independent Blend/Comet release bytes, sources and threshold verified; activated instance, atomic initialization rehearsal and exact native-gas/role allocations unavailable for the final chosen manifest | RD12.b, G07.b and runtime activation; runtime requires separately authorized test resources | Official atomic deployer pattern and test token budgets are documented; defer actual spending and prove specific combined initialization against the final selected fixture IDs | OPEN_FEASIBILITY |
| B08 | Pyth catalog confirms AAPL Lazer feed 922, and deployed Stellar Testnet verifier accepted a historical provider-signed fixture while rejecting its modified signature. Owner-confirmed trial entitlement and a fresh signed AAPL update remain unavailable. | G05.b, G02.b, RD12.b, G07.b, G12.b, G13.b, RD14.b; optional G14.b | G05.c complete. Owner or authorized account holder confirms free self-service trial access, testnet use and no billing obligation, then securely provisions PYTH_PRO_API_KEY for unsigned verification. [Specific manual step and checks](../design/e2e-credit-fixture.md#exact-missing-step). | BLOCKED_EXTERNAL |
| B07 | Canonical repository is private; public submission route needs D02 | RD13/V7 publication only | Continue private design and eligibility checklist | BLOCKED_OWNER |
| B04 | Production issuer/listing/capital/liquidation/legal gates | Production only | Testnet MVP | OUT OF SCOPE |

B06 does not establish that test funds are unavailable. Its independent source/design package is complete; the combined manifest check depends on available finalized oracle configuration, test-role identities and an authorized feasibility environment. Do not treat absence of repo-disclosed signers as proof of lack of inventory.

No manual action requested in this setup package. When needed record exact workflow URL, branch, inputs, expected output, prerequisites and whether action sends a transaction. Preserve hashes, do not resend. Owner decisions tracked separately.

Unsigned read-only RPC simulation reached SDF testnet under standard cURL. The computed backstop threshold is an estimate, and neither fixture provisioning nor test inventory was verified. See [fixture evidence](../design/e2e-credit-fixture.md#fixture-route-inventory-and-dependencies).
