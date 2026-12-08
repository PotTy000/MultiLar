# D05 oracle design and runbook

[Exact adapter and source mapping](../design/e2e-credit-fixture.md#exact-testnet-adapter-design) and [isolated operations](../design/e2e-operations.md#d05-isolated-oracle-relayer-operations) are authoritative. Reuse observed USTRY/USDC and USDC/USD Mainnet Reflector sources. Lock exact Mainnet contract, asset, denomination, resolution, decimals and code/manifest identity. Use same original aligned 300-second observation and coherent verified ledger/hash. 14-decimal TUSD/USD equals USDC/USD; mlUSTRY/USD is checked floor(USTRY/USDC × USDC/USD / 10^14). Check the positive i128 bounds, source freshness (age ≤600s, zero future allowance), strict frame monotonicity, ledger not decreasing and role authorization. Preserve source timestamps unchanged. No synthetic fallback, deviation band, clamp, smoothing or market-volatility pause. The publisher is trusted for isolated Testnet data and cannot attest independent Mainnet proof. Lending policies remain upstream.

The immutable SEP-40 pair uses exact configured Testnet reserve addresses, precision 14 and USD base. SEP-40 lastprice returns None for unknown/stale/paused; historical reads max 12 approved frames per pinned contract. Publish(time:u64,source_ledger:u32,source_hash:BytesN<32>,bond_usdc:i128,usdc_usd:i128) binds exact publisher authorization. Guardian pause, paused-only set_publisher and reviewed resume retain replay fences. Add a read-only latest_observation()→(paused:bool,latest:Option<Frame>) for observer/relayer audit; Frame is {time:u64,source_ledger:u32,source_hash:BytesN<32>,bond_usdc:i128,usdc_usd:i128,bond_usd:i128,tusd_usd:i128}. Audit read returns the recorded frame even if stale/paused with explicit state, separate from SEP-40 consumption. Publish records the full frame atomically and emits oracle_frame_v1 with time as topic and the Frame struct as data. Correlate exact event/publisher invocation and destination ledger through successful metadata; destination ledger remains null when unavailable. Readback alone can show recorded frame and state without claiming verified publish provenance. Monitor wrong adapter/code and quarantine on drift.

| Runbook step | Rule and failure outcome |
|---|---|
| Discover | Poll every 30s, one in flight, source fence/recheck. Back off 15, 30, 60s. Skip incoherent batches without substituting a stale leg. Source age warning at 450s. |
| Prepare | Check immutable destination identity plus paused flag, compare frame and decoded source legs, reserve isolated outbox and expected fee resources. One candidate/frame, time bounds ≤60s and no later than validity of original observation. Check fee/spend policy. |
| Submit | Dedicated publisher only, fence immediately before send, ≤12 attempts/hour counting resends. Respect test caps 1 XLM/attempt, 12/hour, 50/day and 100/deployment. Keep Guardian and publisher separate. |
| Recover | Confirm hash and adapter readback, compare expected frame, normalized pair, source hash and successful closed metadata. Quarantine on uncertainty during ownership change. Resume same still-valid in-memory envelope only within budget; after loss prove previous envelope outcome or expiry before rebuilding with actual sequence and fresh data. |
| Pause/reset | Authorized guardian pauses on integrity/signer incidents. Rotate paused, then verify signer and coherent frame before resume. History is immutable, source time never rewritten. New Testnet adapter/network binding after reset; quarantine old attempts. |

Public state is [read API Price](api.md#shared-response-types) from Testnet readback, with unavailable/stale/paused status and older frame timestamps retained when verified. If triggered source integrity alarms leave readings stale, Blend's own price consumption and action constraints still decide each transaction. Publisher never receives custody, pool, bridge or release authority. Future validation V6.c includes large valid movements, cap, malformed provenance, stale reads, role rotation, duplicate/time bounds, restart/reset and true cashless mock scope.

## Oracle price flow

```mermaid
sequenceDiagram
  participant M as Mainnet Reflector
  participant W as Isolated publisher
  participant D as Oracle DB
  participant A as Testnet SEP-40 adapter
  participant B as Blend
  participant O as Observer / read API
  loop Poll every 30 seconds
    W->>M: Read exact USTRY/USDC and USDC/USD with ledger fence
    M-->>W: Original aligned frame, ledger/hash and raw quotes
    alt Coherent fresh valid source and allowed signer/budget
      W->>D: Reserve outbox frame and fenced attempt
      W->>A: Publisher-authorized publish original frame
      A->>A: Validate authorization, timestamp and checked normalization
      A-->>W: Successful metadata and stored atomic pair
      W->>A: Verify latest_observation readback
      W->>D: Record confirmed or unknown outcome
    else Invalid source or unavailable or exhausted
      Note over W,D: Do not substitute or publish invalid data
    end
  end
  B->>A: SEP-40 decimals / lastprice
  alt Fresh valid unpaused pair
    A-->>B: 14-decimal prices with original time
  else Stale / paused / unavailable
    A-->>B: None where applicable
  end
  O->>A: Read latest_observation and verified metadata
  Note over W,B: Valid price movements pass; Blend owns lending policy
```

The publisher is trusted for Mainnet observations; the adapter does not independently prove source provenance. All writes are future Testnet actions, not evidence of current runtime.

