# Axelar bidirectional ping-pong validation runbook
Date: 2026-12-06 | Status: PLANNED / NOT RUN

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
| RPC gateway existence and interfaces | NOT RUN | pending |
| Compatible builds and local tests | NOT RUN | pending |
| Testnet endpoints deployed | NOT RUN | pending |
| EVM to Stellar | NOT RUN | pending |
| Stellar to EVM | NOT RUN | pending |
| Wrong-peer and replay checks | NOT RUN | pending |
| Gas/recovery checks | NOT RUN | pending |

No code, runtime RPC calls, transactions, funded identities or deployment evidence produced in this documentation step. Do not claim integration complete.
