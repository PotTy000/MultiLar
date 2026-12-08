# Backend system design (SD2)

One TypeScript workspace and three NestJS composition roots. HTTP uses the standard Express adapter. Observer and oracle relayer use standalone application contexts with separate processes, roles and import graphs. Share pure codecs/ABI fixtures only with the relayer and frontend. Use node-postgres, explicit transactions and bounded pools. Do not add an ORM, Redis, message broker, auth system, custody service, pool executor or new risk engine.

| Module / process | Inputs, outputs and authority |
|---|---|
| Manifest / all | Parse strict versioned manifest and canonical signed-artifact references offline; validate deployment identities, anchors, pinned code and digests against independently configured release data. Expose public subset. Mismatch freezes observer promotion and transaction preparation for that domain. |
| EvmSource / observer | Fetch Sepolia finalized headers/logs/receipts. Persist canonical finalized vault and relevant Gateway/Gas Service facts. Require exact address, topics, block hash, tx success and event identity. Evidence without chain checks is advisory. |
| StellarSource / observer | Poll closed ledgers, event pages and successful transaction metadata. Validate canonical event ID, ordered position, emitter and inSuccessfulContractCall. Match to transaction metadata with tx hash and ledger hash. Read code, balances, storage restoration status and current fixture evidence. |
| AxelarReads / observer | Explorer/SDK observations guide diagnostics; match approvals/delivery to exact configured peer, command, original transaction/log/message ID and payload. Never substitute a Gateway hint for mint, cancellation, refund or release. No transaction sender. |
| Projection / observer | Consume work by SD1 and derive lifecycle plus independent evidence overlays. Correlate LOCK/CANCEL/ACK by original lock, RELEASE by redeem. Record exact deltas on conflicts. Compare chain backing/supply only at a causal cut after verified stream coverage. |
| Positions / observer and HTTP | Observer stores fenced snapshots for configured demo borrowers/lenders/maker plus manifest-bound observed participants, in bounded rounds. HTTP reads the DB and can perform bounded stateless read-only ledger-fenced queries on explicit account cache misses or refresh. HTTP never writes snapshots. Verify pool address, indexes, metadata, pool status, position and on-chain rate/auction/price inputs. Use pinned Blend conversion for accrued debt and protocol health. A missing or failed read yields null or stale, not zero. |
| PublicRead / HTTP | Read-only config, operation/evidence joins, positions, health using the API contract. Use one read snapshot for result and watermark composition, deterministic serialization, short timeouts and no privileged endpoint. Read latest adapter observation independently; never consult publisher outbox. |
| PriceSource + Writer / isolated relayer | Own D05 Mainnet read adapter, Testnet-only writer and isolated outbox. Only component with the publisher key; guardian separate. Fence source reads and publication, enforce valid frame and allowlist, recover serially under bounded policy. See [oracle](oracle.md). |
| Operator tooling / separately authorized | Manually verified setup, keeper, maker, guardian, recovery sponsor and archival/TTL runbooks. Fees bind the correct payer and original immutable payload. No operator writes through PublicRead or Observer. |

## Ingestion and reconciliation

1. On startup check manifest identity, both chain anchors and minimum provider availability. EVM reads established finalized tag. Split a batch starting at 500 blocks on range/size limits down to one block. Verify receipts and exact log identity. If one block still fails, leave coverage pending and use an independently checked provider or verified archive. On suspected finalized divergence cross-check independently, preserve both observations and freeze affected scope on verified conflict.
2. Stellar: establish a target closed ledger and start from last fully scanned + 1 (or anchored beginning). Initial getEvents uses start inclusive and end exclusive. Continuation uses returned cursor alone with the unchanged filter; when cursor pages cross the local target, commit only events through the target, then restart by ledger for the next batch. Mark target scanned only after observing the ordered boundary or draining the filtered response with RPC tip/effective window covering target and successful page semantics. On exact-limit page without boundary, continue paging. Verify header hashes through ledger reads. A short/unavailable page without coverage evidence never completes a scan. Persist cursor with ingested facts and completed height separately. On restart/expired cursor, rewind within retained range with idempotence. A missing prefix beyond retention needs independently verifiable archive/export; until then set gap and keep the actual covered frontier.
3. Ingest in a short DB transaction per chunk. Parse raw facts through strict readers, retain unknown/partial metadata separately, and enqueue affected operations only after sufficient identifiers. Project using SD1 fencing. Attach immutable fee evidence separately by leg, chain and category. Receipt ledger state is independent of Blend shares and fee transfers. For a consistent accounting cut, grow per-chain finalized frontiers until each included effect has its causally required origin and each included chain header is anchored and fully covered, then compute L/S/M/R/Q using finalized facts and matched chain state. A missing dependency holds the aggregate unavailable; refuse to mix sampled heads.
4. Restart never sends an asset transaction. For unknown outcome compare exact hash and chain context. For wrong anchors, pause old domain and keep history. Require explicit verified new identities/domain, fresh start anchors and coverage before promotion. Drain workers on SIGTERM, cancel network calls, finish or rollback the bounded DB transaction, then release connection and lease. On restore compare replay overlap and invariant before serving fresh claims.

EVM poll 30s, Stellar 10s; backoff 2× with jitter up to 60s. Independent streams do not block each other. Alert after 3 repeated failures; mark degraded on observed lag (EVM 24 finalized blocks, Stellar 36 ledgers), Stellar retention margin <1 day, gap/conflict, required TTL below threshold, source-price age 450s, and verified delivery pending 5m. Cancel offer begins at chain timestamp +3600 with fresh independent eligibility checks. Use structured counters by domain/stream and scrub addresses, envelopes, credentials and URLs carrying tokens from logs. Readiness requires schema/role and manifest integrity; liveness may stay up during upstream outage. Serve stale last-known views with coverage flags where possible.

