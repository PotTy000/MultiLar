# Octarine liquidation feasibility

> **Current applicability (2026-12-07 ICT):** RFQ-specific MVP gates below are historical candidate gates, not MultiLar requirements. ADR 007 selects the direct team-funded test liquidator. No Octarine API, RFQ or partner approval required for the demo. See [active project control](../project/README.md).
Date: 2026-12-06. Status: research / candidate, not approved integration.

> **Scope reconciliation (2026-12-06):** RFQ route is an optional experiment or production candidate, not a required hackathon integration under ADR 003. A funded team-controlled demo maker can directly liquidate on a test pool without Octarine API or signed RFQ; do not claim Octarine network access. The RFQ-specific gate below applies only if that route is demonstrated. See [ADR 003](../decisions/003-zero-partnership-dependency.md).

## Objective
Avoid bootstrapping MultiLar-owned lending liquidity, receipt AMMs, or a separate liquidator network. External lender approval and funded executable exit liquidity remain mandatory.

## Evidence inspected
- https://communityfund.stellar.org/submissions/recbRpXosPJ3lhhgr : SCF #44 award $129.7k; project reports testnet settlement and planned automated lending liquidation adapters. Roadmap dates are not proof of completion.
- https://docs.octarine.finance/ : RFQ DEX, trading firms advance funds, routing and fallback bids.
- https://github.com/mystic-finance/Stellar-RFQ/blob/main/README.md : generic SEP-41 allowances/transfer_from, fixed orders, duration-priced RFQ, Dutch orders, router routes RFQ, DEX and facilities, min-out atomic revert. Test token and generic interface suggest custom receipt compatibility but do not establish actual acceptance.
- https://github.com/mystic-finance/Stellar-RFQ/blob/main/docs/DEPLOYMENTS.md (blob f4c982dc2f98d4b5e82383007deb6dc99b7ffd99): reports Milestone 2 testnet deployment 2026-10-19, six facilities, demo tokens and prices, Blend testnet USDC distinct from Circle USDC; Circle facility uses mock venue. Cross-chain contracts deployed 2026-10-30 on Stellar testnet and Ethereum Sepolia. CCTP supports USDC not RWA transport; LayerZero testnet routes unavailable without OFTs; CROSS_DELIVER refused in deployed testnet pairs. Deployment statements not independently executed.
- https://github.com/mystic-finance/Stellar-RFQ/blob/main/docs/CROSSCHAIN_SETTLEMENT.md (blob ddae586ab9510ca2cc16827a3ae7a153fc34ff34): asynchronous FILL/PAID/FAIL, escrow, routes/peers admin-set, delivery and redemption modes; not instant cross-chain debt settlement.
- https://github.com/mystic-finance/Stellar-RFQ/blob/main/docs/integration/README.md (blob fbdaee7e73c86c9a3c4d5cc4a27a80f73d19b6d2): router and SDK docs.
- https://unifiedlabs.io/news : partnership announcement dated 2026-06-24, not evidence of MultiLar asset support.
- https://docs.agentsonintents.com/integration/distribution-channels/1click-api/quickstart/making-a-request : supported tokens and quote required; NEAR Intents candidate after redemption, not a guarantee of receipt liquidity.

## Candidate architecture
Same-chain funded RFQ for seized receipt against exact debt asset; either existing liquidator sells after seizure or a pre-funded maker/adapter handles liquidation and acquisition in a single Stellar transaction if pool interface, authorization, quote expiry and resource budget allow. No assumed flash loan or atomic integration. Maker redeems independently via MultiLar; cross-chain delay risk priced by maker, not eliminated. Fixed-price RFQ may suit volatile equity receipts better than duration pricing alone; no bid guarantees. Octarine Blend venue adapter is for idle capital allocation, not proof of liquidation adapter. Current mainnet availability, quote API for Stellar, issuer/compliance approval and maker capacity unverified.
## MVP gate
One test asset, exact lender debt token, custom SEP-41 receipt, funded test maker and signed quote; verify pool liquidation and receipt acquisition, quote expiry/no bid/insufficient balance rollback, redemption once, failed message retry. Test funds/mock counterparties clearly labelled. Partner conversation required before treating route as production. No change to approved token or lending decisions. No implementation/test performed.
