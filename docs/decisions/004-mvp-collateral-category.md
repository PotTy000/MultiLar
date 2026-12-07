# ADR 004 — MVP collateral category: tokenized stocks, ETFs and bonds

> **D06 applicability:** This document specifies the design and future execution requirements; any deployment, signing, simulation, measured fee, live auth trace or actual address requirement is implementation/validation only. The [design gate](../project/e2e-design-gate.md) and [registry](../project/e2e-gap-worklist.md) govern current work. TEST-USTRY/mlUSTRY is selected; earlier AAPL examples are historical unless explicitly retained as generic wire vectors.

## Current binding decision (D04/D05, 2026-12-08 ICT)

Stocks, ETFs and bonds only. CETES and USTRY are owner-selected test/reference candidates; both qualified at design level under D05; TEST-USTRY/mlUSTRY selected for the one required mock market. TEST-AAPL/mlAAPL is retained as historical feasibility code and example, not a required ticker. Ethereum Sepolia remains approved; Base issuer evidence may establish economic context for a clearly labelled Sepolia mock, not a real Ethereum issuer deployment. A source-chain change requires separate owner approval. Preserve 18-to-7 exact quantity backing and asset-specific receipts. Historical sections below do not impose an equity-only or native-Testnet oracle requirement. See [ADR 011](011-external-oracle.md).

Date: 2026-12-06
Status: Accepted (category selection; technical implementation pending)

## Original decision (historical)
Select Option B (tokenized stocks / ETFs) instead of Option A (treasury fund) for the hackathon MVP. Start with one illustrative stock-like test asset; proposed names TEST-AAPL (source-chain mock token) and mlAAPL (Stellar receipt). The mock is team-issued, has no financial value or real Apple share backing, and is not official xStocks issuance. AAPLx and SPYx are production research candidates only, not selected or supported assets.

## Rationale
Clear user story: obtain Stellar stablecoin credit without selling tokenized equity. For a simple non-rebasing mock asset, cross-chain lock, receipt issuance, lending and redemption complexity is comparable to a mock treasury asset. A controlled price decrease can demonstrate liquidation.

## Scope and constraints
Preserve ADR 001/002/003. Use one clearly labelled mock asset, real testnet transactions where feasible, existing lending protocol integration fixture and a funded demo liquidator. No required issuer approval, private API, commercial capital or market maker partnership. Test-only price scenarios must be disclosed. Proposed fixed-balance/no-rebase semantics for demo do not establish compatibility with actual xStocks corporate actions. No production backing, partnership or integration claims.

## Original open decisions (historical; see subsequent ADRs)
MVP source chain and messaging route selected in ADR 005 (runtime validation pending); source token implementation, Stellar token standard (custom SEP-41 candidate), backing ratio (1:1 by quantity candidate), receipt decimals and conversion policy, messaging/finality/trust model, oracle, lender (Blend candidate), liquidation execution and technology stack. Production requires exact issuer/asset identity, transfer/custody eligibility, multiplier/corporate-action accounting, oracle freshness/market hours, liquidity/exit execution, risk limits and partner listing. No implementation, deployment or integration tests performed.

## Original next step (completed Phase 0 prerequisite; not executable)
Source-chain comparison completed; Ethereum Sepolia and Axelar GMP selected for validation in [ADR 005](005-source-chain-messaging.md). Run bidirectional messaging PoC before collateral implementation.

Related: [asset research](../research/collateral-asset-selection.md), [ADR 003](003-zero-partnership-dependency.md).

## Source precision decision (2026-12-07 ICT)
Owner approved 18 decimals for the TEST-AAPL ERC-20 mock token. The prior 7-decimal source proposal is superseded. The source token is implemented and locally tested. [Wire v1](../design/phase1-wire-v1.md) specifies the delegated 7-decimal integer conversion and quantity backing for the test asset. No product deployment is verified.

Current status: ADR 005 original testnet route evidence passed; ADRs 006/007/011 select independent Blend, team test liquidation and external oracle pricing. Exact integration feasibility remains open in the canonical task registry. RESEARCH_AND_DESIGN_ONLY applies.

## Historical owner-directed asset-selection clarification (2026-12-07 ICT)
The approved category remains stocks/ETFs and the 18-decimal mock source / 7-decimal receipt baseline remains binding. TEST-AAPL/mlAAPL is the existing illustrative prototype, not a mandatory final ticker. Work may select a different single stock/ETF reference autonomously only after qualifying Ethereum issuer/asset identity and external Stellar Testnet oracle evidence under ADR 011; no actual issuer asset, category expansion, custody change or product implementation is authorized. Follow the [asset-first protocol](../design/e2e-credit-fixture.md#asset-first-oracle-resolution). No replacement is selected by this clarification.

## Owner scope reaffirmation and bond research (2026-12-07 ICT)
Owner reaffirmed product scope as tokenized stocks, ETFs and bonds only (2026-12-07 ICT); gold, commodities and other RWA categories are excluded. Permit one eligible mock security/bond for MVP, with no production asset selection. Research Ethereum and Base issuer counterparts; Ethereum Sepolia/Stellar Testnet via Axelar remains the approved deployment route. Base is research-only unless separately approved under ADR 005. Mainnet reference reads and the narrowly trusted Testnet publisher are allowed under D05 in ADR 011. No real spending, Mainnet writes or implementation authorized.
This supersedes the previous stock/ETF-only MVP category restriction, not the original product direction. PAXG/XAU proposal was withdrawn before selection or implementation. Existing TEST-AAPL artifacts and equity research are retained as conditional historical evidence. Select one qualifying reference after evidence; no ticker or new chain is selected by this decision. Preserve approved mock 18-to-7 exact quantity accounting and rights; assess issuer-specific NAV/accrual/FX and transfer restrictions separately.
