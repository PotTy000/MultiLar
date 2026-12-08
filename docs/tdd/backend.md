# Backend

The backend observes and explains chain state. The API and observer have read-only RPC capabilities. A separate oracle publisher has the narrowly scoped Testnet signing capability described in [oracle.md](oracle.md). All paths below are planned locations.

## Components

| Module / location | Process | Responsibility |
|---|---|---|
| ManifestReader, packages/protocol/manifest | All | Strict public manifest and schema/code/ABI digests; independent configured root digest |
| EvmSource, apps/observer/evm | Observer | Finalized-tag range/log/receipt validation and exact emitter decoding |
| StellarSource, apps/observer/stellar | Observer | Closed-ledger bounded event pages, transaction linkage and metadata |
| AxelarReads, apps/observer/axelar | Observer | Exact original message IDs, verified approvals and advisory transport diagnostics |
| IngestStore, apps/observer/storage | Observer | Atomic evidence insert, dirty generation and covered checkpoints |
| Projection, apps/observer/projection | Observer | Business evidence joins, lifecycle/overlays and fee proof |
| Reconciler, apps/observer/reconcile | Observer | Causally aligned L/S/M/R/Q cut and conflict alerts |
| PositionReader, packages/protocol/blend-read | Observer and read API | Bounded read-only getters and pinned exact position conversion |
| PublicRead, apps/api | HTTP | Strict GET validation, one SQL read snapshot, exact JSON mapping |
| PriceSource/Writer, apps/oracle-publisher | Isolated publisher | Fenced D05 source-read and publication loop |
| Protocol codecs, packages/protocol | Shared pure types | Wire/ABI/JSON/integer validation without keys or transaction sending |

Use NestJS 11 HTTP composition root with Express adapter; observer and publisher use standalone application contexts. Share pure definitions and explicitly read-only clients. Bound SQL pools and RPC concurrency. An observer build must not import publisher signer or wallet/operator code. PostgreSQL provides durable work; no additional message broker, ORM, Redis or registration service is needed.

## Who calls whom

```mermaid
flowchart TB
  H["HTTP PublicRead"]
  P["PositionReader"]
  DB[("Observer DB")]
  E["EvmSource"]
  S["StellarSource"]
  I["IngestStore"]
  O["Projection and Reconciler"]
  H -->|"SELECT snapshot"| DB
  H -->|"bounded cache miss"| P
  E -->|"VerifiedRange"| I
  S -->|"VerifiedRange"| I
  I -->|"atomic facts/work/frontier"| DB
  O -->|"claim work / read facts / project"| DB
  P -->|"read-only ledger fence"| S
```

Publisher topology is documented separately. HTTP has no command channel to the observer and no database access to publisher state.

## Dependencies and types

