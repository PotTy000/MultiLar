# ADR 005 — Ethereum Sepolia and Axelar GMP
Date: 2026-12-06
Status: Accepted for MVP validation; integration unverified.

## Decision
Select Ethereum Sepolia as first source testnet and Stellar Testnet as destination, using Axelar GMP for authenticated arbitrary messages in both directions. Solidity and Soroban Rust are the endpoint languages. The underlying mock asset stays in the Ethereum vault; no ITS/OFT/token bridge is required. Solana is deferred. This decision does not select a production chain, actual issuer asset, receipt standard, backing ratio, lending protocol or full stack.

## Rationale
Public testnet configurations and official EVM/Stellar GMP guides exist. An ERC-20 vault is comparatively straightforward; reuse Axelar verification rather than building a validator network. Axelar validators/verifiers, relayers and gateways remain trust/liveness dependencies; zero partnership dependency is not zero external infrastructure dependency.

## Validation gate
Follow [PoC runbook](../validation/axelar-ping-pong.md). Both directions must execute on real testnets and authenticate exact peers; reject wrong peers, prevent repeated business IDs and record fees/latency/transaction IDs. No collateral implementation gate passes until actual results are captured. If blocked, report and review alternative transport separately; a trusted team relay is not an Axelar test.

Related: [research](../research/source-chain-cross-chain-messaging.md), ADR 003 and 004.
