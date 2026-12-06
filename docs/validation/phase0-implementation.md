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
