# Phase 0 original round-trip fee and latency reconciliation

Observed 2026-12-07 ICT from successful historical receipts and block/ledger timestamps. All listed transaction times are UTC on 2026-12-06. Transaction hashes and original workflow runs are in [Phase 0 validation](phase0-final.md). The verification submitted no transactions.

| Transaction | Block or ledger | Recorded time UTC | Inclusion/execution fee | Separate GMP deposit |
|---|---:|---|---:|---:|
| Sepolia PING send | 12284241 | 19:50:48 | 46,104,532 wei | 3,920,209,225,068 wei |
| Sepolia PING top-up | 12284447 | 20:36:48 | 50,556,350 wei | 50,000,000,000,000 wei |
| Stellar PING execute (manual) | 6113371 | 20:55:04 | 719,781 stroops | — |
| Stellar PONG send | 6113411 | 20:58:24 | 724,766 stroops | 536,807 stroops |
| Sepolia PONG execute | 12284550 | 20:59:24 | 63,504,190,984 wei | — |

- Sepolia calculation: receipt gas used times effective gas price. PING send: 188,953 × 244. Top-up: 29,915 × 1,690. PONG execute: 63,496 × 1,000,129. PING gas deposits match the recorded transaction values. The Stellar PONG Horizon operation records a 0.0536807 XLM native transfer to the Axelar gas service.
- Stellar: Horizon reports PING execute maximum 1,663,196 and actual 719,781 (difference 943,415 stroops). PONG send maximum 1,673,426 and actual 724,766 (difference 948,660). Those differences are bid minus charged, with no claim about the exact Soroban refund component. Axelar gas deposits are separate from chain charges. Net Axelar service refunds and internal relayer costs were not independently recovered.
- PING source block to destination ledger: 3,856 s (64 min 16 s), including manual recovery. Top-up inclusion was 36 min after source; manual execution was 18 min 16 s after top-up inclusion. The workflow consequently verified the destination state. PONG source ledger to destination block: 60 s. The original workflow observed completion approximately 77 s after submission because it polled status. These are one observed delivery per direction; they are not an operational SLA.
- The positive adversarial fixture log establishes executed state but did not print a destination transaction hash. Fixture fee and latency are ancillary to the original two-direction acceptance. No automatic recovery, net relayer cost or production readiness is inferred.

## Reproduce

Run `python3 scripts/phase0/verify-receipts.py` from the root. The script reads Sepolia chain ID, transaction/receipt/block data and Stellar Testnet Horizon transactions. To corroborate the Stellar gas payment, read Horizon `/transactions/d01c00ebbd49cabea1048f008cb2ea31553468a7037526b4bbcae8bc88814ef7/operations`. Testnet history can expire; use the recorded historical evidence if the endpoints no longer retain the transactions. Never resend to recover historical evidence.

Method references: [Stellar Horizon transaction object](https://developers.stellar.org/docs/data/apis/horizon/api-reference/resources/transactions/object), [Ethereum JSON-RPC](https://ethereum.org/en/developers/docs/apis/json-rpc/#eth_gettransactionreceipt), [Axelar message tracking](https://docs.axelar.dev/gmp/track-and-recover/transaction-states). Stellar Horizon transaction fields were verified through Stellar Raven.
