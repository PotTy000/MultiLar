# Deployment

## Scope

Deploy to Ethereum Sepolia and Stellar Testnet using one mock collateral asset and an isolated Blend pool. Read Reflector on Stellar Mainnet; publish prices only to the Testnet adapter. This is a deployment plan, not a record of completed deployment.

## Dependencies

| Component | Technology |
|---|---|
| Ethereum Smart Contracts | Solidity, Foundry, OpenZeppelin |
| Stellar Smart Contracts | Rust, Soroban SDK |
| Cross-chain Messaging | Axelar |
| Oracle | Reflector |
| Lending Protocol | Blend |
| Backend | NestJS, Node.js, TypeScript |
| Frontend | Next.js, React, TypeScript |
| Database | PostgreSQL |
| Blockchain SDKs | ethers.js, Stellar SDK, Varial SDK |
| Infrastructure | Docker, Docker Compose |

## Infrastructure

| Service | Deployment |
|---|---|
| Reverse proxy | HTTPS entry point for the frontend and API |
| Next.js frontend | Browser wallet connections and transaction preparation |
| NestJS API | Read-only endpoints |
| Indexer | Reads finalized chain data and writes PostgreSQL |
| PostgreSQL | Private network; five tables defined in [Database](database.md) |
| Oracle publisher | Separate process with dedicated signing credentials |

Use Docker Compose for the application services. Do not publish PostgreSQL ports. Wallet operations stay in the browser.

