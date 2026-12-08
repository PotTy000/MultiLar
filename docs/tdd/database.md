# Database and storage

The chains own balances, issuance, custody, loan positions and terminal settlement. PostgreSQL stores replayable evidence and derived views. The isolated oracle publisher uses a separate database and credentials. All schemas below are design notation; no migration has been executed.

## Storage boundaries

| Store | Written by | Read by | Purpose / retention |
|---|---|---|---|
| Observer deployment/checkpoint/raw facts | Manifest loader and observer SQL role | Observer and public SELECT role | Immutable binding and covered evidence; keep through deployment archive |
| Observer operation/evidence/work/fees | Ingest and projection transactions | Projection and read API | Rebuildable projections plus retained proof; preserve final facts and unresolved work |
| Position snapshots | Observer only | Read API | Bounded watched accounts; prune stale nonreferenced snapshots after 30 days and verified backup |
| Oracle database | Dedicated publisher role | Publisher only | Durable candidate, attempts, fences and fee reservations; keep until verified teardown archive |
| Browser attempt storage | Connected client | Same browser/account | Pending hash/intent watch, no envelopes or keys; finalized watches removable after 7 days |

Frozen domain history remains addressable. API never writes either database. Operator journal and recovery sponsor budget records remain separate from the read-only observer.

## Conventions and domains

Use PostgreSQL 17, UTC timestamptz(3), deterministic C collation on canonical text keys and parameterized SQL. Nonnullable is the default in tables below; nullable is explicitly marked. SQL numeric domains are unconstrained numeric plus integral/range checks, so fractional values are rejected before rounding. API canonical decimal text validation occurs before binding. PostgreSQL int8/numeric are read as strings and converted only to BigInt.

```sql
CREATE DOMAIN h32 AS bytea
  CHECK (octet_length(VALUE) = 32);
CREATE DOMAIN u64 AS numeric
  CHECK (VALUE BETWEEN 0 AND 18446744073709551615
         AND VALUE = trunc(VALUE));
CREATE DOMAIN u32 AS numeric
  CHECK (VALUE BETWEEN 0 AND 4294967295 AND VALUE = trunc(VALUE));
CREATE DOMAIN u256 AS numeric
  CHECK (VALUE BETWEEN 0 AND
    115792089237316195423570985008687907853269984665640564039457584007913129639935
    AND VALUE = trunc(VALUE));
CREATE DOMAIN positive_i128 AS numeric
  CHECK (VALUE BETWEEN 1 AND
    170141183460469231731687303715884105727 AND VALUE = trunc(VALUE));
CREATE DOMAIN receipt_units AS numeric
  CHECK (VALUE BETWEEN 1 AND 1000000000000 AND VALUE = trunc(VALUE));
```

The domains permit SQL NULL where a column explicitly allows it. Bounds exclude NaN/infinity. U64 must be positive for business nonces. EVM address text is 0x plus 40 lowercase hex, Stellar text is CRC-validated canonical G/C StrKey, and JSON hashes are lowercase 64 hex decoded to h32. Store all hashes as exact bytes, never rounded numbers. No standalone epoch or UUID is added to bridge identity.

## Observer schema

### deployment

| Column | Type | Constraint / meaning |
|---|---|---|
| domain | h32 | PK, immutable wire domain |
| env | text C | Isolated fixture environment name |
| manifest_hash | h32 | UNIQUE, exact immutable manifest attachment |
| evm_chain | integer | CHECK =11155111 |
| evm_anchor_height / evm_anchor_hash | u64 / h32 | Verified source anchor |
| stellar_passphrase | text | Exact network passphrase |
| stellar_anchor_height / stellar_anchor_hash | u32 / h32 | Verified target anchor |
| state | deployment_state | pending, active, frozen, retired |
| manifest | jsonb | Strict version-1 public deployment schema from deployment.md |

