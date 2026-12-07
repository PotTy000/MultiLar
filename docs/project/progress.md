# Progress and resume checkpoint

## ACTIVE checkpoint — 2026-12-07 ICT
Mode: RESEARCH_AND_DESIGN_ONLY. E2E design gate NOT PASSED. Baseline: 329d098ccced65975f9c45026a8d512b778cf29c. Earlier checkpoints below are historical, not active execution instructions. Phase 0 evidence gate passed. Existing EVM token/vault and cross-language wire have local/CI tests; no product deployment. D01 remains pending. Preserve all artifacts and re-evaluate against the eventual blueprint.

Next run: restore existing research; inventory full-system coverage and dependencies using [E2E design protocol](e2e-design-gate.md); research all missing domains (receipt/lending/oracle/liquidation/backend/frontend/infrastructure/security), synthesize and complete design, validate cross-component compatibility and refine. Continue independent tasks despite D01; no finalized burn policy. No product implementation. Record task inventory, evidence and gate checklist as work progresses. Stop only under protocol conditions; implementation requires separate owner request.

## Historical checkpoints
2026-12-07 ICT. Baseline commit ddfa6bc11de66f7590e318108748e1ede073d124.

- Phase 0: 7/7 mock unit tests, 12/12 named deployed RPC checks, real bidirectional delivery, four advanced security cases verified in planned scope. See [final evidence](../validation/phase0-final.md). [Actual fees and timings reconciled](../validation/phase0-receipts.md); manual PING recovery was not automatic; no production approval.
- Phase 1: [proposal](../design/phase1-collateral.md) exists. Owner approved 18-decimal TEST-AAPL. No collateral code, tests or deployment yet. Remaining technical choices now delegated, not pre-approved outcomes.
- Phase 2–6: research or planned only; no working lending, oracle, liquidation, backend or frontend claimed.
- This work package establishes durable project controls and delegation; no new research verification, contract execution or transaction.

## Next executable tasks
1. Read existing research and official SEP-41/SAC and lending protocol sources; pin exact interfaces and assess normal burn, custody and liquidator ownership. Record findings, choose delegated technical options, queue any actual material user-rights decision.
2. Finalize exact collateral wire, normalized accounting, state machine, auth, TTL/recovery and test vectors; only unaffected work proceeds if a material decision is pending.
3. Implement and test dependency-ready collateral packages after applicable gate passes; research lending integration in parallel.

See [blockers](blockers.md), [risk register](risk-register.md), [owner backlog](decision-backlog.md), [technical decisions](technical-decisions.md). Update this file after each package with actual commit/test evidence and next tasks.

## Repository consistency review (2026-12-07)
See [audit findings](repository-consistency.md). Documentation precedence and delegated review clarified; no fee gate waiver. Phase 0 artifacts unchanged. Static review only; no new build or transaction. Next: read-only fee evidence reconciliation, receipt/lender research, exact spec, then product-isolated CI and pinned dependency locks. Remaining open findings are tracked in the audit.


## Phase 0 receipt checkpoint (2026-12-07 ICT)
Phase 0 ADR 005 evidence gate passed for the original testnet round trip. The read-only receipt verifier completed successfully; no original probe or fixture was redeployed or resent. PING elapsed 3,856 s with manual recovery, PONG elapsed 60 s between chain timestamps. See [receipt evidence](../validation/phase0-receipts.md) for actual charges, bid differences, and limitations. Phase 1 technical and material gates still apply.

## Phase 1 source asset checkpoint (2026-12-07 ICT)
TEST-AAPL is implemented as an isolated 18-decimal mock ERC-20. The clean Foundry v1.5.1 / Solc 0.8.28 build compiled seven files and passed 5/5 local tests. The pinned OpenZeppelin dependency, reproducible commands and product-only CI are in [product/evm](../../product/evm/README.md). No deployment. [Pinned Blend and SEP-41 source review](../research/receipt-lending-compatibility.md) establishes transfer-based settlement and position-based liquidation at source level. D01 is pending for receipt conformance and burn rights. Next executable packages: exact wire and EVM vault with local tests, receipt auth/storage/recovery review, and the Blend fixture preflight.

## Phase 1 vault and cross-language wire checkpoint (2026-12-07 ICT)

- Implemented the Sepolia vault with checked 18-to-7 normalization, immutable route, approval and peer validation, one-time release nonces, exact token balance checks and rollback. Foundry format check and 13/13 local EVM tests passed with mock gateway and gas service, including the 5 TEST-AAPL tests. Source asset CI [47723481651](https://github.com/PotTy000/MultiLar/actions/runs/47723481651) passed before the vault changes.
- [Collateral wire v1](../design/phase1-wire-v1.md) is implemented in Solidity and a locked Rust library. Both match independent golden vectors; Rust format check, 5/5 tests and wasm32v1-none release library build passed. The library is not a Soroban controller or deployable Stellar application.
- Recovered the historical fixture's exact approval and executed destination transaction and reran the read-only receipt checker across eight transactions. No original probe or fixture was resent or redeployed.
- Added a read-only first-step Blend preflight. Current testnet fixture listing, activeness, liquidity and oracle remain to be verified. No Phase 1 contracts have been deployed.

Next: read the product EVM, Stellar wire and Blend preflight workflow results on this commit. Verify Blend factory/backstop bytecode/interfaces and funding needs. Independently implement and test the Stellar controller's irreversible message receipt state and holder-authorized redemption interfaces. D01 blocks finalized receipt burn behavior and integrated collateral deployment; preserve receipt claims pending that decision. Any eventual live route must bind canonical Stellar and Sepolia peers, check actual asset/gateway/testnet instances, and demonstrate 10 → mint 10 → transfer/redeem 3 → release 3 → redeem/release 7 with transaction evidence.

## Verification and resume checkpoint (2026-12-07 ICT)

- Main implementation commit `98887397d273b5607cb10616ab9786326c863c7e`: [EVM CI](https://github.com/PotTy000/MultiLar/actions/runs/47724356321) passed 13/13; [Stellar wire CI](https://github.com/PotTy000/MultiLar/actions/runs/47724356300) passed 5/5 and the wasm32v1-none build. The original manual deployment workflow was not dispatched.
- The first read-only Blend workflow failed during transport. The cURL-based check and its [GitHub rerun](https://github.com/PotTy000/MultiLar/actions/runs/47724832104) verified seven live published instances, matching five Wasm hashes. A separate read-only Axelar preflight verified published gateway/gas-service presence on both testnets. The sample pool was Admin Active at the checked ledger. See [Blend evidence and limitations](../research/receipt-lending-compatibility.md#live-read-results).
- Repository historical ADR/research/validation consistency pass used the complete GitHub compare inventory against root `35509e6`. Phase 0 original and positive fixture receipts are verified; proposal-era instructions are labelled or linked to the current record.

Resume on the latest main. [Wire v1 controller integration order](../design/phase1-wire-v1.md#stellar-implementation-checkpoint) gives the next concrete dependency-ready work. Continue isolated controller and receipt authorization tests and preflight test gas/capital requirements. D01 separately gates ordinary-burn policy and finalized receipt use. Do not send new Phase 0 probes or claim product deployment or E2E.
