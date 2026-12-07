# ADR 005 — Ethereum Sepolia and Axelar GMP

> **D06 applicability:** Active stage is research and system design only. Actual execution, signing, simulation, measured fees and deployment evidence described here are future implementation/validation requirements, not current design prerequisites. See [canonical design gate](../project/e2e-design-gate.md) and [live task registry](../project/e2e-gap-worklist.md).
Date: 2026-12-06
Status: Accepted for MVP validation; live bidirectional delivery PASS; planned security checks PASS; original transaction fees and timing verified; Phase 1 technical review applies.

## Decision
Select Ethereum Sepolia as first source testnet and Stellar Testnet as destination, using Axelar GMP for authenticated arbitrary messages in both directions. Solidity and Soroban Rust are the endpoint languages. The underlying mock asset stays in the Ethereum vault; no ITS/OFT/token bridge is required. Solana is deferred. This decision does not select a production chain, actual issuer asset, receipt standard, backing ratio, lending protocol or full stack.

## Rationale
Public testnet configurations and official EVM/Stellar GMP guides exist. An ERC-20 vault is comparatively straightforward; reuse Axelar verification rather than building a validator network. Axelar validators/verifiers, relayers and gateways remain trust/liveness dependencies; zero partnership dependency is not zero external infrastructure dependency.

## Historical Phase 0 validation gate (completed; do not repeat)
Follow [PoC runbook](../validation/axelar-ping-pong.md). Both directions must execute on real testnets and authenticate exact peers; reject wrong peers, prevent repeated business IDs and record fees/latency/transaction IDs. No collateral implementation gate passes until actual results are captured. If blocked, report and review alternative transport separately; a trusted team relay is not an Axelar test.

Related: [research](../research/source-chain-cross-chain-messaging.md), ADR 003 and 004.

## Historical live round trip evidence (2026-12-07 ICT)

Superseded for current security status by the final evidence linked below.
Run #8 https://github.com/PotTy000/MultiLar/actions/runs/47700554217: exact gateway-approved PING message 0x4a0615c1d186a5f2217de480df77ef99675cc7ffcd7116383467579e4a8bafd5-3; manual Stellar execute tx 3e13e9b9b3581676e6fc73b647a4a541fefcbc102d0468573a471785ef1fb06f succeeded and gateway executed flag verified. Assembled fee 0.1663196 test XLM, not actual charged fee. Run #9 https://github.com/PotTy000/MultiLar/actions/runs/47700888343: PONG source tx d01c00ebbd49cabea1048f008cb2ea31553468a7037526b4bbcae8bc88814ef7; payment 0.0536807 test XLM; final state 2/true/true at 20:59:36 UTC, about 77 seconds after submission. Bidirectional live delivery PASS; automatic recovery of PING not established. Added separate read-only security simulation workflow; no secrets, no transaction submission. It locates the unique Ethereum PongReceived event and tests specific error codes on deployed endpoints. Wrong-peer/malformed after genuine approval and business replay using new approved ID remain mock-only; Stellar admin auth is not established by recording-mode simulation. Full Phase 0 gate remains open pending security evidence and fees. No runtime test executed by this commit.

## Deployed security simulation evidence (2026-12-07 ICT)
Run https://github.com/PotTy000/MultiLar/actions/runs/47701790026: 12/12 named checks PASS (13 conditions including unique PONG event), exact contract errors asserted; state remains 2/true/true. Ethereum PONG execution tx 0x89d33151f21881df87b839a6fba054cb34079028230e14a2a20181b988e8fd89, block 12284550, command 0xe53787c73bfcf610c9f296c3052d2fe766b4aa95638e4a067e5b1c9dc03c8fae, actual execution fee 63504190984 wei. This is live RPC simulation, not submitted negative transactions. No live proof yet of approved wrong-peer, approved malformed payload, distinct approved message with duplicate business ID, or enforced Stellar admin authorization. Original endpoints are immutable and cannot originate arbitrary malformed/duplicate messages; use isolated sender and receiver fixtures without changing the original deployments. Full Phase 0 gate remains open.

## Phase 0 final review (2026-12-07 ICT)
The planned testnet messaging and security checks passed. See [final evidence](../validation/phase0-final.md) for run IDs, transaction identifiers and limitations. The original fee/latency evidence is now [reconciled](../validation/phase0-receipts.md); the Phase 0 prerequisite is satisfied. Phase 1 implementation still follows its own technical review and material decision boundaries. No production approval.
