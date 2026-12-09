# Technical decision index

> **Current applicability:** TEST-USTRY/mlUSTRY selected; design closure is tracked only in the [registry](e2e-gap-worklist.md). Earlier status phrases are decision-time context. D06 defers all execution verification; B06 is not a design blocker.
2026-12-07 ICT. Detailed rationale belongs in linked ADR/design/research; avoid duplication.

| Decision | Status | Source |
|---|---|---|
| Asset-specific Stellar collateral receipts; external capital | OWNER APPROVED | [001](../decisions/001-collateral-representation.md), [002](../decisions/002-receipt-token-granularity.md) |
| Zero Partnership Dependency and isolated fixture | OWNER APPROVED | [003](../decisions/003-zero-partnership-dependency.md) |
| Stocks/ETFs/bonds only; 18-decimal mock source, 7-decimal receipt | OWNER APPROVED category/precision; USTRY selected under D04/D05, AAPL illustrative historical baseline; gold excluded | [004](../decisions/004-mvp-collateral-category.md), [G05.b selection protocol](../design/e2e-credit-fixture.md#asset-first-oracle-resolution) |
| Sepolia/Stellar Axelar GMP | OWNER APPROVED for MVP validation; testnet delivery verified | [005](../decisions/005-source-chain-messaging.md), [evidence](../validation/phase0-final.md) |
| Custom receipt, exact one-to-one 18-to-7 normalization | DELEGATED DESIGN; restricted ordinary burn baseline selected, RD11 closed for pinned Blend source call sites; runtime unverified | [Collateral contract](../design/e2e-collateral-control.md) |
| Wire v1 and same-intent recovery | DELEGATED DESIGN; current wire tested, controller runtime unverified | [Wire v1](../design/phase1-wire-v1.md), [contract](../design/e2e-collateral-control.md) |
| Independent unmodified Blend v2 fixture with team-issued mock assets (Option B) | OWNER APPROVED route; funding/activation unverified | [ADR 006](../decisions/006-isolated-blend-fixture.md), [credit fixture](../design/e2e-credit-fixture.md) |
| Team-operated funded test liquidator (Option B) | OWNER APPROVED actor model; execution unverified | [ADR 007](../decisions/007-team-test-liquidator.md) |
| Authenticated one-way vault readiness (Option B) | OWNER APPROVED direction; wire/runtime unverified | [ADR 008](../decisions/008-authenticated-vault-readiness.md) |
| Bounded retry and authenticated cancellation/refund for never-minted locks | OWNER APPROVED policy; protocol unverified | [ADR 009](../decisions/009-safe-lock-cancellation.md) |
| Hybrid gas payment (Option C) | OWNER APPROVED responsibility policy; mechanism and limits unverified | [ADR 010](../decisions/010-hybrid-gas-payment.md) |
| Sequential deployment and authenticated one-time binding (Option A) | OWNER APPROVED strategy; exact runbook and runtime unverified | [ADR 013](../decisions/013-sequential-deployment.md) |
| Persistent critical state and TTL restoration (Option B) | OWNER APPROVED policy; exact lifetime/schema and runtime unverified | [ADR 012](../decisions/012-persistent-storage-ttl.md) |
| External oracle pricing, Reflector preferred | OWNER APPROVED direction; exact feed/provider compatibility unverified | [ADR 011](../decisions/011-external-oracle.md) |
| Synthetic SEP-40 feed | Isolated deterministic tests only; not external oracle demo evidence | [Credit fixture](../design/e2e-credit-fixture.md) |
| Read-only cross-chain indexer and PostgreSQL (Option B) | OWNER APPROVED architecture; exact schema/reconciliation and runtime unverified | [ADR 014](../decisions/014-read-only-cross-chain-indexer.md), [Operations](../design/e2e-operations.md) |
| EIP-1193/Varial wallets | DELEGATED DESIGN; runtime unverified | [Operations](../design/e2e-operations.md) |

For future delegated decisions record date, alternatives, choice, rationale, pinned sources, E2E compatibility, risks, acceptance tests and implementation/verification status. Material owner decisions go to backlog, not this table as accepted.

## Implemented testnet decisions (2026-12-07 ICT)

- [Phase 0 receipt evidence](../validation/phase0-receipts.md) closes ADR 005's original testnet evidence gate.
- [Collateral wire v1](../design/phase1-wire-v1.md) and the Sepolia vault use a fixed demo cap, exact precision conversion and immutable deployment identity. Solidity and Rust matched the same wire vectors.
- [Receipt/Blend compatibility](../research/receipt-lending-compatibility.md) is source-level evidence. D01 is delegated: reject positive ordinary burn/burn_from, preserve all claims through explicit holder-authorized redeem; disclose partial SEP-41 conformance. RD11 pinned Blend source-level compatibility is DONE; no runtime claim.

## D01 delegated interface baseline (2026-12-07 ICT)
Selected restricted ordinary burn rather than residual-claim complexity or forfeiture. The pinned SEP-41/Blend source review supports transfer-based integration; the restricted interface must still be verified against exact upstream paths. Existing redemption rights are preserved; no new privilege or economic rights change. REVIEW_ONLY; no owner approval gate. See RD11 in the canonical registry.

## Retrospective review convention
Owner clarification 2026-12-07 ICT: significant authorized technical choices may be tagged REVIEW_ONLY with selected option, rationale, evidence, trade-offs and remaining verification. These are not approval requests and never block work. Only concrete decisions outside delegated authority go to decision-backlog.md. Existing owner-approved ADRs remain binding; do not reopen them without a material reason.

## Design execution decisions — 2026-12-07 ICT
- **DELEGATED DECISION:** preserve controller-bound custom receipt and restricted ordinary burns. The pinned Blend lending and auction-settlement paths require transfer and transfer_from operations, so preserve explicit redeem and acknowledge partial SEP-41 support. Source-level result only. [Evidence](../research/receipt-lending-compatibility.md#rd11-source-closure)
- **REVIEW ONLY:** 3600-second request eligibility, immutable READY fingerprint, mutually exclusive terminal Stellar outcomes and separately funded CANCEL_ACK. Source timeout never authorizes asset payment; no new custody or operator power. [Exact design](../design/e2e-collateral-control.md)
- **DELEGATED DECISION:** choose the six matching official Blend v2/Comet v1/emitter v1 releases, isolated test budgets and atomic setup for unguarded legacy initializers. No modification or production pool commitment. [Manifest](../design/e2e-credit-fixture.md)
- **REVIEW ONLY:** optional passkey controlled receipt flow via direct RPC smart account and the team/user's own fee source. No hosted relayer dependence. Reflector stablecoin reference is conditional on full external stock pricing for the credit lane. [Category review](hackathon-criteria.md#technical-eligibility-and-ecosystem-selection--2026-12-07-ict)
- **DELEGATED DECISION:** candidate explicit schema, WAL/backup replay, documented observer error contracts, Varial core wallet, pinned design application stack and independent gas sponsorship. [Operations](../design/e2e-operations.md)

## Owner-approved oracle access exception (2026-12-07 ICT)
Option A accepted: narrow free official self-service API credentials for provider-signed data retrieval, with independent on-chain verification. See ADR 003/011 and [credential-enabled resolution](../design/e2e-credit-fixture.md#credential-enabled-oracle-resolution). Provider selection delegated; access, terms and compatibility remain unverified. No change to business model, funds, custody or signing authority.

## D05 — Oracle trust exception

OWNER APPROVED: Mainnet Reflector Pulse to isolated Testnet trusted price relayer; CETES/USTRY observed in advancing Mainnet frames; runtime Testnet relaying remains unverified. [ADR 011](../decisions/011-external-oracle.md), [Mainnet Reflector relayer qualification](../design/e2e-credit-fixture.md#mainnet-reflector-relayer-qualification)


- **DELEGATED DECISION (G05.b/G11.a):** select TEST-USTRY/mlUSTRY, an isolated same-frame USD price pair and 600-second freshness, with separate adapter-scoped publisher and guardian. [Fixture and adapter evidence](../design/e2e-credit-fixture.md#d05-observed-prices-and-selected-fixture--2026-12-08-ict) · [Operations](../design/e2e-operations.md#d05-isolated-oracle-relayer-operations).
- **DELEGATED DECISION (G02.b):** use a time-locked collateral-factor change in an isolated, valueless reserve to demonstrate a partial liquidation, using fresh external price observations and upstream auction logic. [Pinned integer parameters](../design/e2e-credit-fixture.md#d05-auction-and-reserve-feasibility).

## Final D06 fixture and manifest decisions

- **DELEGATED DECISION (RD12.b/G07.b):** precompute Stellar child addresses to close upstream initialization references, use one-shot atomic setup for unguarded first initializers, and bind the bridge and credit branches through the resolved mint/receipt configuration. Keep configuration-plan digest, wire fingerprint and runtime journal distinct. [Fixture](../design/e2e-credit-fixture.md#selected-fixture-specification-rd12b) · [Manifest](../design/e2e-collateral-control.md#selected-deployment-manifest-g07b).
- **DELEGATED DECISION (G12.b/G13.b):** use receipt-borrow and permissionless queued-apply criteria at the direct protocol boundary, and bind independent bridge, auction and oracle recovery to exact network/contract/domain and authorization. [Acceptance](../design/e2e-verification.md#manifest-bound-acceptance-g12b).

- **OWNER APPROVED D07 / delegated technical binding:** Owner decision D07 (2026-12-08 ICT): remove the standalone deployment epoch/UUID from the selected design. Use actual network and contract identities, existing bridge domain, and verified chain anchors. Before addresses exist use the canonical deployment plan digest for setup journals only; it is not a new business identifier. Explicit independently chosen 32-byte salts per upstream deployment label are immutable plan inputs, not derived from a global identifier. Do not reuse salts/addresses across a reset or replacement deployment. Bridge operation identity is (domain, kind, nonce); event identity includes network, anchor-bound deployment domain, contract and canonical transaction/event position. Oracle authorization binds exact network and adapter invocation/contract, immutable asset/feed pair and original timestamp; no epoch argument. Separate adapter outbox by network/adapter address and source frame. Freeze old history on reset, require new contract identities and domain, and retain anchors. No runtime execution or new implementation authority. AUD01 resolved at specification level; no runtime verification.

- **OWNER APPROVED AUD02 (Option B, 2026-12-08 ICT):** one evidence-derived lifecycle status and multiple independent diagnostic overlays, stored as a canonical non-null enum array. DB/API/frontend mapping and acceptance in [operations](../design/e2e-operations.md#operation-status-and-overlays-aud02) and [verification](../design/e2e-verification.md#aud02-acceptance-refinement-design-only). No new component or authority. Design only.

- **OWNER APPROVED AUD03 (Option B, 2026-12-08 ICT):** mandatory V4.c includes residual borrower repayment, withdrawal and redemption following partial liquidation, using existing interfaces and independent actors. No new custody rights, funds or protocol changes; see [fixture](../design/e2e-credit-fixture.md#aud03--residual-borrower-exit-after-partial-liquidation) and [acceptance](../design/e2e-verification.md#aud03--mandatory-v4c-residual-borrower-exit-acceptance). Runtime deferred.

- **OWNER APPROVED D08 / AUD04 (2026-12-08 ICT):** Owner decision D08 / AUD04 (2026-12-08 ICT): the required hackathon demo is the healthy V3.c lifecycle (lock TEST-USTRY, authenticated mint, supply, borrow TUSD using actual D05 Reflector-derived prices, repay, withdraw, holder redemption and finalized source release/reconciliation). Liquidation V4.c, including AUD03 residual borrower exit, and recovery/failure cases remain required for full technical E2E validation but are not required live demo/submission flows. Do not condition healthy-demo readiness on a queued/matured reserve change, funded maker, liquidation occurrence or the one-week timelock. No synthetic price substitution or weakening of upstream guards; keep the existing liquidation actor model, source-reviewed design and separate validation plan. Defer the liquidation lane to a separately scheduled authorized validation window if necessary. Report actual achieved evidence and outstanding technical cases explicitly; a healthy demo alone is not full E2E validation or production readiness. D06 design-only boundary and D02 publication approval remain binding. This is an owner scope decision, not a claim about organizer eligibility.

- **OWNER CLARIFICATION D09 / AUD05:** Owner clarification D09 / AUD05 (2026-12-08 ICT): MultiLar is collateral infrastructure, not a lending risk manager. Validate exact configured oracle source, asset, denomination, precision, original timestamps, coherent frames, freshness, monotonicity, publisher authorization and checked representable positive normalized values. Relay valid observations without economic filtering, clamping, smoothing or arbitrary inter-frame deviation thresholds. Remove the unsupported 5% rejection rule and fixture-specific economic price band; checked arithmetic and representability remain mandatory. Lending protocols own LTV, collateral/liability factors, market-volatility policies, borrowing restrictions and liquidation decisions. MultiLar may withhold invalid/unavailable price data and pause its oracle publication on source integrity or signer incidents, not because valid market prices move. Frontend may withhold an unsafe or unverifiable transaction preparation, not independently impose lending policy. D05 Testnet publisher remains trusted, not an independently verified Mainnet proof. No production authorization or runtime execution.

- **AUD06 consistency closure (design only):** canonical cancellation eligibility 3600 seconds, current fee attribution, D07/D08/D09 and multi-overlay decisions reflected in ADRs and active specifications. No new owner policy or runtime evidence. Final post-audit reassessment remains pending.

### Preferred application stack (owner input; delegated selection)
Owner technology preference (2026-12-08 ICT): prioritize PostgreSQL, NestJS, Next.js, Docker and Node.js where technically appropriate. This is a preference, not a mandatory stack constraint or implementation authorization. Existing PostgreSQL and Node.js/TypeScript design remains compatible; evaluate NestJS for backend modules/workers, Next.js for the React frontend, and Docker/Compose for reproducible local services. Select supported compatible versions and justify choices during later authorized detailed system design. Do not add unnecessary services or change Solidity/Soroban Rust, Axelar, Blend, Reflector or approved trust boundaries merely to match this preference. Routine stack choices remain delegated; document any deviations with rationale.
