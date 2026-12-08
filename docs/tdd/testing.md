# Testing

This revision defines verification before implementation. Every executable case below is planned. Current review uses approved decisions, source-pinned interfaces, static arithmetic, complete examples and producer/consumer trace. Historical test results keep their original scope in [existing verification](../design/e2e-verification.md).

## Workflow

1. Read the exact accepted TDD interface and assigned requirement/scenario.
2. During separately authorized implementation, add a meaningful failing behavioral test for the change where appropriate, preserving existing regressions.
3. Implement the smallest correct change and run relevant unit/component checks.
4. Verify schema, ABI/SCVal, integer and error shape against both producer and consumer.
5. Run isolated integration checks, then authorized resource/auth preflight before any live operation.
6. Attach actual output/receipt/evidence to the requirement. Update design if pinned source/runtime exposes a contradiction. Never relabel planned tests as passing from document presence.

## Layers

| Layer | Future environment | Required evidence |
|---|---|---|
| Design/static | Markdown/typed examples, pinned source | Requirement trace, complete definitions/examples and finding dispositions |
| Wire/contract | Pinned Solidity/Soroban local test environments | Golden bytes, exact event/error/state/auth/rollback and integer boundaries |
| Database | Isolated PostgreSQL 17 | Constraints, migration/replay, locking, role permissions and recovery |
| Backend/API | Node/Nest with controlled read fixtures | Deterministic projections, API schemas/errors and coherent snapshot math |
| Frontend | Browser/extension fakes then verified installed wallets | Exact intent decoding, signing invalidation, pending/reload and error UX |
| Fixture preflight | Authorized pinned runtime | Wasm/source/ID/auth/resource/fee/budget and initialized state |
| Testnet healthy E2E | Isolated funded valueless mocks | Actual V3.c source/mint/credit/repay/withdraw/burn/release proof |
| Separate technical E2E | Authorized V4.c/AUD03 and recovery window | Actual maker + borrower exits, failure/replay/TTL/gas/source outages |
| Release | Owner-authorized D02 boundary | Attribution, sanitized permitted artifact and organizer/optional claims |

## Evidence state

Architecture source review and historical Phase0 messaging/prototype tests are existing scoped evidence. They do not establish working product controller, receipt, API, DB, frontend or fixture integration. No new implementation, compile, build, migration, simulation, transaction or runtime test was executed in this revision.

The following scenario IDs refine existing V0–V7 rather than replace their accepted criteria. Each row maps exact input/trigger to required state/event/response and a future evidence artifact. Unit failures assert atomic rollback; live outcomes require actual successful metadata and finalized/closed-ledger linkage.

## Scenario matrix

