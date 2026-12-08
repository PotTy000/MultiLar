# Oracle and isolated publisher

The D05 path reads real Mainnet Reflector observations and publishes them through a trusted isolated Testnet adapter for TEST-USTRY/mlUSTRY and TUSD mocks. The publisher attests source data; the adapter checks role, timestamps and arithmetic. Blend consumes the resulting SEP-40 pair and owns lending policy.

Existing [D05 source observations](../design/e2e-credit-fixture.md#price-evidence-and-identity) are reused. Source reads were previously verified in that historical window. This revision adds specification only.

## Components and sources

| Component | Planned location / binding | Responsibility |
|---|---|---|
| PriceSource | apps/oracle-publisher/source | Read both exact source legs, metadata and ledger fence |
| Writer | apps/oracle-publisher/writer | Fenced bounded Testnet publication, no Mainnet signer |
| Outbox | Isolated PostgreSQL | Frame, source evidence, attempt/hash/sequence, lease and send reservations |
| Adapter | product/stellar/oracle | Immutable asset/feed mapping, atomic values, history and guarded publisher |
| Guardian | Separate owner-managed wallet | pause, paused-only rotation and reviewed resume |

| Source field | Exact historical selected reference |
|---|---|
| Mainnet network | Public Global Stellar Network ; September 2015, SHA-256 network ID |
| Bond/USDC feed | CALI2BYU2JE6WVRUFYTS6MSBNEHGJ35P4AVCZYF3B6QOE3QKOB2PLE6M |
| Bond asset key | Asset::Stellar(CBLV4ATSIWU67CFSQU2NVRKINQIKUZ2ODSZBUJTJ43VJVRSBTZYOPNUR) |
| Bond feed base | Asset::Stellar(CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75) |
| USD feed | CAFJZQWSED6YAWZU3GWRTOCNPPCGBN32L7QV43XX5LZLFTK6JLN34DLN |
| USD feed asset/base | Asset::Other(Symbol USDC) / Asset::Other(Symbol USD) |
| Source precision/cadence | Both 14 decimals, 300s frames |
| Observed source expiry | 1801024536 for listed bond instruments; must be reverified before future operation |

Provider identities/code and listed expiry are deployment-bound source requirements, rechecked before publication after drift. The adapter cannot verify Mainnet code or proof. Source metadata mismatch pauses the operator's writer until reviewed; no source rewrite or alternate feed is silently substituted.

## Adapter entry points

Soroban signatures omit Env. ContractError codes come from [smart-contract.md](smart-contract.md#errors). The constructor and audit views refine the approved adapter design without adding any asset authority.

| Function | Returns | Auth | Effect | Errors |
|---|---|---|---|---|
| __constructor(config:OracleConfig) | () | deployer | Bind exact Testnet network/pair/source identities and distinct roles; start paused with no frame | InvalidConfiguration |
| publish(time:u64,source_ledger:u32,source_hash:BytesN<32>,bond_usdc:i128,usdc_usd:i128) | () | current publisher full invocation | Store raw pair, normalized pair and original metadata atomically | Paused, InvalidFrame, NonMonotonicFrame, ArithmeticOverflow |
| pause() | () | guardian | Set paused; repeated pause is no-op | host authorization |
| set_publisher(new:Address) | () | guardian, only while paused | Replace scoped publisher; preserve all frame/replay data | NotPaused, InvalidConfiguration |
| resume() | () | guardian | Clear paused after off-chain reviewed source/signer check; repeated resume is no-op | host authorization |
| config() | OracleConfig | none | Read immutable mapping and current role identity | host/storage |
| latest_observation() | ObservationView | none | Retained audit frame and paused flag, including stale frame | host/storage |
| base() | Asset | none | Other(Symbol USD) | host/storage |
| assets() | Vec<Asset> | none | [Stellar(receipt),Stellar(tusd)] in this order | host/storage |
| decimals(), resolution() | u32 each | none | 14 and 300 | host/storage |
| lastprice(asset:Asset) | Option<PriceData> | none | Latest unpaused fresh valid pair leg | None for unknown/missing/stale/expired-source/paused |
| price(asset:Asset,timestamp:u64) | Option<PriceData> | none | Exact retained accepted frame | None for unknown/unretained/out-of-window/paused |
| prices(asset:Asset,records:u32) | Option<Vec<PriceData>> | none | Up to requested accepted frames, newest first | None for unknown/records 0 or >12/empty/paused |

Initialize paused so setup can verify immutable mapping and roles. Guardian resumes after source review, then publisher writes the first frame. Resume does not require an already-fresh stored frame; until a new valid publication, lastprice remains None. This prevents a pause→stale→cannot-publish deadlock. Invalid/stale on-chain reads remain unavailable after resume and are never relabelled fresh.

## Types

```text
Asset = Stellar(Address) | Other(Symbol)
PriceData = {price:i128,timestamp:u64}
OracleConfig = {
  destination_network:BytesN<32>,source_network:BytesN<32>,
  collateral_asset:Address,tusd_asset:Address,
  bond_feed:Address,bond_asset:Address,bond_quote_asset:Address,
  usd_feed:Address,source_expiry:u64,
  guardian:Address,publisher:Address
}
Frame = {
  time:u64,source_ledger:u32,source_hash:BytesN<32>,
  bond_usdc:i128,usdc_usd:i128,bond_usd:i128,tusd_usd:i128
}
ObservationView = {paused:bool,latest:Option<Frame>}
SourceFrame = {
  network:H32,ledger:U32,ledger_hash:H32,time:U64,
  bond_feed:Address,bond_asset:Asset,bond_base:Asset,
  usd_feed:Address,usd_asset:Asset,usd_base:Asset,
  decimals:U32,resolution:U32,expiry:U64,
  raw_bond_usdc:PositiveI128,raw_usdc_usd:PositiveI128,
  raw_response_digests:[H32],observed_at:UTC
}
PublishIntent = {
  target_network:H32,adapter:Address,publisher:Address,frame:SourceFrame,
  normalized_bond:PositiveI128,normalized_tusd:PositiveI128,
  sequence:U64,fee_ceiling_stroops:U64,
  valid_after:U64,valid_until:U64,unsigned_tx_hash:H32
}
```

OracleConfig excludes an epoch. destination_network must match env ledger network ID; source_network is the configured Mainnet identity, not destination. Test assets, source assets and source contracts are distinct fields. Constructor verifies canonical nonzero pair addresses, no equal collateral/tusd, distinct guardian/publisher and role/address type expectations from manifest. Metadata constants base USD, source USD asset USDC, precision 14/resolution 300 and max-age 600 are fixed for this adapter.

## Storage

| Key | Kind | Value | Lifetime |
|---|---|---|---|
| Config / Paused | Instance | OracleConfig / bool | Immutable mapping; publisher replaceable by paused guardian |
| Latest | Persistent | Option<Frame> | Keep latest timestamp/source ledger even if stale or paused |
| Frame(time) | Persistent | Accepted Frame | Last 12 accepted frames within the 3600s retained window |
| HistoryTimes | Instance | Vec<u64>, ascending, max 12 | Index for bounded historical reads/pruning |

Keep timestamp and source-ledger fences in Latest; history pruning cannot reset them. Prune history only as part of a successful new-frame write, preserving Latest and bounded index. price() returns None for older than now−3600s even if an old record remains physically retained; it never interpolates missing ticks. prices() filters that same window and returns up to N frames newest first. Latest audit view can remain stale indefinitely with explicit paused flag. Restore critical persistent entries before reading; unknown archive state cannot initialize a new Latest.

## Publication algorithm

1. Require publisher authorization on exact invocation and not paused. Verify source ledger>0, configured source expiry not passed and time aligned to 300s.
2. Require time≤destination ledger timestamp≤time+600 using checked arithmetic. Require source_hash nonzero and positive raw legs.
3. If Latest exists, require time strictly greater and source_ledger≥previous source ledger. Exact duplicate, old timestamp or decreasing ledger aborts without change.
4. Compute checked positive i128 product bond_usdc×usdc_usd. Divide by 10^14 rounding down; require resulting bond_usd>0 and representable. Set tusd_usd=usdc_usd.
5. Store Frame/Latest and bounded history atomically, emit oracle_frame_v1. No smoothing, clamps, economic bands, percentage movement rejection or price substitution.
6. Both lastprice calls expose the same original timestamp. A subsequent latest-price read checks paused, source age and configured source expiry; an expired listed source is unavailable even if its last frame is less than 600s old. Blend's broader upstream stale-price guard does not relax the adapter's 600s limit.

At historical frame 1796676900 the raw legs are 108052141694021 and 100032436835950, giving bond_usd=108087190389962 and tusd_usd=100032436835950. One TUSD is valued as one USDC reference unit; it has no USDC backing/redemption claim. The timestamp remains 1796676900; publication time never replaces it.

## Provenance and signing

Read metadata/base/assets/precision/resolution/expiry and both getter results under the same verified Mainnet ledger fence. Record original XDR/results and hashes. Re-read/compare source mapping and pair after any observed drift. A mismatched frame or ledger is discarded and retried; no earlier leg fills a gap.

Publisher authorizes only publish on the manifest-bound Testnet adapter, with exact frame tuple and network-bound XDR. Envelope includes actual source account sequence, fee cap and time bounds at most 60s and no later than original frame expiry. Signature and signed envelopes stay process-local. API/observer use independent adapter readback, not the publisher's claimed confirmation state.

## Writer loop and recording rules

1. Acquire dedicated writer lease and lock its row; increment fencing token on takeover. Verify network/adapter/code/config/guardian/publisher before preparing.
2. Poll source every 30s with one in-flight batch. Validate SourceFrame. If frame is already represented or destination already accepted it, verify readback and avoid replacement.
3. Reserve unique (network,adapter,frame), persist SourceFrame evidence and original normalized candidate. A second different candidate for the same key appends incident metadata and stops that frame.
4. Build unsigned network-bound transaction and deterministic hash. Persist sequence/expiry/fee ceiling, attempt and first send reservation atomically, with one outstanding publisher attempt and all budgets checked.
5. Immediately before signing/sending check the unexpired lease/fence, current role, destination state and source freshness again. Send only if the exact candidate remains valid.
6. Poll hash and latest_observation plus successful contract metadata. Confirm only matching raw legs/time/source ledger/hash/normalized values. Rejected failed effects stay absent; fee evidence is recorded independently.
7. Unknown status retains all reservations. Same still-valid in-memory envelope can be resent only with a new counted send reservation. After restart signed envelope is unavailable; prove original failure or expiry/sequence outcome and check adapter state before preparing another.
8. On lease ownership change quarantine while any prior signed envelope can still settle. Fence alone cannot revoke an existing signature. On-chain strict time/role/monotonicity guards limit duplicate effects; old unknown fees remain reserved.
9. A Testnet reset or manifest/code mismatch freezes old candidate/attempt history. Bind a new adapter/network/domain deployment and fresh evidence; never replay across deployments.

| Situation | Outbox / attempt / action |
|---|---|
| Coherent fresh source, no prior candidate | observed / none → prepare with reserved send slot |
| Prepared envelope and allowed fence/cap | prepared → submitted |
| Hash response uncertain | unknown / unknown; inspect exact hash and adapter, no new intent |
| SUCCESS and exact matched readback | confirmed / confirmed; final ledger/hash and actual fee |
| FAILED or proved expired with no accepted frame | rejected or still eligible candidate / failed or expired; only still-fresh frame can retry |
| Wrong source pair or compromised role | Retain incident, writer paused; guardian review |
| Valid large price movement | Publish normally if integrity/role/time/math checks pass |
| Lost DB connection or stale lease | Stop new signing; retain unknown signed outcomes for recovery |

## Publication flow

```mermaid
sequenceDiagram
  participant S as Reflector source pair
  participant W as Isolated writer
  participant D as Publisher DB
  participant A as Testnet adapter
  participant B as Blend
  W->>S: Exact metadata and lastprice for both legs
  S-->>W: Coherent original frame and ledger fence
  W->>D: Reserve candidate, fenced attempt and send slot
  W->>A: Publisher-signed publish tuple
  W->>A: Verify successful metadata and latest_observation
  alt Exact confirmed readback
    W->>D: Confirm frame and actual fee
  else Unknown or failed
    W->>D: Preserve outcome and reservations
  end
  B->>A: decimals and lastprice for configured asset
  A-->>B: Fresh pair leg or None
```

The adapter's successful local state and later RPC confirmation have separate roles. Source-leg validation occurs in the writer; adapter freshness and publisher authorization do not independently prove Mainnet provenance.

## Events

| Event | Topics | Data |
|---|---|---|
| oracle_frame_v1 | symbol, time:u64 | Frame struct |
| oracle_pause_v1 | symbol | paused:bool, only on change |
| publisher_v1 | symbol | (old:Address,new:Address), only on changed paused rotation |

These events are audit evidence. Inbound caller authorization and exact adapter identity remain required. destination_ledger in API Price comes from proved publication metadata or remains null. Guardian events never imply backing, loan or price authority.

## Operating limits

| Limit | Value / effect |
|---|---|
| Source frame / freshness | 300s / 600s max age; alert 450s |
| Poll / retry | 30s poll, 15/30/60s capped source-read backoff |
| Submissions | At most 12 counted send reservations per UTC hour, including retries |
| Fee caps | ≤1 test XLM/attempt, ≤12/hour, ≤50/day, ≤100/deployment |
| Envelope validity | ≤60s and no later than original source frame expiry |
| In-flight | One per network/publisher, durable unique constraint |
| Roles | Publisher distinct from guardian, bridge setup, pool admin and user roles |
| History | At most 12 original frames, within last 3600s; no fabricated ticks |

Budget is reserved in stroops including the full chain fee ceiling and any required restoration resources once. A fee above cap pauses preparation. This is a future fixture operating ceiling, not current fee evidence or permission to fund a role. Guardian pause/rotation preserves replay fences. On compromise with accepted false values, quarantine fixture and assess impact; if monotonic integrity cannot be restored, use a newly approved deployment binding without retroactive state edits. V6.c and [testing](testing.md#scenario-matrix) define future executable verification.

[SEP-40 pinned source](https://github.com/stellar/stellar-protocol/blob/8b1533dd56e35ba1d2504c4a778bbae62eddf621/ecosystem/sep-0040.md) · [Approved D05 adapter](../design/e2e-credit-fixture.md#exact-testnet-adapter-design)
