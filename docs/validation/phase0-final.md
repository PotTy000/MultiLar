# Phase 0 final validation — 2026-12-07 ICT

> **Current applicability (2026-12-07 ICT):** Canonical historical Phase 0 evidence only; PASS does not establish product collateral/lending readiness or authorize new transactions. Current E2E gate remains NOT PASSED. See [active project control](../project/README.md).
Status: PASS for testnet connectivity and planned PoC security checks; original round-trip fees and timings reconciled; no production approval.

## Evidence
| Check | Result | Run |
|---|---|---|
| Solidity/Rust mock unit tests and WASM build | 3+4 PASS | [47673858516](https://github.com/PotTy000/MultiLar/actions/runs/47673858516) |
| Deploy and configure original endpoints | PASS | [47691987758](https://github.com/PotTy000/MultiLar/actions/runs/47691987758) |
| Original PING source | PASS | [47693881449](https://github.com/PotTy000/MultiLar/actions/runs/47693881449) |
| Gas top-up | PASS payment only | [47698668282](https://github.com/PotTy000/MultiLar/actions/runs/47698668282) |
| Manual PING destination execution | PASS | [47700554217](https://github.com/PotTy000/MultiLar/actions/runs/47700554217) |
| PONG and final state 2/true/true | PASS | [47700888343](https://github.com/PotTy000/MultiLar/actions/runs/47700888343) |
| Deployed RPC checks and unique PONG event | 12/12 PASS | [47701790026](https://github.com/PotTy000/MultiLar/actions/runs/47701790026) |
| Stellar enforced authorization differential | PASS | [47704051621](https://github.com/PotTy000/MultiLar/actions/runs/47704051621) |
| Fixture deployment and peer configuration | PASS | [47704258247](https://github.com/PotTy000/MultiLar/actions/runs/47704258247), [47704584708](https://github.com/PotTy000/MultiLar/actions/runs/47704584708), [47704970393](https://github.com/PotTy000/MultiLar/actions/runs/47704970393) |
| Genuine approved wrong peer | simulation rejects #3 | [47705362719](https://github.com/PotTy000/MultiLar/actions/runs/47705362719) |
| Fixture valid PING | executed and received PASS | [47710976752](https://github.com/PotTy000/MultiLar/actions/runs/47710976752) |
| Genuine approved malformed payload | simulation rejects #4 | [47711382159](https://github.com/PotTy000/MultiLar/actions/runs/47711382159) |
| Distinct approved message, identical business payload | simulation rejects #5 | [47717603019](https://github.com/PotTy000/MultiLar/actions/runs/47717603019) |

## Transaction identifiers
- Ethereum PING: 0x4a0615c1d186a5f2217de480df77ef99675cc7ffcd7116383467579e4a8bafd5
- Top-up: 0x6e6b220c94d26463b2895d712e0ea19350c7602e83e5b7a00b84d489e5bf1e7a
- Stellar PING execution: 3e13e9b9b3581676e6fc73b647a4a541fefcbc102d0468573a471785ef1fb06f
- Stellar PONG: d01c00ebbd49cabea1048f008cb2ea31553468a7037526b4bbcae8bc88814ef7
- Ethereum PONG execution: 0x89d33151f21881df87b839a6fba054cb34079028230e14a2a20181b988e8fd89
- Fixture sender: 0xdBaD930931AB7D8B5b87AFf34cF361FC721f274c; deploy 0x9061e4c7165e94ca551e2bc9acda8077084407cd5a67cd11f882f10f7eeeb63d
- Fixture receiver: CDYHEHP7H32AR6YJNEX5U5ZVMRUV3BOHL2HP4GTY66FW7WFMY7LZP7SI; deploy d123a863c85cd72440b4988cfaa3a6818daa3521b64dbda381a902822470f12f; configure 29e76786c2dc1a8fc1373ed609b948aeeb90ce506917a850a5de96a8cb0225b2
- Wrong peer source: 0x4202091579aed5c5330c567e6739d3d9f886fafb90ea1cd4f0ef8a9857ec3ea9
- Positive fixture source: 0x4ae6f40318bf477a0e3863a663596c6ad89ed429db643dc73172c6eea28d0439
- Malformed source: 0x1be2ac7c7fb77dc1ddaf5bc7ba2e1e5c11017bd2ae9ef5e00782167ea90cc91a
- Replay source: 0x3d048413482a37e9f4cd2d25855331d53e1c60f7d96258f2b9a29ef178fd11c0
- Positive fixture Stellar approval: a5f07c9f850a10057a70f4888bcff1301251452d56c8d75d72c05fc0d3e8e0ed; execution: ce32ca30cb2abdfa4edaf52fcf0713f234bbb814336c3b2de5f2b7edcf43806b. See [receipt evidence](phase0-receipts.md).
- Positive and replay message IDs differ (each source tx + "-3"), identical payload hash 0xd007e22b137d13ace36ae634ff7496534f8954c555a2415c02878a5a73abf9c0.

## Costs and limitations (original review)
Original PING payment 3920209225068 wei; additional payment 50000000000000 wei. Stellar execution assembled bid 1663196 stroops, not actual fee. PONG payment 536807 stroops; observed arrival about 77 seconds after submission. Ethereum destination actual fee 63504190984 wei. Remaining actual source transaction fees, Stellar fee charged/refunds and positive fixture destination hash not independently retrieved in this review. Do not infer actual net cost from bids or payments. Original PING required manual execution; automatic recovery not demonstrated, although positive fixture verification observed already-executed state. Negative cases are read-only simulations against deployed contracts with genuine approval, not mined failed transactions. Approved malformed/replay tested against isolated receiver with same WASM, not original immutable peer. Live approved malformed/wrong-peer/replay on Ethereum receiving side not separately exercised; existing mock tests cover them. No custody/asset/liquidation audit. No new transaction in this review.

## Gate decision (receipt review)
ADR 005 Phase 0 testnet connectivity, planned security checks, and observed transaction fee/latency evidence gates PASS. [Receipt reconciliation](phase0-receipts.md) records the original bidirectional round trip. Phase 1 may proceed subject to its delegated technical review and applicable material decisions. The original probe was manually recovered; no automatic recovery or production readiness was verified. Preserve original endpoints and fixtures.