| ID / requirement | Input or trigger | Expected result / failure | Layer and evidence |
|---|---|---|---|
| T01 / V0.a | Encode/decode all5 exact wire kinds plus one trailing byte, zero nonce and wrong domain | Lengths87/74/78/86/86; strict wrong header/kind/domain/length rejected before effects | Unit, cross-language golden vectors |
| T02 / V1.a | lock before READY, wrong READY peer/fingerprint then correct READY | No source/gas transfer on rejection; one false→true activation; repeat rejects | Contract, Ready event and balances |
| T03 / V1.b U01/U02 | Approve/lock100 tokens=1e20 source raw; attempt1e20+1 | Valid1e9 receipt units; nonrepresentable source rejects; exact source delta | Contract+UI+testnet, Locked proof |
| T04 / V1.b | Duplicate authenticated LOCK in another transport command; altered recipient/quantity | At most one mint; consumed nonce cannot change holder/units | Unit+integration, terminal record |
| T05 / V2.a U10 | Transfer3 receipts to second holder, self/delegated self-transfer, expired allowance | Exact balances and allowance changes, unchanged supply/backing; expired delegate fails | Token+Blend, receipt/auth deltas |
| T06 / V2.a | Positive burn/burn_from, negative and authenticated zero | Positive disabled, negative invalid, zero no-op without burn event; owned claims preserved | Contract, exact errors/state |
| T07 / V1.c | Archive consumed LOCK/Cancelled record and existing balance | Restore original state; no missing-key mint or replacement; replay still rejects | Restore-aware local+authorized runtime |
| T08 / V3.c U03 | submit request 2 with1e9 receipt raw | Correct receipt transfer to pool and collateral shares, no allowance assumption | Component+testnet, auth/positions |
| T09 / V3.c U04 | request 4 borrow4e8 TUSD raw with real fresh D05 pair | Upstream guards determine result; exact loan token and d-share delta | Testnet, positions/oracle/receipt |
| T10 / V3.b | Stale/None/wrong source quote during borrow or indebted withdrawal | Exact upstream price/guard rejection, no synthetic substitution | Component+testnet negative lane |
| T11 / V3.c U05 | Repay request 401000000 against zero-accrual400000000 debt | Gross request must be funded; actual400000000 net and excess refund; zero d shares | Pinned action math+runtime token deltas |
| T12 / V3.c U06 | Full collateral withdrawal after actual zero debt | Actual wallet receipt and remaining b shares verified; active auction/insufficient liquidity checked independently | Component+testnet |
| T13 / V1/V3.c U07 | Redeem1e9 raw held receipt to signed EVM destination | Atomic burn+intent+RELEASE; exact1e20 raw payout once after approved final release | Contract+testnet, both chains |
| T14 / V5.a | Redeem from a pool-held balance or another holder | Holder auth/balance guard rejects; no arbitrary pool burn or payout | Contract/security |
| T15 / V5.b U08 | RequestCancel at3599/3600s and by foreign depositor | Early/foreign reject; original at boundary records exact original digest/body | Contract, timestamp/auth/events |
| T16 / V5.b | LOCK first then CANCEL | Minted terminal; CANCEL produces no ACK/refund, current holder redeem remains | Contract+reordering |
| T17 / V5.b U09 | CANCEL first, no ACK funds, late LOCK, then separately funded ACK | Tombstone persists, late mint fails; payer cannot alter original refund recipient; refund once | Contract+testnet recovery |
| T18 / V5.b | ACK before request, wrong digest/units/peer, duplicate refund | Rejection or consumed state, no double source transfer | Contract/security |
| T19 / V5.c U13/U14 | Original transport underfunded, capped same-intent top-up, depleted sponsor | Original nonce/body preserved; actual extra fee only; pending if cap/funds insufficient | Future gas-service proof |
| T20 / V5.c U15 | Approved execute with matching body versus unapproved/edited payload | Only pinned current approval can execute; successful business nonce remains one-time | Contract+actual receipt |
| T21 / V4.c | Active-state reserve queue, before/after one-week unlock | Apply cannot bypass timelock; maker/liquidation not prerequisite to healthy demo | Fixture, queue/unlock/status proof |
| T22 / V4.c | 100 receipts,50 TUSD debt, approved factor change,40% auction and100% fill at age 200 | Fresh genuine quote and exact current guards; maker assumes actual bid/lot shares | Testnet, auction/auth/token evidence |
| T23 / V4.c AUD03 | Maker repays/withdraws/redeems, borrower clears actual residual debt and exits | Both independent holders' payouts reconcile, zero scenario debt/collateral/receipt/backing or explicit residual finding | Full technical E2E |
| T24 / V2.d | Direct upstream receipt borrow and flash/atomic routes | No unintended lasting receipt debt or backing violation; source's zero-factor guard verified on real entry points | Required negative fixture validation |
| T25 / V6.a | Duplicate pages and destination-before-source with missing actor/digest | Exact natural-key dedupe; partial nullable row only with known units; later source fills consistent facts | DB/backend replay |
| T26 / V6.a | Full/byte-truncated short page, exhausted cursor and empty ledger range | Continue on last-event cursor; advance covered frontier only under pinned scan proof | Source fixture + future RPC qualification |
| T27 / V6.a | Two ingestion/project workers, crash after fetch/before commit | No lost dirty generation, no commit-order assumption, deterministic convergence | PostgreSQL concurrency |
| T28 / V6.a | Overlays pending gas+provider stale, then verified gas/delivery recovery | Clear only resolved flags; preserve other diagnostic and finalized effect | Projection/API JSON |
| T29 / V6.a | Same native network fee linked to two operations in one tx | Same canonical payment identity, aggregate counted once; mismatched amount becomes conflict | DB/API fees |
| T30 / V6.a | Oracle14-decimal prices, b/d rate1e12, positive TUSD debt | Shared example base6485231423397720/4445886087155136, ratio_7=14587039; no7/14 scale mix | Exact arithmetic regression |
| T31 / V6.a | Cursor retention gap, finalized divergence, wrong reset anchors | Visible gap/conflict/frozen old domain, no fabricated completion or cross-domain nonce join | Backfill/restore/finality tests |
| T32 / V6.a | SQL fractional/overflow/NaN integer, cross-domain FK and bad overlays | Constraints reject coercion/drift/null/duplicate flags; API read role cannot write | Schema/permission tests |
| T33 / V6.a | API config/detail/list/position/health plus malformed IDs/cursors/method | Complete documented JSON, exact decimal/null schema,400/404/405/409/429/503 contracts | Route tests per endpoint |
| T34 / V6.b | Wallet account/chain/manifest changes, edited signed XDR/call/fee, rejection | Invalidate draft before send; known rejection no business operation; unsigned reviewed intent matches final envelope | Browser/extension tests |
| T35 / V6.b | Unknown send with hash or hashless result, reload/reconnect/multiple tabs | Durable original attempt; exact hash/history lookup; no blind replacement | Browser+chain watcher tests |
| T36 / V6.c | publish same-frame raw legs at source 1796676900 | Stored raw and normalized108087190389962/100032436835950, exact original frame and metadata | Adapter/source fixture |
| T37 / V6.c | Wrong publisher/network/pair, expired configured source, mismatched times, decreasing source ledger, stale/future/overflow | No frame mutation; precise auth/frame/math failure; no clamp or synthetic fallback | Oracle negative tests |
| T38 / V6.c | Large valid price move, pause→stale→resume→fresh publish, paused rotation | Valid movement accepted; old latest stays stale after resume; no replay resurrection or liveness deadlock | Oracle state/security |
| T39 / V6.c | Lease loss, unknown signed envelope, new owner, repeated sends | Quarantine until known outcome/expiry, one in-flight identity, all send slots/fees counted | DB/publisher crash/concurrency |
| T40 / V0.b | Wrong factory hash/init and premature/replayed bootstrap stage | Atomic child/init/stage marker rollback; no exposed uninitialized child or arbitrary invocation | Bootstrap auth/resource validation |
| T41 / V2.d | Correct CPAL95 and threshold/status/reserve order; insufficient LP or queued withdrawals | Actual threshold/Q4W pass before set_status0; wrong order/config/funding blocks credit readiness | B06 fixture |
| T42 / V6.a | Backup restore and verified overlap replay | Same domain/anchors/evidence/outcomes/fees, work converges; missing archive keeps gap | Recovery drill |
| T43 / V6.b | Mobile/keyboard/disconnected/empty/stale/error views | Labelled accessible controls, focus/error status and preserved readable history; no repeated unchanged announcements | Manual/browser accessibility |
| T44 / V7 | License/provenance/publication/optional bonus checks | Upstream notices and actual claim evidence; D02 required for publication, G14.b optional | Release review |

