# Tokenless cross-chain collateral architecture

> **Current applicability (2026-12-07 ICT):** Rejected historical alternative; no current owner decision, partner outreach, adapter implementation or test is required for this route. See [active project control](../project/README.md).
Date: 2026-12-06. Research recommendation only; not an approved implementation.

> **Scope reconciliation (2026-12-06):** Historical rejected alternative under ADR 001; not the current MVP path. Partner agreement gates below apply only if this alternative is revisited. ADR 003 governs hackathon delivery. See [ADR 003](../decisions/003-zero-partnership-dependency.md).

## Constraints
Use existing Stellar lending capital (approved). Investigate avoiding intermediate tokens and additional local collateral (proposed). A registry alone cannot compel an independent pool to lend.

## Evidence
- Blend v2: Raven/DeepWiki analysis shows reserve-indexed collateral positions, local token transfer in apply_supply_collateral, and pool-specific debt and liquidation accounting. No registry adapter found in examined path. Scan ref 0bf9b74d22affa230554c0422d29936011c61e75 (2026-11-02). https://github.com/blend-capital/blend-contracts-v2
- XOXNO: Controller borrow enforces protocol-recorded collateral and solvency; delegation authorizes position management, not unsecured borrowing. Hub/spoke and shared liquidity are promising for a partner extension, not proof of existing remote collateral support. Scan ref 72879c0935502441d0ce2f9bcce4468c85d8b3b5 (2026-12-01). https://github.com/XOXNO/rs-lending-xlm
- Peridot: Raven source scan exists but detailed DeepWiki answer unavailable; external collateral support remains unverified. https://github.com/PeridotFinance/Peridot-Soroban
- Folks Finance: hub records global lending state and spokes handle chain-local entry; useful design precedent, not proof of interoperability with third-party Stellar pools. https://docs.xapp.folks.finance/xlending/architecture
- Templar: NEAR market engine and NEAR Intents representations; Stellar USDC can be a destination asset, including an Ethereum FXRP/USDC market. https://docs.templarfi.org/guide/architecture.html ; https://docs.templarfi.org/guide/addresses.html
- Aave: credit delegation requires supplied collateral from delegator. https://aave.com/docs/aave-v3/guides/credit-delegation
- Morpho Blue: isolated immutable token-pair markets. https://docs.morpho.org/learn/concepts/blue/
- OctoLend: audit describes local supply_collateral and delegated collateral path; project article discusses liquid XLM collateral delegation. https://stellarsecurityportal.com/report/75 ; https://untangled.finance/posts/rwa-looping-you-need-a-collateral-bridge
- Precept: configurable isolated collateral/borrow markets, no verified external registry hook. https://www.templarfi.org/blog/precept

## Proposed partner architecture
A partner-authorized remote collateral spoke or credit adapter on Stellar uses finalized authenticated source-chain vault messages. The partner must explicitly recognize external collateral in solvency checks and grant a capped draw against its funded liquidity. Partner remains authoritative for debt, interest and liquidation eligibility. MultiLar enforces collateral encumbrance and authenticated seizure/release; source-chain aggregator sells collateral, stablecoin settlement returns proceeds to the entitled creditor/liquidator. No receipt token or local collateral is required in the conceptual design, but the partner must accept this new risk and modify/extend the lending engine. No existing integration verified. Asynchronous liquidation requires a pending state, conservative haircuts, settlement timeout/recovery and allocation of bad debt; no atomic cross-chain guarantee.

## Alternative
If the location of the debt engine can be relaxed, borrow in an existing cross-chain market (e.g. Templar) and deliver USDC to Stellar. This does not satisfy the approved Stellar-pool capital constraint without further evidence and owner approval. Alternatively use an existing lending market on a source chain and bridge borrowed USDC, subject to asset listing; this is an orchestration platform rather than Stellar-native credit infrastructure.

## MVP feasibility gate
Ask XOXNO whether an external-collateral spoke can access current funded hub liquidity, what contract changes/permissions are needed and who bears bad debt. Obtain testnet deployment and written integration agreement before claiming genuine pool integration. A mock lender or partner test fixture demonstrates interfaces only, not existing capital access. No on-chain tests, partner approval or new implementation completed. 
