# E2E design review, evidence and continuation

> **D06 applicability:** This document specifies the design and future execution requirements; any deployment, signing, simulation, measured fee, live auth trace or actual address requirement is implementation/validation only. The [design gate](../project/e2e-design-gate.md) and [registry](../project/e2e-gap-worklist.md) govern current work. TEST-USTRY/mlUSTRY is selected; earlier AAPL examples are historical unless explicitly retained as generic wire vectors.

## Current design-only review boundary (2026-12-08 ICT)

Prior D05 review remains evidence; its BLOCKED runtime criteria are historical stage classification. Reassess each criterion using source/ABI, coherent symbolic manifest and explicit future acceptance. B06 actual initializer/auth/fee/identity and V2.d/V3.c/V4.c/V6.c execution are deferred under the [binding stage boundary](../project/e2e-design-gate.md). RD12.b READY; final design review not yet performed. Do not automatically PASS the gate.

## Current D05 review (2026-12-08 ICT)

The [selected route review](#d05-selected-route-review--2026-12-08-ict) records observed prices, closed D05 design decisions, exact remaining fixture feasibility and the updated V2/V3/V4/V6 acceptance. Previous gate results and alternative oracle exercises are historical. Technical Design Gate NOT PASSED (remaining design specification and review; B06 deferred).

2026-12-07 ICT. Checkpoint STATUS: NOT PASSED. This document supports the [canonical architecture](e2e-architecture.md). No product implementation or transactions were initiated in this design run.

## Historical review — 2026-12-07 ICT
The sole live task status is [e2e-gap-worklist.md](../project/e2e-gap-worklist.md). D01 is a delegated restricted ordinary burn baseline; RD11 pinned source compatibility is DONE; product runtime acceptance remains pending. RD12/B06 final fixture feasibility remains BLOCKED_EXTERNAL; actual execution resources are not established. D02 gates publication only. G01–G14 contain the detailed work; no owner answer is required for routine engineering. Technical gate NOT PASSED; D02 and release-only RD13/V7 actions do not block technical PASS, while necessary technical license/eligibility evidence remains mandatory. The historical tables below retain original evidence/status, not executable instructions.

## Follow-up review (historical, 2026-12-07 ICT)
Baseline task completion below is retained as historical evidence. A subsequent review found independent detailed design gaps; the [canonical RD/G task registry](../project/e2e-gap-worklist.md) supersedes the previous termination conclusion. Gate NOT PASSED; do not treat D01/B06 as the only remaining work. Reassess checklist after resolving these gaps.

## Historical baseline research and evidence (not live task status)

Baseline main 602aa5654b757c0d795eb2932701f7768ce71316. Restored ADRs, historic comparison, product source/tests/CI, Phase 0 verification and published fixture evidence instead of rerunning completed probes. Stellar Raven confirmed official RPC event ordering/retention, Soroban authorization and restoration, and RPC auth modes on 2026-12-07 around 01:21–01:23 UTC. Scout literal event search had no rows. Organizer evidence verifies the event and published submission conditions; the empty index result does not invalidate it.

| ID | Domain / dependencies | Evidence and resolved task | Historical status / remaining action at baseline |
|---|---|---|---|
| RD01 | Product/scope, approved ADRs | [Full user, lender, maker and admin workflow](e2e-architecture.md), demo vs production and actual capital model. | DONE. |
| RD02 | EVM, Axelar / ADR 005 | Reused [working Phase 0 messages](../validation/phase0-final.md), [fees](../validation/phase0-receipts.md) and [existing EVM/Rust wire tests](../project/progress.md). Assessed fixed-point, route, gas, receipt events and bootstrap constraints. | DONE at design evidence level. Product message run is future acceptance. |
| RD03 | Stellar receipt/controller / RD02 | [Controller auth and state](e2e-collateral-control.md), [SEP-41/Blend behavior](../research/receipt-lending-compatibility.md); Raven checked persistent archival restore footprint and expiry. | DONE for independent design; RD11 handles final ordinary burn. |
| RD04 | Lending / RD01,RD03 | [Prior cross-protocol comparison](../research/lending-pool-integration.md), [pinned Blend source and display cases](e2e-credit-fixture.md), newest getter evidence plus local upstream artifact hash and isolated initializer review. | DONE for technical selection; RD12 handles real funding/complete fixture feasibility. |
| RD05 | Oracle/liquidation / RD04 | [SEP-40 fixture, demo health and maker lifecycle](e2e-credit-fixture.md). Compared Reflector, Octarine and flash liquidity alternatives. Pinned source confirms positions and repayment ordering. | DONE for design; actual loan/auction has never executed. |
| RD06 | Backend/ops / RD02–RD05 | [DB, indexer, RPC finality, idempotency and API](e2e-operations.md). Stellar Raven read official getEvents/archival docs, Ethereum uses finalized blocks. | DONE. |
| RD07 | Frontend / RD04–RD06 | [Wallet identity, Varial source and EIP-1193, routes and failures](e2e-operations.md). Varial release existence checked, installed adapter behavior untested. | DONE. |
| RD08 | Infrastructure/licensing / RD02,RD04,RD06 | [Reproducible deployment and CI](e2e-operations.md) and [pinned AGPL license](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/LICENSE). Design uses separately deployed unmodified protocol, evidence and source attribution. | DONE for baseline design. Publication clearance separately RD13. |
| RD09 | Cross-component review / RD01–RD08 | [Review below](#cross-component-review) including math, owned balances, restoration, deployment and actual liquidation semantics. | DONE for independent review. |
| RD10 | Validation / RD09 | [Acceptance matrix](#future-acceptance-matrix), keeps live validation separate. | DONE. |
| RD11 | Receipt user-rights selection / RD03,RD04 | [Decision D01](../project/decision-backlog.md); alternatives cover restricted burn and preserved residual claims. | BLOCKED_OWNER D01. On owner answer, finalize ordinary burn and test rights traceability. |
| RD12 | New fixture provisioning / RD04 | [Read-only quote inputs](e2e-credit-fixture.md) and public status/hashes verified; published sample presence does not establish team test inventory. | BLOCKED_EXTERNAL B06 until identifiable team-owned eligible test BLND/USDC/Comet LP or an authorized isolated baseline with funded test gas accounts and release-source lineage. Check actual available allocated inventory, untouched factory/backstop bindings and license/eligibility; never seek real market capital or bypass admin. |
| RD13 | Public submission route / RD08 | Organizer requires public repo link and every member's Stellar Passport with connected GitHub. GitHub metadata returned private for canonical repository. | BLOCKED_OWNER D02 for publication route. Organizer also lists building Dec 8–20 and submission Dec 20, while page header lists Dec 23 end date. Confirm timing, time zone, and whether pre-kickoff feasibility work/self-deployed upstream is admissible before submission. |
| RD14 | Design gate / RD11–RD13 | Canonical docs and full matrix are ready for dependency resolution. | BLOCKED_OWNER D01 and BLOCKED_EXTERNAL B06 for finalized technical blueprint; D02 gates public submission. Do not move to implementation. |

Organizer primary source: [Build Your Bridge](https://www.risein.com/programs/build-your-bridge-hackathon) eligibility and timeline. Read 2026-12-07 ICT. Test demo treatment of pre-kickoff feasibility evidence and self-deployed sources was not explicit on the public page. Preserve timestamps and attribution. No claim of participation or eligibility completion.

## Cross-component review

- Wire exactness: source funded lock 10 × 10^18 raw corresponds to 100,000,000 receipt raw units; issuing 10 receipt units then redeeming 3 and 7 uses 30,000,000 and 70,000,000 raw and releases 3 × 10^18 and 7 × 10^18 raw respectively. A one-unit unrepresentable source remainder is rejected. Domain plus kind plus nonce is business identity, never a transaction hash; independent lock/redeem counters. EVM and Rust existing golden vectors use exact byte layouts. Overlay signed event identities without changing wire.
- Receipt compatibility: audited source paths need transfer/transfer_from and exact token behavior. No LTV-based issuance or pool share conversion in bridge accounting. After liquidation, exact wallet recipient must own the withdrawn receipt before redeem. No auto-transfer to source wallet linked by off-chain app. Source-to-destination order and state may differ; persist finalized evidence without using age to infer success or refund.
- Storage/security: restore/archive semantics sourced from CAP-66/Raven and baseline design reviewed. Test malicious input rejection through normal authorization gates in controlled fixtures; do not rely on simulation recording-mode as auth proof. Contract and transport epochs validated. Gas and asset provisioning are distinct. Role holders cannot force-release unearned backing. Real signed contract/TTL evidence for Phase 1 remains an acceptance gate.
- Lending replay of evidence: reviewed pinned actions and custody/transfer differences, fixture funding estimate and oracle/auction limits. Successful unsigned getter simulation is not a loan or executable deposit quote. Default pool admin must use actual per-pool LP threshold and available stablecoin. Before execution verify pin-to-deployed Wasm linkage, reserve metadata, policy and auth enforcement.
- Compatibility edge: an early lock into existing vault could reach an unbound controller. Distribution/runbook gating is baseline fixture mitigation; retain a formal readiness check assessment before broader demo availability. Existing receipt tests are only vault/wire tests. No architecture lock-in for source-code fixes after approval.
- Publishing/access: canonical repository stays private. Future sanitized public package is recommended only if owner approves it; approved publication and eligibility evidence are release criteria. Avoid bundling/re-licensing Blend source under a wrong license. No representation of production license clearance, issuer approval or available inventory.

## Future acceptance matrix

| ID | Requirement → interfaces | Evidence required once authorized |
|---|---|---|
| V0 | Build and identity → pinned artifacts, chain/gateway/services, manifests | CI verify source build, golden vectors, deployed hashes/address binding, account/roles/funds and same route on both chains. Historical Phase 0 retained as prior evidence. |
| V1 | Exact collateral and partial rights → lock, Stellar consume/mint, transfer, redeem, release | Actual Sepolia/Stellar 10 → transfer 3 → redeem 3+7; events on both chains, vault actual balance/normalized supply and pending claims return zero. Two holders and duplicate/out-of-order separate operations. |
| V2 | Auth/custody/recovery → allowlist, holder gas, replay, persistent records | Local/enforcing-sim auth and on-chain normal evidence, wrong peer/version/recipient/amount, single-return duplicate protection, gas failure rollback, concurrent operations, bounds and no unilateral timeout refund; test authenticated cancellation/refund under ADR 009 in both mint/cancel race orders, including archived tombstones, late LOCK and duplicate ACK. Validate an archived consumed key restore still rejects reused nonce. Simulate known-invalid calls with enforce auth where applicable. |
| V3 | Genuine borrowing/healthy close → reserve status and Blend submit | Funded test lender/backstop, sample ABI parity, actual supply/borrow/repay/withdraw, price freshness, overflow/rounding and no debt dust. Check actual positions, token balances and return of principal/interest where applicable. |
| V4 | Actual liquidation → scenario oracle, new/get auction, maker fill/repay/withdraw/redeem | Actual unhealthy transition at fresh quoted price, auction eligibility/size and transfer of debt-bearing positions, signed fill, maker debt repayment, exact wallet receipt and finalized EVM release. Check insufficient funds, expired/stale quote/auction, partial fill and no extra receipt issuance. |
| V5 | Read-only ops → deterministic observable completion | Restart/backfill from persisted indexer, retention-gap report, tentative EVM orphaned event never completes a loan/lock, destination-before-source pairing, timeout/fee top-up without new nonce, API never signs. |
| V6 | UX and demo → wallet, identities, user-visible states | Wrong chain/account and wallet rejection invalidate draft, native gas UX, RPC error/failure recoverable, deposited receipts disabled for redeem in UI, multiple tabs/reconnect/resume users reach past operations. Demonstrate actual receipt and borrowing paths rather than mock claims. |
| V7 | Release and reproducibility → scoped public repo and bundle | D02 approval, organiser registration/passports status and eligibility, inventory/attribution and no secret history, canonical source and manifest versions, scripts and explorer evidence. |

## Historical gate checklist and self-check (superseded for live status)

| Required criterion | Outcome and reason |
|---|---|
| Complete domain research/synthesis | PASS for design coverage and evidence classification, including source, live read and unsigned simulation. See RD01–RD08. |
| Complete lifecycle, failure and architecture | PASS as conditional blueprint. See [architecture](e2e-architecture.md). |
| Exact interface compatibility across branches | BLOCKED for finalized mandatory receipt interface by D01; common wire, token transfer, position and operations interfaces specified. |
| Lending/oracle/liquidation compatibility | OPEN at deployability level. Pinned source and unsigned preflight passed design review; new pool, same release linkage, fresh oracle and maker funds remain to prove. |
| Security, accounting and operational prerequisite review | PASS as documented review; Phase 1 runtime auth/TTL/gas outcomes are acceptance evidence, not completed tests. B06 is a material test provisioning gap. |
| All necessary decisions and critical evidence resolved | BLOCKED by D01 and B06; D02 separately blocks public submission. |
| Existing code assessed against design | PASS for review, see [retain/change/retest](e2e-collateral-control.md). Existing code and CI untouched. |
| Derived implementation plan and real E2E test matrix | PASS for plan/matrix only. No new deploy, signed operation or acceptance execution in this run. |

Historical termination assessment (non-executable; superseded by the canonical task registry): common baseline design/compatibility review and read-only checkout evidence were complete. RD11, RD12 and RD13 remain independently blocked. On D01 approval, edit the exact receipt interface/policy and benefits/risk acceptance, revisit affected checks and mark individually. On provision of legitimate B06 inventory, recompute exact preflight against chosen fixture; freeze scope on a failed readiness check. On D02 approval, record publication boundary and preserve private evidence. Restore latest main and re-run gate review before any separate product execution request. No unattended work is active.

## Current gate assessment (governance consistency review, 2026-12-07 ICT)
| Criterion | Current assessment |
|---|---|
| Research and lifecycle coverage | Baseline completed; detailed G tasks open |
| Exact interface compatibility | OPEN: RD11/G03/G04/G06/G08/G09 and remaining interfaces |
| Lending/oracle/liquidation feasibility | OPEN: RD12/G01/G02/G05, external feed mapping and real execution prerequisites |
| Security and accounting | OPEN: READY/cancel, persistent terminal records, hybrid fee semantics and detailed reconciliation |
| Necessary decisions and evidence | OPEN: technical evidence, not pending D01 owner approval; D02 release-only |
| Existing code assessment | Baseline reviewed; extensions required; no product changes authorized |
| Implementation/test plan | Baseline matrix retained, G12 detailed cases open |
Final result NOT PASSED. No runtime checks rerun. Current task registry controls continuation.

## Current external oracle and bonus review
ADR 011 supersedes synthetic-only MVP pricing. RD05 baseline source review remains historical; G05 must verify external feed mapping and actual protocol behavior. G14 evaluates ecosystem tool candidates and selection. V3/V4 require actual external-oracle consumption evidence for the claimed external pricing path; isolated synthetic liquidation tests are separately labeled. V7 records actual evidence per claimed listed tool; no bonus eligibility claim yet.


## Dependency-driven gate review — 2026-12-07 ICT

Reviewed baseline main a2c76dc9ebc394ac023ec7dea6455bcd2c1d0ad7 and compared the current design with approved ADRs, source-level lending/receipt path, prior validation and upstream releases. The [registry](../project/e2e-gap-worklist.md) is authoritative for status. Evidence this run is primarily static design, official release byte comparison, local reference calculations and unsigned public oracle reads. No product contracts, deploys, asset transactions or product test suite execution.

| Gate criterion | Result | Evidence and self-check |
|---|---|---|
| Full system research and synthesis | OPEN | All required system domains have baseline plus follow-up work. Stock price coverage lacked a qualifying permissionless Testnet source after official inventory/direct RPC and distinct provider checks. Authenticated signed-update Pyth option cannot satisfy the current access rule. See credit G05.b. |
| Complete business, component and failure blueprint | OPEN | Core flows, two recovery directions, app, indexer and financing cases specified. Exact live external pricing/position and settlement fixture remain conditional. The synthetic test does not close this criterion. |
| Exact cross-boundary data contracts and dependencies | OPEN | Pinned codec, READY/CANCEL/ACK, custody, auth, DB and API can be reviewed independently. Pinned Stellar/EVM top-up ABI and historical Stellar message ID are verified at design evidence level; actual native spending/restore preconditions and final oracle identity/adapter remain conditional. |
| Lending/oracle/receipt/liquidation compatibility | BLOCKED_EXTERNAL | Pinned Blend ordinary submit uses receipt transfer and allowance variant uses transfer_from/transfer; source proof preserves restricted burn. Source/artifact lineage established. AAPL feed and executable two-reserve risk/auction scenario missing. Test lending runtime is a distinct later gate. |
| Security, trust, accounting and operations | OPEN | Cross-boundary analysis covers TTL, terminal exclusivity, gas limits, reserves and atomic initialization design. Fixture-specific source/simulation evidence remains needed for exact native budget and selected environment. R02/R04/R07/R09 remain open runtime risks. No rights or custody expansion. |
| No unresolved critical requirements | BLOCKED_EXTERNAL | Exact missing input is a reliable publicly usable, authenticated on-chain AAPL/USD feed for the selected Testnet constraints, including compatible denomination, freshness and source identity, plus a credible external-feed liquidation recipe. G05.b propagates into credit manifest and final review; D02 is release-only. |
| Existing code assessed | PASS at design-review level | Retain fixed isolated TEST-AAPL and original LOCK/RELEASE fixture codec/tests. Update product vault readiness, gas caps and locked intent state and append wire cases on both sides under separate authority. Rust wire is not a controller. Re-test original coverage and downstream integration before use. Preserve existing Phase 0 endpoints and evidence. |
| Implementation/test plan derived | OPEN | Test acceptance below is complete at independent and conditional-design levels; final selected full-flow test parameters require oracle and fixture closure. Future implementation begins only after gate PASS and separate authorization. |

### Cross-boundary and evidence review

- An authenticated CANCEL does not indicate original Gateway delivery failure, only that its original nonce has not minted and has been made unmintable. Terminal record always wins over arrival order; only verified ACK can pay the depositor. RELEASE uses fungible supply and exact signed destination, no original-lock registry lookup. Nonce and external ID must never substitute for each other.
- A proved READY enables only new locks. Collateral route readiness is independent from Blend funding, oracle and test actor readiness; frontend booleans must preserve those independent states. Testnet epoch reset requires a new manifest and explicit incomplete terminal state for old operations.
- Borrow debt and receipt balance use independent reserve share and wallet semantics. Maker receives position shares, and only an actual wallet receipt after fill/repay/withdraw can redeem. No database effect creates custody or backing.
- Position view and recovery require exact epoch, domain, actor, amount and evidence; fee sponsor can fund delivery but cannot alter user action. Track gas-service payer/refund separately from outer transaction fee and collateral beneficiary.
- Conditional external price design must not expose a default synthetic adapter or treat a timely HTTP UI price as an on-chain source. Public source coverage and registry distinguish source-level evidence, unsigned read-only simulation, independent calculations, future signed test transactions and actual E2E.
- Source-to-release artifact checks preserve reproducibility of artifacts; source-built hash equality was not independently demonstrated. Test-only zero-partnership route has isolated roles and official upstream prototypes, and no real expenses or partner dependencies.

### Wire reference vectors

All use the original v1 test domain from [LOCK/RELEASE vectors](phase1-wire-v1.md#golden-vectors), nonce 1 and, where relevant, 30,000,000 normalized units. READY uses fixture config digest consisting of 32 bytes of 0x55, not a product manifest. Independently generated in a local Python SHA-256/packing calculation:

```text
READY 78  4d4c41520103913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000015555555555555555555555555555555555555555555555555555555555555555
CANCEL 86 4d4c41520104913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000010000000001c9c380709ace4e4085df7e7f5bb393f51b0bc411db06c54f98cf4895ce949a6bf70b7e
ACK 86    4d4c41520105913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000010000000001c9c380709ace4e4085df7e7f5bb393f51b0bc411db06c54f98cf4895ce949a6bf70b7e
```

### Expanded acceptance design

The following is a plan for future authorized implementation validation. Test behavior must be evidenced at the indicated level rather than inferred from this table. “Runtime” is actual testnet and “source” is current static evidence. Exact old tests are evidence, not execution instructions.

| ID | Required pre-state / input | Expected post-state and evidence |
|---|---|---|
| V0.a | Original baseline Solc and Rust codecs; test domain and vectors | Compile/regression on pinned environment; all 5 message layouts, recipient arms and round-trip byte equality; invalid header, extra one byte, zero nonce/cap and wrong kind rejected; keep Phase 0 history |
| V0.b | Both blind initializer outcomes (valid and deliberate wrong hash) using official release bytes | Isolated feasibility auth/atomic rollback, holds unmodified code, checks exact Wasm/canonical roles and failure commits no child instance |
| V1.a | New vault with ready=false; try exact 3 token lock, wrong READY fingerprint/peer then valid READY | Reject all pre-ready and wrong peer calls without token/gas transfer; one usable bound READY, second fails; read messages and funded fees independently |
| V1.b | Exact ERC-20 raw 3e18 and nonrepresentable 3e18+1; separate G/C recipients; delayed and repeated payload | One lock and mint for 30,000,000 units, rejects nonrepresentable amount, no duplicate across command IDs, enforce auth and measured supply/backing |
| V1.c | Expired code/critical key plus consumed nonce and existing nonzero balance | Restore-aware simulation and authorized runtime restores original data; no initialization over archived rights; duplicate remains rejected and authoritative balances unchanged |
| V2.a | Holder mobility, approval/expiry/revoke and positive ordinary burn/burn_from | Transfer and transfer_from use pinned SEP-41 surface; full expiry boundary and malformed auth checks; positive burn leaves balance/supply/backing unchanged; explicit partial redeem remains available. Source RD11 compatibility plus runtime token/Blend auth test |
| V2.b | Newly initialized mock Blend reserves, independent LP, lender/maker/borrower roles | Verify q=910299999 below threshold and configured 950000000 plus Q4W zero passes; thresholds are model vectors, prove actual active config and role balances in runtime; B06-related native funding and fixture source |
| V3.a | Authorized externally priced fixture, 10 receipts and funded loan; no debt then partial/full repay | Verify actual reserve balances, integer debt accrual and wallet claims, protocol status, repay and withdrawal receipt. Source requires actual unsigned/reserve validation first; B06 and G05.b |
| V3.b | Stale/missing/future/incorrect-feed scenarios with or without liabilities; active user auction | Borrow and debt-bearing withdrawal fail, no-debt exit and repay tested separately, active auction prevents promised unconditional exit; no synthetic fallback; record action-specific protocol error/events |
| V4.a | Synthetic isolated prices $100→$74, 24% creation, 50% then 100% remaining fill plus maker repay/withdraw | At age 200 reference first fill is 480,000,000 d and 7,978,380 b. Verify actual reserve rates, protocol events, gross stablecoin funding and final wallet token. Mark controlled synthetic evidence explicitly |
| V4.b | Genuine external stock oracle path and actual health crossing, funded distinct maker | Actual auction created and proceeds validated, at least one approved fill fully repaid, exact wallet claim redeemed and reconciled; funded fixture B06 and public stock evidence G05.b |
| V5.a | Holder's wallet has 30,000,000 receipt and transfer 10,000,000 to independent holder; pre-restore balance/state | Each entitled holder may redeem own partial unit amount, no one may redeem from Blend custody. Tie to exact matched EVM release, compare fees vs signed max and reconcile aggregate backing |
| V5.b | Same finalized LOCK after 3599/3600 secs, two destination orderings, duplicate/delayed LOCK/CANCEL, unapproved/wrong ACK, archived tombstone | Before boundary no request; after boundary original depositor only; mint-first yields no cancellation refund; cancel-first never mints; one correct ACK refund original depositor; no payout on source request or wrong/different ack; failed transfer rolls back all source effects |
| V5.c | Underfunded LOCK/REDEEM/ACK, unknown transaction outcome and depleted sponsor | Same original message/payer role/nonce only; planned approve/manual route checks exact data, capped sponsor; keep unspent collateral pending; test Stellar/EVM add-gas and operator refund evidence separately; no fabricated refunds |
| V6.a | Reordered events, restart, two workers, stale/final provider conflict, Stellar cursor retention loss and testnet reset | Replay converges under locks/dedupe, incompatible finalized snapshots halt affected authoritative state; fresh epoch never matches old nonces; backup restore and archived-node backfill exercise |
| V6.b | Wallet switch, rejected signature, expired XDR, wrong destination or edited fee, optional C-account flow | UI doesn't create new operation until exact chain evidence, decodes signer/target/parameters, passkey lane proves real controlled holding/transfer/redeem and user sign/fee-payer separation |
| V7.a | Exact manifests and eligible defaults, operator and test permissions | Artifacts hashes and source attribution, review demo text and deterministic scripts, enumerate distinction between read-only and actual outcomes; gated publication execution V7.b |
| V7.b | Owner-authorized sanitized repository, teammate Stellar Passport accounts and confirmed organizer rules | RELEASE_ONLY D02; public artifact/link and evidence reproducibility; excluded from technical gate |

Implementation dependency order on authorized future run: validate toolchain and baseline wire/ABI → finalize and test exact control/receipt and initializer proof → controlled collateral route acceptance → externally priced Blend fixture and maker acceptance → observer/UI/recovery under live testnet → separate release decision. Design cannot advance to implementation while the gate is open.

## Asset-first reopening note (2026-12-07 ICT)
The prior gate review remains evidence of the earlier AAPL-specific blocked state. G05.b is READY for the broader [asset-first oracle resolution](e2e-credit-fixture.md#asset-first-oracle-resolution); B08 remains unresolved and the technical gate NOT PASSED. No new source or runtime verification occurred. Re-evaluate affected criteria after qualifying selection, preserving all mandatory evidence requirements. The registry is authoritative for live task status.

## Asset-first follow-up gate review (2026-12-07 ICT)

The [expanded G05.b execution](e2e-credit-fixture.md#asset-first-execution-evidence-2026-12-07-ict) checked eight official Reflector Testnet contracts and four Mainnet contracts, exact issuer/underlying mappings for six Ethereum alternatives, native RedStone deployed SEP-40, other signed-feed access and the approved Axelar testnet route. None supplied a verified, permissionless, timely stock or ETF USD reference in the approved topology. The prior criterion table remains applicable with this broader evidence, and B08 is not Apple-specific. The positive Reflector USDC control proves only the stablecoin reference. B06 remains conditional on the final fixture inputs. No finalized stock/ETF selection, authorized live fixture, meaningful two-tool integration or executed loan/liquidation is claimed. Technical Design Gate **NOT PASSED**. V3 and V4 still require the exact selected authenticated input and reproducible liquidation qualification. Existing compatibility and implementation boundaries still apply. D02 remains release-only and G14.b remains optional.

## Owner-approved Option A reopening (2026-12-07 ICT)
G05.b is READY for the [credential-enabled signed oracle resolution](e2e-credit-fixture.md#credential-enabled-oracle-resolution) under ADR 003/011. Earlier keyless negative results remain valid within their tested scope. Technical gate NOT PASSED; no new verified access, price, provider, runtime or integration evidence. All mandatory acceptance conditions remain.

## Option A gate follow-up

[Credential-enabled evidence](e2e-credit-fixture.md#option-a-execution-evidence) advances the verified provider and verifier boundary: official symbol 922, observed Stellar Testnet Pyth deployment and signer list, positive historical proof and a one-byte changed signature rejection. A currently entitled trial and a fresh signed AAPL sample are absent. Thus live stock/ETF consumption in the final SEP-40/Blend fixture, economic liquidation and manifest checks remain open. Technical Design Gate **NOT PASSED**. Existing independent architecture and acceptance decisions retain their evidence. For the next oracle check, obtain authorized secure access, verify two advancing signed 922 samples, prove exact base/decimal mapping and simulate wrong feed, stale, equal timestamp, future, market session and lost credential handling before proceeding to final fixture design. No real provider spend, credentials or testnet transactions were made in this run. D02 publication authorization and optional G14.b are separate from these checks.

## Securities/bond reopening (2026-12-07 ICT)
Prior equity evidence retained. Official issuer and AXIS documentation plus prior inventory establish a new CETES qualification lane, not a valid current price. G05.b READY; B08 unresolved. See [securities and bond continuation](e2e-credit-fixture.md#securities-and-bond-continuation). No new runtime proof or gate closure.

## D05 gate follow-up (2026-12-07 ICT)

Owner-approved D05 (2026-12-07 ICT): prioritize real Reflector Stellar Mainnet public Pulse price reads for CETES and USTRY, using a narrowly authorized MultiLar-operated price relayer to publish those observations to an isolated Stellar Testnet SEP-40 adapter for valueless mock collateral and test stablecoins only. The relayer is a trusted price publisher, not an independently verified Mainnet proof. This explicitly supersedes the independent on-chain provider-proof requirement for this test-only path; D03 remains available for signed-provider alternatives. No real fees, paid RPC/subscription, Mainnet writes, production reliance on the relayer, custody/release/admin override, or product implementation are authorized. The approved Ethereum Sepolia/Axelar route and one-asset required MVP remain unchanged; Base is a research candidate only. Qualify both assets, select one on evidence; no final ticker or live quote is verified by approval.
Historical as of this follow-up. Subsequent source observations and operator design are in the [selected route review](#d05-selected-route-review--2026-12-08-ict).

### D05 additional acceptance requirements
Test exact receipt/source feed mapping and price denomination, correct USD conversion if required, precision/overflow and positive price. Verify stale/future/duplicate/out-of-order source timestamps, wrong network/epoch/asset and wrong publisher rejection; original time must not refresh on retry. Verify unauthorized updates and revocation/rotation; relayer has no custody, pool admin, mint/burn or release rights. Simulate missing RPC, malformed result, timeout/unknown submission, concurrent worker, restart and testnet reset; reconcile exact tx hash and stored source timestamp before any retry. Confirm UI and SEP-40 fail closed for unavailable prices without falsely promising repay/withdraw; actual Blend behavior is required. Record source ledger, timestamp, raw price and normalized price, destination tx/ledger and role auth; prove actual Blend consumption. Explicitly disclose a trusted publisher can falsify valid-looking observations. Synthetic liquidation test remains separate from live external feed evidence. G12.b and G13.b must review final asset-specific acceptance and all downstream constraints.

## D05 selected route review — 2026-12-08 ICT

D05 source qualification and independent operations are complete at design level. Unsigned Mainnet reads advanced both candidates in matching frames with USDC/USD. TEST-USTRY/mlUSTRY is selected for the single mock market, with exact integer currency conversion, a separately authenticated publisher, pinned Blend SEP-40 consumer shape and independent oracle control. Reserve factor timelock and pinned partial auction guards have a passing local integer scenario. The final selected fixture still lacks exact combined initializer and fitted test-fee identity/preflight evidence (B06). This section adds current review evidence; the task registry is the sole live status authority. This is a historical pre-D06 review; its runtime-blocked rows do not govern current design dispatch.

| Technical gate criterion | Result | Evidence and closure boundary |
|---|---|---|
| Research coverage and technical synthesis | PASS | Existing domain review plus [observed source/issuer evidence](e2e-credit-fixture.md#price-evidence-and-identity). Approved data trust and mock scope are explicit. |
| End-to-end blueprint including liquidation/failure | PASS at design level | [Architecture](e2e-architecture.md), [normal and liquidation lanes](e2e-credit-fixture.md#d05-auction-and-reserve-feasibility), observer and isolated writer behavior. |
| Exact interfaces/config across components | BLOCKED | Domain, conversion, oracle, readback and reserve schema reconcile at source. Exact initialized epoch manifest and auth trees require B06 (RD12.b/G07.b). |
| Lending/oracle/receipt/liquidation compatibility | BLOCKED | Receipt and Blend pricing/position/partial auction are matched at source and quote/integer-reference level. Exact new fixture assembly must verify reserve indices, active status, zero-liability-factor receipt borrow rejection and pool dependency auth. |
| Security, operations, recovery and test funds | BLOCKED | [Publisher operations](e2e-operations.md#d05-isolated-oracle-relayer-operations) and caps defined, approved trust disclosed. B06 combined initializer and test-resource/auth budgets missing. |
| Material decisions | PASS | D04/D05 constrain this selected design, ADRs 006/007 apply; D02 is release only. No new business change proposed. |
| Retain/change/retest historical prototype | PASS | Retain Phase 0 and wire v1 evidence, fixed mock supply/18-to-7 conversions and signers' rights; retarget mock name/symbol, IDs and epoch on separate implementation authorization. Re-run configure/READY/bridge/receipt/credit acceptance for mlUSTRY without resetting Phase 0. |
| Derived acceptance and implementation sequence | BLOCKED | Existing V0–V7 plus D05 cases below; final executable fixture manifest and native signed limits are required for final G12.b. |

| Acceptance | Scenario | Evidence to capture at authorized execution |
|---|---|---|
| V2.d | Initialize isolated upstream releases in exact order; uninitialized factory/emitter never exposed; 95 CPAL independent deposit, Testnet price pair and status 0 | Pin Wasms/contract IDs, init auth tree, accounting, threshold output, price read trace and role budgets. Verify 95 CPAL and activate only if official integer threshold is met. Test unauthorized init, wrong code/roles, active-state failures and zero-factor receipt borrow. |
| V3.c | Bridge 100 TEST-USTRY, supply exact receipt amount, borrow 40 TUSD, repay with accrued-rate buffer, withdraw and redeem | Manifest-correlated payload and positions, b/d rates, all authorized deltas and rounding. Retain two-stage receipt ownership and cross-chain release evidence. Repeat stale/None checks for origination and indebted withdrawal, and separately for partial repay, full repay/withdraw and active auction. |
| V4.c | On the same isolated market after V3.c, set up 100 receipts and 50 TUSD debt under initial collateral factor. An active-state one-week queued change reduces the factor, unchanged real-price source continues, HF below 1; auction 40% of position, maker fills all that auction and exits | Record queue timestamp and exact auth, unchanged upstream normalization, share/liability/lot and age-scaled fills, maker TUSD budget and final zero debt, received receipt and maker-only redeem. Missing/shifted quote or rate requires re-quote; guard rejects rather than creating incorrectly sized auction. Synthetic tests remain separately labelled. |
| V6.c | D05 writer, observer, pause, stale data, malicious publisher and reset boundaries | Match both source observations and destination pair/readback in one epoch; validate wrong role/asset/environment, wrong frame/denomination, bounds, timestamps, duplicate/older frames and replay after restore, fail-closed checks, outbox recovery and rotation before any new risk. |
| V7.c | Optional ecosystem claim | Actual meaningful Reflector consumption plus organizer interpretation, separately from technical gate. No claim of bonus or public release. |

For current design use [design-only fixture handoff](e2e-credit-fixture.md#design-only-fixture-handoff). The selected manifest prerequisites and V2.d/V3.c/V4.c/V6.c runtime evidence are later-stage acceptance; do not wait for B06 to close the design gate.
