# Progress and resume checkpoint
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
