# Database

PostgreSQL stores finalized blockchain events, operation status, position snapshots and indexing checkpoints. Contracts remain authoritative for balances, permissions and finality. The API has read-only database access. Response types are defined in [API](api.md).

Dependencies: see [Deployment](deployment.md#dependencies). The [oracle outbox](oracle.md#publisher-and-operations) is private and separate.

## Indexing finalized events

**Ethereum**

1. Start each stream at its configured deployment anchor; verify chain identity and hash.
2. Read bounded finalized `eth_getLogs` ranges and matching successful receipts.
3. Verify emitter, ABI and block hash. Retain true log indices and measure lag against finalized height.
4. Compare independent providers on conflicts; keep uncertain transactions pending.

**Stellar**

1. Use contract/metadata filters and `getHealth` / `getEvents` for the fixed range [startLedger,endLedger). Require `oldestLedger <= start` and `latestLedger >= end - 1`.
2. A first page below the requested limit, including an empty page, completes the range if bounds and anchors match. Split saturated ranges; use an opaque cursor only for a saturated single ledger.
3. Cursor requests omit bounds. Stop at the selected range boundary or verified exhaustion within retained history. Ignore events outside the range; start the next range at its exact start.
4. Keep cursors only for the same in-flight range and provider. Persist the completed watermark separately. On restart, expired cursor, provider change or uncertain coverage, resume at watermark+1 and deduplicate.
5. Restore missing history from verified archives or replayable exports with exact anchors and successful metadata. Otherwise mark HISTORY_GAP and suppress confirmed reconciliation for affected scope.

Store Stellar event ID separately from cursor. Retain ledger transaction ordinal, XDR event container (transaction or operation), operation index if applicable, and event ordinal. Flatten canonical RPC event order into a reproducible per-transaction ordinal. Use only configured business and gateway events, not fee events as business input.

[RPC getEvents](https://developers.stellar.org/docs/data/apis/rpc/api-reference/methods/getEvents), [SDK RPC types](https://github.com/stellar/js-stellar-sdk/blob/v14.4.2/src/rpc/api.ts)

**Common validation**

- Store verified header hashes for every covered finalized height, including empty range boundaries. On conflicting hash, preserve accepted records, stop the affected height and dependents, freeze watermark advancement and compare providers.
- Require exact emitter, topics, ABI, closed ledger and linked successful transaction metadata. The controller `mint` carries domain/nonce and business units; the receipt token `mint` is the SEP-41 supply event with holder topic and i128 amount. Match both by emitter and invocation lineage, not name. Leave unknown sender, beneficiary or nonce null.
- Store event ABI bytes separately from wire payload. EVM: UTF-8 RFC 8785 JSON `{topics: ordered 0x hex array,data:0x hex}`. Stellar: canonical ContractEvent XDR.
- Retain matched raw gateway bytes, business SHA-256 and transport Keccak hashes when present.
- Record READY in the deployment log, not the user operations list.

## PostgreSQL 17 contract

| Type | PostgreSQL representation |
|---|---|
| Hash32 | bytea, exactly 32 bytes |
| U64 | NUMERIC(20,0), 0..2^64-1 |
| Amount | NUMERIC(78,0), 0..2^256-1 |
| Timestamp | timestamptz, UTC |

Reject fractional and special numeric values before binding; NUMERIC scale can round input. All columns are NOT NULL unless marked nullable. Validate canonical addresses, strings and enum values at the parser boundary. Validate each domain against the retained [deployment configuration](deployment.md#deployment-configuration); do not mix deployments.

| Table | Purpose |
|---|---|
| events | Finalized blockchain event history and matched operation evidence |
| operations | User deposit and redemption status |
| messages | Axelar messages, delivery evidence, fees and recovery |
| checkpoints | Indexer progress and verified chain history |
| positions | Blend position snapshots for the dashboard |

**`events`**

| Column | Type / constraint |
|---|---|
| domain | Hash32 |
| event_pk | bigint identity |
| chain | enum evm/stellar |
| height | U64 |
| block_hash, tx_hash | Hash32 |
| event_index, tx_ordinal, event_ordinal | U64 |
| stellar_event_id | text, nullable for EVM or matched archive-only data |
| event_container | text |
| operation_ordinal | U64, nullable |
| contract, type | text |
| canonical, finalized | bool |
| payload | bytea (canonical event bytes) |
| payload_sha256 | Hash32 |
| decoded, conflicts | jsonb; conflicts defaults to [] |
| recorded_manifest_hash | Hash32 |
| observed_at | timestamptz |
| operation_kind, operation_nonce | enum lock/redeem, U64; both nullable until uniquely matched |
| evidence_roles | enum array, default [] |

PK (domain,event_pk). Unique (domain,chain,block_hash,tx_hash,event_index); index (domain,chain,height,tx_ordinal,event_index). Check Stellar event ID as secondary identity when provided. Matched operation references (domain,operation_kind,operation_nonce) in operations; both fields are null or both present. Evidence roles are unique and drawn from SOURCE, APPROVAL, MINT, BURN, CANCEL_REQUEST, CANCEL, ACK, REFUND, RELEASE. No roles without a matched operation. Index the operation reference. Attach a role only after exact unique event matching; retain unmatched events without guessing. If an event cannot be uniquely attributed to one operation, retain raw evidence and do not confirm the affected operations from that event. Preserve conflicts and prior evidence; resolve links only in the reducer transaction.

**`operations`**

| Column | Type / constraint |
|---|---|
| domain | Hash32 |
| kind | enum lock/redeem |
| nonce | U64, positive |
| units | U64, 1..wire cap |
| actor, beneficiary | text, nullable |
| digest | Hash32, nullable |
| state | enum, see status definitions below |
| settlement | enum mint/release/refund, nullable |
| overlays | diagnostic enum array |
| version | bigint, positive |
| updated_at | timestamptz |

PK (domain,kind,nonce). Index actor and beneficiary separately on (domain,address,updated_at,kind,nonce). Read source and destination evidence from linked events; no duplicate event storage. Derive API operation ID from the PK.

**`messages`**

| Column | Type / constraint |
|---|---|
| domain | Hash32 |
| kind, nonce | enum lock/redeem, U64 |
| leg | enum LOCK/CANCEL/ACK/RELEASE |
| provenance | enum source_gateway/destination_gateway/chain_receipt/fee_quote/sponsor_journal |
| ref | text, stable original evidence identity and fact kind |
| evidence_digest | Hash32 |
| observed_at | timestamptz |
| payload | jsonb, typed by [API transport and fee shapes](api.md#transport-and-fees) |

PK (domain,kind,nonce,leg,provenance,ref). FK (domain,kind,nonce) to operations. Store original message identity, source/destination transaction evidence and individual fee/retry/refund observations as separate facts within this table; do not overwrite prior attempts or merge distinct transport IDs. Derive delivery status from those facts. Unmatched transport facts may be attached only after operation identity and units are verified. READY remains setup evidence in the deployment log and events, not a user operation.

**`checkpoints`**

| Column | Type / constraint |
|---|---|
| domain | Hash32 |
| chain | enum evm/stellar |
| stream | text |
| scanned_through | U64 |
| last_height | U64 |
| scan_hash, last_hash | Hash32, nullable before first complete range/event respectively |
| last_event | text, nullable |
| last_success_at | timestamptz, nullable |
| oldest_available | U64 |
| cursor | text, nullable, in-flight page diagnostics only |
| verified_headers | jsonb, map of decimal height to verified hash and observed time, with conflicting hashes retained |

PK (domain,chain,stream). Keep every verified height including empty heights; do not discard header evidence when advancing the watermark. Compare hashes across streams for the same domain/chain/height before accepting new facts. Serialize header validation and writes for the same domain and chain with a transaction-scoped lock; retain independent stream session locks. Use the same lock order for all writers. Store header history in this table. Bound each committed scan range and measure row size, write amplification and lock contention during implementation; never discard evidence to improve performance. If the design cannot support the target test workload, review storage layout within the five-table boundary before release.

**`positions`**

| Column | Type / constraint |
|---|---|
| domain | Hash32 |
| pool, actor | canonical Stellar address |
| ledger | U64 |
| ledger_hash | Hash32 |
| observed_at | timestamptz |
| value | jsonb, [Position](api.md#routes) |
| evidence | jsonb, exact reserve indices/addresses, raw shares/rates/prices and fee-free query metadata |

PK (domain,pool,actor,ledger). Cache only verified Blend data. Do not use cached values to authorize transactions.

Deployment configuration and historical compatible attachments are kept in the existing deployment JSON and log, not a SQL table. Keep the manifest digest, domain, anchors and active attachment available to the indexer; one active configuration per environment. Reconciliation reports are derived from the five tables and authoritative chain reads, not stored in a sixth table. Retain results with evidence in the existing deployment/test logs when needed for audit.

| Database role | Access |
|---|---|
| Migrator | Schema owner |
| Worker | Append evidence, update projections/checkpoints |
| API | SELECT only |

**Write transaction**

1. Use a dedicated session to acquire `pg_try_advisory_lock(bigint)` for (domain,chain,stream). Key = signed first eight bytes of SHA-256 of RFC 8785 tuple encoding. Skip if held. Release once with `pg_advisory_unlock(bigint)` or close the session.
2. Fetch RPC pages outside SQL. Inside a transaction, acquire the chain-scoped transaction lock before locking checkpoint rows and verifying checkpoint/configuration, compare and append verified headers in checkpoints and event facts, and insert missing operations by conflict-safe PK when units are known.
3. Lock affected operation rows in stable PK order before reading all reducer evidence. Attach uniquely matched event references, recompute state, advance completed ranges and commit together. Unique keys and row locks protect overlapping streams.
4. Repeated immutable bytes are a no-op; stronger evidence is required for promotion. Retain divergent bytes and provenance by digest in conflicts, never overwrite the original. Unknown operations without units remain raw evidence.
5. Record source/destination independently; fill missing fields only from exact matches. Update version and updated_at only when visible data/state/overlays change.

Support rollback, durable backups and replay from original anchors. Freeze writes on reset until a new domain and binding exist.

[PostgreSQL locking](https://www.postgresql.org/docs/17/explicit-locking.html), [NUMERIC](https://www.postgresql.org/docs/17/datatype-numeric.html)

## Matching gateway and contract events

Match source event and gateway event first within one successful transaction. Re-encode expected wire from verified immutable state and the actual method/effect, then compare full bytes, Keccak, peer and positions. Use log/XDR invocation lineage to match unambiguously in multi-call envelopes. Recipient, digest or authority may be absent from one event; preserve null unknown fields until matched. An approval is not a terminal effect.

| Leg | Source proof | Destination proof |
|---|---|---|
| LOCK | EVM Locked plus exact vault outbound ContractCall, same tx and canonical log position. Sender/depositor from event, recipient from wire. | Stellar approved/consumed original ID with exact source alias/peer/bytes/hash, controller mint in successful same call and corroborating receipt-token mint. Stored Minted digest can corroborate the link. |
| CANCEL | Original LOCK plus CancelRequested(digest,units), original nonce and same-call Gateway bytes. | Approved original CANCEL and cancel same exec, matching persistent terminal Cancelled digest/units. |
| ACK | ACK reconstruction from terminal Cancelled and ack, source Gateway outbound same tx with matching digest/units. | EVM exact approved command and successful CancelRefunded from vault same invocation/command, original depositor and exact units plus custody delta. |
| RELEASE | Controller redeem, actual receipt burn and outbound original RELEASE, same successful tx. Holder from event, recipient/units from wire. | EVM exact approved command with Released in successful vault invocation, matching nonce/recipient/units and custody delta. |
| READY | Controller ready and source original payload/fingerprint. | Exact approved command, matching Ready, bound vault guard true. Both evidence records remain in the deployment log. |

[Gateway join rules](bridge-delivery.md#authorization-and-replay) determine approval evidence. Join only verified event identities, route and raw bytes. When membership or unique match is unproven use delivery/destination-only or overlay history/conflict. Keep the original event without linking it to a pending operation until the match is verified. Set its operation reference and evidence roles in the same transaction as projection.

## Operation status and balance reconciliation

Operation ID `<64 lowercase hex domain>:<lock|redeem>:<positive decimal nonce>`. For lock, actor is original EVM depositor and beneficiary the Stellar mint destination. For redeem, actor is Stellar holder and beneficiary the specified EVM address. Digest = SHA-256 original LOCK/RELEASE bytes. Cancel does not change original actor, beneficiary or operation key. Source/destination may be observed in either order.

| Display state | Transition evidence |
|---|---|
| SOURCE_PENDING | Local wallet state before finalized correlation. The HTTP API never projects a wallet submission from this state alone. |
| DELIVERY_PENDING | Verified final source and no matched destination terminal effect |
| DESTINATION_ONLY | Verified destination effect and insufficient matched finalized source |
| CANCEL_REQUESTED | Final source request and no confirmed terminal winner |
| CANCELLED_ACK_PENDING | Terminal cancellation matched to source. No confirmed refund yet. ACK unsent vs already sent is derived from exact ACK evidence and controller tombstone flag. |
| MINT_FINAL / RELEASE_FINAL / REFUND_FINAL | Exact matched terminal branch. Cancel request cannot outrank mint. Refund also requires valid terminal cancel and authenticated ACK correlated to original units and depositor. |
| RECONCILED | All branch-specific facts linked, exact domain/units/actor/beneficiary and relevant complete history. Preserve settlement type mint, release or refund. |

**State reduction**

- Use verified evidence regardless of arrival order.
- Incompatible final candidates: preserve both. Use DELIVERY_PENDING + CONFLICT when source is known, otherwise DESTINATION_ONLY + CONFLICT; never advance payout.
- If HISTORY_GAP or CONFLICT invalidates reconciliation, revert RECONCILED to the independently verified MINT_FINAL, RELEASE_FINAL or REFUND_FINAL with the overlay. If that branch is contradicted, use the incomplete state above.
- Overlays are ordered, unique and non-null (empty when none): PENDING_GAS, EXECUTION_FAILED, PROVIDER_STALE, RESTORE_REQUIRED, BUDGET_EXHAUSTED, HISTORY_GAP, CONFLICT.
- Clear overlays only with resolving evidence. Persist state and overlays atomically. No status grants authority.

**Reconciliation**

1. Select finalized heights with complete history on both chains. The selected cut must contain every predecessor: LOCK before mint; LOCK and cancellation request before cancel; cancellation and ACK before refund; redemption burn before release.
2. Lower an inconsistent destination watermark or hold for missing evidence.
3. Compute L and S independently from direct reads at matched heights or verified checkpoints plus exact replay. Compute M, R and Q once per business claim in the cut.
4. Compare `L=S+M+R+Q` as defined in [Architecture](architecture.md#conservation). Return amounts, deltas, evidence heights/hashes and method (direct = both direct reads; replay = both replays; mixed = one of each).
5. Mark the result incomplete if identity or history becomes uncertain; do not infer missing amounts. For acceptance or incident investigation retain the observed cut, method, result and evidence in the existing deployment/test log; compare against prior recorded observations. No persisted SQL report is required.

A mismatch is an incident, not a transfer.

**Position snapshots**

- Track configured fixture actors and verified Blend position subjects or receipt holders on the configured chain.
- Refresh on finalized related token/pool/price events or advancement of the selected read watermark.
- Valid address without a coherent snapshot: 404 NOT_FOUND. Verified zero position: populated response with zero shares and applicable null/zero values.
- On coherence failure preserve the last known snapshot with snapshot_stale=true. Signing always requires direct chain checks.