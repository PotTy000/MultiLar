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
- Require exact contract/topics, closed ledger and linked successful transaction metadata. Leave unknown sender, beneficiary or nonce null.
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

Reject fractional and special numeric values before binding; NUMERIC scale can round input. Use canonical strings and enum values. All columns are NOT NULL except those marked nullable. Every domain references deployment.domain except its own primary key. Operation nonce must be positive; child FKs include domain/kind/nonce. Validate exact enums at the parser boundary.

**`deployment`**

- PK domain Hash32.
- env text,
  active bool with partial unique env if active,
  manifest_hash Hash32 unique,
  evm_chain_id U64,
  evm_anchor_height U64,
  evm_anchor_hash Hash32,
  stellar_passphrase text,
  stellar_anchor_height U64,
  stellar_anchor_hash Hash32,
  manifest jsonb containing immutable plan, active resolved attachment and retained compatible attachments keyed by digest.

**`chain_boundary`**

- PK (domain,chain,height U64).
- verified_hash Hash32,
  observed_at timestamptz,
  conflicting_hashes jsonb default []. Rows use a linked verified header identity for each verified height in a committed range, including empty heights.

**`checkpoint`**

- PK (domain,chain,stream).
- chain evm/stellar; stream text; scanned_through U64,
  last_height U64,
  scan_hash Hash32 nullable before first completed range,
  last_hash Hash32 nullable before first event,
  last_event text nullable,
  last_success_at timestamptz nullable,
  oldest_available U64,
  cursor text nullable for last page diagnostics only.

**`chain_event`**

- PK (domain,event_pk bigint identity).
- chain,
  height U64,
  block_hash Hash32,
  tx_hash Hash32,
  event_index U64,
  stellar_event_id text nullable for EVM or matched archive-only data,
  tx_ordinal U64,
  event_container text,
  operation_ordinal U64 nullable,
  event_ordinal U64,
  contract text,
  type text,
  canonical bool,
  finalized bool, payload bytea, payload_sha256 Hash32,
  decoded jsonb,
  conflicts jsonb default [],
  recorded_manifest_hash Hash32,
  observed_at timestamptz. Natural unique (domain,chain,block_hash,tx_hash,event_index), range index (domain,chain,height,tx_ordinal,event_index).
- Stellar event ID checked as secondary identity where provided.

**`operation`**

- PK (domain,kind,nonce U64).
- kind lock/redeem; units U64 (1..wire cap),
  actor text nullable,
  beneficiary text nullable,
  digest Hash32 nullable,
  state enum,
  settlement enum mint/release/refund nullable, overlays diagnostic enum array,
  source_pk bigint nullable,
  version bigint >0,
  updated_at timestamptz. Foreign key (domain,source_pk) references chain_event. Index actor and beneficiary separately on (domain,address,updated_at,kind,nonce).

**`operation_evidence`**

- PK (domain,kind,nonce,event_pk,role).
- FKs to operation and chain_event within same domain. Roles SOURCE, APPROVAL, MINT, BURN, CANCEL_REQUEST, CANCEL, ACK, REFUND, RELEASE.

**`transport_attempt`**