Partial UNIQUE(env) WHERE state='active'. Default config selection is independently configured by (env,selected_domain,manifest_hash); if that selected row is frozen, return frozen history/health rather than silently selecting another deployment. Promote a verified pending row to active in a DB transaction while freezing/retiring the old active row, then roll out the matching independently configured selection/digest to services and browser release. Any intermediate root/row mismatch returns frozen/unavailable readiness; services must not silently switch domains. Pending user attempts keep their old root and domain. Referenced manifests, facts and anchors never mutate. Old in-flight browser intents keep their original domain.

### checkpoint

| Column | Type | Constraint / meaning |
|---|---|---|
| domain | h32 | FK deployment |
| chain / stream | chain_name / text C | chain_name is evm or stellar; named fixed filter stream |
| filter_hash | h32 | Hash of canonical filter; immutable per stream |
| height / height_hash | u64 nullable / h32 nullable | Fully covered frontier, both null or present |
| scanned_through | u64 nullable | Equal to height; distinct from last event cursor |
| cursor | text nullable | Stellar paging token after absorbed page; EVM must be null |
| observed_head | u64 nullable | Latest verified provider tip/finalized target |
| oldest_available | u64 nullable | Effective source retention lower bound |
| last_success_at | timestamptz(3) nullable | Last successful evidence read |
| coverage | coverage_state | initial,current,stale,gap,conflict |
| gap_from | u64 nullable | First unresolved height when coverage is gap |

PK(domain,chain,stream). Require frontier pair and scanned_through all null or height=scanned_through, and Stellar heights within u32. When coverage='gap', gap_from is present. Stream lease key hashes full domain/chain/stream; collisions serialize unrelated streams safely. Provider-wide status updates affect public freshness without rewriting finalized event facts.

### chain_event

| Column | Type | Constraint / meaning |
|---|---|---|
| domain / event_pk | h32 / bigint identity | Composite PK |
| chain / height / block_hash | chain_name / u64 / h32 | Anchor-checked source block or Stellar closed ledger |
| tx_hash / tx_index / event_index | h32 / u32 / u32 | EVM transactionIndex/logIndex; Stellar tx index and transaction-local contract event ordinal |
| stellar_event_id | text nullable | Present iff chain=stellar, exact canonical ID |
| contract / event_type | text C / text C | Manifest-bound emitter and typed event name |
| canonical / finalized | boolean / boolean | finalized implies canonical for accepted evidence |
| payload / payload_sha256 | bytea / h32 | Raw event/XDR envelope bytes and SHA-256 |
| decoded | jsonb nullable | Strict decoded event shape, null until decoder recognizes it |
| ordered_at / ingested_at | timestamptz(3) / timestamptz(3) | Chain close timestamp / ingestion time |

FK domain→deployment. UNIQUE(domain,chain,block_hash,tx_hash,event_index). Partial UNIQUE(domain,stellar_event_id) WHERE chain='stellar' AND canonical AND finalized. Index(domain,chain,height,tx_index,event_index); index(domain,chain,tx_hash). A competing finalized payload at the same identity is retained in raw_observation and raises CONFLICT; never overwrite the original.

Payload bytes are verified against payload_sha256 by the ingest boundary; stored decoded JSON is validated against the pinned ABI decoder. It contains exact event fields and integer strings. It cannot establish missing invocation bytes or gateway approval by itself.

### raw_observation

| Column | Type | Meaning |
|---|---|---|
| domain / chain / stream | h32 / chain_name / text C | Scoped FK domain→deployment |
| key / content_hash | text C / h32 | Provider message/tx/stage lookup key and bytes digest |
| encoding / payload | raw_encoding / bytea | hex,xdr,json plus source bytes |
| observed_at | timestamptz(3) | Observation time |
| reason | raw_reason | partial,conflict,provider |

PK(domain,chain,stream,key,content_hash). Append-only. Retain incomplete tx metadata, conflict alternatives, raw fee receipt proof and validated domain-stage evidence. READY is domain-level evidence, with key prefix ready:, never a business operation. A raw JSON document is canonical UTF8 bytes with a recorded content hash; its schema must be interpreted by the named stream decoder.

