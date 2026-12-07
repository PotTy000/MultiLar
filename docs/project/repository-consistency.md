# Repository consistency and E2E readiness review
Date: 2026-12-07 ICT. Reviewed baseline 4ca79c129a112ef4230ece9bcdda80eb3c50353f (48 tracked files). Static review, not a security audit or new runtime validation.

| ID | Finding | Resolution / status |
|---|---|---|
| CF-01 | Historical owner review conflicts with autonomous delegation | RESOLVED in current gate and receipt research; material approval boundaries preserved |
| CF-02 | Earlier GMP security observations stale | Historical status labelled in AGENTS, README, ADR 005; final validation canonical. Other dated validation records remain historical. |
| CF-03 | Actual fee/latency evidence incomplete at baseline | RESOLVED for the original two directions. See [receipt reconciliation](../validation/phase0-receipts.md). |
| CF-04 | Ordinary burn may forfeit backing claim | OPEN research; owner decision only if material user-rights change required; no policy selected |
| CF-05 | Oracle prerequisite for lending | RESOLVED roadmap dependency; actual oracle selection/configuration unverified |
| CF-06 | PoC/product separation | OPEN implementation task; preserve existing paths and deployment artifacts. Create independent product build roots/workflows before adding asset contracts. |
| CF-07 | Duplicated project status | Precedence clarified; progress canonical, historical evidence preserved |
| CF-08 | Foundry stable, generated Cargo lockfile, npm install without package lock | OPEN reproducibility; pin toolchain/actions and lock transitive dependencies in future build package, verify against actual builds |
| CF-09 | phase0.yml watches all contracts/** | OPEN CI isolation; restrict paths when product build roots created, avoid altering proven artifact paths now |
| CF-10 | phase0-deploy.yml testnet job lacks explicit main guard (depends on guarded checks job) | Defense-in-depth improvement proposed; current needs dependency skips job when checks skipped. Do not claim bypass. |
| CF-11 | .gitignore lacks node_modules and generated phase0 evidence JSON patterns | OPEN hygiene; do not ignore canonical docs or lockfiles. Review generated artifacts before committing. |
| CF-12 | ping-pong script can return delivery_pending with successful workflow exit | OPEN reporting distinction; workflow success alone is not delivery proof; inspect evidence state. |
| CF-13 | security.mjs limitations describe only its own original suite and say mock-only | Historical suite limitation; later approved-message tests separate; do not infer full system security from either alone. |
| CF-14 | PoC Stellar tests mock_all_auths; production TTL/restoration and auth not proved | OPEN product tests; enforced admin RPC simulation is separate evidence. No blind reuse of probe TTL policy. |

## Inspected scope
Latest tree inventory; collaboration rules, README, project policy/progress/roadmap/backlog/blockers, final validation, ADR 005, Phase 1 design, receipt/lending research; all five workflow definitions; EVM probe contracts, Stellar probe library/wire, test files and four runtime scripts (targeted static inspection), package/Cargo/Foundry configs and gitignore. Remaining historical research/ADR/validation documents require full consistency pass; no claim of exhaustive line-by-line audit. Connector call limits constrain review. Existing test results referenced from final evidence, not rerun.

## Safety
No contract code/workflow changes, deployments, transaction submissions, key access, deletion or gate waiver. Testnet transaction workflows are manual; main guards and shared concurrency observed. No assertion of production security. Current product architecture remains proposed. The next work package should reconcile actual fees using read-only receipts, then finish receipt and downstream lending compatibility research; product code remains gated. No owner approval request needed for routine documentation cleanup.
