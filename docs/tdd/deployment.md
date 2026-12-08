# Deployment design and dependency lock

D06 design only. Retain existing upstream pins and published Phase 0 evidence. The following application versions are design dependency baselines vetted for engine/peer fit; the execution release manifest must confirm current advisories, package integrity, lockfiles, actual platform support and immutable image digests before any build or runtime rehearsal.

| Component | Baseline / evidence |
|---|---|
| Database | PostgreSQL 17.12 supported line, pg 8.23.1 (Node ≥16). Keep audited PostgreSQL 17 shape. [Version support](https://www.postgresql.org/support/versioning/) · [Pinned pg manifest](https://github.com/brianc/node-postgres/blob/pg%408.23.1/packages/pg/package.json). |
| Runtime | Node.js 22.23.5 LTS, TypeScript 5.9.3 per reviewed app baseline. Node line aligns with approved SDK baseline, no upgrade needed to pick Nest or Next. [Official release](https://nodejs.org/en/blog/release/v22.23.5). |
| Backend | NestJS 11.2.1 common/core/platform-express, Express from adapter, RxJS 7.8.2, reflect-metadata 0.2.2. Tagged core Node ≥20, RxJS ^7.1 and reflect-metadata peer compatible. Prefer familiar major and exact published peer contract for small API/standalone workers. [Version table](https://docs.nestjs.com/faq/versions) · [Pinned core](https://github.com/nestjs/nest/blob/v11.2.1/packages/core/package.json) · [Pinned HTTP adapter](https://github.com/nestjs/nest/blob/v11.2.1/packages/platform-express/package.json). |
| Frontend | Next.js 16.5.1 (Node ≥20.9, React 19 supported), matching React/React DOM 19.2.9 from existing operations baseline, App Router, no Vite. Pin and review all React/Next patch advisories together before build. [Support policy](https://nextjs.org/support-policy) · [Pinned Next manifest](https://github.com/vercel/next.js/blob/v16.5.1/packages/next/package.json) · [Upgrade compatibility](https://nextjs.org/docs/app/guides/upgrading/version-16). |
| Chains and wallets | Solidity 0.8.28, Foundry 1.5.1 and pinned [bootstrap dependencies](../../product/evm/bootstrap.sh); Rust 1.93, Soroban SDK 25.3.1, Axelar Stellar 6bcf034c, JS Stellar SDK 14.4.2 (Node ≥20), ethers 6.15.0, Varial SDK 7.0.0. Use [reviewed baseline and wallet revision](../design/e2e-operations.md#stack-and-identities) and [pinned Stellar SDK manifest](https://github.com/stellar/js-stellar-sdk/blob/v14.4.2/package.json). Keep optional C-account on its independently qualified SDK lane. |
| Service packaging | Docker/Compose v2.40.3 feature baseline with maintained Docker Engine at execution; use supported patch for chosen Compose host, with image digests for frontend, backend, worker and DB. Compose for reproducible local/test orchestration only. Private DB, least privilege and same-origin reverse proxy; no additional broker. [Compose source](https://github.com/docker/compose/tree/v2.40.3) · [Health/service startup](https://docs.docker.com/compose/how-tos/startup-order/). |

Accept version replacements within the same compatible line after advisory review, peer/engine check, exact lock and regression evidence; review any change affecting protocol ABI, trust boundary or reproducible upstream bytes. Context7 returned PostgreSQL 18 queue-locking semantics, Next 16.4.5 version docs, and current Nest docs as fallback for requested major 11. Exact selected compatibility checked against PG17 docs and tagged manifests. Stellar Raven returned official RPC getEvents and getTransaction, including pagination/retention semantics. Existing Reflector and fixture evidence reused. No build or installation required for this document.

## Plan, manifest and identity

Plan artifact contains schema_version, environment, artifact revisions and immutable WASM/ABI hashes, symbolic role IDs, salts, expected address/alias bindings, roles and per-action caps, chain/ledger setup and stage DAG. Hash canonical UTF-8 RFC 8785 JSON of the plan excluding its digest; encode any non-boolean quantitative value that could exceed safe JSON integer as a decimal string (use strings for all chain quantities). Final manifest extends plan with finalized domain, chain identities/anchors, actual addresses, role public IDs, code/ABI digests, reserves/precision, nonsecret RPC classes and evidence links. A manifest has its own SHA-256 digest (same canonicalization, excludes its digest and external signatures). Release pins an immutable approved digest separately from HTTP config. Never substitute these file digests for wire domain or READY fingerprint. No credentials, wallet seeds or signer material in manifest, browser, observer or CI.

| Order | Preflight and authority for later execution |
|---|---|
| Host / C0 / F0 | Validate exact artifacts and licenses, deployer/signer roles, hosted RPC/archive capability, role spendable balances, DB role availability and separate node processes. Database migration is a one-shot owner-authorized future step. Health checks and schema version gate app/observer startup. |
| C1–C3 | Follow [G07.b](../design/e2e-collateral-control.md#selected-deployment-manifest-g07b): deploy selected mock token/controller/receipt/vault in dependency order, verify one-shot bind and final exact READY. Journal finalized chain evidence after each stage and resume same plan on unknown results. |
| F1–F4 | Follow [RD12.b](../design/e2e-credit-fixture.md#selected-fixture-specification-rd12b) atomic pinned legacy initializers, Comet pool, emitter/Blend factory, backstop and exact role allocations. Preserve stage order/immutability, isolate spend authority. |
| F5–F6 | Verify receipt/route and exact D05 adapter; one real coherent fresh frame; verify expected Blend identity and frozen pair, reserve ordering, CPAL threshold/Q4W, active status and funded 2,000 TUSD liquidity. Enable healthy credit capability after verification. |
| D1 | Operator validation then healthy user path through browser, live guarded ingress and monitoring. Testnet only. Separate V4.c timelock/maker, broader recovery and release authorization. |

Environment configuration partitions PUBLIC (signed-release manifest digest, domain/hashes, network/base URLs without secrets, demo flags), API_READ (DB read credentials, read-only RPC timeout/rates), OBSERVER (ingest SQL role, provider/archive identity and limits), ORACLE_WRITER (isolated DB, Testnet writer credentials + allowed Mainnet read endpoints, caps), and OPERATOR (separate local spend roles). Compose runs proxy/web, API, observer, DB under scoped networks; writer profile isolated with distinct credentials/database and explicit enablement. Migrations don't run in API startup. Infrastructure control authorization, provisioning and startup are future runtime only.

Future CI checks docs/ABI schema, static typing, wire vectors and units, migration replay/isolation, read API and UI guards. Use product-scope path filters and pinned action revisions. Integration uses isolated local/mock dependencies; testnet sends only under separately authorized workflow with no push-triggered deployment. Capture fee preflight per exact role/action using pinned G07.b caps, EVM gas limit×ceiling plus Axelar, Stellar inclusion/resource plus deposit, restoration counted once, 30% fee buffer and reserve/trustline minimum. Failed cap/anchor/identity or unverified transaction holds affected lane at last verified stage. No automatic redeploy or nonce replacement.

## Deployment dependency graph

```mermaid
flowchart TB
  I["I0: reviewed baseline / authorized implementation"]
  APP["I1–I4: contracts, DB, backend, frontend artifacts"]
  AUTH["Separate chain execution authority / B06 preflight"]
  C0["C0 immutable plan and route checks"]
  C1["C1 TEST-USTRY / controller / receipt"]
  C2["C2 vault / one-shot bind"]
  C3["C3 authenticated READY"]
  F0["F0–F4 pinned upstream setup / mocks / Comet / backstop"]
  F5["F5–F6 adapter / pool / fresh pair / reserves / active liquidity"]
  HOST["Host / separate DB migrations / service readiness"]
  D1["D1 integrated healthy V3.c"]
  V4["Separate V4.c / AUD03 / recovery validation"]
  PUB["D02 separately approved final publication"]
  I --> APP
  APP --> AUTH
  AUTH --> C0
  AUTH --> HOST
  C0 --> C1
  C1 --> C2
  C2 --> C3
  C0 --> F0
  C2 --> F5
  F0 --> F5
  C3 --> D1
  F5 --> D1
  HOST --> D1
  D1 --> V4
  D1 --> PUB
```

F0–F4 may proceed independently of the bridge branch after C0. F5–F6 depends on C2 and F4; D1 depends on C3, F6 and ready app services. V4.c and recovery are full technical E2E obligations, not healthy demo prerequisites. Publication remains separate owner authority, not automatic on D1. The graph aggregates existing stages; exact ordered calls and evidence checks remain in G07.b/RD12.b. All execution is pending authorization.

