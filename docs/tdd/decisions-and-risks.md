# Decisions, constraints and residual risk

[Owner and delegated decisions](../project/technical-decisions.md) · [Owner backlog](../project/decision-backlog.md) · [Risk register](../project/risk-register.md) · [Blockers](../project/blockers.md)

| Decision | Selected design and rationale |
|---|---|
| SD-D01 | Keep PostgreSQL 17 with node-postgres and explicit SQL. Numeric bounds prevent coercion drift; durable dirty-work queue handles at-least-once ingest without adding broker/ORM. Preserve hash, domain and original event identity. |
| SD-D02 | NestJS modular API and two standalone workers. Observer is read-only toward chains; price writer uses isolated DB and key. Simpler than separate services per reader or reusing a privileged signer in the backend. |
| SD-D03 | Next.js App Router replaces historical Vite shell. Small browser-only wallet adapter boundary, same-origin read API, direct chain preparation. Retain approved G-account and optional independent C-account lanes. |
| SD-D04 | Config domain/history and bounded tx-hash lookup use GET semantics. Preserve null partials and all diagnostics. Canonical latest oracle audit read and event add observability without new custody or price powers. |
| SD-D05 | Docker Compose for reproducible local/test profiles; PostgreSQL/Node retained. Dependency selection and official support details in [deployment](deployment.md). |

D02 remains release-only. D05 trust exception, D06 execution restriction, D07 no epoch, D08 healthy scope and D09 oracle validity-only remain binding. Add no product-level credit restrictions, clearing, loan accounting or pooled fund management. No new material decision has been identified.

| Risk / dependency | Containment and remaining validation |
|---|---|
| Trusted publisher or compromised source/RPC (D05) | Testnet mock scope only; exact pair/freshness/metadata, pause/rotation, pinned chain checks. Validate signer integrity and V6.c before trial. This design offers no Mainnet proof. |
| Retention/reset/finality divergence | Freeze affected authority, retain immutable old domains, recover via archive or visible gap; B06/V6.a verify actual provider behavior, archive restore and fences. |
| Partial SEP-41 and TTL budget | Source compatibility and storage design accepted. Confirm actual Blend transfers, auth tree, tooling and restore behavior with pinned runtime before integration claims. |
| Actual fees/fee sponsor/resources and blind initializers (B06) | Measure later against caps and exact role inventory; verify atomic initializers with pinned artifacts. If over cap or any authority mismatch, stop that execution stage. |
| Public unmodified pool state, keeper and maker funding | Preserve upstream risk and execution policy, verify status/liquidity at each action. V4.c depends on timed reserve flow and maker budget separately from D08. |
| Framework patches and relevant advisories | Tags establish design compatibility. Future install/release evidence requires patched exact lock, artifacts and dependency integrity check. |
| Licensing, external eligibility, publication (D02/G14.b) | Carry upstream notices and actual integration evidence; owner determines final release. No publication or enrichment of technical gate from optional claims. |
