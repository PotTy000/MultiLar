# Axelar bidirectional ping-pong validation runbook

> **Current applicability (2026-12-07 ICT):** Historical completed Phase 0 runbook. Final validation and receipt reconciliation supersede original pending steps. Do not redeploy, resend, top up or manually execute historical messages. Read-only evidence review only under current design mode. See [active project control](../project/README.md).
Date: 2026-12-06 | Status: BIDIRECTIONAL DELIVERY AND PLANNED SECURITY CHECKS PASS / FEE REVIEW OPEN

## Scope
Two minimal testnet endpoints only; no collateral, receipt mint, lending or real funds. Manual pong as a separate funded send is sufficient; automatic callback is unnecessary. Use disposable testnet identities, local secret storage, and never commit private keys.

## References inspected
https://docs.axelar.dev/gmp/integrations/stellar/intro
https://docs.axelar.dev/gmp/integrations/stellar/gmp-messages
https://docs.axelar.dev/gmp/integrations/evm/gmp-messages
https://docs.axelar.dev/gmp/gas/gas-service
https://docs.axelar.dev/gmp/track-and-recover/transaction-states
https://github.com/axelarnetwork/stellar-gmp-example/tree/3b3365c9b46931bcc72acf9cb98dcad6fe77a199 (historical example; SDK/config outdated, verify license before reuse).
https://github.com/axelarnetwork/axelar-contract-deployments/blob/main/axelar-chains-config/info/testnet.json

## Preflight
Refresh official testnet config; verify network ID/passphrase, current Stellar reset epoch, gateway/gas service contract existence via RPC, SDK versions and gas quote. Published addresses in research are not live checks. Install compatible Solidity build tool, Rust wasm32v1-none and Stellar CLI. Fund disposable Sepolia ETH and Stellar XLM accounts via test faucets. Pin dependencies and record versions. No private partner credentials assumed; faucet access and gas service liveness need testing.

## Endpoint specification
EVM: inherit AxelarExecutable, implement _execute; payNativeGasForContractCall and callContract. Stellar: use AxelarExecutable derive/CustomAxelarExecutable, __gateway, __execute, AxelarGatewayMessagingClient.call_contract and gas-service pay_gas. Use current crate interfaces rather than copying old example. Deploy both with gateway and authorized configuration; configure exact opposite peer after deployment, restrict updates to authorized admin, disallow arbitrary destination on business sends. EVM peer address received on Stellar may be checksummed: canonicalize and compare decoded address bytes or verified canonical representation. Stellar contract address must match exactly on EVM. Do not accept arbitrary gateway-approved source.
Proposed payload ABI encoding (uint8 version, uint8 kind, bytes32 correlationId); 1 = PING, 2 = PONG. Verify shared byte vectors before deployment; reject unknown versions/kinds and malformed payloads. EVM initiates PING with unique id; Stellar stores received id and authorized operator sends PONG with same id only after receipt; EVM validates outstanding id and records completion. Separate per-kind replay state keyed by peer and id; persist across TTL and reject duplicates or make strictly idempotent. No fake proof/admin receive path.

## Execution checklist
1. Compile and run local unit tests with real auth assertions; mock gateway explicitly distinguished from actual delivery.
2. Deploy minimal endpoints to both testnets and configure peers. Record code hashes, addresses and deploy/config txs.
3. Send PING from Sepolia, pay quoted gas, record source tx and message ID. Track gateway approval/execution on https://testnet.axelarscan.io/ and verify Stellar contract state/event.
4. Send PONG from Stellar with separate gas payment; track and verify Ethereum state/event and matching id.
5. Test invalid peer via a different sender contract, malformed payload, duplicate business id via a new GMP message, direct unapproved execute; confirm no state mutation. Test gas shortage/top-up or delayed execution where feasible and confirm no duplicate effects. Do not confuse transport replay rejection with business replay protection.
6. Record observed timing, actual native test-token fees per direction, hashes, explorer links, and outcome. Retry existing intent after a failed delivery; timeout alone is never permission to mint, refund or unlock in future collateral flow.

