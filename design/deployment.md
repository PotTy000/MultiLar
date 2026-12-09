# Deployment and technical risks

## Implementation directories and dependencies

These paths refer to the implementation repository. Use the TDD as ABI and behavior contract for future source.

| Path | Module contract |
|---|---|
| `product/evm/src/{TestUstry,CollateralVault,CollateralWire}.sol` | Fixture token, custody endpoint and Solidity codec. Existing TestAapl remains prototype. |
| `product/stellar/wire/src/lib.rs`, `product/stellar/controller/src/lib.rs`, `product/stellar/receipt/src/lib.rs` | Rust wire, derived Gateway executable and restricted token. |
| `product/stellar/oracle/src/lib.rs`, `product/stellar/fixture-bootstrap/src/lib.rs` | SEP-40 adapter and scoped atomic bootstrap. |
| `product/app/shared/src/{manifest,wire,interfaces}.ts` | Parse exact config, canonical hashes/ABI and DTOs consumed by UI and worker. |
| `product/app/observer/src/{worker,evm,stellar,projection,api}.ts`, `product/app/observer/migrations/` | Separate worker and HTTP processes, index/read ownership and SQL migrations. |
| `product/app/web/src/{main,routes,actions}.tsx`, `product/app/web/src/wallets/{evm,stellar}.ts` | Static UI, operation intent state, signer adapter. |
| `product/app/oracle-relayer/src/{main,source,outbox,publisher}.ts`, `scripts/testnet/` | Isolated Testnet publisher and authorized setup/fee observation tooling. |

