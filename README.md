# MultiLar

> Owner-directed pre-implementation sequence (2026-12-08 ICT): retain the completed architecture-level Technical Design Gate; next complete detailed System Design in order Database → Backend → Frontend, with explicit smart-contract, messaging and external protocol interface dependencies reconciled at every step. Then produce and review the indexed Technical Decision Document (TDD) package as the implementation baseline, following the supplied TOSBI TDD repository's documentation style, not its product-specific rules. No GitHub issues or issue-based task board. Use repository Markdown and existing checkpoint/decision records. Implementation requires completed TDD acceptance and a separate explicit execution request; no code, migration execution, build, simulation, deployment or transaction in these preparatory stages. See [handoff workflow](docs/project/pre-implementation-workflow.md).

> **Current status:** Technical Design Gate PASS after AUD01–AUD06 final reassessment. Implementation not authorized. No new code, builds, simulation, deployment, wallet provisioning or measured runtime evidence. See [binding gate](docs/project/e2e-design-gate.md) and [current checkpoint](docs/project/progress.md). Historical tests and implementation runbooks are not current dispatch instructions.

**Multi-chain Assets. Stellar Credit.**

MultiLar is a proposed cross-chain RWA collateral infrastructure built on Stellar. It aims to let users borrow stablecoins on Stellar against tokenized stocks, ETFs and bonds locked on their original supported blockchains, without selling or bridging the underlying collateral to open a loan.

## Product direction

- Category: DeFi infrastructure.
- Hackathon challenge: Build your Bridge — DeFi & Savings.
- Core product: reusable cross-chain collateral infrastructure, with a user-facing lending demo for the MVP.
- Capital model (approved): use existing lending pools on Stellar; MultiLar will not operate its own lending pool in the intended product.
- Collateral representation (approved): issue asset-backed receipt tokens on Stellar representing enforceable claims against eligible RWA locked on their source chain. These are not governance or fundraising tokens.
- Receipt granularity (approved): asset-specific receipt tokens, not a pooled multi-asset basket. Selected mock route is TEST-USTRY/mlUSTRY; actual issuer integration is outside MVP.
- Hackathon delivery principle (approved): Zero Partnership Dependency. The MVP must be demonstrable without third-party partnership approval, restricted API access, or real third-party capital; the narrow free self-service signed-oracle credential exception in ADR 003 applies. See [ADR 003](docs/decisions/003-zero-partnership-dependency.md).
- MVP collateral category (approved): one qualifying mock stock, ETF or bond; TEST-USTRY/mlUSTRY is selected; TEST-AAPL/mlAAPL is historical. Gold and other commodity collateral are excluded. No real issuer backing or integration is claimed. See [ADR 004](docs/decisions/004-mvp-collateral-category.md).
- MVP precision: the selected TEST-USTRY mock uses 18 decimals. The 7-decimal receipt uses exact normalized 1:1 backing, restricted ordinary burn and explicit redemption. TEST-AAPL is the historical prototype. Compatibility has source-level evidence; runtime is future validation. See [canonical architecture](docs/design/e2e-architecture.md).
- MVP messaging route (approved for validation): Ethereum Sepolia to Stellar Testnet and back via Axelar GMP, with Solidity and Soroban Rust endpoints. Live bidirectional messaging passed on testnet; planned security checks passed; original round-trip fees and timing are reconciled. See [ADR 005](docs/decisions/005-source-chain-messaging.md).
- Vision: make Stellar a credit hub for cross-chain tokenized assets.

## Hackathon vs production

For the hackathon, use publicly accessible testnet infrastructure or permitted self-deployments of existing open-source lending protocol contracts. A team-configured, isolated testnet pool seeded with test funds is allowed strictly as an integration fixture, not a MultiLar lending product or evidence of access to existing commercial liquidity. A team-controlled funded demo maker may execute the liquidation path without Octarine approval; it is not a real Octarine maker. The owner selected a self-contained unmodified Blend V2 fixture and a team-operated test liquidator (ADRs 006/007); this is not a partnership. Public dependencies must have accessible endpoints, applicable licenses and a fallback that is clearly labelled. Mock assets, price feeds, relayers or counterparties must be disclosed; simulations alone do not establish real cross-chain or lending execution.

