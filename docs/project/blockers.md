# Blockers and external actions
2026-12-07 ICT.

| ID | Condition | Affected work | Independent work | Status |
|---|---|---|---|---|
| B01 | Original Phase 0 transaction fees and timings reconciled | ADR 005 collateral implementation gate | See [receipt evidence](../validation/phase0-receipts.md) | CLOSED |
| B02 | Receipt interface policy D01 and Stellar controller authorization/storage work | Receipt finalization and integrated collateral deployment | Vault and wire feasibility code exists; continue independent controller/interface research and design | OPEN |
| B03 | Current connector can read/write repo but workflow dispatch has not been available in prior sessions | Runtime verification if dispatch required | Prepare safe CI/workflows and review logs; recheck capabilities | CONDITIONAL |
| B05 | Full E2E design gate not passed; separate implementation execution request not yet given | All further product implementation/deployment | All feasible research/design, read-only checks, limited isolated feasibility experiments | OPEN |
| B04 | Production issuer/listing/capital/liquidation/legal gates | Production only | Testnet MVP | OUT OF SCOPE |

No manual action requested in this setup package. When needed record exact workflow URL, branch, inputs, expected output, prerequisites and whether action sends a transaction. Preserve hashes, do not resend. Owner decisions tracked separately.

The Blend read-only preflight is wired through GitHub Actions because direct Stellar RPC POST was rejected by the development executor. Deployment and test-fund prerequisites are still required.