Record exact compatible dependency releases, lockfiles and build digests in implementation manifests. Retain the [prototype dependency pins](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/product/evm/bootstrap.sh) and [previous dependency baseline](https://github.com/PotTy000/MultiLar/blob/a9a15f2e142c6b93ea958b60bccb41e983ae0141/docs/deployment.md#dependencies) as compatibility references.

## Official fixture artifacts

| Label | Pinned release | SHA-256 of Wasm bytes |
|---|---|---|
| BlendPool | [Blend V2 pool](https://github.com/blend-capital/blend-contracts-v2/releases/tag/v2.0.0_pool_cli22.0.1) | a41fc53d6753b6c04eb15b021c55052366a4c8e0e21bc72700f461264ec1350e |
| BlendFactory | [Blend V2 factory](https://github.com/blend-capital/blend-contracts-v2/releases/tag/v2.0.0_pool-factory_cli22.0.1) | 31328050548831f63d2b72e37bcfd0bb7371b7907135755dbe09ed434d755ca9 |
| Backstop | [Blend V2 backstop](https://github.com/blend-capital/blend-contracts-v2/releases/tag/v2.0.0_backstop_cli22.0.1) | c1f4502a757e25c611f5a159bc1ab0eef64085adac6c68123dca66e87faffbc2 |
| CPAL | [Comet V1 pool](https://github.com/CometDEX/comet-contracts-v1/releases/tag/v1.0.0_contracts_v1.0.0.wasm) | 8abc28913035c07411ed5d134e6bfeab4723d97ddd4d1a22a0605d35c94d1a36 |
| CometFactory | [Comet V1 factory](https://github.com/CometDEX/comet-contracts-v1/releases/tag/v1.0.0_factory_v1.0.0.wasm) | bf7adb09076853eb3aa569278754111d86e161e35e7dc6a984ecde2b9d6700ae |
| Emitter | [Blend V1 emitter](https://github.com/blend-capital/blend-contracts/releases/tag/v1.0.0_emitter_v1.0.0.wasm) | 438a5528cff17ede6fe515f095c43c5f15727af17d006971485e52462e7e7b89 |

Verify installed artifact and ABI hashes against the pinned releases. Preserve AGPL source/license/attribution separately from MIT utilities. Release hash matching is not proof of reproducible compilation.

Source pins: Comet ef4cbfad0a35202ad267c14d163d2f362995a8d3; Emitter 1c1dabab2a6a71f6354d6d59f4307b99760ef3eb; utilities b05242df30b6b6caf9d317646f754541824a5a8b. See [Blend integration](smart-contract.md#blend-pool-interfaces-and-ownership) and [source provenance](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/design/e2e-credit-fixture.md#source-to-release-manifest).

## Deployment Configuration

| Configuration | Details |
|---|---|
| Networks | Ethereum Sepolia and Stellar Testnet, with verified chain IDs, network passphrase and chain anchors. |
| Cross-chain messaging | Axelar Gateway and Gas Service addresses and network aliases on both chains. |
| Assets | USTRY, S-USTRY, USDC, MLBLND and CPAL; record contract addresses, decimals, issuers and applicable limits. |
| Smart contracts | Vault, receipt controller, receipt token, oracle adapter and Blend fixture contracts; record verified addresses, code and configuration hashes. |
| Oracle | Reflector Mainnet USTRY/USDC feed identity, denomination, precision and update resolution. |
| Accounts | Deployment, funding, governance, publisher and recovery roles, with their authorized addresses and scopes. |
| Fees | Network, restoration and Axelar fees, with limits per action and payer. |

Store the deployment configuration as JSON outside PostgreSQL, including the active configuration per environment and retained immutable compatible attachments. Keep credentials separate. Verify the configured network and contract bindings before enabling transactions.

Configuration identity:

- `manifest_digest` (API) and `recorded_manifest_hash` (database) identify verified configuration. Retain the [existing field definitions and encoding](https://github.com/PotTy000/MultiLar/blob/a8dc0c974ea492a3f2ea26c0a9c1de9a8a1ce8e3/docs/deployment.md#manifest-and-journal).
- The plan digest identifies setup records only; the bridge domain follows [Bridge delivery](bridge-delivery.md#route-identity-and-units).
- Keep prior compatible configurations. A network reset or wrong route requires new identities and domain. Frontend and indexer recheck configuration identity and chain anchors.

### Deployment log

The deployment script records each step and its outcome. No separate deployment logging service is required.

| Field | Description |
|---|---|
| Step | Deployment or configuration action. |
| Status | Unknown, failed or finalized. |
| Transaction | Transaction hash and final block or ledger, when available. |
| Result | Verified contract address, configuration and relevant chain evidence. |
| Fees | Applicable fee limits and recorded transaction costs. |

Keep the original attempts and append verification results. Treat an atomic transaction as one step. Resume from verified chain state; never redeploy or retry an unresolved transaction solely because of a timeout. Retain the original signed intent and evidence across compatible configuration updates.

## Asset bindings

| Asset key | Network | Binding and metadata |
|---|---|---|
| `USTRY` | Ethereum Sepolia | ERC-20 contract for the test collateral. Symbol `USTRY`, 18 decimals. |
| `S-USTRY` | Stellar Testnet | Soroban receipt contract. Symbol `S-USTRY`, 7 decimals. |
| `USDC` | Stellar Testnet | Stellar Asset Contract derived from asset code `USDC` and the configured `IssuerUSDC` address, with 7 decimals. |

Use these exact keys in the deployment configuration for borrower-facing assets. Identify each asset by its network and contract binding when validating a transaction. `MLBLND` and `CPAL` are separate fixture assets for the Blend backstop setup.

## Deployment order

1. **Pre-deployment checks**

   Verify independent network anchors, authoritative route, ABI, artefact and actor scopes. Pin test fees and funded balances for the intended stage.

2. **Deploy USTRY, the controller and S-USTRY**

   Deploy USTRY with the configured CollateralFunder as initialHolder and deploy the unbound controller. Deploy S-USTRY with that controller. Verify both symbols, the 18/7 decimals, bytecode and contract bindings.

3. **Deploy and bind the Sepolia vault**

   Compute wire READY digest. Deploy vault with exact controller/alias/asset/digest. Derive domain. BridgeSetup signs one-shot bind on Stellar. Verify peer/digest, consumed bind and linked token both sides.

4. **Confirm READY**

   Team is the default fee payer for announce_ready. If an independently authorized payer commits the exact same valid bound READY first, adopt its original event and recover its original transport. Require exact Stellar ready plus source gateway event and matching finalized EVM Ready plus true vault ready. Then expose lock.

5. **Allocate source collateral**

   After both READY checks pass, CollateralFunder signs the ERC-20 transfer of 100 USTRY (`100 * 10^18` source raw units) to the healthy demo depositor. Verify the exact finalized wallet credit before the lock preflight. Allocate any separate fixture inventory under its own authorized deployment step. See the [approved stage ordering](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/design/e2e-collateral-control.md#deployment-stage-checks).

6. **Install artifacts and fund test accounts**

   Install official pinned artefacts and exact two test SACs. Issuer signs only [fixture allocations](smart-contract.md#reserve-parameters-and-inventory), each holder authorizes own trustline and operators verify issuer flags/provenance. Fund the maker for the liquidation test. Once pre-deployment checks pass, this can run alongside bridge setup.

7. **Create CometFactory**

   Setup installs bootstrap and invokes `create_comet_factory()->Address` to create no-arg legacy CometFactory then `init(pool_wasm_hash:BytesN<32>)` atomically.

8. **Create the Comet pool**

   CometController signs CometFactory `new_c_pool(salt:BytesN<32>,controller:Address,tokens:Vec<Address>,weights:Vec<i128>,balances:Vec<i128>,swap_fee:i128)->Address` with independent salt, self, [MLBLND,USDC], [8000000,2000000], [2000000000000,100000000000], 30000. CometController authorizes both nested SAC transfers for those exact inputs. Verify factory registration, CPAL 7 decimals, initial raw supply 1000000000, weights and token balances. Transfer 950000000 CPAL raw to BackstopLP.

9. **Create Emitter and BlendFactory**

   Setup invokes bootstrap `create_emitter()->Address` to create and `initialize(blnd_token:Address,backstop:Address,backstop_token:Address)` with MLBLND, predicted Backstop, CPAL atomically. Deploy BlendFactory with `PoolInitMeta{pool_hash:BytesN<32>,backstop:Address,blnd_id:Address}` using preregistered pool blob, predicted Backstop and MLBLND.

10. **Deploy Backstop**

   Setup deploys Backstop with positional (CPAL, Emitter, MLBLND, USDC, BlendFactory, empty Vec<(Address,i128)>). Confirm initialized links.

11. **Deploy the oracle adapter and Blend pool**

   After binding the Sepolia vault and deploying Backstop, deploy the adapter using the configured Testnet receipt and USDC contracts and the pinned Mainnet USTRY/USDC feed. Verify the source value, observation time and the unit USDC quote. PoolAdmin signs BlendFactory `deploy(admin:Address,name:String,salt:BytesN<32>,oracle:Address,backstop_take_rate:u32,max_positions:u32,min_collateral:i128)->Address` using self, `MultiLar USTRY Test Fixture`, fixed selected salt, adapter, 1000000, 4, 0. PoolAdmin additionally authorizes the nested pool constructor for the exact arguments. Verify is_pool registration, oracle, admin, linked backstop and status 6.

12. **Activate and fund the Blend pool**

   Queue and apply reserves in exact order. BackstopLP authorizes `deposit(from:Address,pool:Address,amount:i128)` and exact nested 950000000 raw CPAL transfer, then PoolAdmin sets status 0 after threshold test. Lender supplies 20000000000 raw USDC via request 0. Verify funding, reserve setup and fresh prices. The app enables borrowing once READY is confirmed and the Blend pool is active and funded.

13. **Run the borrowing demo**

   Run the loan demo once authorized. Verify deployment details, liquidation, cancellation and recovery in their own tests.

**Contract address derivation**

| Deployment | Address derivation |
|---|---|
| Bootstrap, factory and Backstop | Setup deployer with independent 32-byte salts |
| CometFactory and Emitter | Bootstrap deployer with independent salts |
| CPAL and Blend pool | Respective factory, effective salt Keccak256(base_salt \|\| ASCII(canonical G-address)), using CometController/PoolAdmin |
| Stellar Asset Contracts | Exact asset code and issuer |

Stellar Contract ID is SHA-256 of XDR HashIDPreimage::ContractId under the Testnet network ID. Resolve predicted Backstop and CPAL addresses before bootstrap and forward bindings; verify actual addresses before dependent steps.

**Bootstrap interface**

| Constructor field | Type |
|---|---|
| setup | Address |
| CometFactory code hash, salt | BytesN<32> |
| Expected CometFactory | Address |
| Pool code hash | BytesN<32> |
| Emitter code hash, salt | BytesN<32> |
| Expected Emitter | Address |
| MLBLND, predicted Backstop, CPAL | Address |

All constructor fields are immutable. Track independent consumed flags for CometFactory and Emitter. Verify exact setup auth, prohibit arbitrary invocation, verify expected child address, initialize and mark consumed in one transaction. Child failure rolls back all effects. Atomic initialization prevents exposed unauthenticated first calls.

Event: `(fixture_child,stage Symbol)`, data child Address. Errors: 1 InvalidConfig, 2 AlreadyConsumed, 3 AddressMismatch.

**Backstop verification**

At initial fixed balances, with s=10^7 and allocated raw LP q out of total T, whole reserve units A are floor(floor(q*floor(A*s/T)/s)/s). Require `B^4 * U >= 10^25` and queued fraction <5000000.

| Raw CPAL allocation | Expected threshold result |
|---:|---|
| 910299999 | Fail |
| 910300000 | Pass |
| 950000000 | Selected allocation |

Verify live pool_data and status, not the model alone. Resolve uncertain transaction and state before retry; reuse verified results. Retry the same step only after proven failure/noncommit. Completion requires all prerequisites and exact current readback. Never compensate across chains or redeploy over uncertain collateral.