# Public read API

The NestJS read API serves JSON UTF-8 under /v1. User transactions are prepared and signed in the browser using exact chain interfaces. Public reads expose chain-derived state, with provenance and coverage.

## Conventions

- Methods are GET. Request bodies are empty. Unsupported methods return 405 with Allow: GET. Unknown route returns 404.
- All chain quantities, nonces, heights, indexes, decimals and versions are canonical decimal strings checked against their source type. Query limit is an integer decimal string 1..50. No exponent, leading sign/zeros, spaces or fractional raw units.
- Domain/H32 is exactly 64 lowercase hex without 0x; EVM addresses include 0x and 40 lowercase hex; Stellar G/C StrKeys are CRC-validated. Display checksum is a client formatting choice.
- Operation ID is domain:lock:nonce or domain:redeem:nonce, positive u64 nonce. A wallet hash watcher has no fabricated business ID.
- RFC3339 UTC timestamps use milliseconds. Preserve original source time in source_frame/price_timestamp. Array order and nullability below are normative.
- Reject duplicate/unknown query keys, malformed percent encoding and invalid cursor schemas. No account authentication or write endpoint. Same-origin HTTPS, no-store public responses.
- Every response includes domain and as_of where the route schema specifies them. Errors may have null domain/as_of if unavailable.

All examples are complete illustrative response shapes for a fictional deployment. Example address encodings are documentation-only, not configured accounts/contracts or evidence of deployment. ABI digests and block/tx hashes are representative values. Mathematical price/health values reuse the historical source sample, labelled independently from future live behavior.

## Shared types

```text
Watermark = {height:U64|null, hash:H32|null, observed_at:UTC|null,
  coverage:"initial"|"current"|"stale"|"gap"|"conflict"}
AsOf = {evm:Watermark, stellar:Watermark, observed_at:UTC}
Evidence = {chain:"evm"|"stellar",height:U64,tx_hash:H32,
  event_index:U32,event_type:string,canonical:boolean,finalized:boolean}
Fee = {chain:"evm"|"stellar",leg:"LOCK"|"CANCEL"|"ACK"|"RELEASE",
  unit:"wei"|"stroop",category:"network"|"axelar_payment"|"axelar_refund",
  actual:U256|null,scope:"whole_transaction",payment_id:string|null,
  evidence:Evidence|null}
ReserveView = {asset:StellarContract,index:U32,decimals:U32,
  collateral_shares:U256,supply_shares:U256,debt_shares:U256,
  accrued_debt:U256|null,withdrawable_units:U256|null}
AuctionView = {bid:[{asset:StellarContract,units:U256}],
  lot:[{asset:StellarContract,units:U256}],start_ledger:U32}
HealthView = {effective_collateral:U256,effective_liability:U256,
  base_decimals:U32,ratio_7:U256|null}
Price = {deployment:H32,state:"fresh"|"stale"|"unavailable"|"paused",
  trust:"trusted_testnet_publisher",source_ledger:U32|null,
  source_frame:UTC|null,source_hash:H32|null,destination_ledger:U32|null,
  raw_bond_usdc:PositiveI128|null,raw_usdc_usd:PositiveI128|null,
  normalized_bond_usd:PositiveI128|null,normalized_tusd_usd:PositiveI128|null,
  decimals:U32}
Operation = {id:string,domain:H32,kind:"lock"|"redeem",nonce:U64,
  units:Units,actor:Address|null,beneficiary:Address|null,digest:H32|null,
  state:OperationState,overlays:[OperationOverlay],source:Evidence|null,
  destination:[Evidence],terminal_role:"MINT"|"REFUND"|"RELEASE"|null,
  fees:[Fee],update_version:positive-integer-string,
  reconciliation_current:boolean,as_of:AsOf,supported_actions:[Action]}
```