For production, the approved capital model remains existing external lending pools and actual external liquidity. Pool listing, oracle configuration, funded liquidation capacity, issuer eligibility and any restricted service authorization remain launch gates. No partnership, listing or production liquidity is claimed.

## Intended workflow

1. Lock an eligible RWA token in a vault on its source chain.
2. Verify the collateral and its value on Stellar.
3. Mint a receipt token only after authenticated, finalized collateral lock verification; supply the receipt to a pool using an external lending protocol, configured to accept it as collateral.
4. Borrow stablecoins from the configured testnet pool (demo) or existing partner pool (production), subject to its liquidity and risk limits.
5. Monitor collateral health and loan obligations.
6. On repayment, withdraw the receipt from the pool and burn it to request authenticated collateral release. On liquidation, the entitled holder obtains an enforceable receipt claim and can redeem or liquidate source-chain collateral; settlement follows partner-specific debt and liquidation accounting.

## Proposed system boundaries
Current technical choices and remaining compatibility gaps are authoritative in the canonical architecture and task registry; earlier proposal-era open questions below are historical, not new approval gates.

Remote collateral vault, authenticated cross-chain messaging, receipt/controller contracts, minimal price relayer and SEP-40 adapter, read-only observer and wallet application. No independent lending risk engine or liquidation orchestration service. External lending protocols supply capital and account for debt and interest under their own rules. The selected receipt, backing invariant, explicit redemption, pricing and liquidation interfaces are specified; runtime remains unverified. Pool listing and compatibility are not verified. Existing bridges/messaging, oracles and DEX aggregators should be evaluated for integration rather than rebuilt unnecessarily. External oracle pricing is owner-approved (ADR 011), with Reflector preferred subject to coverage. See [hackathon criteria](docs/project/hackathon-criteria.md) for the two-tool bonus and autonomous candidate selection; integrations are not verified.

## Status

Product discovery and Phase 0 connectivity prototype. Endpoint source and mock test suites are added; 7 mock unit tests and both endpoint deployments/configuration passed; live bidirectional message delivery passed (manual PING recovery; automatic PONG delivery). Phase 1 TEST-AAPL, the Sepolia vault and the shared collateral wire have passed local tests. The product contracts have not been deployed; Stellar receipt/controller, lending, oracle, liquidation and the application remain incomplete. MVP scope and stack are specified in the canonical design. Production eligibility/listing and actual product runtime remain unverified. Cross-chain RWA lending already has adjacent competitors; novelty of the full workflow has not been conclusively verified.

See [AGENTS.md](AGENTS.md) for collaboration rules and [Project Control Center](docs/project/README.md) for autonomous R&D, roadmap, progress, design decisions, owner questions, risks and blockers.

## Phase 0 connectivity prototype
See [implementation and test instructions](docs/validation/phase0-implementation.md). The planned connectivity/security checks passed; original round-trip fees and timing are [reconciled](docs/validation/phase0-receipts.md); Phase 1 technical review continues. See [Phase 1 design proposal](docs/design/phase1-collateral.md).

## Historical deployment evidence (2026-12-07 ICT)

The following dated snapshots are historical, not current instructions. See [current progress](docs/project/progress.md) and [final validation](docs/validation/phase0-final.md).
Run #7 https://github.com/PotTy000/MultiLar/actions/runs/47691987758 succeeded. Ethereum endpoint 0x7474fB32e5bBCb74530Ecc91cDf2C54Be4c54CBc; Stellar endpoint CAN3J7XBTGYWKD72BDIZ7JZXMUNHAH5EIU74QRFIBVE3KYWHJ5QCBXXU. Stellar deployment 1b6d8d09704172857acdaa7411e9a6954a30f214844232ede7f9838366e8f73c; EVM configure 0x9b8953d012a4ac71dd21dd724b32c00745adfee1dbf06ba8c18d6cec0a88c15c; Stellar configure b6e05b93f2dc5ae74e23b06756d73a7a799367ee5d9143bbbab2dd505e14348c. New manual workflow phase0-ping-pong.yml: status first, then ping, then pong after receipt; fixed correlation ID prevents duplicate business sends. Gas estimator testnet endpoint and response parser not runtime verified; fail closed, explicit override only after independent quote. Pending delivery is not PASS. No message sent in this commit; destination execution hashes, fees, security cases and recovery remain open. Do not rerun deployment.

