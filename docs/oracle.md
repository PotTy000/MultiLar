# Oracle

The publisher reads USTRY/USDC from Reflector on Stellar Mainnet and publishes the unchanged price and timestamp to the Stellar Testnet adapter. Blend reads S-USTRY/USDC from that adapter and applies its own lending rules. The publisher is trusted for price reporting only; it cannot move collateral.

## Verify the Reflector feed

Read [Reflector Pulse](https://reflector.network/docs) on Stellar Mainnet. Match the network, executable, feed, asset, denomination, decimals and cadence against the manifest at startup and on configuration drift. The publisher reads Mainnet and signs submissions only on Testnet.

| Feed | Asset | Denomination |
|---|---|---|
| `CALI2BYU2JE6WVRUFYTS6MSBNEHGJ35P4AVCZYF3B6QOE3QKOB2PLE6M` | USTRY SAC `CBLV4ATSIWU67CFSQU2NVRKINQIKUZ2ODSZBUJTJ43VJVRSBTZYOPNUR` | USDC SAC `CCW67TSZV3SSS2HXMBQ5JFGCKJNXKZM7UQUWUZPUTHXSTZLEO7SJMI75` |

| Parameter | Value |
|---|---|
| Price precision | 14 decimals |
| Feed interval | 300 seconds |
| S-USTRY price | Original USTRY/USDC raw value (1 S-USTRY represents 1 USTRY) |
| USDC price | 100000000000000 (1 USDC) |
| Timestamp | Original USTRY/USDC observation time for both prices |

Accept only active, correctly configured feeds with a positive i128 price, verified Mainnet ledger/hash and cadence-aligned timestamp. Reject missing, mismatched, stale, expired or future observations. Do not filter valid price movements.

Recorded sample: see [USTRY/USDC source evidence](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/design/e2e-credit-fixture.md#price-evidence-and-identity).

## Contract ABI

**Types**

```text
Asset = Stellar(Address) | Other(Symbol)
PriceData = {price:i128, timestamp:u64}
FeedRef = {contract:Address, asset:Asset, base:Asset}
Frame = {time:u64, source_ledger:u32, source_hash:BytesN<32>, receipt_usdc:i128}
```

Times are original Unix seconds. Use [SEP-40](https://github.com/stellar/stellar-protocol/blob/f00668e450b9df6f541061f78d104d095cce8ee9/ecosystem/sep-0040.md) and [Blend's read interface](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/pool.rs).

| Function | Authority and result |
|---|---|
| `__constructor(testnet_id:BytesN<32>,mainnet_id:BytesN<32>,receipt:Address,usdc:Address,ustry_usdc_feed:FeedRef,publisher:Address,guardian:Address)` | Exact intended Testnet network and canonical distinct asset contracts and G-account roles. Pin the source USTRY and USDC SAC references, unpaused, no frame. |
| `publish(time:u64,source_ledger:u32,source_hash:BytesN<32>,receipt_usdc:i128)` | Publisher auth over entire tuple. Require unpaused, source ledger/hash nonzero, source ledger nondecreasing and original time strictly increasing and frame-aligned. Calculate checked nonnegative age and require an age of at most 600 seconds. Require a positive raw price, store whole Frame atomically. |
| `pause()`, `set_publisher(new:Address)`, `resume()` | Exact guardian auth. Change publisher only while paused. Contract validates canonical G-account different from guardian. Guardian pre-signing tooling separately compares the new key against all fixed bridge, pool, issuer, borrower/lender/maker and sponsor roles in the manifest. Preserve original replay fence/history. |
| `latest_frame()->Option<Frame>`, `publisher()->Address`, `paused()->bool` | Diagnostic reads. Last accepted frame may be stale or paused. |
| `base()->Asset`, `assets()->Vec<Asset>`, `decimals()->u32`, `resolution()->u32` | `Stellar(usdc)` as base, `[Stellar(receipt), Stellar(usdc)]` as available assets, 14 decimals and 300 seconds. |
| `lastprice(asset:Asset)->Option<PriceData>` | None for missing/unknown/paused/future/age >600, else the queried asset price and original observation time. |
| `price(asset:Asset,timestamp:u64)->Option<PriceData>`, `prices(asset:Asset,records:u32)->Option<Vec<PriceData>>` | Use the same asset price rules at the exact retained timestamp, or for the requested number of observations, newest first. Records 1 to 12 inclusive; return available records, no interpolation or filling gaps. None for unknown, paused, empty/out-of-range. |

**Storage**

| Storage | Data |
|---|---|
| Instance | Config, publisher, guardian, pause flag |
| Persistent | Latest accepted frame and up to 12 actual historical frames, newest first; monotonic fields retained after pruning |

Follow [archival rules](smart-contract.md#receipt-token-and-archival); pause the writer if restoration is unresolved.

**Events**

| Event | Topics after event name | Data |
|---|---|---|
| `frame` | time:u64 | SCVec(source_ledger,source_hash,receipt_usdc) |
| `oracle_pause` | None | bool |
| `publisher_set` | None | Address |

Frame data uses the declared Frame field types.

**Errors**

| Code | Error |
|---:|---|
| 1 | InvalidConfig |
| 2 | Paused |
| 3 | InvalidFrame |
| 4 | NonMonotonic |
| 5 | StaleOrFuture |
| 6 | InvalidPrice |
| 7 | NotPaused |

Auth and host errors propagate.

## Publisher and operations

1. Read one batch at a time every 30 seconds. Apply bounded jitter and failure backoff of 15/30/60 seconds.
2. Verify the source ledger/hash and deployment configuration. Reject ambiguous observations. Freshness is measured from the original observation, not publication; alert above 450 seconds.
3. Publish the unchanged price and original timestamp. Confirm the finalized destination ledger and exact relayed value, time and source ledger/hash.
4. Pause on signer or source-integrity incidents. Do not switch feeds automatically. Show actual stale/paused status in the app.

**Pending transactions**

Keep one isolated writer/key and one in-flight transaction. Store a private outbox keyed by Testnet network ID, adapter ID and source frame. Record the original ledger/hash, price, transaction hash, actor sequence, validity bounds, state and lease fence.

States: observed, prepared, submitted, confirmed, rejected, unknown.

- Time bounds: at most 60 seconds, within freshness. Resolve previous transactions on startup and before handing off the writer lease. Require verified finalization, failure or expiry before replacement.
- Replay only the identical in-memory envelope within validity under the same lease. A stored hash is for lookup, not regeneration. Never store reusable signed envelopes in shared storage.
- Confirm adapter, sequence and transaction matches. Never accept two publishes for one frame.

**Operating limits**

| Limit | Value |
|---|---|
| Signed attempts (including retries) | 12 per UTC hour |
| Fee | 1 XLM per attempt |
| Hourly spend | 12 XLM |
| Demo-day spend | 50 XLM |
| Deployment spend | 100 XLM |
| Low balance alert | Cannot fund two allowed writes |

Rotate the publisher only while paused, verify readback before resuming and record prior key, rotation transaction and active slot. Stop writes safely between separately authorized timelock rehearsals; require fresh prices before origination, auction and fill. Quarantine compromised values, affected fixture and old outbox on reset. Outages yield missing/stale prices; evaluate alternative sources separately if needed. Continued source liveness is required.