The following are planned TypeScript-facing contracts, expressed as documentation types. Raw chain decoders are pinned to [smart-contract.md](smart-contract.md#events). Types are not implementation files.

```text
StreamKey = {domain:H32,chain:evm|stellar,stream:string,filter_hash:H32}
Frontier = {height:U64|null,hash:H32|null,cursor:string|null}
VerifiedEvent = {
  identity:{chain,height,block_hash,tx_hash,tx_index,event_index,
            stellar_event_id:string|null},
  contract:Address,event_type:string,ordered_at:UTC,
  raw:bytes,raw_sha256:H32,decoded:DecodedFact
}
DecodedFact = {
  abi_digest:H32,event:{name:string,fields:ExactEventFields},
  binding:{kind:lock|redeem,nonce:U64,units:Units}|null,
  original_payload:hex|null,original_payload_sha256:H32|null,
  invocation_proof_key:string|null,gateway_proof_key:string|null
}
VerifiedRange = {key:StreamKey,expected:Frontier,events:[VerifiedEvent],
  raw_observations:[RawObservation],next_cursor:string|null,
  covered_to:{height:U64,hash:H32}|null,
  observed_head:U64,oldest_available:U64|null}
```

ExactEventFields contains only the matching event fields with exact SCVal/ABI integer names and decimal string values. No actor/digest is manufactured from the event name. Missing verified message/invocation proof stays null. Approval/transport facts with no known quantity cannot create an operation.

| Dependency operation | Input | Result / failure |
|---|---|---|
| ManifestReader.load | selected domain/digest or explicit known domain | ValidatedManifest, or WRONG_DEPLOYMENT/unavailable |
| EvmSource.readRange | StreamKey, expected frontier, bounded target | VerifiedRange, or provider/conflict error without advancing coverage |
| StellarSource.readPage | Fixed filter and optional range/cursor | VerifiedRange with possibly null covered_to; no assumption that cursor means scanned-through |
| IngestStore.commitRange | VerifiedRange | InsertResult {inserted,deduped,dirty_keys,frontier}; conflict preserves incident facts |
| Projection.project | OperationKey and claimed generation | ProjectResult {changed,version,state,overlays,missing_proof}; missing proof reschedules |
| PositionReader.read | domain,pool,actor | Snapshot at coherent ledger, stale cached result via reader, or unavailable |
| PublicRead.operation/list | Validated path/query | Exact Operation/list schema or typed HTTP error |
| Reconciler.check | domain,verified chain cut | matched/unavailable/conflict with exact deltas and evidence |

RPC and SQL exceptions carry typed internal context only. PublicRead maps them to scrubbed error envelopes and stable codes in [api.md](api.md#errors).

## Observer loop

1. Load independent expected manifest digest, schema revision, both network anchors and immutable deployments/code. An identity mismatch freezes the affected domain.
2. Start EVM and Stellar streams independently. A failure on one stream does not prevent safe ingestion of the other.
3. EVM reads a finalized target header and a bounded log range, starting at 500 blocks and splitting provider-limited ranges down to one block. Verify emitter/topics, receipt status=1, block hash and transaction-local linkage. A persistent single-block failure leaves that range incomplete.
4. Stellar chooses a target at most 500 ledgers past its covered frontier, checks effective oldest ledger and uses getEvents(startLedger,endLedger=target+1) for initial page. Continuation uses only pagination.cursor plus unchanged filters/limit. Preserve opaque cursor and exact returned canonical event ID.
5. Verify successful transaction metadata, contract emitter, inSuccessfulContractCall and tx-local ordinal. Never use cursor as ordinal. Read corresponding headers, original gateway bytes and invocation metadata for correlation.
6. A page containing an event beyond target proves the ordered boundary after retaining all through target. For other pages use the [source-pinned handler semantics](https://github.com/stellar/stellar-rpc/blob/9c991fdf3de01e312c73baf05e336b7b5d5d0f62/cmd/stellar-rpc/internal/methods/get_events.go): a response cursor equal to the last returned event ID means a count/byte-limited page, so continue even if fewer events than requested. A distinct terminal search cursor, including a successful empty result, marks exhaustion of its searched window. With local range≤500, known continuation start no later than target, latestLedger≥target and this handler's 10,000-ledger scan bound, exhaustion covers the local target. Store null covered_to until these premises hold. Treat cursor as opaque for resubmission and equality comparison only; never derive event ordinal from it. When an overflow event proves target coverage, discard later events for this batch, clear the paging cursor and start a new bounded range from target+1. Persist a cursor only when the page facts it covers were absorbed; a completed range restarts by ledger. Provider preflight must qualify this response behavior; an incompatible/unknown provider leaves coverage pending and uses a verified fallback. A short page alone proves nothing.
7. Ingest the verified page under the database transaction contract, including verified empty ranges. Coverage cannot move beyond a missing block/page/metadata range. Decoder-partial raw data is retained and retried for proof.
8. Run projection worker and bounded watched-account snapshots, then reconciliation and alerts. Sleep by configured per-stream poll; drain or roll back bounded DB work on shutdown.

Use effective getHealth oldestLedger/latestLedger rather than a fixed retention promise. Expired cursor replays an overlap from the last covered ledger, with natural-key dedupe. Beyond retention, ingest only a verified repeatable archive/export matching the same network, domain, anchors, transaction and event identities. If absent, HISTORY_GAP remains visible. EVM finalized divergence is cross-checked with an independent endpoint before FINALITY_CONFLICT quarantine. RPC failure never demotes accepted finalized evidence.

Official references were read through Stellar Raven on 2026-12-08 ICT. [getEvents](https://developers.stellar.org/docs/data/apis/rpc/api-reference/methods/getEvents) · [getTransaction](https://developers.stellar.org/docs/data/apis/rpc/api-reference/methods/getTransaction)

## Projection recording rules

| Evidence | Lifecycle / recording |
|---|---|
| Wallet submission/hash before business evidence | Local SOURCE_PENDING watcher; raw failed receipt can be retained independently |
| Final Locked or redeem_v1 | Seed verified units, original actor/beneficiary when present; DELIVERY_PENDING |
| Destination first with known units | DESTINATION_ONLY, nullable original fields; enqueue correlation |
| Lock + exact mint | MINT_FINAL, then RECONCILED only with complete proof/cut |
| CancelRequested without terminal | CANCEL_REQUESTED, preserve original lock |
| Cancelled exact lock | CANCELLED_ACK_PENDING; ACK submission alone keeps this lifecycle |
| Matching final CancelRefunded | REFUND_FINAL then correlated RECONCILED |
| Matching final Released | RELEASE_FINAL then correlated RECONCILED |
| Conflicting final source/body/units/recipient | Preserve raw alternatives, add CONFLICT, no asset compensation |
| Missing history or unavailable source | Independent HISTORY_GAP/PROVIDER_STALE; retain proven terminal effects |

Derive all active overlays independently in enum order. Clearing one requires newer matching evidence and cannot clear another. Fee changes and evidence joins increment stored projection version; exact duplicates do not. Dynamic API freshness, advisory actions and reconciliation_current also depend on current checkpoint read snapshot and may change independently of stored version.

### Evidence-to-API mapping

| Public fields | Producer and validation |
|---|---|
| domain, contracts, ABI hashes, precision, reserve map | Immutable deployment.manifest plus configured manifest hash |
| operation kind/nonce/units/actor/beneficiary/digest | operation after exact decoded invocation/wire/event proof |
| source, destination, terminal_role | operation_evidence→chain_event, matching ABI/type/chain and finalized facts |
| state, stored overlays, update_version | Projection transaction |
| current overlays, supported_actions, reconciliation_current | Projection facts plus current relevant checkpoint/chain evidence; advisory |
| actual fees and payment_id | fee_observation with raw receipt proof and canonical payment identity |
| as_of, chain health | Minimum verified covered frontier among required streams, with header and observation time |
| position shares/derived debt/health | PositionReader pinned get_positions/get_reserve/config/price/auction at one ledger |
| price/source metadata | Adapter latest_observation and optional proved publish transaction; no publisher DB query |

### Advisory action derivation

refresh always exists. preflight_top_up needs a verified original gas message and absent terminal delivery, with actual gas-shortfall evidence. preflight_execute needs current matching gateway approval and no terminal effect. preflight_cancel needs original lock, elapsed source delay and no known final mint/refund plus latest source state. preflight_ack needs terminal Cancelled with no committed ACK. preflight_redeem is offered after mint for currently held rights, but current holder/balance is independently verified in the browser. Historical mint beneficiary need not be current holder. Unavailable/conflicting prerequisites leave refresh only; frontend direct exit checks are independent.

## Position read model

Use [pinned Blend get_positions/get_reserve](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/contract.rs) and its [Positions](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/user.rs), [reserve conversions](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/reserve.rs), [health math](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/health_factor.rs). get_reserve returns rates accrued to the getter's ledger context.

1. Read closed header H; get pool config, reserve list, actor positions, both reserves, required prices and optional auction. Verify every successful getter's latest ledger=H.sequence and re-read header/hash after the group. If chain advanced across results, retry the whole group twice, then use a labelled last-known snapshot or unavailable. Arbitrary historical simulation is not assumed.
2. Validate exactly configured pool/assets/index order (receipt=0,TUSD=1), decimals, code and oracle binding. Decode missing valid position-map entries as zero. A failed getter yields no fabricated zero.
3. Preserve collateral/supply/liability shares separately in reserve decimals. b_rate and d_rate have scale 10^12. Underlying collateral=floor(b_shares×b_rate/10^12). Accrued debt=ceil(d_shares×d_rate/10^12). Borrower display excludes noncollateral supply from collateral health.
4. Per reserve, effective collateral underlying=floor(collateral_underlying×c_factor/10^7), then USD base=floor(price_raw×effective_underlying/10^reserve_decimals). Effective liability underlying=ceil(debt_underlying×10^7/l_factor), then USD base=ceil(price_raw×effective_underlying/10^reserve_decimals). Sum bases exactly. base_decimals is the configured oracle decimals (14); ratio_7=floor(collateral_base×10^7/liability_base), null when liability_base=0.
5. l_factor=0 with nonzero debt makes effective liability unavailable, reflecting upstream division guard. Record the actual condition and require protocol preflight; do not substitute a local zero risk value.
6. Return withdrawable_units=0 for no collateral. For nonzero collateral return its full underlying estimate only when no liabilities/active auction and verified pool/asset/status/liquidity guards permit that full request. Otherwise null; exact entered amount may still pass a fresh upstream transaction simulation. This field is never a maximum-borrow/withdraw policy.
7. active_auction is null only after a recognised absent-auction result from the pinned getter, not an arbitrary RPC error. On lookup error with otherwise valid shares, retain shares and null eligibility/health where affected with stale snapshot; never label auction-free.
8. Observer persists snapshots for configured test roles and accounts found in domain business evidence. HTTP on cache miss uses bounded stateless direct reads, no snapshot write; one concurrent read per domain/pool/account and a bounded global pool.

At reference rates 10^12, 1,000,000,000 collateral shares and 400,000,000 TUSD d shares produce 6485231423397720 effective collateral base, 4445886087155136 effective liability base and ratio_7=14587039 using the historical price pair. This is static arithmetic for an example, not an executed loan. It exposes the 14-decimal versus 7-decimal ratio conversion explicitly.

## Reconciliation and accounting

Use exact authenticated event evidence and chain state at a causally consistent candidate cut. L=accountedBacking/SCALE, S=receipt.total_supply(), M=unminted un-cancelled finalized locks, R=finalized burns without final source release, Q=terminal cancelled locks without final source refund. All are receipt raw units. Separate user debt/positions from these sums.

1. Catch up all relevant EVM vault/gateway and Stellar controller/receipt/gateway streams to verified frontiers. Obtain EVM state at the chosen finalized block and Stellar supply/config at a fenced closed ledger, with complete ingest through those points.
2. Every included destination effect must link to its exact source within the candidate cut. If it refers to a source beyond the chosen frontier, advance only from verified source evidence and select/recheck a new cut.
3. Record pending M/R/Q using exact origin messages and terminal-state records. Canceled and minted are mutually exclusive per lock. Exclude direct unaccounted source donations.
4. Compare L versus S+M+R+Q and evidence/event-derived token deltas. A consistent in-transit operation is represented by pending terms; it does not imply failure.
5. Limit cut-reselection to two attempts per monitoring cycle. On ongoing traffic or missing coherence return unavailable and retain last good cut, then retry next cycle. On a proven mismatch preserve exact operands, chain hashes/frontiers and event references, raise CONFLICT and withhold current authoritative reconciliation.
6. Final operation lifecycle remains backed by its exact events. Current reconciliation additionally needs matched required coverage/cut. No discrepancy authorizes mint/refund/release.

## Operating limits

| Trigger | Default / response |
|---|---|
| EVM poll and lag | 30s; warn lag≥24 blocks behind selected provider's finalized height |
| Stellar poll and lag | 10s; warn lag≥36 closed ledgers |
| Stream failures | 3 consecutive failures mark stale; retry exponential jitter cap 60s |
| Read deadline | 5s; two complete snapshot fence retries |
| Retention | Warn Stellar margin<17,280 ledgers; never mark uncovered range complete |
| Delivery | Alert verified pending at 5m; offer cancel eligibility at source age 3600s |
| TTL | Warn below 17,280 threshold, respect runtime bounds/restoration |
| Oracle | Warn source age 450s; SEP-40 unavailability after 600s or paused |
| Workers | Dedicated stream lease connections, bounded SQL pool; work batch≤25 operations in key order |
| Shutdown | Stop scheduling/network fetch; commit or rollback bounded transaction; release pool and standalone context |

Structured diagnostics include domain, stream, event key, code, checkpoint and timing. Exclude secrets, signed XDR, RPC credentials and unnecessary account logging. Health is public summary; raw diagnostics stay private. Minimal API role SELECT, observer scoped evidence/projection writes, publisher isolated role and migration role outside services. [Nest standalone lifecycle](https://docs.nestjs.com/standalone-applications) was checked with current-doc fallback and pinned Nest 11 application-context source.

## Operation state diagrams

These are evidence-derived views. Backfill may skip intermediate display states; arrival order does not alter accepted contract effects. Terminal role and current reconciliation authority are retained independently from all simultaneous overlays.

```mermaid
stateDiagram-v2
  direction TB
  [*] --> DELIVERY_PENDING: final lock first
  [*] --> DESTINATION_ONLY: destination first
  DESTINATION_ONLY --> MINT_FINAL: exact source correlation
  DESTINATION_ONLY --> CANCELLED_ACK_PENDING: exact cancelled lock
  DELIVERY_PENDING --> MINT_FINAL: matched mint
  DELIVERY_PENDING --> CANCEL_REQUESTED: final source request
  CANCEL_REQUESTED --> MINT_FINAL: mint wins
  CANCEL_REQUESTED --> CANCELLED_ACK_PENDING: cancellation wins
  CANCELLED_ACK_PENDING --> REFUND_FINAL: matched final refund
  MINT_FINAL --> RECONCILED: complete proof and cut
  REFUND_FINAL --> RECONCILED: complete proof and cut
```

```mermaid
stateDiagram-v2
  direction TB
  [*] --> DELIVERY_PENDING: final redeem first
  [*] --> DESTINATION_ONLY: release first
  DESTINATION_ONLY --> RELEASE_FINAL: source burn correlation
  DELIVERY_PENDING --> RELEASE_FINAL: exact final payout
  RELEASE_FINAL --> RECONCILED: complete proof and cut
```

SOURCE_PENDING stays in the local browser hash watcher. Exact later source/refund/release evidence may jump directly to a supported final state. HISTORY_GAP/CONFLICT disables reconciliation_current even when a previous accepted RECONCILED state remains stored.