## Evidence table
| Gate | Status | Evidence |
|---|---|---|
| Public config and source inspection | PASS (documentation only) | links above |
| RPC gateway existence | PASS | preflight and run #7 |
| Compatible builds and mock tests | PASS | 7/7 |
| Testnet endpoints deployed | PASS | run #7 |
| EVM to Stellar | PASS (manual execution) | run #8 |
| Stellar to EVM | PASS | run #9 |
| Wrong-peer and replay checks | PASS (planned scope) | 12/12 deployed RPC simulations and approved adversarial checks |
| Gas/recovery checks | PARTIAL PASS | top-up and manual execution; automatic recovery unverified |

No code, runtime RPC calls, transactions, funded identities or deployment evidence produced in this documentation step. Do not claim integration complete.

## Deployment evidence and next test (2026-12-07 ICT)
Run #7 https://github.com/PotTy000/MultiLar/actions/runs/47691987758 succeeded. Ethereum endpoint 0x7474fB32e5bBCb74530Ecc91cDf2C54Be4c54CBc; Stellar endpoint CAN3J7XBTGYWKD72BDIZ7JZXMUNHAH5EIU74QRFIBVE3KYWHJ5QCBXXU. Stellar deployment 1b6d8d09704172857acdaa7411e9a6954a30f214844232ede7f9838366e8f73c; EVM configure 0x9b8953d012a4ac71dd21dd724b32c00745adfee1dbf06ba8c18d6cec0a88c15c; Stellar configure b6e05b93f2dc5ae74e23b06756d73a7a799367ee5d9143bbbab2dd505e14348c. New manual workflow phase0-ping-pong.yml: status first, then ping, then pong after receipt; fixed correlation ID prevents duplicate business sends. Gas estimator testnet endpoint and response parser not runtime verified; fail closed, explicit override only after independent quote. Pending delivery is not PASS. No message sent in this commit; destination execution hashes, fees, security cases and recovery remain open. Do not rerun deployment.

## Live round trip evidence (2026-12-07 ICT)
Run #8 https://github.com/PotTy000/MultiLar/actions/runs/47700554217: exact gateway-approved PING message 0x4a0615c1d186a5f2217de480df77ef99675cc7ffcd7116383467579e4a8bafd5-3; manual Stellar execute tx 3e13e9b9b3581676e6fc73b647a4a541fefcbc102d0468573a471785ef1fb06f succeeded and gateway executed flag verified. Assembled fee 0.1663196 test XLM, not actual charged fee. Run #9 https://github.com/PotTy000/MultiLar/actions/runs/47700888343: PONG source tx d01c00ebbd49cabea1048f008cb2ea31553468a7037526b4bbcae8bc88814ef7; payment 0.0536807 test XLM; final state 2/true/true at 20:59:36 UTC, about 77 seconds after submission. Bidirectional live delivery PASS; automatic recovery of PING not established. Added separate read-only security simulation workflow; no secrets, no transaction submission. It locates the unique Ethereum PongReceived event and tests specific error codes on deployed endpoints. Wrong-peer/malformed after genuine approval and business replay using new approved ID remain mock-only; Stellar admin auth is not established by recording-mode simulation. Full Phase 0 gate remains open pending security evidence and fees. No runtime test executed by this commit.

## Deployed security simulation evidence (2026-12-07 ICT)
Run https://github.com/PotTy000/MultiLar/actions/runs/47701790026: 12/12 named checks PASS (13 conditions including unique PONG event), exact contract errors asserted; state remains 2/true/true. Ethereum PONG execution tx 0x89d33151f21881df87b839a6fba054cb34079028230e14a2a20181b988e8fd89, block 12284550, command 0xe53787c73bfcf610c9f296c3052d2fe766b4aa95638e4a067e5b1c9dc03c8fae, actual execution fee 63504190984 wei. This is live RPC simulation, not submitted negative transactions. No live proof yet of approved wrong-peer, approved malformed payload, distinct approved message with duplicate business ID, or enforced Stellar admin authorization. Original endpoints are immutable and cannot originate arbitrary malformed/duplicate messages; use isolated sender and receiver fixtures without changing the original deployments. Full Phase 0 gate remains open.

## Phase 0 final review (2026-12-07 ICT)
The planned testnet messaging and security checks passed. See [final evidence](phase0-final.md) for run IDs, transaction identifiers and limitations. Original and positive-fixture fee and timing evidence was subsequently reconciled in the [receipt report](phase0-receipts.md). See [current progress](../project/progress.md) for product work. No production approval.