Solidity 0.8.28, Foundry 1.5.1, OpenZeppelin c64a1edb67b6e3f4a15cca8909c9482ad33a02b0 and Axelar EVM 30196ca7cb9479fd5f79f0668523bd2a488093ed per [source pins](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/product/evm/bootstrap.sh). Rust 1.93.0, wasm32v1-none, Soroban SDK 25.3.1 and Axelar Stellar 6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb. Node 22 LTS (≥22.12), TypeScript 5.9, React 19, Vite 7, PostgreSQL 17, pg 8, ethers 6.15.0, Stellar SDK 14.4.2 and Varial SDK 7.0.0. Pin exact compatible patched releases, lockfile, ABI and build/digest at implementation release. This source design retains a static React/Vite bundle and native Node read HTTP behind TLS. No SSR, framework runtime or user-auth service is required. Compose connects proxy/API/worker/DB without public DB sockets. The publisher runs separately with signer-specific secrets. [Vite 7 engines](https://github.com/vitejs/vite/blob/v7.3.5/packages/vite/package.json) · [Node 22 HTTP](https://nodejs.org/docs/latest-v22.x/api/http.html)

### Official fixture artifacts

| Label | Pinned release | SHA-256 of Wasm bytes |
|---|---|---|
| BlendPool | [Blend V2 pool](https://github.com/blend-capital/blend-contracts-v2/releases/tag/v2.0.0_pool_cli22.0.1) | a41fc53d6753b6c04eb15b021c55052366a4c8e0e21bc72700f461264ec1350e |
| BlendFactory | [Blend V2 factory](https://github.com/blend-capital/blend-contracts-v2/releases/tag/v2.0.0_pool-factory_cli22.0.1) | 31328050548831f63d2b72e37bcfd0bb7371b7907135755dbe09ed434d755ca9 |
| Backstop | [Blend V2 backstop](https://github.com/blend-capital/blend-contracts-v2/releases/tag/v2.0.0_backstop_cli22.0.1) | c1f4502a757e25c611f5a159bc1ab0eef64085adac6c68123dca66e87faffbc2 |
| CPAL | [Comet V1 pool](https://github.com/CometDEX/comet-contracts-v1/releases/tag/v1.0.0_contracts_v1.0.0.wasm) | 8abc28913035c07411ed5d134e6bfeab4723d97ddd4d1a22a0605d35c94d1a36 |
| CometFactory | [Comet V1 factory](https://github.com/CometDEX/comet-contracts-v1/releases/tag/v1.0.0_factory_v1.0.0.wasm) | bf7adb09076853eb3aa569278754111d86e161e35e7dc6a984ecde2b9d6700ae |
| Emitter | [Blend V1 emitter](https://github.com/blend-capital/blend-contracts/releases/tag/v1.0.0_emitter_v1.0.0.wasm) | 438a5528cff17ede6fe515f095c43c5f15727af17d006971485e52462e7e7b89 |

Source pins for Comet ef4cbfad0a35202ad267c14d163d2f362995a8d3, Emitter 1c1dabab2a6a71f6354d6d59f4307b99760ef3eb and utilities b05242df30b6b6caf9d317646f754541824a5a8b. Blend V2 pin in [credit](credit.md#pool-interfaces-and-ownership). Verify code/ABI hashes against installed artifact. Keep AGPL source/license/attribution independently of MIT-licensed utilities. Matching release hash alone does not prove compiler reproducibility. [Source and release provenance](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/design/e2e-credit-fixture.md#source-to-release-manifest)

## Manifest and journal

Plain canonical RFC 8785 JSON. All raw amounts, sequence/height, native fees and decimals are unsigned decimal strings; exact chain hash is 64 lower hex. EVM addresses use canonical 0x form, Stellar addresses checksum-verified uppercase. Types and canonical map fields:

| Record | Required structure |
|---|---|
| Plan | {schema:1,design_revision,environment:"testnet",evm,stellar,artifacts,assets,feeds,roles,steps,fee_rules,validation_ids}. Map keys use stage/artifact/actor labels below. Pins revision of approved sources and explicit validation IDs. |
| evm, stellar | evm={chain_id:"11155111",anchor_height,anchor_hash,alias,gateway,gas_service}. stellar={network_id,passphrase,anchor_height,anchor_hash,alias,gateway,gas_service,xlm_sac}. |
| Artifacts | label→{chain,release,revision,byte_sha256,abi_sha256,evm_creation_sha256:null or Hash,immutable_layout_sha256:null or Hash}. For EVM add creation and canonical immutable reference layout hashes and use byte_sha256 for runtime template in the plan; set the two EVM-only fields null for Stellar. Then verify derived runtime from exact immutables and finalized constructor. Pin Stellar Wasm content or built-in SAC executable XDR hash. For configured upgradeable gateways verify proxy, implementation/binding/version hashes and any distinct configured auth module, holding dispatch on drift. |
| Assets / feeds | assets label→{chain,binding,decimals,cap_raw:null or decimal,issuer:null or Address,asset_code:null or string}. Issued classic assets have code and issuer. feeds keyed bond/usd with {network_id,feed,base:{kind,value},asset:{kind,value},decimals,resolution}, kind stellar/other as in Oracle. |
| Roles / steps | roles label→{chain,address:Address or null,scopes:string[]}; only Maker/Keeper may be unresolved before V3.c. steps label→{stage,signer,contract,entry,args:[{type,value}],salt:Hash or null}. Exact named argument values or {ref:label} resolved once. |
| Fee rules | key stage:actor:action→{chain,unit,attempt_cap,inclusion_cap,resource_cap,restore_cap,gmp_cap,total_cap}; chain evm/stellar, unit wei/stroop. Unused category zero. |
| Attachment | {plan_digest,domain,contracts:{label:{chain,address,code_sha256,config_sha256}},roles:{label:Address}}. Include only verified bindings. Pre-C2 store artifact/role/stage results in the journal without a resolved attachment. config_sha256 hashes canonical exact immutable/bound configuration readback (code/version, immutable constructor fields and local route/domain or asset/role), separately from byte hash. Write live flags such as ready, pool status and consumed markers in stage observations. |
| Stage evidence | Append-only key (plan_digest,stage,step,attempt,observation), using exact deterministic step label and increasing observation index. Each independent top-level transaction has one step. Nested deployment, initialization and transfers are evidence in that step and never split a prescribed atomic call. Append verification updates without changing previous facts. Store attachment digest or null, prepared invocation digest, fee-rule ref, tx hash or null, state unknown/failed/finalized, final height/hash if known, output bindings/code/config/transport evidence with exact source call. |

Plan digest SHA-256 of canonical Plan bytes, used only for setup/evidence before actual identities. Resolved `manifest_digest` SHA-256 of canonical Attachment (includes plan_digest). Domain defined only by [wire](transport.md#route-identity-and-units). Recheck bridge anchors and manifest pin in released UI and worker. Attach compatible later bindings without overwriting prior verified refs; keep historical snapshots and journals by digest. Extending a compatible attachment on same domain preserves in-flight accounting and the original signed intent. Wrong route or reset quarantines affected prefix, requires new plan, actual identities, domain, and no reused salts. No unsigned stale plan can be used as pending outcome evidence.

Core custody roles: BridgeSetup and payer role for READY, SourceDepositor and StellarHolder are runtime wallet subjects. Fixture: Setup, IssuerBLND, IssuerUSD, CometController, BackstopLP, PoolAdmin, Lender, Borrower, Maker, Keeper, OraclePublisher, OracleGuardian, RecoverySponsor. Distinct privileged keys and custody/funding actor scopes. Pair token classic codes MLBLND and MLTUSD (logical TBLND and TUSD), test flags with no clawback/freeze restrictions for fixture holders, verify separate issuers/trustlines. Test user balances sourced from authorized allocations only; no partner resources. Exact signer identities or code-at-address proof is future preflight.

## Execution order

| Stage | Call and mandatory evidence |
|---|---|
| C0 | Verify independent network anchors, authoritative route, ABI, artefact and actor scopes. Pin test fees and funded balances for the intended stage. |
| C1 | Install TestUstry and unbound controller. Deploy receipt with controller fixed, verify exact 18/7 decimals, code and refs. |
| C2 | Compute wire READY digest. Deploy vault with exact controller/alias/asset/digest. Derive domain. BridgeSetup signs one-shot bind on Stellar. Verify peer/digest, consumed bind and linked token both sides. |
| C3 | Team is the default fee payer for announce_ready. If an independently authorized payer commits the exact same valid bound READY first, adopt its original event and recover its original transport. Require exact Stellar ready_v1 plus source gateway event and matching finalized EVM Ready plus true vault ready. Then expose lock. |
| F0 | Install official pinned artefacts and exact two test SACs. Issuer signs only [fixture allocations](credit.md#reserve-parameters-and-inventory), each holder authorizes own trustline and operators verify issuer flags/provenance. Maker funds deferred to V4.c. Can run after C0 in parallel with bridge. |
| F1 | Setup installs bootstrap and invokes `create_comet_factory()->Address` to create no-arg legacy CometFactory then `init(pool_wasm_hash:BytesN<32>)` atomically. |
| F2 | CometController signs CometFactory `new_c_pool(salt:BytesN<32>,controller:Address,tokens:Vec<Address>,weights:Vec<i128>,balances:Vec<i128>,swap_fee:i128)->Address` with independent salt, self, [TBLND,TUSD], [8000000,2000000], [2000000000000,100000000000], 30000. CometController authorizes both nested SAC transfers for those exact inputs. Verify factory registration, CPAL 7 decimals, initial raw supply 1000000000, weights and token balances. Transfer 950000000 CPAL raw to BackstopLP. |
| F3 | Setup invokes bootstrap `create_emitter()->Address` to create and `initialize(blnd_token:Address,backstop:Address,backstop_token:Address)` with TBLND, predicted Backstop, CPAL atomically. Deploy BlendFactory with `PoolInitMeta{pool_hash:BytesN<32>,backstop:Address,blnd_id:Address}` using preregistered pool blob, predicted Backstop and TBLND. |
| F4 | Setup deploys Backstop with positional (CPAL, Emitter, TBLND, TUSD, BlendFactory, empty Vec<(Address,i128)>). Confirm initialized links. |
| F5 | Depends C2/F4. Instantiate adapter with exact pair. Verify fresh pair. PoolAdmin signs BlendFactory `deploy(admin:Address,name:String,salt:BytesN<32>,oracle:Address,backstop_take_rate:u32,max_positions:u32,min_collateral:i128)->Address` using self, `MultiLar USTRY Test Fixture`, fixed selected salt, adapter, 1000000, 4, 0. PoolAdmin additionally authorizes the nested pool constructor for the exact arguments. Verify is_pool registration, oracle, admin, linked backstop and status 6. |
| F6 | Queue and apply reserves in exact order. BackstopLP authorizes `deposit(from:Address,pool:Address,amount:i128)` and exact nested 950000000 raw CPAL transfer, then PoolAdmin sets status 0 after threshold test. Lender supplies 20000000000 raw TUSD via request 0. Verify actual funding/setup/freshness; app enables credit only with C3 and F6. |
| D1 | Run the separately authorized healthy lane. B06 and V4/V5/V6 technical validation remain separate gates. |

Use explicit independent 32-byte salts per deployment label. Stellar Contract ID is SHA-256 of XDR HashIDPreimage::ContractId under Testnet network ID. SAC derived from exact asset code/issuer. Setup deployer sets bootstrap, factory and Backstop direct addresses. Bootstrap deploys CometFactory/Emitter children. CPAL/pool use factories and effective salts Keccak256(base_salt || ASCII(canonical G-address)), with CometController/PoolAdmin respectively. Resolve predicted Backstop/CPAL before bootstrap and forward bindings, verify actual prior to each dependent step. Constructor for bootstrap takes fixed immutable setup, CometFactory code hash/salt/expected address, pool code hash, Emitter code hash/salt/expected address, TBLND, predicted Backstop and CPAL; code hashes/salts BytesN<32>, address refs Address. Consumed flags indexed by F1/F3; verify setup auth with no arbitrary invocation, ensure expected child address, initialize in same tx, then set consumed, emitting (fixture_child,stage Symbol), data child Address. Codes 1 InvalidConfig, 2 AlreadyConsumed, 3 AddressMismatch; child failure aborts all effects. Each init is one indivisible transaction to avoid exposed unauthenticated first calls.

Expected backstop verification at initial fixed balances: with s=10^7 and allocated raw LP q out of total T, whole reserve units A are floor(floor(q*floor(A*s/T)/s)/s). Require B^4×U ≥10^25 and queued fraction <5000000. Reference q=910299999 fails and q=910300000 passes, q=950000000 is selected. Verify live `pool_data`/status, not model alone. On uncertain step resolve exact tx and state; reuse previously verified result, and retry that same step only after proven failure/noncommit. Completion requires every prerequisite step and exact current readback. No compensation across networks or redeploying over uncertain collateral.

## Budget and controls

Cost EVM max gas × fee plus exact payable GMP deposit. Stellar inclusion, resource and only independent restore operations separate, then exact GMP spend. Aggregate over bounded role attempts, ceil 30% network fee contingency, add exact deposits and account/trustline reserves. Independent caps and separate funding per role. Require runtime exact auth and fee limits on the actual deployment before provisioning. Enforce special [recovery](transport.md#funding-and-retry) and [publisher](oracle.md#publisher-and-operations) ceilings. Never count fee/restoration or cash twice.

Poll Stellar closed head every 10s and Sepolia finalized head every 30s. Alert on 36 Stellar ledgers of lag, 24 EVM finalized blocks, 3 repeated failures, retention margin <one day, delivery pending at 5 minutes, endangered TTL, insufficient eligible budget or readiness difference. Alert immediately for exact canonical contradictions. Hold new affected actions until identity/state revalidation. Verified independently safe exits have their own preflight.

| Risk | Containment and acceptance |
|---|---|
| Axelar delay, missing original ID, or retained-history gap | Keep original signed intent and escrow evidence, offer recovery only after verified binding, exercise V5/V6; prior probe does not prove full lending workflow. |
| Trusted publisher integrity, source inactivity or signer exposure | Fixed identity/asset data, separate guardian and lease, pause/rotate, quarantine affected fixture. V3/V6 require real paired prices in healthy lane. |
| Public pool-state or auction drift | Review real postconditions and guard transitions, keep gross bound, mark short lot or residual debt failed V4. |
| Test wallet allocation, init resources or fee availability | B06 validates address/code/auth/resource budget and actual availability at authorized runtime. |
| Production scope and release | No claim of production eligibility, listing, real capital, custody or pricing acceptance. Public submission of working project requires owner D02 and actual validated evidence; deployment and runtime require separate authority. |