OperationState and OperationOverlay use exact enum sets in [database.md](database.md#operation-and-operation_evidence). Overlays are unique in enum order. SOURCE_PENDING is client-only. Destination facts are ordered by (chain,height,tx_hash,event_index). Fees are ordered by (chain,leg,category,payment_id), with null last. Fee unit matches chain. Unknown amount/evidence/payment ID remains null. Payment ID is chain:category:tx_hash:ordinal, scoped by response domain. Fees under different operations may describe the same whole transaction; aggregate once per payment ID/domain.

update_version is the stored projection revision. Freshness, current coverage and advisory actions may change without a projection write; compare the whole response including as_of. State RECONCILED records accepted correlation; reconciliation_current is true only if its required current coverage/accounting checks still hold. If HISTORY_GAP/CONFLICT invalidates current authority, preserve proven terminal facts, set reconciliation_current=false and display diagnostics. A stale RPC response alone cannot erase a previously final effect.

Health values are USD base raw units with base_decimals=14 for the configured oracle. ratio_7=floor(effective_collateral×10^7/effective_liability); null on zero liability. The entire health object is null when source inputs are unavailable. Auction amounts for user liquidation are b/d position shares. Never use them directly as redemption units.

withdrawable_units is the full currently held collateral converted to underlying only for a debt-free, auction-free position with all configured read guards satisfied; zero for no collateral; null for debt, active auction or incomplete guards. It is a display estimate and always requires exact live withdrawal simulation. supply_shares is the independent noncollateral lending supply. Fields can change with rate accrual.

Action order is refresh,preflight_top_up,preflight_execute,preflight_cancel,preflight_ack,preflight_redeem, with unique entries. They are advice, not authorization. Relevant stale/gap/conflict scopes permit refresh only. Direct independently valid exits may still be available through live chain preflight.

## GET /v1/config

Return the independently selected deployment or explicitly requested frozen/history deployment.

Request (no body)
```http
GET /v1/config
```

Optional query domain must be canonical H32. Unknown domain returns NOT_FOUND. Server selection must match its configured manifest digest. Every contract field is required and bound to that domain.

Success 200

```json
{
  "domain": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "manifest_digest": "abababababababababababababababababababababababababababababababab",
  "evm_chain_id": "11155111",
  "stellar_passphrase": "Test SDF Network ; September 2015",
  "contracts": {
    "vault": "0x1111111111111111111111111111111111111111",
    "source_token": "0x2222222222222222222222222222222222222222",
    "evm_gateway": "0x3333333333333333333333333333333333333333",
    "evm_gas_service": "0x4444444444444444444444444444444444444444",
    "controller": "CAAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQC526",
    "receipt": "CABAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAFNSZ",
    "stellar_gateway": "CABQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGCK3",
    "stellar_gas_service": "CACAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAINCW",
    "xlm_sac": "CACQKBIFAUCQKBIFAUCQKBIFAUCQKBIFAUCQKBIFAUCQKBIFAUCQLC2U",
    "pool": "CADAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMSST",
    "oracle": "CADQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQOBYHA4DQP5KR",
    "tusd": "CAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQMCJ"
  },
  "abi_digests": {
    "vault": "a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0a0",
    "controller": "a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1a1",
    "receipt": "a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2a2",
    "pool": "a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3a3",
    "oracle": "a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4a4"
  },
  "reserves": [
    {
      "index": "0",
      "asset": "CABAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAFNSZ",
      "decimals": "7"
    },
    {
      "index": "1",
      "asset": "CAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQMCJ",
      "decimals": "7"
    }
  ],
  "precision": {
    "source": "18",
    "receipt": "7",
    "tusd": "7",
    "oracle": "14"
  },
  "flags": {
    "bridge_ready": true,
    "credit_ready": true,
    "liquidation_demo": false
  },
  "scope": "testnet_fixture",
  "as_of": {
    "evm": {
      "height": "1000",
      "hash": "0101010101010101010101010101010101010101010101010101010101010101",
      "observed_at": "2026-12-07T20:56:00.000Z",
      "coverage": "current"
    },
    "stellar": {
      "height": "2000",
      "hash": "0202020202020202020202020202020202020202020202020202020202020202",
      "observed_at": "2026-12-07T20:56:00.000Z",
      "coverage": "current"
    },
    "observed_at": "2026-12-07T20:56:01.000Z"
  }
}
```

Static identities, abi_digests, reserve indexes/scales and scope come from deployment.manifest. bridge_ready requires verified C3. credit_ready requires C3/F6, actual expected pool/reserve state, fresh unpaused price pair and current available liquidity, with upstream action-specific validation still required. Frozen or incomplete deployment returns false readiness flags. Immutable metadata is cached internally by domain/manifest digest; mixed public response remains no-store.

Errors are 400 INVALID_INPUT, 404 NOT_FOUND, 409 WRONG_DEPLOYMENT, 503 UPSTREAM_UNAVAILABLE, 429 RATE_LIMITED and common method/internal errors.

## GET /v1/operations/{id}

Return one observed LOCK or REDEEM, its original/matching evidence and diagnostic state.

Request
```http
GET /v1/operations/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa:lock:7
```

Validate path operation ID and explicit domain inside it. No query keys allowed. Require exact known deployment; a missing observation is not proof of transaction failure.

Success 200

```json
{
  "id": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa:lock:7",
  "domain": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "kind": "lock",
  "nonce": "7",
  "units": "1000000000",
  "actor": "0x5555555555555555555555555555555555555555",
  "beneficiary": "GAEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSH7S",
  "digest": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "state": "RECONCILED",
  "overlays": [],
  "source": {
    "chain": "evm",
    "height": "999",
    "tx_hash": "0303030303030303030303030303030303030303030303030303030303030303",
    "event_index": "0",
    "event_type": "Locked",
    "canonical": true,
    "finalized": true
  },
  "destination": [
    {
      "chain": "stellar",
      "height": "1999",
      "tx_hash": "0404040404040404040404040404040404040404040404040404040404040404",
      "event_index": "0",
      "event_type": "mint_v1",
      "canonical": true,
      "finalized": true
    }
  ],
  "terminal_role": "MINT",
  "fees": [
    {
      "chain": "evm",
      "leg": "LOCK",
      "unit": "wei",
      "category": "network",
      "actual": "210000000000000",
      "scope": "whole_transaction",
      "payment_id": "evm:network:0303030303030303030303030303030303030303030303030303030303030303:0",
      "evidence": {
        "chain": "evm",
        "height": "999",
        "tx_hash": "0303030303030303030303030303030303030303030303030303030303030303",
        "event_index": "0",
        "event_type": "Locked",
        "canonical": true,
        "finalized": true
      }
    }
  ],
  "update_version": "3",
  "reconciliation_current": true,
  "as_of": {
    "evm": {
      "height": "1000",
      "hash": "0101010101010101010101010101010101010101010101010101010101010101",
      "observed_at": "2026-12-07T20:56:00.000Z",
      "coverage": "current"
    },
    "stellar": {
      "height": "2000",
      "hash": "0202020202020202020202020202020202020202020202020202020202020202",
      "observed_at": "2026-12-07T20:56:00.000Z",
      "coverage": "current"
    },
    "observed_at": "2026-12-07T20:56:01.000Z"
  },
  "supported_actions": [
    "refresh",
    "preflight_redeem"
  ]
}
```

Read operation, operation_evidence, chain_event and fee_observation in one read snapshot with checkpoint summaries. Actor/beneficiary/digest/source may be null on partial correlation; do not substitute dummy values. terminal_role identifies the proved final effect and does not itself assert current coverage. A fully observed pending cancellation can return CANCELLED_ACK_PENDING with multiple overlays and preflight_ack. ACK submitted does not mean refund.

Errors are 400 INVALID_INPUT, 404 NOT_FOUND (retryable observation miss), 503 HISTORY_GAP when no safe required view is available, 503 UPSTREAM_UNAVAILABLE if no last-known result, plus common rate/method/internal errors. Existing last-known records may return 200 with explicit coverage and reconciliation_current=false.

## GET /v1/operations

List current projections by domain and optional explicit account or source/destination transaction hash.

Request
```http
GET /v1/operations?domain=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa&address=0x5555555555555555555555555555555555555555&limit=25
```

| Query | Validation |
|---|---|
| domain | Required H32 |
| address | Optional canonical EVM or Stellar G/C; matches original actor or beneficiary |
| tx_hash, chain | Optional exact H32 and evm/stellar; both required together |
| limit | Optional 1..50, default 25 |
| cursor | Optional base64url cursor≤512 decoded bytes, same domain/filter |

address and transaction-hash filter are mutually exclusive. A chain without hash is invalid. Hash matching joins verified business evidence; failed pre-source wallet attempts remain outside this list.

Success 200 for an empty observed page

```json
{
  "domain": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "items": [],
  "next_cursor": null,
  "as_of": {
    "evm": {
      "height": "1000",
      "hash": "0101010101010101010101010101010101010101010101010101010101010101",
      "observed_at": "2026-12-07T20:56:00.000Z",
      "coverage": "current"
    },
    "stellar": {
      "height": "2000",
      "hash": "0202020202020202020202020202020202020202020202020202020202020202",
      "observed_at": "2026-12-07T20:56:00.000Z",
      "coverage": "current"
    },
    "observed_at": "2026-12-07T20:56:01.000Z"
  }
}
```

items is an array of complete Operation objects as defined above. Empty list is a successful read and does not prove a chain rejection. Fetch limit+1 and return a cursor only if another row exists. Sort by updated_at DESC, kind DESC, nonce DESC under C collation. Cursor canonical JSON is {v:1,domain,address:null|string,chain:null|string,tx_hash:null|string,updated_at:UTC,kind:"lock"|"redeem",nonce:U64}; the encoding has no padding and binds the whole filter. Strict tuple comparison uses the last returned row. The read model moves across requests; refresh from page one and dedupe by ID when versions change.

Errors are 400 INVALID_INPUT for invalid filter/cursor/limit, 404 NOT_FOUND for domain, 503 HISTORY_GAP/UPSTREAM_UNAVAILABLE when required, plus common rate/method/internal errors.

## GET /v1/pools/{id}/positions/{address}

Read a coherent position snapshot for the manifest-bound pool and account.

Request
```http
GET /v1/pools/CADAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMSST/positions/GAEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSH7S?domain=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
```

domain is required. Pool is exact canonical C-address and must match deployment.manifest. Account is G/C. An account with no positions returns known zero shares after a successful getter, not NOT_FOUND. Failed getter/restore is not interpreted as no position.

Success 200

```json
{
  "domain": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "pool": "CADAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMSST",
  "account": "GAEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSCIJBEEQSH7S",
  "reserves": [
    {
      "asset": "CABAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAFNSZ",
      "index": "0",
      "decimals": "7",
      "collateral_shares": "1000000000",
      "supply_shares": "0",
      "debt_shares": "0",
      "accrued_debt": "0",
      "withdrawable_units": null
    },
    {
      "asset": "CAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQMCJ",
      "index": "1",
      "decimals": "7",
      "collateral_shares": "0",
      "supply_shares": "0",
      "debt_shares": "400000000",
      "accrued_debt": "400000000",
      "withdrawable_units": "0"
    }
  ],
  "active_auction": null,
  "health": {
    "effective_collateral": "6485231423397720",
    "effective_liability": "4445886087155136",
    "base_decimals": "14",
    "ratio_7": "14587039"
  },
  "price_timestamp": "2026-12-07T20:55:00.000Z",
  "snapshot_ledger": "2000",
  "snapshot_ledger_hash": "0202020202020202020202020202020202020202020202020202020202020202",
  "snapshot_stale": false,
  "as_of": {
    "evm": {
      "height": "1000",
      "hash": "0101010101010101010101010101010101010101010101010101010101010101",
      "observed_at": "2026-12-07T20:56:00.000Z",
      "coverage": "current"
    },
    "stellar": {
      "height": "2000",
      "hash": "0202020202020202020202020202020202020202020202020202020202020202",
      "observed_at": "2026-12-07T20:56:00.000Z",
      "coverage": "current"
    },
    "observed_at": "2026-12-07T20:56:01.000Z"
  }
}
```

All reserves appear in manifest index order, with missing valid map entries represented as zero. Existing historical snapshot or bounded stateless RPC getter fence provides values; HTTP does not write the database. snapshot_ledger/hash identify the single getter fence. If verified tip is unknown, snapshot age>36 ledgers or coverage invalid, snapshot_stale=true. Null health/debt/withdrawal means unavailable computation. prices belong to the same snapshot frame. The sample debt-free collateral eligibility field remains null because this example has live TUSD debt.

Errors are 400 INVALID_INPUT, 404 NOT_FOUND for domain, 409 WRONG_DEPLOYMENT for known domain/wrong pool, 503 UPSTREAM_UNAVAILABLE/HISTORY_GAP if neither coherent current nor labelled stored result can be served, plus common rate/method/internal errors.

## GET /v1/health

Return selected-domain observer readiness, chain coverage and independent public oracle readback.

Request
```http
GET /v1/health?domain=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
```

domain is optional and otherwise uses the same independent selection as config. status is initial until manifest/schema/initial coverage are established, frozen after identity/conflict quarantine, degraded on stale/gap/provider/oracle/required-capability issues and ok when required current checks pass.

Success 200

```json
{
  "domain": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "status": "degraded",
  "as_of": {
    "evm": {
      "height": "1000",
      "hash": "0101010101010101010101010101010101010101010101010101010101010101",
      "observed_at": "2026-12-07T20:56:00.000Z",
      "coverage": "current"
    },
    "stellar": {
      "height": "2000",
      "hash": "0202020202020202020202020202020202020202020202020202020202020202",
      "observed_at": "2026-12-07T20:56:00.000Z",
      "coverage": "current"
    },
    "observed_at": "2026-12-07T20:56:01.000Z"
  },
  "chains": {
    "evm": {
      "anchor_height": "900",
      "anchor_hash": "0505050505050505050505050505050505050505050505050505050505050505",
      "observed_head": "1000",
      "finalized_head": "1000",
      "scanned_through": "1000",
      "oldest_available": "900",
      "retention_margin_ledgers": null,
      "lag": "0",
      "coverage": "current"
    },
    "stellar": {
      "anchor_height": "1900",
      "anchor_hash": "0606060606060606060606060606060606060606060606060606060606060606",
      "observed_head": "2000",
      "finalized_head": "2000",
      "scanned_through": "2000",
      "oldest_available": "1900",
      "retention_margin_ledgers": "100",
      "lag": "0",
      "coverage": "current"
    }
  },
  "price": {
    "deployment": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "state": "fresh",
    "trust": "trusted_testnet_publisher",
    "source_ledger": "65877666",
    "source_frame": "2026-12-07T20:55:00.000Z",
    "source_hash": "829d7bced7be4e8bdd7bec1a53d77e1c91705ceb291bba164743e28b8f491181",
    "destination_ledger": "1998",
    "raw_bond_usdc": "108052141694021",
    "raw_usdc_usd": "100032436835950",
    "normalized_bond_usd": "108087190389962",
    "normalized_tusd_usd": "100032436835950",
    "decimals": "14"
  },
  "invariant": "matched"
}
```

ChainStatus fields are exactly anchor_height:U64,anchor_hash:H32,observed_head:U64|null,finalized_head:U64|null,scanned_through:U64|null,oldest_available:U64|null,retention_margin_ledgers:U64|null,lag:U64|null,coverage:coverage_state. EVM finalized_head is finalized-tag height, Stellar finalized_head is closed-ledger height. retention_margin_ledgers is Stellar scanned_through−oldest_available when nonnegative; null for EVM/not known. This sample is degraded because its small Stellar retention margin is below the maintenance warning threshold, although its current covered accounting cut matches. invariant is matched only at a verified causal cut; otherwise unavailable or conflict. No raw provider URLs, SQL state, wallet keys or signer topology appears.

Price fields originate from adapter latest_observation plus successful publication metadata if available. destination_ledger remains null without publication linkage. Stale/paused returns retained verified frame with explicit state. With no known frame all nullable values are null and state=unavailable. It never represents independent Mainnet proof.

Errors are 400 INVALID_INPUT, 404 NOT_FOUND, 503 UPSTREAM_UNAVAILABLE when manifest/public state cannot be safely identified, plus common rate/method/internal errors.

## Errors

Envelope shape is always {error:{code,message,retryable},domain:H32|null,as_of:AsOf|null}. Examples are complete.


```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Operation has not been observed",
    "retryable": true
  },
  "domain": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "as_of": {
    "evm": {
      "height": "1000",
      "hash": "0101010101010101010101010101010101010101010101010101010101010101",
      "observed_at": "2026-12-07T20:56:00.000Z",
      "coverage": "current"
    },
    "stellar": {
      "height": "2000",
      "hash": "0202020202020202020202020202020202020202020202020202020202020202",
      "observed_at": "2026-12-07T20:56:00.000Z",
      "coverage": "current"
    },
    "observed_at": "2026-12-07T20:56:01.000Z"
  }
}
```

| HTTP | Code | Retryable / meaning |
|---|---|---|
| 400 | INVALID_INPUT | false, canonical input/query/schema failed |
| 404 | NOT_FOUND | false for domain/route; true for unobserved operation |
| 405 | METHOD_NOT_ALLOWED | false, Allow: GET |
| 409 | WRONG_DEPLOYMENT | false, requested identity inconsistent with known manifest |
| 429 | RATE_LIMITED | true, Retry-After seconds |
| 503 | UPSTREAM_UNAVAILABLE | true, required source unavailable |
| 503 | HISTORY_GAP | true, authoritative requested scope lacks evidence |
| 500 | INTERNAL | false, scrub all internals |

Apply route-specific validation first, then manifest binding, then source availability. Ordinary last-known data can be 200 with explicit staleness; no success is synthesized for unknown asset effects. Default ingress budget is 60 reads/minute per client, positions additionally 12/minute, direct RPC deadline 5s and bounded global concurrency. Cache immutable configuration fragments internally; all public responses no-store.

## Operational triggers and environment

HTTP runs no scheduler, signer or generic transaction relay. Observer poll/projection triggers are in [backend.md](backend.md#operating-limits). Oracle publication triggers are in [oracle.md](oracle.md#operating-limits). Exact environment names/roles are in [deployment.md](deployment.md#environment). API uses only the read SQL role, allowlisted read RPC and selected manifest digest.
