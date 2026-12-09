# Read API

NestJS serves a read-only JSON API under `/api/` through the same-origin proxy. The browser prepares, signs and submits blockchain transactions through user wallets. The API never signs or accepts signed wallet transactions.

**Conventions**

- All routes use GET with path/query parameters and UTF-8 JSON responses.
- Quantities, including heights, decimals, indices, fees and shares, are canonical decimal strings except bounded HTTP limits.
- Addresses: lowercase 0x for EVM, uppercase StrKey for Stellar. Approval address strings and IDs retain their exact formats. Byte strings are lowercase even-length hex without prefix.
- Timestamps use UTC ISO format. Unknown values are null where specified.

`AsOf={observed_at,evm:Point|null,stellar:Point|null}`, `Point={height,hash}`.

`Evidence={chain,height,block_hash,tx_hash,event_index,event_type,canonical,finalized}`.

See [Database](database.md#operation-status-and-balance-reconciliation) for operation keys, states, settlements and overlays.

## Routes

**GET** `/api/config`

Deployment configuration and readiness. Source: Deployment JSON, verified READY events, Blend and oracle reads.

Response: `{domain,manifest_digest,plan,attachment,bridge_ready,credit_ready,scope,as_of}`.

The [deployment configuration](deployment.md#deployment-configuration) defines the plan references and verified contract bindings. scope=testnet_mock. Bridge readiness requires confirmed READY on both chains. Credit readiness also requires an active, funded Blend pool, active reserves, fresh prices and USDC liquidity. This route has no amount input. The frontend checks liquidity for the proposed amount and the exact Blend call before signing.

**GET** `/api/operations/{id}`

One cross-chain operation. Source: operations, linked events and messages.

Response: `Operation` (defined below).

**GET** `/api/operations?domain=&address=&limit=&cursor=`

Operation history. Source: operations, linked events and messages.

Response: `{items:Operation[],next_cursor:string|null,as_of}`.

- domain: required.
- address: optional, matches actor or beneficiary.
- limit: 1–50, default 25.
- Keyset updated_at DESC, kind ASC, numeric nonce ASC with same filters.
- Use UTC timestamp with all six PostgreSQL fractional digits in SQL cursor and JSON, without a JavaScript Date round-trip truncating microseconds.
- Cursor base64url RFC 8785 tuple of [domain,address|null,updated_at,kind,nonce]; validate exact shape/filter. Dedupe IDs on refresh.

**GET** `/api/pools/{pool}/positions/{address}?domain=`

Blend position. Source: positions.

Response: `Position`:

```text
{
  domain,
  pool,
  account,
  reserves: [{asset, index, decimals, supply_shares, collateral_shares, debt_shares, accrued_debt, withdrawable_units}],
  active_auction,
  price_timestamp,
  health,
  as_of,
  snapshot_stale
}
```

- Address and pool must match domain config.
- Active auction bool/null, time original ISO UTC/null, health numerator ratio in 10^14 scale decimal/null. Use [reserve conventions](smart-contract.md#blend-pool-interfaces-and-ownership). Unknown amount null.
- withdrawable_units means the precise candidate accepted by a matching-ledger request 3 preflight (or request 1 for lender supply when that is the displayed scope). Cap candidate by available cash and rounded share value, persist tested request kind, amount and result in evidence. Do not claim a maximum or use cached values in signing.
- Use metadata from a single same-ledger/provider read fence (each result reports the same latestLedger as verified bracketing ledger/header reads), discard/retry incoherent bundles. Snapshot stale on incoherent/caught-behind/provider failure.

**GET** `/api/health`

System and oracle status. Source: checkpoints, verified chain and oracle reads.

Response: `{domain,state,as_of,chains,oracle}; state ok/degraded/blocked; chains evm/stellar map {finalized_height,scanned_through,oldest_available,stale} with nullable heights; oracle {price_state,source_frame,source_ledger,destination_ledger,receipt_usdc,usdc_usdc,trust}`.

price_state fresh/stale/unavailable/paused; all quantities null or decimal strings. Prices use 14 decimals and the configured Testnet USDC reserve as base. receipt_usdc is the unchanged source observation; usdc_usdc is the adapter's unit price from the same available frame. trust trusted_testnet_publisher.

## Operation, evidence and actions

`Operation`:

```text
{
  id,
  domain,
  kind,
  nonce,
  units,
  actor,
  beneficiary,
  digest,
  state,
  settlement,
  overlays,
  source_evidence:Evidence[],
  destination_evidence:Evidence[],
  transports:Transport[],
  fees:Fee[],
  recovery:Recovery[],
  version,
  as_of,
  actions:string[]
}
```

Actor, beneficiary, digest and settlement are nullable. version is a positive decimal string.

Actions ordered as refresh, preflight_cancel, preflight_ack, preflight_top_up, preflight_execute, preflight_restore, each added only with matching verified prerequisites below.

These are read-only hints independent of the connected wallet. The frontend verifies the actual signer, fee authorization and live prerequisites before preparing the exact transaction.

| Action | Additional preflight evidence |
|---|---|
| refresh | Always available for a known operation. |
| preflight_cancel | Final original source lock, original depositor identified, live LOCKED state, original source deadline reached, no proof of mint or successful request. Wallet must confirm exact depositor signer. |
| preflight_ack | Controller terminal Cancelled and ack_sent=false verified against exact matching source nonce, digest and units. |
| preflight_top_up | Verified original leg and underpayment evidence, current safe route, no confirmed destination effect. Do not suggest payment merely from delay. |
| preflight_execute | Same verified original leg, body and exact still-approved destination query, no known consumed terminal result. Fee and signer checks belong to live frontend preflight. |
| preflight_restore | Exact archived keys needed for same known action, confirmed by current restore footprint on correct network. Restoration grants no change to business intent. |

## Transport and fees

`Transport`:

```text
{
  leg,
  source_chain,
  source_alias,
  source_peer,
  approval_source_address,
  destination_alias,
  destination_peer,
  source_tx_hash,
  gateway_event_index,
  stellar_message_id,
  approval_id,
  destination_tx_hash,
  payload,
  payload_sha256,
  payload_keccak
}
```

Leg required, unavailable facts null. Preserve exact Stellar ID and approval address string. Body from verified successful source gateway event, candidate message ID verified against source provenance and destination approval under [transport](bridge-delivery.md#authorization-and-replay). EVM approval ID hex, Stellar approval ID exact string. Leave transport fields unknown until the message can be matched.

`Fee`:

```text
{
  chain,
  leg,
  category,
  unit,
  payer,
  quoted,
  quote_expires_at,
  quote_expires_ledger,
  cap,
  actual,
  refund
}
```

Category network/gmp/restore, unit wei/stroop, payer canonical chain address or null, fee fields nullable amounts, expiry ISO UTC or decimal ledger or null.

Record actual EVM inclusion as `gasUsed * effectiveGasPrice` from the receipt, Stellar actual from final feeCharged, gas service deposits/refunds from exact finalized evidence. Dedup charge by chain+tx+fee event identity; restoration already in a Stellar invocation is network cost; standalone restore category only. Caps/quotes are separately sourced by verified signed terms or quote. No inferred refund.

Locate failed execution fees and status using canonical successful/failed transaction receipts or Stellar closed transaction data by an already known hash from wallet local state or publicly verifiable operator records. Absent logs do not prove failure, fees or an execution attempt.

`Recovery`:

```text
{
  leg,
  top_up,
  attribution,
  sponsor_eligibility,
  sponsor_budget
}
```

Values: required/not_required/unknown, user/multilar/provider/unknown, eligible/ineligible/unknown, available/exhausted/unknown respectively.

Verified exact charge, quote and fault evidence determines fields. The private sponsor tool enforces caps. Expose budget status only from a verified scoped sponsor journal observation that identifies domain, intent, leg and validity and omits private signer data. If no such evidence is available, the read-only observer projects unknown and never asserts budget exhaustion. Verified terminal evidence does not depend on sponsor status.

## Errors

Response: `{error:{code,message,retryable},domain,as_of}`. Domain and as_of may be null when unavailable.

| HTTP | Code |
|---:|---|
| 400 | INVALID_INPUT |
| 404 | NOT_FOUND |
| 405 | METHOD_NOT_ALLOWED |
| 409 | WRONG_DEPLOYMENT |
| 503 | UPSTREAM_UNAVAILABLE / HISTORY_GAP |

Last-known data may return 200 with overlays; signing still requires live chain checks. Use no-store for dynamic status, HTTPS and same-origin proxy. Accept no wallet payloads or secrets.