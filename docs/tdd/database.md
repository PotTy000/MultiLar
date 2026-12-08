# Database system design (SD1)

PostgreSQL 17.12 design baseline. The chain owns asset facts. PostgreSQL stores observations, derived read models and operational checkpoints. The D05 publisher has its own database, credentials and process. See [chain event layouts](smart-contract.md) and [API encoding](api.md).

## Types and identities

All columns are NOT NULL unless followed by ?. UTC timestamps are timestamptz, with millisecond precision for projection pagination. Heights, indexes, seconds, decimal scales, token amounts and versions are exact integers. Use PostgreSQL numeric domains with a range and integral check before typmod coercion: U64 = 0..18446744073709551615, U256 = 0..2^256−1, PositiveI128 = 1..2^127−1, Units = 1..1000000000000. Reject NaN/infinity and noncanonical decimal strings before persistence. U32 fits signed bigint with bounds. H32 = bytea of length 32. Use signed bigint for local row identity and version (positive, serialized as string). EVM addresses are 20 bytes represented by lowercase hex with 0x, Stellar G/C addresses are canonical CRC-checked StrKeys. Text keys use deterministic C collation. Binary evidence hashes use SHA-256 unless a named upstream field has its own encoding.

Deployment primary key is the immutable bridge domain (D07). Do not reuse it or add an epoch. The manifest digest identifies immutable canonical artifacts, independently of the wire/config digests. Config confirmation must pin ABI bytes and bind actual deployed peers, anchors and code. Before binding, journal by plan digest outside the observer; initialization artifacts carry no signing secrets.

## Observer database

| Relation | Exact columns, key and checks |
|---|---|
| deployment | domain H32 PK, env text, manifest_hash H32 unique, evm_chain integer=11155111, evm_anchor_height U64, evm_anchor_hash H32, stellar_passphrase text, stellar_anchor_height U64, stellar_anchor_hash H32, state enum pending/active/frozen/retired, manifest jsonb. Unique active env, retain domains forever through fixture lifetime and archive at teardown. A frozen active selection is returned as degraded until explicit promotion of a verified replacement, using the latest selected manifest configured for that environment. |
| checkpoint | domain FK, chain evm/stellar, stream text, filter_hash H32, height U64?, height_hash H32?, cursor text?, scanned_through U64?, observed_head U64?, oldest_available U64?, last_success_at UTC?, coverage enum initial/current/stale/gap/conflict, gap_from U64?. PK (domain,chain,stream). Complete frontier height/hash pair transitions together. Cursor marks last absorbed Stellar page position only and is null on EVM; filter identity is immutable per stream. |
| chain_event | domain FK, event_pk generated bigint, chain evm/stellar, height U64, block_hash H32, tx_hash H32, tx_index U32, event_index U32, stellar_event_id text?, contract text, event_type text, canonical bool, finalized bool, payload bytea, payload_sha256 H32, decoded jsonb?, ordered_at UTC, ingested_at UTC. PK (domain,event_pk); unique (domain,chain,block_hash,tx_hash,event_index), unique canonical finalized Stellar ID within domain; check Stellar ID iff Stellar and finalized implies canonical for accepted rows. Event index is EVM logIndex or Stellar proved transaction-local ordinal, never a cursor. Retain competing facts as raw diagnostics rather than overwriting accepted rows. |
| raw_observation | domain FK, chain evm/stellar, stream text, key text, content_hash H32, encoding enum hex/xdr/json, payload bytea, observed_at UTC, reason enum partial/conflict/provider. PK (domain,chain,stream,key,content_hash). Includes partial metadata, retained conflict payloads and READY/domain stage validation evidence identified by stage name and evidence digest. |
| operation | domain FK, kind lock/redeem, nonce U64 >0, units Units, actor text?, beneficiary text?, digest H32?, status enum below, overlays operation_overlay[] default empty, source_id bigint? FK (domain,source_id)→chain_event, version bigint >0, updated_at UTC. PK (domain,kind,nonce). Actor/beneficiary types follow chain direction. Check overlays by comparison with a normalized array of unique sequential enum members (DB immutable normalization function, no nulls). |
| operation_evidence | domain, kind, nonce, event_pk bigint, role enum SOURCE/APPROVAL/MINT/BURN/CANCEL_REQUEST/CANCEL/ACK/REFUND/RELEASE. PK all columns; composite FK to operation and chain_event. SOURCE is finalized Locked or redeem_v1; BURN documents separate corroboration. Validate role/event compatibility before insert. |
| transport_attempt | domain, kind, nonce, leg enum LOCK/CANCEL/ACK/RELEASE, provenance enum EVM_RECEIPT/STELLAR_META/AXELAR_HINT/RPC_HINT, external_id text, outcome enum PENDING/APPROVED/FAILED/CONFIRMED/UNKNOWN, evidence_digest H32, payer text?, native_amount U256?, observed_at UTC. PK (domain,kind,nonce,leg,provenance,external_id,evidence_digest); composite FK to operation. Changes append; hints are never final fees. |
| fee_observation | domain, kind, nonce, leg, chain, category enum network/axelar_payment/axelar_refund, tx_hash H32, ordinal U32, amount U256, event_pk bigint?, raw_sha H32, observed_at UTC. PK (domain,kind,nonce,leg,chain,category,tx_hash,ordinal), composite FK to operation and optional chain_event. Network fee uses ordinal zero; payments/refunds use verified event ordinal. Require transaction metadata/receipt evidence even where no successful business event exists; tie a failed attempt only to its verified matching intent. |
| projection_work | domain FK, kind lock/redeem, nonce U64 >0, generation bigint >0, due_at UTC. PK (domain,kind,nonce). No operation FK because evidence may arrive before units. Worker holds row lock through projection; deletes that generation on commit, otherwise requeues. Quarantine partials until evidence or coverage changes. |
| position_snapshot | domain FK, pool text, actor text, ledger U64, ledger_hash H32, observed_at UTC, reserves jsonb, active_auction jsonb?, health jsonb?, price_as_of UTC?, evidence jsonb. PK (domain,pool,actor,ledger). Account and pool are canonical Stellar addresses. Use [API types](api.md) for reserve/health/auction fields. Within a snapshot, all chain reads share a verified closed ledger fence. Missing coherence yields stale last-known snapshot or unavailable. |

