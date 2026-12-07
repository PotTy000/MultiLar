# Blockers and external actions
2026-12-07 ICT.

| ID | Condition | Affected work | Independent work | Status |
|---|---|---|---|---|
| B01 | Original Phase 0 transaction fees and timings reconciled | ADR 005 collateral implementation gate | See [receipt evidence](../validation/phase0-receipts.md) | CLOSED |
| B02 | RD11 receipt compatibility and Stellar controller authorization/storage design | Receipt finalization and integrated collateral deployment | Delegated design; no owner approval required for rights-preserving baseline. Continue compatibility and controller research. | OPEN |
| B03 | Current connector can read/write repo but workflow dispatch has not been available in prior sessions | Runtime verification if dispatch required | Prepare safe CI/workflows and review logs; recheck capabilities | CONDITIONAL |
| B05 | Full E2E design gate not passed; separate implementation execution request not yet given | All further product implementation/deployment | All feasible research/design, read-only checks, limited isolated feasibility experiments | OPEN |
| B06 | Owner-selected independent Blend/Comet fixture reproducibility, mock issuance, native test gas and activation feasibility not established | RD12/G01/G02 and technical gate; actual activation/borrow/liquidation additionally requires authorized test resources | Public getters/threshold are historical comparison; derive independent fixture manifest and threshold, verify source/license and test-only budgets under ADR 006 | OPEN_FEASIBILITY |
| B07 | Canonical repository is private; public submission route needs D02 | RD13/V7 publication only | Continue private design and eligibility checklist | BLOCKED_OWNER |
| B04 | Production issuer/listing/capital/liquidation/legal gates | Production only | Testnet MVP | OUT OF SCOPE |

B06 is not a proven unavailable external resource. Research remains READY; only actual execution is gated on verified test gas, allocation and separate authorization. Classify a resource as BLOCKED_EXTERNAL only after concrete evidence of unavailability.

No manual action requested in this setup package. When needed record exact workflow URL, branch, inputs, expected output, prerequisites and whether action sends a transaction. Preserve hashes, do not resend. Owner decisions tracked separately.

Unsigned read-only RPC simulation reached SDF testnet under standard cURL. The computed backstop threshold is an estimate, and neither fixture provisioning nor test inventory was verified. See [fixture evidence](../design/e2e-credit-fixture.md#fixture-route-inventory-and-dependencies).