### operation and operation_evidence

```sql
CREATE TABLE operation (
  domain h32 NOT NULL REFERENCES deployment(domain),
  kind text COLLATE "C" NOT NULL CHECK (kind IN ('lock','redeem')),
  nonce u64 NOT NULL CHECK (nonce > 0),
  units receipt_units NOT NULL,
  actor text COLLATE "C",
  beneficiary text COLLATE "C",
  digest h32,
  status operation_state NOT NULL CHECK (status <> 'SOURCE_PENDING'),
  overlays operation_overlay[] NOT NULL DEFAULT '{}',
  source_id bigint,
  version bigint NOT NULL CHECK (version > 0),
  updated_at timestamptz(3) NOT NULL,
  PRIMARY KEY (domain,kind,nonce),
  FOREIGN KEY (domain,source_id) REFERENCES chain_event(domain,event_pk),
  CHECK (canonical_overlays(overlays) IS NOT NULL
         AND overlays = canonical_overlays(overlays))
);
CREATE TABLE operation_evidence (
  domain h32 NOT NULL,
  kind text COLLATE "C" NOT NULL,
  nonce u64 NOT NULL,
  event_pk bigint NOT NULL,
  role evidence_role NOT NULL,
  PRIMARY KEY (domain,kind,nonce,event_pk,role),
  FOREIGN KEY (domain,kind,nonce) REFERENCES operation(domain,kind,nonce),
  FOREIGN KEY (domain,event_pk) REFERENCES chain_event(domain,event_pk)
);
```

operation_state enum order is SOURCE_PENDING, DELIVERY_PENDING, DESTINATION_ONLY, MINT_FINAL, CANCEL_REQUESTED, CANCELLED_ACK_PENDING, REFUND_FINAL, RELEASE_FINAL, RECONCILED. SOURCE_PENDING belongs to the browser watcher and is never persisted before verified business units exist. Existing final facts retain their terminal lifecycle under stale/gap/conflict diagnostics.

operation_overlay enum order is PENDING_GAS, EXECUTION_FAILED, PROVIDER_STALE, RESTORE_REQUIRED, BUDGET_EXHAUSTED, HISTORY_GAP, CONFLICT. canonical_overlays is a proposed immutable SQL normalization function returning exactly the enum-ordered distinct nonnull members. It is strict for invalid arrays: null array/elements, duplicate or unsorted members make the CHECK fail, including empty versus null dimensional cases. Define it to return SQL NULL only for invalid input and combine with explicit CHECK(canonical_overlays(overlays) IS NOT NULL). The normalized result is compared for equality. No null elements or duplicate overlays survive.

evidence_role is SOURCE, APPROVAL, MINT, BURN, CANCEL_REQUEST, CANCEL, ACK, REFUND, RELEASE. Lock SOURCE=Locked; redeem SOURCE=redeem_v1. BURN is separate receipt corroboration. Source IDs and evidence references must belong to same domain. Enforce compatible kind/role/event combination in projection validation. Actor and beneficiary remain null until known; lock actor is source depositor, beneficiary is original Stellar mint recipient. Redeem actor is Stellar holder, beneficiary is signed EVM address. Fill nulls from verified matching facts only; conflicting nonnull values raise CONFLICT.

Indexes: operation(domain,updated_at DESC,kind DESC,nonce DESC), and identical trailing tuple after prefix (domain,actor) and (domain,beneficiary). operation_evidence(domain,event_pk). All FKs use ON DELETE RESTRICT.

### transport_attempt

| Column | Type | Meaning |
|---|---|---|
| domain / kind / nonce | operation key | Composite FK |
| leg | bridge_leg | LOCK,CANCEL,ACK,RELEASE |
| provenance | transport_provenance | EVM_RECEIPT,STELLAR_META,AXELAR_HINT,RPC_HINT |
| external_id / evidence_digest | text C / h32 | Exact original message/command ID and immutable observation |
| outcome | transport_outcome | PENDING,APPROVED,FAILED,CONFIRMED,UNKNOWN |
| payer / native_amount | text nullable / u256 nullable | Known observed payer/payment only |
| observed_at | timestamptz(3) | Observation time |