- PK (domain,kind,nonce,leg,provenance,ref).
- FK operation. Leg LOCK/CANCEL/ACK/RELEASE, provenance source_gateway/destination_gateway/chain_receipt/fee_quote/sponsor_journal,
  ref text stable evidence + fact kind,
  evidence_digest Hash32,
  observed_at timestamptz,
  payload jsonb typed by the [API transport and fee shapes](api.md#transport-and-fees). Entries can carry unmatched facts only once op identity and units are verified.

**`reconciliation_report`**

- PK (domain,evm_hash Hash32,stellar_hash Hash32,revision bigint >0).
- evm_height U64,
  stellar_height U64,
  evm_scanned_through U64,
  stellar_scanned_through U64,
  examined_at timestamptz,
  state enum incomplete/matched/mismatch,
  method enum direct/replay/mixed,
  backing Amount nullable,
  receipt_supply Amount nullable,
  pending_mint Amount nullable,
  pending_release Amount nullable,
  pending_refund Amount nullable,
  missing_intervals jsonb. Each interval is {chain,first_height,last_height} with inclusive decimal heights. Both anchor heights and hashes must match verified chain_boundary entries. Append a new revision only when evidence, amounts or state change. Amounts are in receipt raw units. Incomplete reports may leave unproven amounts null, while matched/mismatch reports require all five amounts and an empty missing_intervals array.

**`position_snapshot`**

- PK (domain,pool,actor,ledger U64).
- ledger_hash Hash32,
  observed_at timestamptz,
  value jsonb ([Position](api.md#routes)),
  evidence jsonb including exact reserve index/addresses, raw shares/rates/price and fee-free query metadata for provenance.

| Database role | Access |
|---|---|
| Migrator | Schema owner |
| Worker | Append evidence, update projections/checkpoints |
| API | SELECT only |

**Write transaction**

1. Use a dedicated session to acquire `pg_try_advisory_lock(bigint)` for (domain,chain,stream). Key = signed first eight bytes of SHA-256 of RFC 8785 tuple encoding. Skip if held. Release once with `pg_advisory_unlock(bigint)` or close the session.
2. Fetch RPC pages outside SQL. Inside a transaction, lock and verify checkpoint/configuration, append verified boundary and event facts, and insert missing operations by conflict-safe PK when units are known.
3. Lock affected operation rows in stable PK order before reading all reducer evidence. Recompute state, advance completed ranges and commit together. Unique keys and row locks protect overlapping streams.
4. Repeated immutable bytes are a no-op; stronger evidence is required for promotion. Retain divergent bytes and provenance by digest in conflicts, never overwrite the original. Unknown operations without units remain raw evidence.
5. Record source/destination independently; fill missing fields only from exact matches. Update version and updated_at only when visible data/state/overlays change.

Support rollback, durable backups and replay from original anchors. Freeze writes on reset until a new domain and binding exist.

[PostgreSQL locking](https://www.postgresql.org/docs/17/explicit-locking.html), [NUMERIC](https://www.postgresql.org/docs/17/datatype-numeric.html)

## Matching gateway and contract events

Match source event and gateway event first within one successful transaction. Re-encode expected wire from verified immutable state and the actual method/effect, then compare full bytes, Keccak, peer and positions. Use log/XDR invocation lineage to match unambiguously in multi-call envelopes. Recipient, digest or authority may be absent from one event; preserve null unknown fields until matched. An approval is not a terminal effect.

| Leg | Source proof | Destination proof |
|---|---|---|
| LOCK | EVM Locked plus exact vault outbound ContractCall, same tx and canonical log position. Sender/depositor from event, recipient from wire. | Stellar approved/consumed original ID with exact source alias/peer/bytes/hash, controller mint in successful same call and corroborating receipt mint. Stored Minted digest can corroborate the link. |
| CANCEL | Original LOCK plus CancelRequested(digest,units), original nonce and same-call Gateway bytes. | Approved original CANCEL and cancel same exec, matching persistent terminal Cancelled digest/units. |
| ACK | ACK reconstruction from terminal Cancelled and ack, source Gateway outbound same tx with matching digest/units. | EVM exact approved command and successful CancelRefunded from vault same invocation/command, original depositor and exact units plus custody delta. |
| RELEASE | Controller redeem, actual receipt burn and outbound original RELEASE, same successful tx. Holder from event, recipient/units from wire. | EVM exact approved command with Released in successful vault invocation, matching nonce/recipient/units and custody delta. |
| READY | Controller ready and source original payload/fingerprint. | Exact approved command, matching Ready, bound vault guard true. Both evidence records remain in the deployment log. |

[Gateway join rules](bridge-delivery.md#authorization-and-replay) determine approval evidence. Join only verified event identities, route and raw bytes. When membership or unique match is unproven use delivery/destination-only or overlay history/conflict. Keep the original event without linking it to a pending operation until the match is verified.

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
4. Compare `L=S+M+R+Q` as defined in [Architecture](architecture.md#conservation). Store amounts, deltas, evidence heights/hashes and method in reconciliation_report (direct = both direct reads; replay = both replays; mixed = one of each).
5. Retain prior observations and use the highest revision per cut. Append incomplete if identity or history becomes uncertain; keep the most recent directly observed cut for comparison.

A mismatch is an incident, not a transfer.

**Position snapshots**

- Track configured fixture actors and verified Blend position subjects or receipt holders on the configured chain.
- Refresh on finalized related token/pool/price events or advancement of the selected read watermark.
- Valid address without a coherent snapshot: 404 NOT_FOUND. Verified zero position: populated response with zero shares and applicable null/zero values.
- On coherence failure preserve the last known snapshot with snapshot_stale=true. Signing always requires direct chain checks.