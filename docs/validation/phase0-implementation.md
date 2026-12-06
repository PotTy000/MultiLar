# Phase 0 implementation
Date: 2026-12-06
Status: source committed; compilation/testnet verification pending.

Two testnet-only endpoints implement ADR 005 and the ping-pong runbook. EVM uses AxelarExecutable from pinned upstream source 30196ca7cb9479fd5f79f0668523bd2a488093ed (MIT). Stellar uses the Axelar SDK from 6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb (MIT OR Apache-2.0). No copied upstream example contract. Foundry, Rust 1.93 and SDK 25.3.1 are PoC tooling choices, not a full product stack decision. Transitive Cargo lockfile not yet generated. SDK versions and deployed interface compatibility still need build/runtime tests.

## Local checks
From contracts/ethereum:
```sh
mkdir -p lib
git clone https://github.com/axelarnetwork/axelar-gmp-sdk-solidity.git lib/axelar-gmp-sdk-solidity
git -C lib/axelar-gmp-sdk-solidity checkout 30196ca7cb9479fd5f79f0668523bd2a488093ed
forge test -vv
```
From contracts/stellar/ping-pong:
```sh
rustup toolchain install 1.93.0 --profile minimal --target wasm32v1-none
cargo +1.93.0 test
cargo +1.93.0 build --release --target wasm32v1-none
```

## Testnet steps (after local builds pass)
Refresh official deployment configuration, verify live RPC and gateway/gas addresses; use funded disposable testnet accounts only. Deploy EVM PingPong(gateway,gasService) and Stellar PingPong constructor(admin,gateway,gas_service). Configure both once: EVM chain name and Stellar contract address; Stellar chain name and EVM contract address. Quote current gas per direction. Call EVM sendPing(bytes32) with native gas, track via Axelarscan and verify Stellar received(id). Call Stellar send_pong(id,gas_token,gas_amount) with test XLM SAC address and quoted amount; verify EVM state(id)==2. Record both source/destination hashes, message IDs and fees. Do not use real funds. See runbook for negative tests and recovery. No automatic resend after successful send; recover existing Axelar message. Persistent state TTL must be maintained/restored, and testnet resets invalidate the probe. This is not production collateral code.

## Execution record
Local environment lacks cargo, rustc, forge, solc, Stellar CLI; npm registry DNS failed and Stellar RPC DNS timed out. No funded disposable wallets available in session. Local contract compilation, contract unit tests and live testnet deployment/round-trip NOT RUN. GitHub Actions configuration is intended to run mock contract tests and compile WASM; confirm actual run outcome separately. Mock gateways are not network verification. No collateral code implemented and ADR 005 gate remains open.

## GitHub Actions evidence (2026-12-06)
Source commit: 9503d9c0ec2fb3001736dfa699ec4ee05c018830.
Run: https://github.com/PotTy000/MultiLar/actions/runs/47666336969
Ethereum job 146135053607: completed success; Solc 0.8.28 compiled 12 files, 3 passed, 0 failed, 0 skipped (testDuplicateSendAndConfig, testRoundTripAndReplay, testWrongPeerMalformedAndUnapproved). Logs inspected. Stellar job 146135053838: Rust toolchain installation passed; cargo test in progress, WASM build pending at last inspection. No Stellar test result asserted. This evidence is for mock gateway tests, not Axelar delivery. RPC reachability, funded disposable accounts, real testnet deployment and both GMP directions remain unverified.

## Partial deployment recovery (2026-12-07 ICT)
Run #2 preflight passed: https://github.com/PotTy000/MultiLar/actions/runs/47678878783 ; 0.05 test ETH, 10000 test XLM, expected signers, live gateway entries. Run #3 https://github.com/PotTy000/MultiLar/actions/runs/47681365288 failed during deployment. User-provided phase0-evidence.json records EVM deployment address 0x7474fB32e5bBCb74530Ecc91cDf2C54Be4c54CBc and transaction 0xb44a785e107c414164d1b7fc911c97b44e13e29efa34f105b0e18f63751ec00e after waitForDeployment; Stellar upload 84d917f5fc28c06cee2565ea533e2061626fd1cfa796ef53d9ca311559923133 pending at submission. No Stellar contract address/configuration recorded. Exact failure not yet established. Replaced fresh deploy mode with resume to verify EVM receipt and existing code/owner/gateways, inspect previous Stellar upload result, and only proceed if successful and live WASM entry exists. If upload failed or missing, stop rather than resubmit. No new transactions sent by this update. Do not re-run old commits. Resume script has not been executed; further recovery may be required if a subsequent partial transaction succeeds. No Ping-Pong result yet.

