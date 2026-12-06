# Collateral asset selection
Date: 2026-12-06. Status: proposed research, not approved asset or chain selection.

## Constraints
ADR 001/002/003: asset-specific receipts; underlying locked on source chain; existing lending protocol; no external partner approval on required hackathon path. Separate prototype test assets from production eligible assets.

## Candidates
- Centrifuge JTRSY: treasury fund share, restricted transfers. Official JTRSY Sepolia guide documents test stack but wallet whitelist and test USDC on request. General testing guide also requires whitelist to invest/redeem RWAt/deRWAt; RWAt transfer restricted; deRWAt transferable after issuance. Not a required zero-partnership dependency. Sources https://bd.docs.centrifuge.io/JTRSY-integration-guide.html and https://bd.docs.centrifuge.io/centrifuge-integration-guide.html .
- Ondo OUSG: issuer eligibility and onboarding for holding/receiving/transferring/redeeming. Not selected as required demo dependency. https://ondo.finance/ousg .
- xStocks AAPLx/SPYx: issuer docs describe transferable tokens on EVM and Solana, public metadata/price endpoints, separate authenticated primary issuance/redemption/RFQ access and legal eligibility constraints. EVM balanceOf is rebasing/multiplier-adjusted; Solana Token-2022 Scaled UI raw balances constant but displayed amounts multiply by factor. Corporate actions can break naive fixed display-quantity receipt backing. Need exact asset identity, raw units, accounting and corporate action handling; no production integration or actual DEX depth verified. No public issuer test token acquisition verified. https://docs.xstocks.fi/docs ; https://docs.xstocks.fi/developers ; https://xstocks.com/partner .
- Reflector public feeds documented, exact chosen RWA feed and freshness not confirmed: https://reflector.network/docs .

## Proposed MVP
One clearly labelled team-issued fixed-supply/non-rebasing ERC-20 test collateral on candidate Ethereum Sepolia, representing a synthetic treasury-fund-like share (e.g. TEST-TBILL), no claim of real RWA backing, no financial value. Real lock/unlock testnet transactions, authenticated cross-chain verification, Stellar receipt mint/burn, existing lending protocol test fixture, funded demo maker liquidation and redeem. Controlled test price scenarios clearly labelled; public oracle integration independently verified if selected. Prefer simple no-transfer-tax/no-rebase semantics; exact decimals, backing ratio, token standard, source chain and messaging remain open. ERC-20 is source test asset only, not decision on Stellar receipt standard. Do not claim Centrifuge/Ondo/xStocks integration based on mock token. Alternative fixed-balance mock equity/ETF if pitching demands it. Production shortlist separate; treasury lower normal price volatility does not guarantee instant redemption or unrestricted transfer. Production asset selection requires issuer compliance/custody, liquidity and executable quotes, oracle coverage, corporate action/accounting review, risk caps and partner acceptance.

## Next gate
Owner chooses asset category and accepts test token approach; then compare source chain and cross-chain verification infrastructure on public testnets. No implementation, transactions or tests performed. No production asset selected.