Indexes: chain_event (domain,chain,height,tx_index,event_index) and (domain,chain,tx_hash); operation (domain,updated_at desc,kind desc,nonce desc) and equivalent prefix keys (domain,actor,…) and (domain,beneficiary,…); operation_evidence (domain,event_pk); projection_work (due_at,domain,kind,nonce); position_snapshot PK supports most-recent by reversal. FK deletion is RESTRICT. A stream filter change requires a new stream and overlap verification, within the same domain if manifest scope is unchanged. Decode JSON with explicit schemas using decimal strings. Raw evidence is append-only. Pending UI transactions remain local until attested observations.

## Projection rules

Lifecycle enum: SOURCE_PENDING, DELIVERY_PENDING, DESTINATION_ONLY, MINT_FINAL, CANCEL_REQUESTED, CANCELLED_ACK_PENDING, REFUND_FINAL, RELEASE_FINAL, RECONCILED. Add independently derived overlays in enum order PENDING_GAS, EXECUTION_FAILED, PROVIDER_STALE, RESTORE_REQUIRED, BUDGET_EXHAUSTED, HISTORY_GAP, CONFLICT. SOURCE_PENDING is normally rendered by the hash watcher before any business row exists. An operation row requires verified units; verified destination facts can seed a row, with actor, beneficiary, source and digest unknown until confirmed. Matching evidence may fill nulls. Contradictory non-null facts append diagnostics and add CONFLICT. No fabricated nonce, amount or address.

Finalized source without matching terminal evidence yields DELIVERY_PENDING, or CANCEL_REQUESTED when final request exists. Destination-first evidence yields DESTINATION_ONLY unless source correlation is complete. Matching Minted takes precedence over cancellation request. Cancelled with a correlated lock remains CANCELLED_ACK_PENDING through ACK delivery until source refund is final. REFUND_FINAL requires source refund evidence; RELEASE_FINAL requires validated final release corresponding to a burn. Reconciliation additionally requires original identities/units/bytes, chain peers/authorization, completed coverage, and a causally aligned invariant cut. RECONCILED retains outcome via terminal evidence role. HISTORY_GAP/CONFLICT blocks authoritative reconciliation; retain last terminal lifecycle and show all active diagnostics. No wall-clock refund and no release inferred from a hint. Increment version once for actual visible projection changes (state, overlay, facts, references, fees or supported actions), including newer evidence after a partial. Duplicate inputs do not change version. For aggregate health report L=S+M+R+Q only at a causally closed cut, with no cut status if causal prerequisites or history coverage are missing.

Use a dedicated connection advisory lock scoped by (domain,chain,stream), hashing the full tuple to the lock key. A rare hash collision serializes independent streams. Fetch outside a SQL transaction. In one transaction take checkpoint row lock, compare expected cursor/filter/frontier, insert raw/final records idempotently, upsert dirty generation in canonical key order, then advance coverage only to proven scanned height. Projection transaction claims due rows via SKIP LOCKED, then locks operation rows in primary-key order and rereads all relevant committed facts. Idempotent relation writes, visible version update and deletion of claimed work commit together. A concurrent ingester blocked on the work row inserts/requeues after commit. Never use ID allocation order as evidence of commit order. A lost worker connection rolls back in-flight DB work and releases its lease. Provider-wide coverage/freshness changes enqueue affected unresolved operations and lazily derive current read freshness from checkpoint rows. Retry bounded transient DB errors with jitter, preserving cursor and generation on abort.

## Isolated relayer database

