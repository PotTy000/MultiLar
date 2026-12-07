# MultiLar product EVM contracts

TEST-AAPL is a mock ERC-20 without financial or equity rights. The constructor assigns exactly 100,000 units at 18 decimals to the supplied test distributor. There is no privileged post-deployment mint, burn, transfer, or upgrade function. The fixture has no network dependency once compiled and should only be deployed as test infrastructure.

From this directory, run `bash bootstrap.sh`, then `forge fmt --check` and `forge test -vv` using Foundry v1.5.1. Foundry resolves Solc 0.8.28. The bootstrap uses [OpenZeppelin Contracts v5.4.0](https://github.com/OpenZeppelin/openzeppelin-contracts/tree/c64a1edb67b6e3f4a15cca8909c9482ad33a02b0), licensed MIT. The Phase 0 contracts and deployment tools use separate paths.

The product vault and v1 wire are covered by local Foundry tests with mocked Axelar dependencies. See [wire v1](../../docs/design/phase1-wire-v1.md). The bootstrap also fetches the [Axelar GMP SDK](https://github.com/axelarnetwork/axelar-gmp-sdk-solidity/tree/30196ca7cb9479fd5f79f0668523bd2a488093ed), licensed MIT, at the commit used by Phase 0. Do not use the original probe as a vault peer. Deployment, current gateway and service address checks, Stellar controller integration and live settlement require separate evidence.

## Current compatibility boundary
The current contracts are historical feasibility code, not the final product specification. ADR 008 requires READY before locks; ADR 009 requires per-lock immutable cancellation/refund evidence and authenticated CANCEL/CANCEL_ACK; ADR 010 requires hybrid fee design. Current wire encodes LOCK/RELEASE only and vault stores no per-lock refund intent. Preserve existing vectors and tests; extend only after design gate PASS and separate execution authorization. See canonical architecture and task registry. No deployment is authorized by this README.
