# Phase 0 — approved-message adversarial validation

> **Current applicability (2026-12-07 ICT):** Historical completed fixture validation; final evidence supersedes early NOT RUN statements. Warning: verify_positive can submit a signed Stellar transaction if delivery is incomplete. No dispatch or re-execution authorized by this document. See [active project control](../project/README.md).
Date: 2026-12-07 ICT
Status: planned approved-message and authorization checks PASS; see final review.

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

## Workflow implementation
Manual workflow .github/workflows/phase0-adversarial.yml and scripts/phase0/adversarial.mjs added. Start admin_check (no transaction, raw RPC enforce/record differential controls). Source: https://stellar.github.io/js-stellar-sdk/reference/network-rpc/ and https://docs.infura.io/reference/stellar/json-rpc-methods/simulatetransaction/. Then deploy_sender once, record address; deploy_receiver once with sender, record receiver; configure_receiver with both; send and verify each case with both addresses and recorded source tx. Positive verification may submit a manual destination transaction, all negative verifications simulate only. Use positive before replay. Fee caps 0.005 ETH execution per source transaction, 0.00005 ETH per probe payment, 300 XLM creation and 100 XLM other Stellar operations. Do not re-run deployment if a hash was recorded; inspect it first. All stages remain untested in runtime, including synthetic account auth control, contract XDR accessor and exact event index. If any check fails, stop and diagnose. No transaction submitted by commit.

## Admin check recovery (2026-12-07 ICT)
Run 47703037538 failed positive control: both unsigned enforce simulations returned Auth InvalidAction while recording mode reached BadConfig (#2). Explicit source-account SorobanAuthorizationEntry now binds exact configure invocation for both admin and outsider; the outsider's entry cannot authorize admin. Require admin and record controls to reach #2 and outsider to return Auth error; no submission, signing or relaxed assertion. XDR construction and RPC behavior not runtime verified yet.

## Phase 0 final review (2026-12-07 ICT)
The planned testnet messaging and security checks passed. See [final evidence](phase0-final.md) for run IDs, transaction identifiers and limitations. Original and positive-fixture fee and timing evidence was subsequently reconciled in the [receipt report](phase0-receipts.md). See [current progress](../project/progress.md) for product work. No production approval.