### Full healthy acceptance

V3.c requires actual source lock, matching mint, pool supply/loan with real D05 pair, accrued debt repayment, wallet withdrawal, holder burn, exact approved final release and coherent evidence/projection. Record original domain, all relevant transaction hashes/ledger/block hashes, token/position deltas, exact fees and current proof. No pending source-backed claim or silent debt/receipt dust may be labelled fully closed.

### Full technical acceptance

In addition to healthy flow, require V4.c/AUD03 two independent actual exits, failure/recovery/gas/TTL/replay cases, deployment auth/resource and observer/backup/API/wallet negative behavior. Missing runtime evidence remains unexecuted; it does not block a coherent design gate. Any actual design contradiction discovered during later execution reopens the affected design before further integration.

## B06 runtime obligations

| ID | Responsible role | Timing / acceptance | Failure consequence |
|---|---|---|---|
| IV-B06-1 | Setup engineer | Before deployment: exact Wasm/source and deterministic child identities, atomic initializers and rollback | Hold setup stage; correct artifact/plan |
| IV-B06-2 | Security/setup | Before activation: actual signer/auth trees, exact roles and forbidden/replayed calls | Hold affected authority/capability |
| IV-B06-3 | Deployment operator | Before each stage: measured inclusion/resource/restore/native fees, limits and spendable balance with buffers | Invalidate prospective tx; re-estimate within cap |
| IV-B06-4 | Fixture operator | Before credit: reserve indexes/config/threshold/Q4W/status/liquidity/price and receipt borrow negatives | Keep credit unavailable until actual guards pass |
| IV-B06-5 | Validation/role owners | Authorized V3.c, separate V4.c/AUD03 and V6.c with real receipts | Report actual remaining evidence; no integration claim |

Future runtime artifacts must include expected versus actual and evidence links. Hash/ABI generation, fee measurement and actual installed-wallet behavior belong here. D02 publication and G14.b bonus evidence remain separate from technical design acceptance.