A separate database and role hold only nonsecret oracle observations and submission metadata. PK of oracle_outbox is (stellar_network H32, adapter text, frame U64). Also store source_ledger U32, source_hash H32, raw_bond/raw_usdc PositiveI128, normalized_bond/normalized_tusd PositiveI128, state enum observed/prepared/submitted/confirmed/rejected/unknown, created_at/updated_at UTC, final_ledger U32?, final_hash H32?. One candidate per frame, atomic normalized pair. A differing payload for a known frame triggers drift handling, retaining both observations in the publisher incident journal. oracle_attempt PK (network,adapter,frame,attempt_no U32 >0) FK to outbox, unique (network,tx_hash H32). Other fields: publisher text, sequence U64, expires_at UTC, fee_stroops U64, prepared_at UTC, state enum prepared/submitted/unknown/failed/expired/confirmed. Enforce one outstanding prepared/submitted/unknown row per network/publisher by partial unique index. oracle_writer keyed (network,adapter), stores fence bigint, owner_id text?, lease_until UTC?, paused bool; lock row for takeover, require fencing and an unexpired lease immediately before submission. A fenced worker's previously signed valid envelope remains possible, so the successor quarantines until its outcome or expiry is proved. Signed envelopes remain process-local. After restart use stored hash/sequence/expiry and on-chain state before any replacement. Count prepared attempts conservatively against submission cap; replay of an identical in-memory envelope takes another cap slot. Record each send reservation in oracle_send (network,adapter,frame,attempt_no,send_no U32, reserved_at UTC) with composite PK and FK to oracle_attempt; serialize count/insert under writer row lock. Backup contains no signing material.

## Migration, backup and recovery

Version schema with ordered immutable migrations and one migration role. Separate API read, observer writer, backup and publisher roles. Initial creation order is domains/enums, deployment/checkpoint, facts, operations/evidence, work and snapshots. Outbox migrations are separate. Apply additive changes transactionally; incompatible projection revisions use shadow tables and replay verified raw evidence per domain. Compare samples, operation outcomes and invariant cuts at a common frontier, then switch readers atomically. Failed cutover keeps prior reads with their evidence and labels. Never rewrite source evidence as a rollback.

Retain all pinned deployment manifests, final correlation evidence, ledger anchors, unresolved incidents and terminal facts through the demo lifecycle and frozen-domain archive. Prune only rebuildable stale position snapshots and nonreferenced transient diagnostics after 30 days, and only after covered backup. Back up daily with encrypted private storage and consistent schema/evidence export. Future restoration drill proves backup readability, anchor identity, replay of overlap, queue convergence and unchanged terminal proof before API promotion. Daily backup targets RPO ≤24h for local-only metadata, subject to verified retained RPC/archives for chain replay; missing replay coverage stays a visible gap.

[PostgreSQL 17 numeric coercion](https://www.postgresql.org/docs/17/datatype-numeric.html) · [Locking clause](https://www.postgresql.org/docs/17/sql-select.html) · [Architecture projection baseline and AUD02](../design/e2e-operations.md#operation-status-and-overlays-aud02)

## Entity relationship diagrams
The ERD shows cardinality and actual foreign-key structure. Composite key columns are abbreviated; the exact tables and constraints above govern. Work is domain-scoped but deliberately has no operation FK. Source event and fee event references are optional. The oracle database is physically/credential isolated with no cross-database FK.

```mermaid
erDiagram
  deployment ||--o{ checkpoint : scopes
  deployment ||--o{ chain_event : scopes
  deployment ||--o{ raw_observation : scopes
  deployment ||--o{ operation : scopes
  deployment ||--o{ projection_work : scopes
  deployment ||--o{ position_snapshot : scopes
  chain_event o|--o{ operation : optional_source
  operation ||--o{ operation_evidence : links
  chain_event ||--o{ operation_evidence : supports
  operation ||--o{ transport_attempt : tracks
  operation ||--o{ fee_observation : tracks
  chain_event o|--o{ fee_observation : optional_event
  oracle_outbox ||--o{ oracle_attempt : attempts
  oracle_attempt ||--o{ oracle_send : reserves
  oracle_writer {
    H32 network PK
    text adapter PK
    bigint fence
  }
  deployment {
    H32 domain PK
    H32 manifest_hash UK
  }
  checkpoint {
    H32 domain PK,FK
    text chain PK
    text stream PK
  }
  chain_event {
    H32 domain PK,FK
    bigint event_pk PK
    H32 tx_hash
    U32 event_index
  }
  operation {
    H32 domain PK,FK
    text kind PK
    U64 nonce PK
    Units units
    bigint source_id FK
  }
  operation_evidence {
    H32 domain PK,FK
    text kind PK,FK
    U64 nonce PK,FK
    bigint event_pk PK,FK
    text role PK
  }
  oracle_outbox {
    H32 network PK
    text adapter PK
    U64 frame PK
  }
  oracle_attempt {
    H32 network PK,FK
    text adapter PK,FK
    U64 frame PK,FK
    U32 attempt_no PK
  }
  oracle_send {
    H32 network PK,FK
    text adapter PK,FK
    U64 frame PK,FK
    U32 attempt_no PK,FK
    U32 send_no PK
  }
```

The independent oracle_writer lease is a logical serialization boundary for the writer, not a new FK. The two disconnected database groups share no tables, accounts or credentials.

