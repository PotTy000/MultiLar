# Decisions and risks

This document records selected routine choices, actual owner questions, residual risks and the revised TDD review. Task status remains in [the canonical registry](../project/e2e-gap-worklist.md#tdd-revision-tasks). Earlier v1.0 review is historical.

## Open decisions

| ID | Question | Options | Needed by |
|---|---|---|---|
| D02 | Final public submission boundary | Owner-authorized sanitized artifact or approved canonical visibility change, subject to rights/organizer review | Final release only; design work proceeds |

No unresolved material decision is required for this testnet design revision. Approved D05 trusted publisher, D06 design-only, D07 no epoch, D08 healthy scope and D09 validity-only pricing govern the package. Any proposed new custody or user-rights policy must return to [the owner backlog](../project/decision-backlog.md).

## Selected delegated decisions

| ID | Selection | Alternatives / rationale | Consequence / evidence |
|---|---|---|---|
| SD-D01 | PostgreSQL 17 with node-postgres and explicit transactions | Retain existing exact-integer/relational evidence design; a broker/ORM adds an unnecessary representation | Atomic ingest/work/frontier; schema and concurrency in database.md |
| SD-D02 | Nest HTTP, standalone observer and isolated publisher | Separate composition roots make key/SQL capabilities explicit; no generic transaction relay | Read-only API/observer versus narrowly scoped D05 writer |
| SD-D03 | Next App Router with browser wallet boundary | Owner-preferred framework; shells/public reads with browser-only wallet loading | Pinned source supports boundary; actual package/extension validation deferred |
| SD-D04 | Domain-scoped GET and tx-hash correlation | Exact original evidence survives UI closure without server custody/session | Current reconciliation authority and dynamic freshness exposed explicitly |
| SD-D05 | Docker/Compose local/test service profiles | Minimal reproducible process/database boundary | Exact digests/advisories/host resources qualified at implementation |
| REV-D01 | Fix owned ABI/types/errors/read views before implementation | Generating ABI later supplies bytes, while signatures/behavior must already be coherent | smart-contract.md exact proposed interfaces; no new custody power |
| REV-D02 | Whole-transaction fee identity and sorted fee locks | Avoid proportional fee allocation assumptions and duplicate aggregate sums | Fee scope public; totals dedupe canonical identity; T29 |
| REV-D03 | Export14-decimal effective values and ratio_7 explicitly | Hidden scalar conversion invites money/health errors | Pinned Blend conversions, sample ratio14587039; T30 |
| REV-D04 | Conservative withdrawable display, direct exact simulation for entered amount | Avoid inventing a max-withdraw risk policy | null on debt/uncertain guards; users can preflight an explicit allowed action |
| REV-D05 | Keep plain-Address receipt path and disclosed partial SEP-41 | Muxed destinations add unsupported scope; pinned ordinary Blend calls remain source-compatible | SDK union/source reviewed; T05/T24 runtime compatibility still required |
| REV-D06 | Concrete fixed bootstrap interface | Required existing atomic init helper must have bounded input/output/auth rather than generic dispatch | Exact plan/methods in smart-contract.md, no retained token authority |
| REV-D07 | Qualify exact event cursor semantics | Page length alone is unreliable with count/byte/scan limits | Pinned handler and local≤500-ledger range, T26 |

## Risks

| Risk | Effect | Mitigation / future obligation |
|---|---|---|
| D05 publisher or source/RPC compromise | False valid-looking test prices possible | Isolated mock scope, exact source/role/time/math, guardian pause/rotate and V6.c; no independent Mainnet proof |
| RPC retention/finality/reset | Missing or contradictory evidence | Verified anchors, cursor/coverage rules, archived replay or visible gap/frozen domain; T26/T31/T42 |
| Partial SEP-41 and archived keys | Consumer mismatch or missing-state mistakes | Explicit plain-Address/burn restrictions, persistent replay/balance restoration and T05–T07/T24 |
| Actual setup auth/resources/fees B06 | A coherent stage may exceed real limits or fail authorization | Exact stage/role/artifact preflight, caps and atomic rollback; IV-B06 |
| Public unmodified pool/Comet state | Liquidity/rates/status/auction assumptions can drift | Re-read exact current state and simulate user action; abort drifted separate rehearsal |
| Framework/dependency advisories | Design baseline may need a patch before build | Exact release integrity/peer/engine/security check in I0 and later regression evidence |
| Whole-transaction fee sharing | UI aggregation could overstate cost | scope=whole_transaction and canonical payment-id de-duplication |
| Timelock/maker readiness | Separate liquidation validation needs scheduled window/resources | D08 healthy lane independent; V4.c and AUD03 remain mandatory for full technical E2E |
| Licensing/public release/bonus claims | Distribution or unsupported ecosystem claim | Retain notices, inspect rights and actual evidence; D02/G14.b separate |
| Diagram renderer differences | Markdown may display differently in GitHub client | Bounded participant/source review; visual rendering verification status recorded below |

## Known defects and revision findings

Findings below concern the reviewed baseline and are closed at specification level by the linked correction and cross-component review. They make no claim that a runtime implementation defect has been fixed.

### Revision findings inventory — TDD-R01

Initial baseline `816fe835010fdc9437600149b757f6ba7ea021e2` was read document by document on 2026-12-08 ICT. Sixteen original gaps included eight critical ambiguities.

| ID | Location | Severity | Gap | Correction / disposition |
|---|---|---|---|---|
| REV01 | README.md / How to use it, status | Major | No usable task reading order, old acceptance dominates revision scope. | CLOSED DESIGN — [specification](README.md#how-to-use-it). Purpose/baseline, task reading order, evidence labels and content/glossary rebuilt. |
| REV02 | architecture.md / components and diagrams | Major | Component locations missing; sequences exceed five participants; calls and handoff identities cannot be checked at a glance. | CLOSED DESIGN — [specification](architecture.md#components). Planned locations and exact bounded call/lifecycle sequences; units/custody/signer paths explicit. |
| REV03 | smart-contract.md / entry points and Types | Critical | Owned constructors, getter schemas, return values and error registry incomplete; controller internal invocation interface underspecified. | CLOSED DESIGN — [specification](smart-contract.md#controller-entry-points). Exact constructor/public/internal/read ABI, typed structs and stable error registry. |
| REV04 | smart-contract.md / Storage, Parameters, Events | Critical | Behavior is compressed into external references; exact event indexed fields, storage values and validation order absent from handoff. | CLOSED DESIGN — [specification](smart-contract.md#state-changing-operations). Storage/parameter/event definitions and ordered checks/effects for every mutation. |
| REV05 | database.md / schema and outbox | Critical | Dense table hides constraints, stream cursor versus covered range, partial evidence and per-row access contracts; JSON payload schemas and writer/reader/retention need explicit definitions. | CLOSED DESIGN — [specification](database.md#observer-schema). Per-relation columns/constraints/access, writer/reader/retention, payload types and atomic work/coverage. |
| REV06 | api.md / Routes | Major | Only partial JSON excerpts; no complete per-endpoint request/response/validation/error sections. | CLOSED DESIGN — [specification](api.md#get-v1config). Complete route sections and response examples with exact validation/null/error contracts. |
| REV07 | backend.md / projection and positions | Critical | Dependency signatures and exact source-to-API mappings incomplete; health scalar named ambiguously; stream coverage and queue retries need explicit observable rules. | CLOSED DESIGN — [specification](backend.md#dependencies-and-types). Typed process contracts, source→API mapping, pinned math and ingestion/projection recording. |
| REV08 | oracle.md / ABI and recording | Critical | Config/history types, readback fields, exact publish/guardian errors and restart/fencing transitions insufficiently specified. | CLOSED DESIGN — [specification](oracle.md#adapter-entry-points). Exact config/frame/history/pub/guardian ABI, role/time/math errors and durable writer recovery. |
| REV09 | frontend.md / action and wallet state | Major | Screens lack field-by-field action contracts, failure-to-UI mapping, complete example for each operation and narrow sequence boundaries. | CLOSED DESIGN — [specification](frontend.md#action-contracts). Field/action mappings, wallet return shapes, state/recovery and U01–U15 worked operations. |
| REV10 | deployment.md / setup and environment | Major | Proposed roles/variables and exact ordered stage outputs are compressed; future release pins and authorizations need a concrete handoff. | CLOSED DESIGN — [specification](deployment.md#deploy-from-scratch). Ordered exact C/F calls, closed public manifest/config/role/fee schemas, source artifact identities and stage resume. |
| REV11 | testing.md / scenario matrix | Major | Grouped case families omit per-operation input, boundary and exact expected result; no explicit design trace for every user action. | CLOSED DESIGN — [specification](testing.md#scenario-matrix). 44 cases specify inputs, expected effects/failures, layers and evidence; B06 has role/timing/consequence. |
| REV12 | decisions-and-risks.md / known gaps | Major | No revision findings inventory, disposition or criterion-level acceptance evidence. | CLOSED DESIGN — [specification](decisions-and-risks.md#revision-findings-inventory--tdd-r01). Original findings and new review corrections have explicit dispositions and review evidence. |
| REV13 | implementation-plan.md / package handoff | Major | Packages need exact spec dependencies and observable completion, connected to the revised validation contract. | CLOSED DESIGN — [specification](implementation-plan.md#work-packages). I0–I8 link exact inputs, dependencies, scenarios and observable completion. |
| REV14 | database/api/backend / fee correlation | Critical | A transaction fee can be associated with several operation records; aggregate de-duplication and failed-attempt evidence behavior unspecified. | CLOSED DESIGN — [specification](database.md#fee_observation). Canonical payment identity, whole-transaction scope, shared-fee lock and aggregate de-duplication. |
| REV15 | api/backend / position scalar and withdrawal | Critical | Effective collateral/liability values lack explicit scale; withdrawable_units has no deterministic safe definition for indebted positions. | CLOSED DESIGN — [specification](backend.md#position-read-model). 14-decimal base and 7-decimal ratio fixed; supply shares and bounded debt-free full-withdraw estimate defined. |
| REV16 | smart-contract/frontend / unknown submission | Critical | Generated ABI artifacts are deferred but owned signatures and recovery reads must be fixed in design; hashless submission recovery needs persisted identity and no blind replacement. | CLOSED DESIGN — [specification](frontend.md#state-and-local-attempt-contract). Owned signatures fixed; hashless/known hash watch persists original account/domain/intent with no blind replacement. |

### Additional review findings

| ID | Location | Severity | Gap | Correction / disposition |
|---|---|---|---|---|
| REV17 | Receipt/SDK transfer ABI | Major | SDK 25 uses MuxedAddress, while selected receipt supports ordinary G/C Address only. | CLOSED DESIGN — [specification](smart-contract.md#receipt-entry-points). Pinned SDK MuxedAddress union accepts ordinary Address; explicit partial-standard scope and direct Blend call paths documented. |
| REV18 | Fixture-owned bootstrap ABI | Critical | Fixed atomic initializer helper had no exact constructor/entry/read/error contract. | CLOSED DESIGN — [specification](smart-contract.md#fixture-bootstrap-interface). Immutable BootstrapPlan and two fixed deploy/init methods with exact views/events/errors and rollback. |
| REV19 | RPC empty/short event pages | Critical | A byte-limited short page can look exhausted and silently skip evidence. | CLOSED DESIGN — [specification](backend.md#observer-loop). Pinned RPC count/byte-limit versus search-window cursor behavior, bounded scan and reset-on-overflow coverage rules. |
| REV20 | Shared fee transaction race | Critical | Different operation workers could concurrently associate contradictory amounts under one payment identity. | CLOSED DESIGN — [specification](database.md#fee_observation). Sorted payment-identity advisory locks before operation locks; canonical amount/proof compare and conflict handling. |
| REV21 | Deployment selection rollout | Critical | Independent release root and DB active row cannot switch in one cross-system transaction. | CLOSED DESIGN — [specification](database.md#deployment). DB promotion then expected-root rollout with frozen/unavailable readiness on mismatch; pending old-domain intents retained. |
| REV22 | Oracle resume ordering | Critical | Requiring a fresh stored price before resume would prevent publishing after a long pause. | CLOSED DESIGN — [specification](oracle.md#adapter-entry-points). Guardian resumes after external review; stale stored lastprice remains None until the new valid publication. |

## Cross-component review

| Boundary / required flow | Producer → consumer check | Disposition / future test |
|---|---|---|
| C0–C3 activation | Symbolic plan/role/hash inputs → exact constructor/bind/fingerprint → original READY bytes → expected EVM peer/event/flag → config bridge_ready | Types, nonce1, immutable peers and domain-stage evidence agree; T02/B06 |
| U01/U02 lock→mint | UI100 tokens→1e20 raw→lock units1e9 → exact87-byte payload → controller Minted→receipt 1e9 → matching DB fields | SCALE10^11 and actor/beneficiary/event/digest provenance agree; T03/T04 |
| U03/U04 credit | Owned receipt→Blend request 2; TUSD request 4 → exact token/position deltas → getter rate/price/health → API fields | Wallet underlying versus b/d shares and14/7 scales explicit; T08–T10/T30 |
| U05/U06 repayment/withdrawal | Exact request 5 gross transfer/refund → actual zero debt → request 3 → actual wallet receipt | Accrual/gross funding and auction/status/liquidity preconditions preserved; T11/T12 |
| U07 release | Holder auth on redeem and burn subtree→recorded RELEASE bytes→EVM nonce/recipient/backing→final Released | Payout follows signed holder beneficiary; no original-lot coupling; T13/T14 |
| U08/U09 cancel/refund | Original depositor/source 3600s → CANCEL race → stored Cancelled → independent ACK payer→source refund original depositor | Terminal exclusivity, exact digest/units and no timer payout; T15–T18 |
| U10 transferable partial rights | Token transfer changes only holder balances; each holder authorizes own redeem; no raw pool-share redemption | Supply/backing invariant unchanged on transfer; T05/T14 |
| U11/U12 lender | Fixture TUSD actor→requests0/1→noncollateral supply map → API supply_shares | Not mistaken for borrower collateral/debt; runtime liquidity guards retained |
| U13–U15 recovery | Exact original transport/body/approval and gas payer→fee-only add_gas/addNativeGas/execute→same business nonce | Owner-approved caps/attribution and unknown-result fence preserved; T19/T20 |
| V4.c/AUD03 | Native policy timelock and true auction → maker shares/debt repayment/receipt → separate residual borrower exit → both holder burns/releases | Genuine price path and two actor proofs, no forced price substitution; T21–T24 |
| Chain→DB | Successful receipt/XDR/emitter/peer/ordinal + raw original payload → compound keys and nullable facts → atomic frontier/work | No cursor-as-event-index, no commit-order gap or false zero; T25–T28/T31/T32 |
| DB→API→UI | Exact decimal/null/event/fee/coverage schema and current authority→complete response→field/action/wallet state | Every GET example and each action maps to named source/consumer; T29/T33–T35 |
| Oracle source→adapter→Blend | Same Mainnet frame/identity/precision → publisher auth + checked normalization → atomic original timestamp pair → lastprice/None | Role, stale/paused/resume/fence/budget semantics explicit; T36–T39 |
| Setup/host and public roots | Fixed bootstrap input→atomic init→role/stage code checks; DB promotion→expected-root rollout | No uninitialized child window, no false same-transaction external config switch; T40–T42 |

Review used pinned source for Axelar executable/messaging/gas, Blend positions/reserve/repayment/health/auction, SDK 25 token/MuxedAddress, wallet API and RPC scan semantics. Logical pass/fail observations above are design review only. Relevant proof sources are linked at each canonical specification.

## Revised acceptance assessment

**PASS at design level**, 2026-12-08 ICT. Reviewed immutable content `48828116c2e4939c2ffb15690203be0a9f708e54`. This record is committed after that content review to avoid a self-referential hash. The review covers the proposed testnet design and its implementation handoff. Generated product artifacts and actual integration remain future work.

| Criterion | Result | Design evidence and rationale |
|---|---|---|
| TOSBI format and usable document entry | PASS | README purpose/baseline/how-to/contents/glossary; exact per-contract, storage, API, component, deployment, test and risk sections across all twelve documents |
| Architecture and lifecycle visibility | PASS | Planned locations, custody/signing/data calls and bounded sequences cover READY, healthy credit/exit, transfer, cancellation race, liquidation and residual borrower exit |
| Owned and external interfaces | PASS | Exact proposed constructor/mutation/view/types/events/errors/validation and bootstrap; external Axelar, Blend, SEP/SDK and wallet signatures checked against named pinned source |
| Database correctness contract | PASS | Bounded integer types, compound domain FKs, nullable partial proof, exact source/fee identities, ordered overlay checks, atomic work/frontier and sorted shared-fee locks |
| Backend/API consistency | PASS | Typed dependencies and source-to-field mapping, strict complete GET examples, errors/pagination, pinned health/debt math and read-only composition roots |
| Frontend and signer interaction | PASS | Screen/field/action tables, wallet return shapes, signed-intent comparison, durable unknown submission handling and U01–U15 worked operations |
| D05 and D09 oracle scope | PASS | Same-source original frame/pair and checked normalization, exact pub/guardian/history/config ABI, no economic filters, pause/resume liveness and isolated fenced budgets |
| Deployment and future verification | PASS | Exact C/F ordering and fixed atomic initialization, roles/config/materialized manifest/artifact hash semantics, native caps and 44 concrete scenarios plus IV-B06 |
| Complete producer/consumer trace | PASS | Cross-component review table checks all required operation, custody, message, record, API, UI and oracle boundaries with concrete test mapping |
| Findings and remaining assumptions | PASS | 22 findings, including 13 critical, have linked specification corrections; no unresolved critical design contradiction or new material owner decision identified |
| Persistence and scope | PASS | All twelve content files read back at reviewed revision, diff confined to documentation, existing authority preserved; these checks support rather than substitute for the semantic review |

### Supporting checks and limitations

All complete JSON examples parsed, required scenario IDs are unique, referenced local files/anchors were checked and sequences have at most five participants. Static price and position arithmetic matches the historical reference values. Diagram topology, labels and contracts were reviewed in source. Visual rendering was **not performed** because a local Mermaid renderer was unavailable; no claim of visual-render validation is made. These are documentation checks, not application/contract tests.

Stellar Raven executed official RPC/archival documentation retrieval. Context7 executed PostgreSQL 17 queries and current-document fallbacks for NestJS 11/Next.js 16.5.1; exact relevant behavior was cross-checked against pinned official source. Existing Reflector, upstream fixture and historical test evidence was reused rather than rerun.

Remaining obligations are IV-B06-1–5 actual artifact/ID/auth/resource/fee/fixture checks, installed dependency/wallet qualification, real V3.c healthy demo, separate V4.c/AUD03 and negative/recovery E2E, visual diagram rendering review, and independently authorized D02/G14.b release/bonus evidence where applicable. D05 trusted-publisher and source/RPC/archival risks remain explicit. Runtime cases are planned, not executed by this acceptance.

The revised design workflow stops here. A separate explicit owner implementation request resumes I0 from the accepted revision.
