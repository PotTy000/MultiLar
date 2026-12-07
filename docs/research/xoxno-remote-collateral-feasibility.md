# XOXNO remote collateral feasibility

> **Current applicability (2026-12-07 ICT):** Historical rejected tokenless alternative; XOXNO partner questions and MVP recommendation below are not current work. ADR 006 selects the independent Blend fixture. See [active project control](../project/README.md).
Date: 2026-12-06 | Research only; not an approved architecture or integration.

> **Scope reconciliation (2026-12-06):** Historical tokenless alternative, not current approved direction (ADR 001). Partner questions are not MVP blockers under ADR 003; XOXNO remains an unconfirmed production candidate. See [ADR 003](../decisions/003-zero-partnership-dependency.md).

## Evidence and scope
Stellar Raven scout.explainRepo and direct GitHub source inspection at commit 72879c0935502441d0ce2f9bcce4468c85d8b3b5 (Raven scan 2026-12-01).
Repository: https://github.com/XOXNO/rs-lending-xlm
DeepWiki analysis: https://deepwiki.com/search/5142bb30-dd13-42ef-b2da-5daadb7f5ac1

## Findings
A spoke is internal Controller configuration, not an independently deployable plugin. Owner-authorized add_spoke and add_asset_to_spoke configure market access and risk parameters. A spoke listing the same existing HubAssetKey (hub_id, USDC token address) may use the market's booked available cash, subject to authorization, caps, solvency and liquidity. A new hub has a separate market book. No actual funded market or live integration was tested.
- Controller admin/borrow/liquidate interfaces: https://github.com/XOXNO/rs-lending-xlm/blob/72879c0935502441d0ce2f9bcce4468c85d8b3b5/contracts/controller/src/lib.rs
- Supply transfers actual tokens and credits measured receipts (process_deposit, lines 98-145): https://github.com/XOXNO/rs-lending-xlm/blob/72879c0935502441d0ce2f9bcce4468c85d8b3b5/contracts/controller/src/positions/supply.rs
- Debt processing calls Pool and requires owner/delegate and post-operation solvency: https://github.com/XOXNO/rs-lending-xlm/blob/72879c0935502441d0ce2f9bcce4468c85d8b3b5/contracts/controller/src/positions/debt.rs
- Risk totals iterate local supply positions and market indexes (lines 157-216): https://github.com/XOXNO/rs-lending-xlm/blob/72879c0935502441d0ce2f9bcce4468c85d8b3b5/contracts/controller/src/risk/totals.rs
- Validation requires LTV collateral >= debt and HF >= 1 (lines 35-57): https://github.com/XOXNO/rs-lending-xlm/blob/72879c0935502441d0ce2f9bcce4468c85d8b3b5/contracts/controller/src/risk/validation.rs
- Liquidation transfer burns supply shares and pays local pool cash; credit mode transfers existing shares (lines 94-210): https://github.com/XOXNO/rs-lending-xlm/blob/72879c0935502441d0ce2f9bcce4468c85d8b3b5/contracts/controller/src/positions/liquidation/apply.rs

## Proposed integration, not existing functionality
Partner-authorized remote collateral mode on Controller, binding an account to a verified exclusive remote vault claim. Include conservatively valued remote collateral in all solvency and withdrawal checks; prohibit bypasses via existing strategies and account transfer/delegation. Borrow through existing USDC market, retain partner debt/interest accounting. No intermediate collateral token or supplemental local collateral in conceptual design. Existing pool may remain usable, but upgrade path and need for pool changes unverified.
Liquidation is asynchronous: reserve/seize remote claim, freeze new borrowing and release, execute authenticated source-chain sale, return USDC, apply actual received repayment and reconcile residual debt. Alternatively liquidator prepays debt and receives enforceable remote claim, subject to partner acceptance. Prevent duplicate claims, stale messages and release races. Define timeout, retry, partial liquidation, surplus distribution, loss allocation, cap and emergency pause; do not assume existing backstop covers external collateral.

## Partner questions and gate
1. Can governance approve and upgrade the Controller to recognize an external collateral adapter?
2. Can a dedicated remote collateral spoke use existing USDC HubAssetKey, with separate exposure caps and risk isolation?
3. Can partner support asynchronous liquidation and measured settlement without socializing unintended losses?
4. Which deployed testnet addresses, permissions and SDKs are available? Can existing funded testnet market be used?
5. Who owns audit, migration, risk approval and incident response?

## MVP recommendation
Build and test source vault, authenticated message, registry, release/liquidation state machine, and partner adapter interface. For a local integration fixture clearly label simulated lending liquidity. Do not claim access to existing XOXNO liquidity unless successful borrow/repay/liquidation against partner-authorized deployment is verified. No code, deployments, partner approval or tests completed in this research.