PK(domain,kind,nonce,leg,provenance,external_id,evidence_digest). Repeated observation is idempotent; changed outcome appends a new digest. LOCK/CANCEL/ACK require kind=lock, RELEASE requires kind=redeem. Transport approval is diagnostic until linked to verified gateway transaction evidence.

### fee_observation

| Column | Type | Meaning |
|---|---|---|
| domain / kind / nonce / leg | operation key / bridge_leg | FK operation; kind/leg compatibility as transport_attempt |
| chain / category | chain_name / fee_category | network,axelar_payment,axelar_refund |
| tx_hash / ordinal | h32 / u32 | Network fee ordinal=0; payment/refund event ordinal otherwise |
| amount | u256 | Actual charged/refunded native units |
| event_pk | bigint nullable | Same-domain chain_event FK where business/event proof exists |
| raw_sha | h32 | Raw receipt/metadata observation hash |
| observed_at | timestamptz(3) | Observation time |

PK(domain,kind,nonce,leg,chain,category,tx_hash,ordinal). Require raw_sha to resolve to preserved raw_observation.content_hash under domain+chain and key tx:tx_hash or event:tx_hash:ordinal during projection validation. A failed tx has no successful business event but can still have fee evidence tied to its verified original intent. Pre-source attempts without a business nonce stay raw and in the browser.

The canonical payment identity is (domain,chain,category,tx_hash,ordinal). All rows sharing this identity must have the same amount/raw proof. Acquire transaction-scoped advisory locks for all fee payment identities in sorted order before locking operation rows and checking/inserting associations; a mismatch is CONFLICT. Add index(domain,chain,category,tx_hash,ordinal) for canonical payment lookup. One batch transaction fee may appear under multiple affected operations for display. Each API fee is labelled whole_transaction. Domain/global totals dedupe by payment identity, never sum operation rows. Collateral, network fee, Axelar payment and observed Axelar refund remain separate.

### projection_work

| Column | Type | Meaning |
|---|---|---|
| domain / kind / nonce | business key | Domain FK; no operation FK, so destination-first work may exist before known units |
| generation | bigint >0 | Incremented by each relevant ingest change |
| due_at | timestamptz(3) | Retry schedule; immediate when new evidence arrives |

PK(domain,kind,nonce). Index(due_at,domain,kind,nonce). A projector claims and holds the work-row lock through completion, rereads all committed facts, updates one operation and deletes only the claimed generation. Concurrent ingest waits on that row and requeues after commit. Partial or temporarily unavailable correlation retries at 15,30,60 seconds, then 5 minutes with exponential cap; a new relevant event sets due_at=now. This avoids busy loops and lost generation updates.

### position_snapshot

| Column | Type | Meaning |
|---|---|---|
| domain / pool / actor / ledger | h32 / text C / text C / u32 | Composite PK; FK domain |
| ledger_hash / observed_at | h32 / timestamptz(3) | Verified coherent closed-ledger fence |
| reserves | jsonb | Array of ReserveView in api.md, exact schema |
| active_auction / health | jsonb nullable / jsonb nullable | AuctionView / HealthView |
| price_as_of | timestamptz(3) nullable | Original common source frame if known |
| evidence | jsonb | SnapshotEvidence defined below |

```text
GorC = canonical CRC-checked G/C Address
SnapshotEvidence {
  getter_calls: [{contract:GorC, function:string, arguments_xdr:base64,
    result_xdr:base64, latest_ledger:U32, result_sha256:H32}],
  config_digest:H32,
  pool_status:U32,
  reserve_rates:[{asset:GorC,index:U32,b_rate:U256,d_rate:U256,last_time:U64}],
  price_source:Frame|null,
  derivation_version:"blend-c19abee5-v1"
}
```

