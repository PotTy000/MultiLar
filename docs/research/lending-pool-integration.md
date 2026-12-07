# External lending pool integration research

> **Current applicability (2026-12-07 ICT):** Historical protocol comparison and production listing requirements. ADR 006/007 select the isolated unmodified Blend/Comet fixture and team test maker. ADR 011 requires external oracle pricing. No partner response or published test inventory is required for selected route design; RD12/G01/G02/G05 establish feasibility. See [active project control](../project/README.md).
Date: 2026-12-06 | Status: research / proposed, not approved or implemented

> **Scope reconciliation (2026-12-06):** Production constraint remains unchanged. Under ADR 003 a team-configured testnet pool using an existing protocol is an allowed demo fixture; no external listing approval or real borrow liquidity is required for that fixture. The partner-authorized test and existing capital gate below applies to production integration claims, not hackathon completion. XOXNO-first ranking is historical research, not a binding MVP selection. See [ADR 003](../decisions/003-zero-partnership-dependency.md).

## Approved constraint
Production: use existing external Stellar lending liquidity; MultiLar does not operate its own lending product. Hackathon: ADR 003 permits an isolated testnet fixture of an existing lending protocol funded with test tokens; this does not prove production liquidity.

## Findings
- XOXNO: highest priority for partner discovery. Its official site describes shared Core liquidity accessible after asset listing and per-asset collateral/liquidation settings. Hub/spoke configuration may allow a custom collateral asset against existing liquidity, subject to governance, oracle, caps, and partner approval. No actual listing or borrow verified.
  Sources: https://xoxno.com/ ; https://github.com/XOXNO/rs-lending-xlm ; https://stellarlight.xyz/project/xoxno
- Blend: supports custom credit tokens and adding reserves to a pool by its admin. Existing pool oracle must price the reserve; auction liquidation transfers collateral and debt to the auction filler. Existing pool acceptance, oracle support and cross-chain redemption are gating requirements. Creating a separate Blend pool would not automatically inherit liquidity.
  Sources: https://docs.blend.capital/pool-creators/adding-assets ; https://docs.blend.capital/pool-creators/tutorial-setting-up-a-pool ; https://docs.blend.capital/tech-docs/core-contracts/lending-pool/liquidation-management ; https://stellarlight.xyz/project/blend
- Peridot: existing Stellar markets and SuperMarkets custom groups; new groups are not proven to inherit borrowable liquidity from existing markets. Confirm shared capital and listing mechanism with team. Cross-chain EVM orchestration is not proof of remote RWA collateral support on Stellar.
  Sources: https://peridot.finance/docs/networks-and-assets ; https://markets.peridot.finance/about ; https://markets.peridot.finance/launch ; https://stellarlight.xyz/project/peridot-finance
- K2 Lend: pooled, isolated and gated markets advertised; custom reserve admission and remote collateral support remain unverified.
  Sources: https://www.k2lend.com/ ; https://app.k2lend.com/ ; https://stellarlight.xyz/project/k2-lend

## Candidate design (not approved)
A Stellar receipt token represents enforceable rights over eligible RWA locked in a source-chain vault. A partner lists that token as collateral; a borrower deposits it and borrows USDC from the partner's existing market. A local price feed must represent actual redeemable value, not merely the underlying quoted stock price. Repayment allows withdrawal and authenticated burn/release. Liquidation requires a transferable or otherwise enforceable claim for the liquidator, with cross-chain settlement, conservative haircuts, fees, slippage, timeouts and recovery. A receipt token is not a second unencumbered asset and must never be double pledged. Issuer transfer restrictions must permit custody and liquidation. Alternative: direct partner integration for remote collateral; likely requires contract changes.

## Production feasibility gate
Confirm partner listing authority and willingness, actual available USDC, testnet contracts and oracle support, collateral transfer/seizure behavior, redemption ownership, message finality/replay protection, partial liquidation, stale feeds and failure recovery. Demonstrate deposit/borrow/repay/liquidate using test assets with a partner deployment; a mock pool is not proof of existing liquidity access. No partner approval, on-chain test or code audit has been completed.

## Historical production discovery recommendation
Investigate XOXNO first, Blend second, Peridot third, K2 fourth. This is a research recommendation only, not a final technology or partner decision.

## MVP integration dependency (2026-12-07)
Choose testnet protocol autonomously based on verified source, public access, licensing, receipt compatibility and actual execution; no partner response required. Validate oracle interface/configuration and test price availability before reserve setup and borrowing. Liquidation must follow selected protocol semantics, including any debt assumption. No protocol selected by this note.