## Recovery run #5 (2026-12-07 ICT)
https://github.com/PotTy000/MultiLar/actions/runs/47685710036: checks PASS; signer/RPC/gateway/balance checks PASS. Existing EVM deployment receipt and owner/gateway checks passed. Prior Stellar WASM upload confirmed SUCCESS with live code entry. Contract creation simulated and assembled but stopped before signing because fee exceeded the script's 10 XLM cap. Actual quote was not logged in that revision. Test balances 0.04999963396157105 ETH and 9996.2550212 XLM. New revision logs exact assembled fee in stroops/XLM, raises only testnet creation cap to 100 XLM (configuration remains 10 XLM), records signed transaction hash before submission, and bounds EVM configuration fees. This is a test-only fee budget decision, not production pricing; no fee quoted or spent by this edit. Further recovery may be necessary if a subsequent partial run sends a transaction. Do not repeat a failed run blindly; inspect evidence first. Ping-pong remains unverified.

## Recovery run #6 (2026-12-07 ICT)
https://github.com/PotTy000/MultiLar/actions/runs/47686467310: recovered EVM and Stellar WASM; create simulation quoted 2133093440 stroops (213.309344 test XLM), exceeding 100 XLM cap; stopped before signing. Current constructor calls bump(), extending instance/code TTL to network maximum; this is a plausible rent contributor, not a measured fee decomposition. Reference: https://developers.stellar.org/docs/build/guides/conventions . For this disposable testnet PoC preserve existing verified WASM rather than change/reupload bytecode; bounded creation cap 300 XLM and configuration cap 100 XLM, log minimum resource fee when available. User must manually start resume; actual fee and deployment unverified. Production TTL optimization remains required. No new transactions by this commit. If partial deployment occurs, inspect transaction evidence before any retry.

## Deployment evidence and next test (2026-12-07 ICT)
Run #7 https://github.com/PotTy000/MultiLar/actions/runs/47691987758 succeeded. Ethereum endpoint 0x7474fB32e5bBCb74530Ecc91cDf2C54Be4c54CBc; Stellar endpoint CAN3J7XBTGYWKD72BDIZ7JZXMUNHAH5EIU74QRFIBVE3KYWHJ5QCBXXU. Stellar deployment 1b6d8d09704172857acdaa7411e9a6954a30f214844232ede7f9838366e8f73c; EVM configure 0x9b8953d012a4ac71dd21dd724b32c00745adfee1dbf06ba8c18d6cec0a88c15c; Stellar configure b6e05b93f2dc5ae74e23b06756d73a7a799367ee5d9143bbbab2dd505e14348c. New manual workflow phase0-ping-pong.yml: status first, then ping, then pong after receipt; fixed correlation ID prevents duplicate business sends. Gas estimator testnet endpoint and response parser not runtime verified; fail closed, explicit override only after independent quote. Pending delivery is not PASS. No message sent in this commit; destination execution hashes, fees, security cases and recovery remain open. Do not rerun deployment.

## Ping probe run #2 (2026-12-07 ICT)
https://github.com/PotTy000/MultiLar/actions/runs/47693453872 failed at estimate_ping with unrecognized quote response. State 0 / received false / replied false; no transaction or payment submitted. Official https://docs.axelar.dev/gmp/gas/estimate-and-pay documents direct response and showDetailedFees totalFee. Prior parser incorrectly required result envelope. Request detailed fees and accept explicit totalFee fields or scalar integer, reject API errors, unsafe numbers and out-of-budget values; log response field names only. Actual response body unavailable in previous run; fix not yet live verified. Gas limit/multiplier and caps unchanged. Run fresh ping after commit, no deployment.

## Gas recovery (2026-12-07 ICT)
PING source confirmed in run 47693881449; original tx 0x4a0615c1d186a5f2217de480df77ef99675cc7ffcd7116383467579e4a8bafd5, Gateway log index 26. User's Axelarscan screenshot shows approved but execution insufficient gas (477218 vs 922348). UI top-up estimate failed with 200000000 gas and insufficient funds; actual required execution cost not established. New recover_check / recover_gas modes verify source receipt and exact ContractCall event, fixed Gas Service, Sepolia and original signer; check prior NativeGasAdded logs and pending destination state. Fixed additional 0.00005 test ETH is a deliberately bounded experiment (~12.75x original payment), not an Axelar guaranteed quote. Estimate with 300000 gas ceiling; maximum execution budget 0.001 test ETH. Run recover_check first (no transaction), then manually recover_gas if estimate acceptable. No automatic repeat after submission; inspect hash and status. Reference https://docs.axelar.dev/gmp/gas/add-gas-and-refunds . No new transaction or runtime validation in this commit.