## Position calculation boundary

Use one closed-ledger fence for get_positions, reserve/config/auction and required SEP-40 observations. Stellar RPC has bounded history and does not promise arbitrary historical view execution. For a set of read-only getter simulations use a fetched header before/after and require matching latest ledger for each getter response. Retry twice then use last good snapshot if available. Match semantic position fields to upstream source, never infer shares from transfer events. Report raw b/d shares, accrued debt (repay rounding for UI estimate, exact execution requires simulation), and withdrawable_units only when a bounded exact withdrawal is verified at the observed ledger or no claim exists. Missing condition yields null. A positive API figure still requires fresh local simulation. Keep current adapter quote and protocol health separated; D09 permits every valid normalized frame independent of price movement. Restrict HTTP position cache misses to 1 concurrent fence per (domain,pool,account), bounded total concurrency and rate limits; never start an observer task or accept a browser tx body.

## Trust and operational boundaries

Run API with projection SELECT only, observer with scoped ingest/projection role, relayer with its database role, migration role outside each process. Private DB networking, same-origin HTTPS public routes, structured allowlists and explicit upstream timeouts. Rate-limit by ingress and route, with no frontend custody credentials. Validate configured paths against manifest digests before browser build/runtime readiness. Store no arbitrary provider URLs from clients. Public JSON schema is allowlisted; internal raw diagnostics and connection details stay private. See [deployment](deployment.md) and [acceptance](testing.md).

[Official Nest standalone applications](https://docs.nestjs.com/standalone-applications) · [Stellar getEvents](https://developers.stellar.org/docs/data/apis/rpc/api-reference/methods/getEvents) · [Stellar getTransaction](https://developers.stellar.org/docs/data/apis/rpc/api-reference/methods/getTransaction) · [Ethereum JSON-RPC](https://ethereum.org/en/developers/docs/apis/json-rpc/)

## Backend module architecture

```mermaid
flowchart TB
  UI["Browser"]
  subgraph HTTP["NestJS HTTP process"]
    H["PublicRead controllers / serialization"]
    POS["Positions bounded read-only cache-miss path"]
    H --> POS
  end
  subgraph OBS["NestJS Observer process"]
    E["EvmSource"]
    S["StellarSource"]
    A["AxelarReads"]
    I["Ingest / checkpoint transaction"]
    P["Projection / reconciliation"]
    PS["Positions snapshot writer"]
    E --> I
    S --> I
    A --> I
    I --> P
    S --> PS
  end
  DB[("Observer PostgreSQL")]
  subgraph WR["Isolated NestJS publisher process"]
    Q["PriceSource"]
    W["Writer / fencing / caps"]
    ODB[("Oracle PostgreSQL")]
    Q --> W
    W --> ODB
  end
  RPC["Sepolia / Stellar Testnet RPC"]
  AX["Axelar read endpoints"]
  REF["Mainnet Reflector"]
  AD["Testnet SEP-40 adapter"]
  M["Pinned manifest / pure codecs"]
  UI --> H
  H -->|"SELECT only"| DB
  POS -->|"read-only"| RPC
  E --> RPC
  S --> RPC
  A --> AX
  I --> DB
  P --> DB
  PS --> DB
  Q --> REF
  W -->|"publisher-signed write only"| AD
  M -.-> HTTP
  M -.-> OBS
  M -.-> WR
```

Only the isolated publisher has its scoped signer; operator tooling is separate. No HTTP-to-observer command, writer database access from HTTP, or generic transaction relay.

## Operation state machine

```mermaid
stateDiagram-v2
  [*] --> SOURCE_PENDING: local hash watcher
  [*] --> DESTINATION_ONLY: verified destination first
  [*] --> DELIVERY_PENDING: final source first
  SOURCE_PENDING --> DELIVERY_PENDING: verified source
  DESTINATION_ONLY --> MINT_FINAL: correlate mint and LOCK
  DESTINATION_ONLY --> CANCELLED_ACK_PENDING: correlate terminal cancellation and LOCK
  DESTINATION_ONLY --> REFUND_FINAL: correlate complete refund facts
  DESTINATION_ONLY --> RELEASE_FINAL: correlate release and redeem
  DELIVERY_PENDING --> MINT_FINAL: verified mint
  DELIVERY_PENDING --> CANCEL_REQUESTED: final cancel request
  DELIVERY_PENDING --> CANCELLED_ACK_PENDING: correlated cancelled evidence
  DELIVERY_PENDING --> RELEASE_FINAL: verified release
  CANCEL_REQUESTED --> MINT_FINAL: mint won
  CANCEL_REQUESTED --> CANCELLED_ACK_PENDING: cancellation won
  CANCELLED_ACK_PENDING --> REFUND_FINAL: verified refund
  MINT_FINAL --> RECONCILED: full causal evidence
  REFUND_FINAL --> RECONCILED: full causal evidence
  RELEASE_FINAL --> RECONCILED: full causal evidence
```

This is an evidence-derived projection, not an on-chain state machine or a required arrival order. Backfill may skip intermediate display states. SOURCE_PENDING may exist only locally; DESTINATION_ONLY requires verified units to persist an operation. ACK submission alone leaves CANCELLED_ACK_PENDING unchanged. Independent overlays (PENDING_GAS, EXECUTION_FAILED, PROVIDER_STALE, RESTORE_REQUIRED, BUDGET_EXHAUSTED, HISTORY_GAP, CONFLICT) may coexist at any state; gap/conflict withhold authoritative reconciliation without deleting verified terminal facts. See [projection rules](database.md#projection-rules).

