# Risk register
2026-12-07 ICT. Initial engineering assessment from existing design/evidence, not an audit. Severity is provisional.

| ID | Risk | Severity | Mitigation / verification required | Status |
|---|---|---|---|---|
| R01 | Gateway trust/finality and delay | High | Exact peer/domain/auth, original-message recovery, no timeout release | Open; Phase 0 partial evidence |
| R02 | Duplicate mint/release including TTL expiry | Critical | Persistent IDs, restoration, replay tests on asset contracts | Open |
| R03 | Decimal loss, overflow, aggregate backing mismatch | Critical | Exact integer normalization, caps, invariant/property tests | Open |
| R04 | Unauthorized mint/release, reentrancy | Critical | Restricted controller, no admin drain, atomic accounting, negative tests | Open |
| R05 | Ordinary burn loses redemption right | High | Standard burn has no EVM recipient; Blend source paths inspected use transfer methods. Preserve claims pending D01 | Open |
| R06 | External protocol listing/compatibility/liquidity | High | Public testnet fixture using existing protocol, actual supply/borrow/repay | Open |
| R07 | Stale/manipulated prices, liquidation delays | High | Oracle freshness, risk limits, funded test liquidation, actual redemption | Open |
| R08 | Issuer restrictions/corporate actions | High | Mock-only MVP; separate production asset eligibility gate | Open |
| R09 | Gas shortage, fee uncertainty, testnet reset | Medium/High | Fee reconciliation, bounded estimates, recovery, epoch preflight | Open |
| R10 | Admin key compromise/upgrades | High | Minimal privileges, no arbitrary custody, review material changes | Open |
| R11 | Dependency/license/hackathon eligibility | Medium | Pin sources, verify license and current rules | Open |
| R12 | Misleading mock/E2E claims | High | Evidence labels and actual end-to-end receipts | Open |