Each getter must share snapshot ledger and matching header before/after. All reserve IDs/indexes are manifest bound. Failed read does not create an empty zero position. A stale last-known snapshot retains its original ledger and evidence; API snapshot_stale is derived at read time. Current debt/health conversion is specified in [backend.md](backend.md#position-read-model).

## Access operations

| Proposed operation | Inputs | Transaction / output |
|---|---|---|
| loadDeployment | env or explicit domain | SELECT exact selected row + immutable manifest, or NOT_FOUND |
| ingestRange | expected checkpoint, verified ordered facts and upper bound | Lock checkpoint, idempotent insert facts/raw, enqueue dirty keys, advance only complete range, COMMIT |
| projectOperation | work key/generation | Lock work and operation; validate relation/fee proofs; derive state/overlays/version; delete claimed work or defer |
| getOperation | domain,kind,nonce | One read-only repeatable-read transaction with evidence/fees/watermarks |
| listOperations | filters, keyset cursor, limit≤50 | Same read snapshot; strict descending tuple and limit+1 |
| readPosition | domain,pool,actor | Most recent stored valid snapshot, or bounded read-only RPC fallback in HTTP |
| collectHealth | domain | Read checkpoints, selected manifest and current independent adapter reads |

## Projection and transactions

1. Worker acquires dedicated-session advisory lock for stream, fetches RPC outside DB transaction and validates hashes/ABI.
2. Ingest transaction locks checkpoint, verifies expected filter/frontier/cursor and upserts exact facts. Insert immutable conflicts into raw evidence; do not overwrite valid facts. Upsert dirty keys in deterministic (domain,kind,nonce) order.
3. Advance frontier only after complete scan proof, including empty ranges. Store cursor independently. Rollback preserves old frontier and work on any failure.
4. Project in short READ COMMITTED transaction, claim due work via FOR UPDATE SKIP LOCKED and then operation rows in primary-key order. All projection writers use work rows→sorted fee-identity advisory locks→operation rows lock order; ingesters never hold fee/operation locks.
5. Insert evidence idempotently, preserve unknowns, compute complete normalized overlay set independently, and increment visible version only when facts/state/overlay/evidence/fee references change. Always update timestamp with a monotonic millisecond value for that row. Dynamic freshness/actions are derived at read time and do not themselves imply a stored version change; API states this distinction.
6. Unknown units remain raw. Destination-first known units seed DESTINATION_ONLY. Late source correlation fills only matching fields. Successful facts determine lifecycle, while HISTORY_GAP/CONFLICT suppress authoritative reconciliation without deleting known terminal effects.
7. Only exact fully correlated lock+mint, lock+cancel+ACK+refund or redeem+release with required verified coverage and causal accounting cut becomes RECONCILED. Retain terminal outcome from evidence roles. Original controller/gateway payload is required to validate business digest.
8. Lost connection releases lease and rolls back. Retry transient SQL serialization/deadlock errors up to 3 with fresh reads and jitter; then leave scheduled work and alert. History/finality conflicts preserve evidence and freeze affected view. No SQL action moves assets.

Global L/S/M/R/Q accounting uses a causally consistent cut, not event row ID ordering. See [backend reconciliation](backend.md#reconciliation-and-accounting).

## Isolated oracle database

No FK or query crosses to the observer database. Use same integer/hash domains, independent schema migration, and preserve candidate metadata without signed envelopes.

| Relation | Columns and constraints |
|---|---|
| oracle_outbox | network:h32, adapter:text, frame:u64 PK; source_ledger:u32>0, source_hash:h32, raw_bond/raw_usdc/normalized_bond/normalized_tusd:positive_i128; state:observed/prepared/submitted/confirmed/rejected/unknown; created_at/updated_at:UTC; final_ledger:u32 nullable, final_hash:h32 nullable; observations:jsonb array of raw source proof references and drift incidents. Equal frame cannot be overwritten by another pair. |
| oracle_attempt | network,adapter,frame,attempt_no:u32>0 composite PK/FK outbox; publisher:text, sequence:u64, tx_hash:h32, expires_at:UTC, fee_stroops:u64, prepared_at:UTC; state:prepared/submitted/unknown/failed/expired/confirmed. UNIQUE(network,tx_hash). Partial UNIQUE(network,publisher) WHERE state IN ('prepared','submitted','unknown'). |
| oracle_writer | network,adapter PK; fence:bigint>0, owner_id:text nullable, lease_until:UTC nullable, paused:boolean. Owner/lease are both present or null. Advisory + row lock coordinate attempts and budget. No secret in owner_id. |
| oracle_send | network,adapter,frame,attempt_no,send_no:u32>0 composite PK/FK attempt; reserved_at:UTC, reserved_fee:u64, actual_fee:u64 nullable, outcome:reserved/submitted/unknown/failed/confirmed. This is the counted send slot and ceiling reservation. |

Preparing an attempt reserves send_no=1 atomically under the writer-row lock. Each actual resend reserves another slot; a prepared but unsent reservation counts conservatively until a known never-sent state is proved. One UTC-hour max 12 slots and total reserved/confirmed ceilings ≤12 XLM; day≤50 XLM and deployment≤100 XLM; each slot≤1 XLM. Pending unknown fee ceilings stay reserved. No double count between oracle_attempt and oracle_send. Store all raw proof references needed to audit the pair in observations. A changed source/known frame is an incident, not a candidate overwrite.

## Migration, retention and recovery

Migration design order is domains/enums and canonical_overlays, deployment/checkpoint, raw/final facts, operation/evidence/transport/fees/work, snapshots. Oracle DB migrates independently. Separate migration, observer-write, API-read, backup and publisher roles. SQL snippets are a schema specification, not a migration artifact.

Use transactional additive changes. A breaking projection revision builds shadow projections from the same retained domain facts, catches up to verified common frontiers, compares outcomes, overlays, fees and accounting, then atomically switches API read version. Rollback preserves original evidence. Record schema revision in the release manifest and refuse incompatible service startup.

Keep manifests, chain anchors, raw proof referenced by final effects/fees, terminal facts and unresolved gaps until verified deployment archive. Prune only nonreferenced transient diagnostics/stale snapshots older than 30 days after covered backup; never prune an unresolved candidate or replay evidence. Daily encrypted backup plus raw-evidence export targets local metadata RPO≤24h, dependent on retained source history for replay. Future restoration drill verifies identity, schema, evidence hashes, overlap re-ingest, queue convergence, exact terminal outcomes and accounting before read promotion. Missing source history remains a visible gap until verified archive backfill.

## Entity relationship diagrams

```mermaid
erDiagram
  deployment ||--o{ checkpoint : scopes
  deployment ||--o{ chain_event : scopes
  deployment ||--o{ raw_observation : scopes
  deployment ||--o{ operation : scopes
  deployment ||--o{ projection_work : scopes
  deployment ||--o{ position_snapshot : scopes
  operation ||--o{ operation_evidence : links
  chain_event ||--o{ operation_evidence : proves
  chain_event o|--o{ operation : source
  operation ||--o{ transport_attempt : observes
  operation ||--o{ fee_observation : associates
  chain_event o|--o{ fee_observation : optional_event
```

```mermaid
erDiagram
  oracle_outbox ||--o{ oracle_attempt : attempts
  oracle_attempt ||--o{ oracle_send : reserves
  oracle_writer {
    bytea network PK
    text adapter PK
    bigint fence
    timestamptz lease_until
  }
```

oracle_writer scope is logically checked during publication; there is no FK to the externally supplied adapter contract. Observer and oracle diagrams show separate databases.

[PostgreSQL 17 domains](https://www.postgresql.org/docs/17/domains.html) · [Exact numeric and coercion](https://www.postgresql.org/docs/17/datatype-numeric.html) · [Locking clause](https://www.postgresql.org/docs/17/sql-select.html)
