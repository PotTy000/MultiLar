# Public read API (SD2)

JSON UTF-8, GET only, same origin. Use snake_case. Required fields below always appear. Nullable fields use JSON null. Unknown input fields, malformed/duplicate query keys or noncanonical values produce INVALID_INPUT. Domain and H32 are 64 lowercase hex chars without 0x in JSON; EVM addresses are 0x-prefixed lowercase; Stellar G/C are canonical StrKeys. Decimal unsigned strings match 0 or [1-9][0-9]* and are checked against source-specific ranges. All chain quantities, indexes, scales, heights, chain IDs, nonces and versions are strings unless boolean. Timestamps are RFC3339 UTC with milliseconds. Operation ID is {domain}:{lock|redeem}:{positive-u64}. No source pending operation ID is fabricated.

## Shared response types

| Type | Fields |
|---|---|
| Watermark | height:U64?, hash:H32?, observed_at:UTC?, coverage:initial/current/stale/gap/conflict. Hash and height are null or present together. Use fully observed and verified frontier for summary. |
| AsOf | evm:Watermark, stellar:Watermark, observed_at:UTC. Minimum complete frontier among required streams per chain. Unrelated routes may have degraded global as_of while a single anchored snapshot is independently valid. |
| Evidence | chain:evm/stellar, height:U64, tx_hash:H32, event_index:U32, event_type:string, canonical:bool, finalized:bool. Index is the [SD1 event identity](database.md#observer-database). |
| Fee | chain:evm/stellar, leg:LOCK/CANCEL/ACK/RELEASE, unit:wei/stroop (matches chain), category:network/axelar_payment/axelar_refund, actual:U256?, evidence:Evidence?. One entry per proven payment/reference or pending category. Unknown fees remain null; avoid duplicate source of same receipt fee. |
| Operation | id, domain, kind:lock/redeem, nonce:U64, units:Units, actor:address?, beneficiary:address?, digest:H32?, state:[lifecycle enum](database.md#projection-rules), overlays:[operation_overlay], source:Evidence?, destination:[Evidence], terminal_role:MINT/REFUND/RELEASE?, fees:[Fee], update_version:decimal-string, as_of:AsOf, supported_actions:[Action]. |
| Action | refresh, preflight_top_up, preflight_execute, preflight_cancel, preflight_ack, preflight_redeem. Return in this order with unique entries. Requires compatible hint, pending leg/proven on-chain prerequisite, unchanged manifest and coverage for the action. UI must independently check each action. Return refresh only whenever evidence conflicts or necessary scope is stale. |
| Reserve | asset:Stellar contract, index:U32, decimals:U32, collateral_shares:U256, debt_shares:U256, accrued_debt:U256?, withdrawable_units:U256?. Amounts match reserve decimals; share scales/rates follow pinned Blend source. A null never grants a withdrawal. |
| Auction | bid:[{asset:address,units:U256}], lot:[{asset:address,units:U256}], start_ledger:U32. These are upstream base bid/lot position quantities; exact fill estimates use live simulation. |
| Health | effective_collateral:U256, effective_liability:U256, ratio_7:U256?. Values use pinned Blend math and 14-decimal oracle valuation normalized by source implementation. Null ratio for zero liability or unavailable ratio. Entire object null when unavailable. |
| Price | deployment:H32, state:fresh/stale/unavailable/paused, trust:trusted_testnet_publisher, source_ledger:U32?, source_frame:UTC?, source_hash:H32?, destination_ledger:U32?, raw_bond_usdc:positive i128?, raw_usdc_usd:positive i128?, normalized_bond_usd:positive i128?, normalized_tusd_usd:positive i128?, decimals:U32=14. Values come from matched Testnet readback and attested source metadata. |

## Routes, inputs and success bodies

| GET | Required/input contract | 200 body and provenance |
|---|---|---|
| /v1/config | Optional domain (allows frozen operation history). Active selected by server if omitted. | domain, manifest_digest:H32, evm_chain_id:U32, stellar_passphrase:string, contracts:{vault,source_token,evm_gateway,evm_gas_service,controller,receipt,stellar_gateway,stellar_gas_service,xlm_sac,pool,oracle,tusd}, abi_digests:{vault,controller,receipt,pool,oracle}, reserves:[{index,asset,decimals}], precision:{source,receipt,tusd,oracle}, flags:{bridge_ready,credit_ready,liquidation_demo}, scope:testnet_fixture, as_of:AsOf. Identity/static data from deployment manifest, readiness from verified stage evidence and current pinned observations. Credit readiness requires C3 and F6, exact pool/reserves, valid fresh paired price and observed liquidity. Amount-specific liquidity and loan approval are independently checked by live Blend preflight. |
| /v1/operations/{id} | Canonical ID | Operation assembled from operation/evidence/fees joined by domain and current checkpoints. Fee rows come from fee_observation; network fee may have successful receipt/metadata without a business event reference, so Evidence can be null even for known fee amounts. Terminal role comes from matching final event. Gateway transport is advisory until evidence passes chain verification. |
| /v1/operations | domain mandatory; optional address, or tx_hash with chain; limit 1..50 (25 default); optional cursor. Address and hash mutually exclusive. | {domain,items:[Operation],next_cursor:string?,as_of:AsOf}. Address matches either actor or beneficiary. Hash matches exact associated business evidence on specified chain through chain_event and operation_evidence. Empty results while observing a hash are expected and do not prove rejection. |
| /v1/pools/{id}/positions/{address} | Explicit domain; id pinned pool contract, address Stellar account | {domain,pool,account,reserves:[Reserve],active_auction:Auction?,health:Health?,price_timestamp:UTC?,snapshot_ledger:U32,snapshot_ledger_hash:H32,snapshot_stale:bool,as_of:AsOf}. Use fenced position_snapshot or bounded stateless direct reads. Snapshot age >36 ledgers or no current verified tip marks stale, and stale fields stay tied to original snapshot. |
| /v1/health | Optional domain, active by default | {domain,status:initial/ok/degraded/frozen,as_of:AsOf,chains:{evm:ChainStatus,stellar:ChainStatus},price:Price,invariant:unavailable/matched/conflict}. ChainStatus = {anchor_height,anchor_hash,observed_head:U64?,finalized_head:U64?,scanned_through:U64?,oldest_available:U64?,retention_margin_ledgers:U64?,lag:U64?,coverage:Watermark.coverage}. Report summaries, not raw provider cursors. |

Pagination uses base64url canonical JSON {v:1,domain,address:null|string,chain:null|string,tx_hash:null|string,updated_at,kind,nonce}; validate decoded maximum 512 bytes and all fields, including equality to query scope. Apply strict descending (updated_at,kind,nonce) tuple bound under deterministic collation, read limit+1, emit cursor for last returned row only when more exist. This is a moving read model: on changed versions, refresh from first page and dedupe by ID. No snapshot consistency promise across requests. The cursor never provides access rights.

## Errors and caching

| HTTP / code | Cases / retryable |
|---|---|
| 400 INVALID_INPUT | Invalid ID/body/query/amount/cursor/filter, false |
| 404 NOT_FOUND | Unknown domain or unobserved operation, false for domain, true for operation during client observation |
| 409 WRONG_DEPLOYMENT | Known deployment conflicts with requested pool or selected manifest reference, false |
| 429 RATE_LIMITED | Bounded ingress or direct read concurrency, true; Retry-After in seconds |
| 503 UPSTREAM_UNAVAILABLE | Required source unavailable and no acceptable last-known projection, true; Retry-After |
| 503 HISTORY_GAP | Missing evidence for requested authoritative observation with no safe result, true |
| 500 INTERNAL | Unclassified failure, false; scrub reasons and IDs that include credentials |

Error envelope {error:{code,message,retryable},domain:H32?,as_of:AsOf?}. User-facing messages are stable and never include stack traces/raw RPC. For an existing delayed operation, return 200 with appropriate coverage and overlays; supported actions fail closed. Impossible terminal claims are withheld, existing proof is retained. Cache immutable deployment metadata internally by (domain,manifest_digest); all public mixed/dynamic responses use no-store. No session or public write endpoint. Recommended simple ingress cap 60 reads/minute per client, additionally 12 position reads/minute; use 5s RPC deadline and a bounded direct-read worker pool.

Example excerpts (partial response objects): operation { "kind":"lock","nonce":"7","units":"30000000","state":"CANCELLED_ACK_PENDING","overlays":["PENDING_GAS"],"terminal_role":null,"supported_actions":["refresh","preflight_ack"] }. Error { "error":{"code":"NOT_FOUND","message":"Operation has not been observed","retryable":true},"domain":null,"as_of":null }. An operation timeline shows finalized release only with its bound EVM evidence.
