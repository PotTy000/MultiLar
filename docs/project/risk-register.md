# Risk register
2026-12-07 ICT. Initial engineering assessment from existing design/evidence, not an audit. Severity is provisional.

| ID | Risk | Severity | Mitigation / verification required | Status |
|---|---|---|---|---|
| R01 | Gateway trust/finality and delay | High | Exact peer/domain/auth, original-message recovery, no unilateral timeout release; authenticated cancellation only under ADR 009 | Open; Phase 0 partial evidence |
| R02 | Duplicate mint/release including TTL expiry | Critical | ADR 012 persistent terminal IDs, restoration, fail-closed behavior and replay tests on asset contracts | Open |
| R03 | Decimal loss, overflow, aggregate backing mismatch | Critical | Exact integer normalization, caps, invariant/property tests | Open |
| R04 | Unauthorized mint/release, reentrancy | Critical | Restricted controller, no admin drain, atomic accounting, negative tests | Open |
| R05 | Ordinary burn loses redemption right | High | Standard burn has no EVM recipient; Blend source paths inspected use transfer methods. D01 restricted ordinary burn baseline preserves claims; source-level Blend transfer path verified, token behavior/auth awaits runtime tests | Open |
| R06 | External protocol listing/compatibility/liquidity | High | Independent unmodified Blend v2 fixture (ADR 006), actual supply/borrow/repay | Open |
| R07 | Stale/manipulated prices, liquidation delays | High | Oracle freshness, risk limits, funded test liquidation, actual redemption | Open |
| R08 | Issuer restrictions/corporate actions | High | Mock-only MVP; separate production asset eligibility gate | Open |
| R09 | Gas shortage, fee uncertainty, testnet reset | Medium/High | Fee reconciliation, bounded estimates, recovery, deployment preflight | Open |
| R10 | Admin key compromise/upgrades | High | Minimal privileges, no arbitrary custody, review material changes | Open |
| R11 | Dependency/license/hackathon eligibility | Medium | Pin sources, verify license and current rules | Open |
| R12 | Misleading mock/E2E claims | High | Evidence labels and actual end-to-end receipts | Open |
| R13 | Published contracts but no disposable test inventory or activated new pool | High | B06, fund backstop and test lender/maker budgets separately, verify live quote/state | Open |
| R14 | Data gaps from Stellar RPC retention or testnet resets | High | Persist checkpoints, archive/backfill, isolate deployments by domain and verified chain anchors, halt false completion | Open |
| R15 | Early lock before controller binding | High | ADR 008 requires authenticated one-way READY gate; withhold distribution until verified; wire specified, runtime tests pending | Open |
| R17 | Unauthenticated upstream first initialization can bind unintended Comet/emitter dependencies | High | Atomic deploy and initialize in a dedicated restricted setup helper and verify resulting configuration; specify atomic init and auth/rollback acceptance now; execute targeted Wasm feasibility only in implementation | Open runtime/feasibility |
| R18 | Reflector market coverage or the reference feed changes after the observed window | High | Two advancing D05 frames supported selection. Validate unchanged exact identities, current quotes and source freshness under separate implementation authorization | Prior observation gap closed; operating risk remains |
| R16 | Public submission exposes private history or mismatches license | High | D02 sanitized release decision, source and notices, eligibility and history review | Open |
| R19 | Trial entitlement, expiry or key compromise can interrupt signed equity retrieval | High | Read-only secret in owner-controlled retriever, expiry alarms, no secret/log leakage, fail closed on original oracle staleness; signer authority remains with Pyth. [Option A](../design/e2e-credit-fixture.md#option-a-execution-evidence) | Historical fallback D03 |
| R20 | A provider-signed historical or replayed proof can pass the stateless verifier, and an upstream verifier upgrade can alter the trust boundary | High | Pin observed address/environment, check reviewed hash and governance state, enforce monotonic per-feed original timestamp and hard freshness/market gating in adapter. | Open |

ADR 009 adds a critical mint/cancel race and late-message risk; persistent mutually exclusive terminal states, authenticated ACK and one-time depositor refund must be verified. Risk remains OPEN.

ADR 010 introduces sponsorship abuse, fault misclassification and budget exhaustion risk. Verify evidence-based eligibility, per-intent and aggregate caps, isolated fee payer, duplicate prevention and manual recovery without custody escalation. Risk OPEN.

## Historical fallback Oracle retrieval credential dependency — Option A (2026-12-07 ICT)
New approved testnet-only operational dependency, not an established provider: free self-service access may expire, be rate-limited, change entitlement or become unavailable; secret compromise may exhaust quotas but must never grant price-signing authority. D03 fallback evidence is retained; D05 G05.b is closed at design level. Any new credential provisioning or runtime proof belongs to implementation under D06. Mitigate with least privilege, secure owner-controlled injection/rotation, no secret logging, original timestamp/expiry checks and fail-closed risk-increasing actions. No paid/partner dependency or production approval. Historical alternative under D03; D05 selected.

## D05 additional risks (2026-12-08 ICT)

| ID | Risk | Severity | Mitigation / verification required | Status |
|---|---|---|---|---|
| R21 | Trusted publisher can falsify valid-looking prices or be compromised | Critical (demo integrity) | Isolated valueless Testnet only, scoped update auth, separate role, revocation/rotation, independent readback and audit, disclose residual trust; never use in production | Open |
| R22 | Mainnet RPC outage, stale NAV or timestamp/retry replay | High | Preserve source time, monotonic per-feed checks, bounded backoff and freshness, no synthetic fallback, fail closed | Open |
| R23 | Wrong issuer, USD/MXN conversion, accrued NAV vs spot mismatch | High | Exact SAC/asset/base verified; atomic same-frame USTRY/USDC × USDC/USD, checked arithmetic, verify acceptance and disclose spot/NAV distinction | Design mitigated; runtime open |
| R24 | Testnet reset, signer sequence race, unknown transaction result | High | Manifest network/contract/domain fencing, one writer, durable intent and hash/readback reconciliation, isolate key and test gas, pause on ambiguous result | Open |
| R25 | Bond prices do not cross liquidation threshold during separate technical validation | High | Pinned Blend one-week collateral factor change with fresh live marks; integer path passes, tip and auction guards require preflight | Design mitigated; runtime open |
| R26 | Relayed Reflector data may not qualify for bonus | Medium | Demonstrate actual Blend consumption and transparent provenance; no organizer eligibility claim without confirmation | Open |

| R27 | Active-pool one-week reserve delay or a Testnet reset displaces separate liquidation validation | High | Queue after activation only for separate technical validation, establish position before public apply becomes available, retain timestamp and deployment; halt the lane on state drift or reset. Not a healthy-demo schedule dependency | Open |

| R28 | Public calls to unmodified pool can change configuration application timing, cash or maker assumptions | High | Permissionless set_reserve applies only the queued configuration after unlock. Verify state before opening any lane, refuse execution on cash/CPAL/rate/auction drift; validate absence of unintended residual receipt debt directly against the pool | Design reviewed; runtime acceptance pending |

D09: valid market movements are not publication faults. R21–R23 remain open for publisher integrity, source freshness and conversion correctness; lending market-risk controls belong to the lending protocol. Removing arbitrary bands does not establish trustless source verification.
