# Phase 0 — approved-message adversarial validation
Date: 2026-12-07 ICT
Status: fixture sender source added; deployment and execution not run.

## Scope and rationale
Original Ethereum PingPong only sends a valid PING once per business ID; its Stellar peer is fixed. A different sender can test wrong-peer rejection on the original Stellar receiver, but cannot reach the original receiver's payload or business replay guards because peer validation precedes them. Deploy a second Stellar receiver instance from exactly the existing WASM hash c0af31dbf372ba06a8e692b27117b047d2ad1a9d1297b725704086401aeb49f0, trusting the disposable SecurityProbeSender on Sepolia. Do not reconfigure or replace existing endpoints. Fixture has no custody or receipt token logic. Use real Axelar approval, not a mock or fabricated proof.

## Cases
1. Wrong peer: sender fixture -> original Stellar receiver, valid PING with fresh ID. Require exact Gateway is_message_approved tuple and contract error #3 (WrongPeer), original state and fresh ID unchanged.
2. Positive fixture PING: fixture sender -> fixture receiver, valid PING with distinct ID. Require received=true and is_message_executed=true, via relayer or manually authenticated execute.
3. Malformed: same fixture sender -> fixture receiver, invalid bytes. Require real approval and contract error #4 (BadMessage), no business mutation.
4. Business replay: same fixture sender -> fixture receiver, second distinct GMP message with identical business ID and payload. Require real approval, different GMP ID and contract error #5 (BadState), original received flag remains true.
5. Stellar admin: use a non-admin source account and an enforced auth simulation with no admin signature. Require authorization-specific rejection, not merely already-configured or BadState. Recording-mode simulation cannot establish this. If RPC does not support enforce mode, use a bounded test-only signed negative transaction after independent simulation and explicit review, or mark blocked.

## Safety and sequence
Separate deployment, send, verification, and authorization stages; preserve hashes and fixture addresses, check known signer and network, use test tokens only, cap all fees, prevent duplicate probe nonces. Invalid-message tests may use read-only simulation after real Gateway approval; no need to submit transactions known to fail. A simulated rejection is not a failed on-chain transaction. Do not ask relayer to endlessly retry invalid probes. No production claims and no collateral work until the gate is reviewed. Actual fee evidence and automatic PING recovery remain separate limitations.

## Current evidence
12/12 live security simulation checks passed in run 47701790026. The four remaining cases are NOT RUN. The sender source is not compiled or deployed by this commit.
