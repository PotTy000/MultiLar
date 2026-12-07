# Progress and resume checkpoint
2026-12-07 ICT. Baseline commit ddfa6bc11de66f7590e318108748e1ede073d124.

- Phase 0: 7/7 mock unit tests, 12/12 named deployed RPC checks, real bidirectional delivery, four advanced security cases verified in planned scope. See [final evidence](../validation/phase0-final.md). Actual fees not fully reconciled; manual PING recovery not automatic; no production approval.
- Phase 1: [proposal](../design/phase1-collateral.md) exists. Owner approved 18-decimal TEST-AAPL. No collateral code, tests or deployment yet. Remaining technical choices now delegated, not pre-approved outcomes.
- Phase 2–6: research or planned only; no working lending, oracle, liquidation, backend or frontend claimed.
- This work package establishes durable project controls and delegation; no new research verification, contract execution or transaction.

## Next executable tasks
1. Read existing research and official SEP-41/SAC and lending protocol sources; pin exact interfaces and assess normal burn, custody and liquidator ownership. Record findings, choose delegated technical options, queue any actual material user-rights decision.
2. Reconcile Phase 0 fee/latency evidence from existing logs and read-only receipts; do not resend or deploy. ADR 005 gate remains binding.
3. Finalize exact collateral wire, normalized accounting, state machine, auth, TTL/recovery and test vectors; only unaffected work proceeds if a material decision is pending.
4. Implement and test dependency-ready collateral packages after applicable gate passes; research lending integration in parallel.

See [blockers](blockers.md), [risk register](risk-register.md), [owner backlog](decision-backlog.md), [technical decisions](technical-decisions.md). Update this file after each package with actual commit/test evidence and next tasks.

## Repository consistency review (2026-12-07)
See [audit findings](repository-consistency.md). Documentation precedence and delegated review clarified; no fee gate waiver. Phase 0 artifacts unchanged. Static review only; no new build or transaction. Next: read-only fee evidence reconciliation, receipt/lender research, exact spec, then product-isolated CI and pinned dependency locks. Remaining open findings are tracked in the audit.
