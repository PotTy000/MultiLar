# Deployment

The deployment plan binds one Sepolia→Stellar Testnet route and one isolated Blend fixture. All identifiers are symbolic until separately authorized runtime materialization. No new contract, database, wallet or infrastructure was deployed in this revision.

## Components and artifacts

| Component | Baseline / evidence |
|---|---|
| Database | PostgreSQL 17.12 supported line, pg 8.23.1 (Node ≥16). Keep audited PostgreSQL 17 shape. [Version support](https://www.postgresql.org/support/versioning/) · [Pinned pg manifest](https://github.com/brianc/node-postgres/blob/pg%408.23.1/packages/pg/package.json). |
| Runtime | Node.js 22.23.5 LTS, TypeScript 5.9.3 per reviewed app baseline. Node line aligns with approved SDK baseline, no upgrade needed to pick Nest or Next. [Official release](https://nodejs.org/en/blog/release/v22.23.5). |
| Backend | NestJS 11.2.1 common/core/platform-express, Express from adapter, RxJS 7.8.2, reflect-metadata 0.2.2. Tagged core Node ≥20, RxJS ^7.1 and reflect-metadata peer compatible. Prefer familiar major and exact published peer contract for small API/standalone workers. [Version table](https://docs.nestjs.com/faq/versions) · [Pinned core](https://github.com/nestjs/nest/blob/v11.2.1/packages/core/package.json) · [Pinned HTTP adapter](https://github.com/nestjs/nest/blob/v11.2.1/packages/platform-express/package.json). |
| Frontend | Next.js 16.5.1 (Node ≥20.9, React 19 supported), matching React/React DOM 19.2.9 from existing operations baseline, App Router, no Vite. Pin and review all React/Next patch advisories together before build. [Support policy](https://nextjs.org/support-policy) · [Pinned Next manifest](https://github.com/vercel/next.js/blob/v16.5.1/packages/next/package.json) · [Upgrade compatibility](https://nextjs.org/docs/app/guides/upgrading/version-16). |
| Chains and wallets | Solidity 0.8.28, Foundry 1.5.1 and pinned [bootstrap dependencies](../../product/evm/bootstrap.sh); Rust 1.93, Soroban SDK 25.3.1, Axelar Stellar 6bcf034c, JS Stellar SDK 14.4.2 (Node ≥20), ethers 6.15.0, Varial SDK 7.0.0. Use [reviewed baseline and wallet revision](../design/e2e-operations.md#stack-and-identities) and [pinned Stellar SDK manifest](https://github.com/stellar/js-stellar-sdk/blob/v14.4.2/package.json). Keep optional C-account on its independently qualified SDK lane. |
| Service packaging | Docker/Compose v2.40.3 feature baseline with maintained Docker Engine at execution; use supported patch for chosen Compose host, with image digests for frontend, backend, worker and DB. Compose for reproducible local/test orchestration only. Private DB, least privilege and same-origin reverse proxy; no additional broker. [Compose source](https://github.com/docker/compose/tree/v2.40.3) · [Health/service startup](https://docs.docker.com/compose/how-tos/startup-order/). |


Use these compatible design baselines with explicit future patch/advisory review, exact lockfiles and immutable image digests. Current package retrieval/installed browser extension behavior remains future validation. A security patch within the same compatible line requires documented engine/peer and regression checks. Do not change pinned unmodified upstream Wasm bytes silently.

| Upstream artifact | Source / release | SHA-256 Wasm |
|---|---|---|
| Blend pool v2 | [v2.0.0 pool CLI 22.0.1](https://github.com/blend-capital/blend-contracts-v2/releases/tag/v2.0.0_pool_cli22.0.1), c19abee5b9be4f49e0cda9057e87d343e5dcc095 | a41fc53d6753b6c04eb15b021c55052366a4c8e0e21bc72700f461264ec1350e |
| Blend factory v2 | [v2.0.0 factory CLI 22.0.1](https://github.com/blend-capital/blend-contracts-v2/releases/tag/v2.0.0_pool-factory_cli22.0.1), c19abee5b9be4f49e0cda9057e87d343e5dcc095 | 31328050548831f63d2b72e37bcfd0bb7371b7907135755dbe09ed434d755ca9 |
| Blend backstop v2 | [v2.0.0 backstop CLI 22.0.1](https://github.com/blend-capital/blend-contracts-v2/releases/tag/v2.0.0_backstop_cli22.0.1), c19abee5b9be4f49e0cda9057e87d343e5dcc095 | c1f4502a757e25c611f5a159bc1ab0eef64085adac6c68123dca66e87faffbc2 |
| Comet pool v1 | [v1 pool](https://github.com/CometDEX/comet-contracts-v1/releases/tag/v1.0.0_contracts_v1.0.0.wasm), ef4cbfad0a35202ad267c14d163d2f362995a8d3 | 8abc28913035c07411ed5d134e6bfeab4723d97ddd4d1a22a0605d35c94d1a36 |
| Comet factory v1 | [v1 factory](https://github.com/CometDEX/comet-contracts-v1/releases/tag/v1.0.0_factory_v1.0.0.wasm), ef4cbfad0a35202ad267c14d163d2f362995a8d3 | bf7adb09076853eb3aa569278754111d86e161e35e7dc6a984ecde2b9d6700ae |
| Blend emitter v1 | [v1 emitter](https://github.com/blend-capital/blend-contracts/releases/tag/v1.0.0_emitter_v1.0.0.wasm), 1c1dabab2a6a71f6354d6d59f4307b99760ef3eb | 438a5528cff17ede6fe515f095c43c5f15727af17d006971485e52462e7e7b89 |

These six release identities are reused from the accepted source/artifact review. Later B06 preflight must verify fetched bytes, source/release provenance, installed Wasm and child contract code before setup. Product controller/receipt/adapter/bootstrap/TEST-USTRY artifacts do not yet have built hashes; each design manifest field is symbolic until reviewed build evidence exists.

### Documentation verification

On 2026-12-08 ICT, Context7 resolved PostgreSQL, NestJS and Next.js. PostgreSQL 17 results covered domains and locking; requested NestJS 11 and Next.js 16.5.1 returned current-doc fallback. The fallback is recorded rather than treated as version-specific proof. Pinned NestJS 11 application-context and Next.js 16.5.1 use-client source were checked directly. Stellar Raven retrieved official RPC getEvents/getTransaction and archival guidance. [Pinned RPC handler](https://github.com/stellar/stellar-rpc/blob/9c991fdf3de01e312c73baf05e336b7b5d5d0f62/cmd/stellar-rpc/internal/methods/get_events.go) established count/byte-page exhaustion semantics. No source lookup is runtime validation.

## Roles

| Role | Identity binding | Allowed operation |
|---|---|---|
| BridgeSetup | Separate G-account and Sepolia deployer reference | Deploy/bind once; cannot later mint/release |
| Setup | Separate G-account | Exact fixed fixture bootstrap/deploy invocations |
| IssuerBLND / IssuerUSD | Distinct Stellar issuer G-accounts and code | Issue valueless MLBLND/MLTUSD allocations; retain disclosed test mint trust |
| CometController | Separate G-account | Fund initial Comet pool and transfer CPAL |
| BackstopLP | Separate G-account | Deposit designated CPAL into selected backstop/pool |
| PoolAdmin | Separate G-account | Set fixture reserves and status; schedule only approved V4.c policy change |
| OraclePublisher | Separate G-account, isolated local signer reference | publish to exact Testnet adapter only |
| OracleGuardian | Separate offline G-account | pause/rotate/resume adapter; no publication/bridge rights |
| Lender | Separate G-account | Supply/withdraw designated TUSD liquidity |
| Borrower | Separate G-account plus explicitly selected EVM beneficiary | Credit, repayment, withdrawal and holder redemption |
| Maker | Separate G-account plus own EVM beneficiary | V4.c fill/repay/withdraw/redeem own receipt only |
| Keeper | Optional separately fee-funded role | Permissionless auction proposals/calls when authorized |
| RecoverySponsor | Separate fee wallet/CLI | Bounded exact same-intent gas/ACK recovery |
| API / Observer | SQL credentials and read-only RPC | Public reads / evidence ingestion respectively, no chain key |
| Migration / Backup | Separate DB roles | Schema changes / encrypted evidence backup during authorized operation |

Network fee source, token spender and business actor are recorded separately. G/C holders sign under their own supported authorization; a fee payer never acquires backing rights.

## Plan, identities and config

[Selected manifest G07.b](../design/e2e-collateral-control.md#selected-deployment-manifest-g07b) is the canonical plan binding. Types below specify required public fields; byte/hash encodings match API and wire definitions.

```text
DeploymentPlan {
  schema:"1", designRevision:GitCommit,
  targets:{evm:{chain_id:U64,anchor_height:U64,anchor_hash:H32},
    stellar:{network_id:H32,passphrase:string,anchor_height:U32,anchor_hash:H32}},
  sourceFeeds:SourceFeeds,
  roles:{role_name:{chain:evm|stellar,address:Address|SymbolicRole}},
  assets:{asset_name:{address:Address|SymbolicContract,decimals:U32,
    raw_cap:U256,issuer:Address|null,code:string|null}},
  artifacts:{artifact_name:{source_revision:string,wasm_sha256:H32|SymbolicHash,
    abi_sha256:H32|SymbolicHash,expected_deployer:Address|SymbolicRole,
    salt:H32|null,constructor:TypedArguments}},
  bindings:{gateway_aliases:{source_alias:string,stellar_alias:string},
    expected_route:RouteBindings,expected_config:ControllerConfigBindings,
    reserve_configs:ReserveConfig[],oracle_limits:OracleLimits,
    stage_dependencies:[{stage:string,requires:string[]}]},
  fees:{role_name:{stage_name:FeeBudget}},validation:{required_cases:string[]}
}
SourceFeeds {
  network_id:H32,bond_feed:Address,bond_asset:Address,bond_quote_asset:Address,
  usd_feed:Address,usd_asset:"USDC",base:"USD",decimals:"14",resolution:"300",
  expiry:U64,bond_code_hash:H32|SymbolicHash,usd_code_hash:H32|SymbolicHash
}
OracleLimits = {decimals:"14",resolution:"300",max_age:"600",
  history_records:"12",history_seconds:"3600",max_sends_per_hour:"12"}
RouteBindings = {
  source_token:Address|SymbolicContract,vault:Address|SymbolicContract,
  controller:Address|SymbolicContract,receipt:Address|SymbolicContract,
  evm_gateway:Address,evm_gas_service:Address,
  stellar_gateway:Address,stellar_gas_service:Address,xlm_sac:Address
}
ControllerConfigBindings = {
  scale:"100000000000",max_units:"1000000000000",wire_version:"1",
  wire_config_digest:H32|SymbolicHash
}
PublicContracts = {
  vault:EvmAddress,source_token:EvmAddress,evm_gateway:EvmAddress,
  evm_gas_service:EvmAddress,controller:StellarContract,receipt:StellarContract,
  stellar_gateway:StellarContract,stellar_gas_service:StellarContract,
  xlm_sac:StellarContract,pool:StellarContract,oracle:StellarContract,tusd:StellarContract
}
FixtureContracts = {
  bootstrap:StellarContract,comet_factory:StellarContract,comet_pool:StellarContract,
  emitter:StellarContract,blend_factory:StellarContract,backstop:StellarContract,
  tblnd:StellarContract
}
ResolvedRoles = {
  bridge_setup_stellar:StellarAccount,bridge_deployer_evm:EvmAddress,
  setup:StellarAccount,issuer_blnd:StellarAccount,issuer_usd:StellarAccount,
  comet_controller:StellarAccount,backstop_lp:StellarAccount,pool_admin:StellarAccount,
  lender:StellarAccount,borrower:StellarAccount,maker:StellarAccount,
  oracle_publisher:StellarAccount,oracle_guardian:StellarAccount,
  recovery_sponsor_stellar:StellarAccount,recovery_sponsor_evm:EvmAddress,
  keeper:StellarAccount|null
}
ResolvedReserves = [{index:U32,asset:StellarContract,decimals:"7",
  initial_config:ReserveConfig,liquidation_c_factor:U32|null}]
ManifestAttachment {
  schema:"1",env:string,design_revision:GitCommit,plan_digest:H32,domain:H32,
  evm_chain_id:"11155111",stellar_passphrase:string,
  evm_anchor:{height:U64,hash:H32},stellar_anchor:{height:U32,hash:H32},
  aliases:{source_alias:string,stellar_alias:string},
  roles:ResolvedRoles,contracts:PublicContracts & FixtureContracts,
  assets:{source:{address:EvmAddress,decimals:"18",raw_cap:U256},
    receipt:{address:StellarContract,decimals:"7",raw_cap:"1000000000000"},
    tusd:{address:StellarContract,decimals:"7",issuer:StellarAccount,code:"MLTUSD"},
    tblnd:{address:StellarContract,decimals:"7",issuer:StellarAccount,code:"MLBLND"},
    cpal:{address:StellarContract,decimals:"7"}},
  code_hashes:{contract_name:H32},abi_digests:{contract_name:H32},
  source_feeds:SourceFeedsResolved,oracle_limits:OracleLimits,
  reserve_map:ResolvedReserves,wire_config_digest:H32,
  fees:{role_name:{stage_name:FeeBudget}}
}
SourceFeedsResolved = SourceFeeds with concrete H32 code hashes

StageRecord {
  plan_digest:H32,stage:string,attempt:U32,request_digest:H32,role:Address,
  fee_ceiling:U256,tx_hash:H32|null,outcome:prepared|unknown|failed|confirmed,
  final_height:U64|null,final_hash:H32|null,outputs:ResolvedBindings,
  proof_refs:string[]
}
```

SymbolicRole/Contract/Hash are labelled unresolved plan references, never valid runtime identity values. The materialized attachment permits only concrete canonical types. contract_name is a key from PublicContracts or FixtureContracts and every configured contract requires code/ABI hash entries; role_name and stage_name come from the exact role/stage tables. ResolvedBindings in stage outputs is a subset of those named contract/role/hash fields with typed values, never arbitrary executable data. Public config selects exactly PublicContracts and its documented ABI subset. Observer deployment.manifest stores the materialized ManifestAttachment; env/domain/anchors/hash must equal the duplicated relational columns. Unknown or missing fields fail manifest validation. code_hashes are EVM Keccak-256 runtime-bytecode hashes or Soroban SHA-256 Wasm hashes according to the contract's bound chain. abi_digests are SHA-256 of exact versioned ABI JSON file bytes for EVM or exact exported contract-spec XDR bytes for Soroban; ship those artifacts with the digest and consume identical bytes. Source/feed metadata hashes retain their named algorithms. No artifact digest replaces wire identity.

Hash RFC8785 canonical plan JSON excluding external signatures and runtime stage outputs. All chain quantities are decimal strings. Choose each upstream base salt independently before hashing; never derive salts from plan digest or shared deployment identifier. Immutable ManifestAttachment resolves actual addresses/hashes once and has its own SHA-256 excluding its digest/signatures. API/browser release pins expected attachment digest independently. Domain and READY fingerprint retain the exact binary formulas in smart-contract.md.

SAC IDs derive from exact network, issuer and code. Generic contract IDs use XDR ContractIDPreimage and network. Comet/Blend child effective salt is Keccak256(base_salt || ASCII canonical56-byte G controller/admin) under its own pinned factory. EVM identities bind finalized creation receipt and immutable state. Verify every prediction versus returned address and installed code. Replace conflicting deployment with fresh bindings only through approved setup/authority; never repoint a live route.

## Deploy from scratch

These are future execution steps. A successful stage appends verified StageRecord before advancing. All native funding is testnet and requires appropriate execution authority.

### C0 — Plan and preflight

Resolve approved source revisions, exact target aliases and Gateway/Gas Service/XLM SAC identities. Validate network anchors, artifact bytes/licenses, distinct roles, random per-label salts, allowed upstream calls, private SQL roles and explicit per-stage caps. Qualify RPC retention/scan behavior and any archive. Materialize deterministic predictions, keeping late EVM addresses in resolve-once journal bindings. Record checked current test spendable balances and future simulation/auth/resource evidence under B06.

### C1–C3 — Bridge

1. C1 deploy selected fixed-supply 18-decimal TEST-USTRY; construct controller with setup/gateway/gas/XLM/source alias; deploy receipt bound to controller. Verify metadata, supply cap and no unintended mint powers.
2. C2 compute configuration fingerprint from known dependencies/receipt, deploy vault with expected fingerprint, compute original domain, then authorized controller.bind(vault,source_token,receipt,stellar_alias,fingerprint). Check both immutable routes, domain/fingerprint, receipt.controller and decimals; setup consumed.
3. C3 pay exact team READY fee through controller.announce_ready, wait for verified outbound transport and finalized EVM Ready. Check ready=true and matching fingerprint. Only then permit source locks and disclose actual route.

### F0–F4 — Upstream fixture branch

| Stage | Exact setup action | Postcondition |
|---|---|---|
| F0 | Install pinned six Wasms and fixture-owned reviewed bootstrap. Resolve issuer SACs, flags and trustlines. Allocate mocks as below. | Correct hashes, distinct roles, no auth-required/freeze/clawback operator capability |
| F1 | Setup calls fixed bootstrap.deploy_comet_factory(); create CometFactory then init(comet_pool_hash) in one transaction. | Exact predicted factory and stored pool hash; stage consumed |
| F2 | CometController calls new_c_pool(salt,controller,[TBLND,TUSD],[8000000,2000000],[2000000000000,100000000000],30000). | Exact predicted registered CPAL pool, initial supply 1,000,000,000 raw |
| F2 balance transfer | CometController transfers950,000,000 raw CPAL to BackstopLP. | BackstopLP95 CPAL and controller5 CPAL |
| F3 | Setup calls bootstrap.deploy_emitter() to atomically deploy+initialize(TBLND,predictedBackstop,CPAL); deploy BlendFactory with PoolInitMeta{pool_hash,backstop,blnd_id}. | Exact precomputed emitter/factory references |
| F4 | Deploy Backstop.__constructor(CPAL,Emitter,TBLND,TUSD,BlendFactory,empty Vec<(Address,i128)>). | Forward references converge to exact backstop; expected CPAL/BLND/TUSD/factory |

Neither legacy initializer authenticates its first caller. A fixed immutable Setup-authorized bootstrap atomically creates and initializes each legacy child. Failed init rolls back child creation and stage marker. The bootstrap exposes no generic dispatcher, upgrade, transfer or privileged pool action. Exact [bootstrap ABI](smart-contract.md#fixture-bootstrap-interface) binds planned hashes, salts and addresses before F1. Do not expose an uninitialized child between transactions.

| Mock allocation | Raw amount | Role |
|---|---|---|
| TBLND | 2000000000000 | CometController |
| TUSD | 100000000000 | CometController |
| TUSD | 20000000000 | Lender |
| TUSD | 500000000 | Borrower interest/rounding buffer |
| TUSD | 6000000000 | Maker, only for separately scheduled V4.c |

Full selected allocation is 12,650 TUSD and200,000 TBLND. Maker funding may be deferred until separate V4.c; healthy scope must not wait for it. Record actual issued allocation, reserved optional allocation and test issuer trust.

### F5–F6 — Adapter, pool and active liquidity

1. Requires C2 and F4. Deploy adapter with exact receipt/TUSD and source mapping, publisher/guardian; check initial paused. Guardian reviews source/signer and resume, publisher posts first fresh coherent original pair.
2. PoolAdmin deploys pool from BlendFactory with name MultiLar USTRY Test Fixture, backstop_take_rate=1000000,max_positions=4,min_collateral=0. Verify factory registration, exact code/admin/backstop/oracle and initial status 6.
3. Queue then set receipt reserve first, TUSD second; pass initial index0 placeholder to queue and verify assigned receipt 0/TUSD 1. Setup mode applies committed reserve configuration without the active-state one-week wait. Upstream set_reserve is permissionless after valid commitment.
4. BackstopLP deposit(from,pool,950000000) CPAL raw. Verify threshold≥10000000 scaled and Q4W<5000000 scaled, no queued withdrawals.
5. PoolAdmin set_status(0), verify active. Lender submit request 0 for20000000000 TUSD raw, with its own auth and balance. Verify actual pool liquidity/positions and fresh oracle pair.
6. D1 requires C3, F6 and ready browser/API/observer. Run V3.c healthy reference lifecycle and collect exact evidence. Queue/apply the one-week factor change only for separate V4.c after healthy exit.

### ReserveConfig

All fields/types follow pinned Blend ReserveConfig in pool/src/storage.rs. Only receipt c_factor changes in the approved separate V4.c lane.

| Field | Type | Receipt | TUSD |
|---|---|---|---|
| index (queue placeholder) | u32 | 0 | 0 |
| decimals | u32 | 7 | 7 |
| c_factor | u32 | 6000000 | 0 |
| l_factor | u32 | 0 | 9000000 |
| util / max_util | u32 | 7000000 / 8500000 | 7000000 / 8500000 |
| r_base / r_one / r_two / r_three | u32 | 200000 / 500000 / 1500000 / 10000000 | same |
| reactivity | u32 | 0 | 0 |
| supply_cap | i128 | 1000000000 | 20000000000 |
| enabled | bool | true | true |

Actual applied index is assigned by protocol. Negative direct receipt borrowing, flash/atomic paths and remaining position semantics must pass future validation under unmodified upstream logic; l_factor0 is not a global permission switch.

## Environment

| Name | Kind / process | Meaning |
|---|---|---|
| MULTILAR_MANIFEST_PATH | Public config / all | Exact reviewed attachment file |
| MULTILAR_MANIFEST_DIGEST | Public config / all | Independently configured expected SHA-256 |
| MULTILAR_SELECTED_DOMAIN | Public config / API/browser | Selected route, fixed for pending intents |
| EVM_READ_RPC_URL / STELLAR_READ_RPC_URL | Private endpoint config / API/observer | Allowlisted read sources, no signer |
| API_DATABASE_URL | Secret / API only | SELECT role |
| OBSERVER_DATABASE_URL | Secret / observer only | Scoped ingest/project role |
| MIGRATION_DATABASE_URL | Secret / one-shot future migration | DDL role; unavailable to running API/observer |
| ORACLE_DATABASE_URL | Secret / publisher only | Separate isolated DB/role |
| MAINNET_READ_RPC_URL | Private endpoint / publisher only | Source read without Mainnet signing capability |
| ORACLE_PUBLISHER_KEY_REF | Secret reference / publisher only | Local owner-managed Testnet signer location |
| OPERATOR_ROLE_KEY_REFS | Secret references / separate wallet/CLI | Individually scoped future operator roles |
| HTTP_BIND / PUBLIC_ORIGIN | Runtime config / API/proxy | Private API listener and same-origin HTTPS ingress |

No secrets enter NEXT_PUBLIC variables, GitHub, logs, manifests or signed-envelope archives. Browser public config contains only addresses/digests and allowlisted public read endpoints. Use independently expected manifest digest in browser release and server startup rather than trusting a newly fetched HTTP config as its own root.

Docker Compose groups proxy/Next, API, observer and private PostgreSQL, with separate publisher profile/database credentials. Database health plus schema/role checks precede service readiness. Migrations run as an explicit one-shot future step; API never auto-migrates. Publisher profile must not mount observer/API secrets or an unrestricted Mainnet wallet.

## Fee policy

Source ordinary operations are user-funded. Setup is team-funded. MultiLar-attributable fee-only recovery may use a separate bounded sponsor; unknown/disputed cause is not automatically sponsored. Owner-approved [gas identities and attribution](../design/e2e-collateral-control.md#gas-identities-and-bounded-recovery) remain exact.

FeeBudget={currency:wei|stroop,inclusion_ceiling:U256,resource_ceiling:U256,restore_ceiling:U256,axelar_deposit:U256,max_attempts:U32,stage_total:U256}. EVM ceiling is gas_limit×maxFeePerGas plus separate signed Axelar payment. Stellar ceiling includes inclusion/resource and any required restore once plus exact XLM SAC gas payment. Apply ceil(1.30×sum(network fee estimates)) over bounded attempts, then add exact deposits and account/signer/trustline reserves without double counting.

Recovery ceilings:≤2 submissions/leg,≤0.005 test ETH and5 test XLM per intent; deployment≤0.05 test ETH and50 test XLM. Reserve ceiling before authorization by domain/intent/leg/method/evidence hash. Release reservations only on known failure/actual final spend. The sponsor uses one owner-managed operator session per sponsor wallet and deployment, with an exclusive local journal lock. Its durable append-only RecoveryBudgetEntry is {domain,kind,nonce,leg,method,evidence_digest,attempt,ceiling_native,actual_native:null|U256,tx_hash:null|H32,state:reserved|submitted|unknown|failed|confirmed,observed_at:UTC}. Deduplicate by domain/kind/nonce/leg/method/evidence_digest/attempt, count all submitted/unknown attempts and retained ceilings, and journal the reservation before wallet handoff. Lost session or unknown result requires hash/sequence verification before a new attempt. A second host must not share that active sponsor key/session. This journal is separate from the API/observer and confers no asset power. Publisher has independent1/12/50/100 test-XLM caps in oracle.md. User confirms signed amounts/caps; an excess invalidates preparation and requires a new estimate within approved budget, not a custody override.

## Resume and recovery

| Situation | Required action |
|---|---|
| Same stage already successful | Verify exact identity/config/code and recorded final receipt, then reuse |
| Unknown stage hash/result | Resolve hash/account sequence/code state before any new nonce/salt/deploy |
| Failed atomic init | No child or stage marker committed; retry same fixed plan only after verified failure |
| Immutable identity/config mismatch | Freeze deployment, keep evidence; no repoint or compensating cross-chain action |
| DB restore | Verify encrypted backup, schema, anchors/hashes and overlap replay; compare outcomes/cuts before API promotion |
| Testnet reset | Freeze old domain and outbox; fresh addresses/salts/domain and verified anchors; preserve original histories |
| Delivery/gas delay | Exact original message top-up/execute under separately authorized fee payer; no new claim |

## CI and future validation

| Check | Trigger / scope | Expected evidence |
|---|---|---|
| Documentation and interface consistency | Docs/interface change | Link/anchor, JSON shape, diagram consistency, producer/consumer review |
| Contract and wire tests | Relevant product source PR | Existing golden vectors plus READY/cancel/ACK/rights/auth/replay and failure rollback |
| App/database tests | Relevant app/schema PR | Types, schema migration/replay, exact API JSON/errors, SQL roles and wallet invalidation |
| Isolated integration | Explicit local/test profile | Component interactions using labelled fakes/local dependencies |
| Live preflight/demo | Separately authorized manual run | B06 IDs/auth/resources/actual fees and V3.c receipts; no auto-send on push |
| Separate full technical E2E | Authorized scheduled V4.c/recovery lane | Actual maker/residual borrower exits plus negative/recovery evidence |
| Publication | Explicit owner D02 action | Sanitized permitted artifact with upstream attribution/eligibility review |

Pin action revisions and package integrity when implementing. Existing CI evidence remains historical for its original scope. No build/test/workflow dispatch occurred during this revision. B06/V0–V7 are future runtime obligations.

## Dependency graph

```mermaid
flowchart TB
  C0["C0 verified plan"]
  C1["C1 source / controller / receipt"]
  C2["C2 vault and bind"]
  C3["C3 READY"]
  F0["F0–F4 upstream setup"]
  F5["F5–F6 adapter / pool / liquidity"]
  H["Authorized host and service readiness"]
  D["D1 healthy V3.c"]
  C0 --> C1
  C1 --> C2
  C2 --> C3
  C0 --> F0
  C2 --> F5
  F0 --> F5
  C3 --> D
  F5 --> D
  H --> D
```

Separate V4.c/AUD03 and D02 publication follow their own authority and evidence conditions. [Canonical fixture source and constructor order](../design/e2e-credit-fixture.md#selected-fixture-specification-rd12b).