## Historical live round trip evidence (2026-12-07 ICT)
Superseded for current status by the final validation and active checkpoint; not executable instructions.
Run #8 https://github.com/PotTy000/MultiLar/actions/runs/47700554217: exact gateway-approved PING message 0x4a0615c1d186a5f2217de480df77ef99675cc7ffcd7116383467579e4a8bafd5-3; manual Stellar execute tx 3e13e9b9b3581676e6fc73b647a4a541fefcbc102d0468573a471785ef1fb06f succeeded and gateway executed flag verified. Assembled fee 0.1663196 test XLM, not actual charged fee. Run #9 https://github.com/PotTy000/MultiLar/actions/runs/47700888343: PONG source tx d01c00ebbd49cabea1048f008cb2ea31553468a7037526b4bbcae8bc88814ef7; payment 0.0536807 test XLM; final state 2/true/true at 20:59:36 UTC, about 77 seconds after submission. Bidirectional live delivery PASS; automatic recovery of PING not established. Added separate read-only security simulation workflow; no secrets, no transaction submission. It locates the unique Ethereum PongReceived event and tests specific error codes on deployed endpoints. Wrong-peer/malformed after genuine approval and business replay using new approved ID remain mock-only; Stellar admin auth is not established by recording-mode simulation. Full Phase 0 gate remains open pending security evidence and fees. No runtime test executed by this commit.

## Historical deployed security simulation evidence (2026-12-07 ICT)
Superseded for current status by final validation; original limitations preserved.
Run https://github.com/PotTy000/MultiLar/actions/runs/47701790026: 12/12 named checks PASS (13 conditions including unique PONG event), exact contract errors asserted; state remains 2/true/true. Ethereum PONG execution tx 0x89d33151f21881df87b839a6fba054cb34079028230e14a2a20181b988e8fd89, block 12284550, command 0xe53787c73bfcf610c9f296c3052d2fe766b4aa95638e4a067e5b1c9dc03c8fae, actual execution fee 63504190984 wei. This is live RPC simulation, not submitted negative transactions. No live proof yet of approved wrong-peer, approved malformed payload, distinct approved message with duplicate business ID, or enforced Stellar admin authorization. Original endpoints are immutable and cannot originate arbitrary malformed/duplicate messages; use isolated sender and receiver fixtures without changing the original deployments. Full Phase 0 gate remains open.

## Phase 0 final review (2026-12-07 ICT)
The planned testnet messaging and security checks passed. See [final evidence](docs/validation/phase0-final.md) for run IDs, transaction identifiers and limitations. The [original receipt reconciliation](docs/validation/phase0-receipts.md) closes the Phase 0 prerequisite; Phase 1 technical review continues. No production approval.

## Active development mode (2026-12-07 ICT)
Continuous autonomous full-system research and E2E design before implementation. [Canonical task registry](docs/project/e2e-gap-worklist.md) and [single current checkpoint](docs/project/progress.md) govern continuation; routine technical decisions do not require owner approval. See [design gate](docs/project/e2e-design-gate.md) and [active progress](docs/project/progress.md). Historical phase implementation instructions do not authorize new product code. Existing code/tests remain feasibility evidence; no product deployment is claimed. Implementation is a separate execution request after design gate PASS.

## End-to-end design

See the [canonical MVP architecture](docs/design/e2e-architecture.md) and [design review](docs/design/e2e-verification.md). The current stage remains research and design only. Existing implementation and test evidence cover feasibility components, and the full integration remains subject to the design gate.

## Current Oracle direction (D05)

Owner approved Reflector Mainnet public Pulse with a trusted MultiLar-operated relayer for an isolated valueless Testnet demo. Reflector Mainnet observations qualified both CETES and USTRY. The design selects TEST-USTRY on Ethereum Sepolia and its mlUSTRY receipt on Stellar Testnet. The selected Blend fixture has a complete symbolic initialization, role and fee design. B06 actual initialization, auth and fee verification is deferred to implementation under D06. [Selected design](docs/design/e2e-credit-fixture.md#d05-observed-prices-and-selected-fixture--2026-12-08-ict) · [Technical Design Gate](docs/project/e2e-design-gate.md).
