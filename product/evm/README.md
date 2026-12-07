# MultiLar product EVM contracts

TEST-AAPL is a mock ERC-20 without financial or equity rights. The constructor assigns exactly 100,000 units at 18 decimals to the supplied test distributor. There is no privileged post-deployment mint, burn, transfer, or upgrade function. The fixture has no network dependency once compiled and should only be deployed as test infrastructure.

From this directory, run `bash bootstrap.sh`, then `forge fmt --check` and `forge test -vv` using Foundry v1.5.1. Foundry resolves Solc 0.8.28. The bootstrap uses [OpenZeppelin Contracts v5.4.0](https://github.com/OpenZeppelin/openzeppelin-contracts/tree/c64a1edb67b6e3f4a15cca8909c9482ad33a02b0), licensed MIT. The Phase 0 contracts and deployment tools use separate paths.
