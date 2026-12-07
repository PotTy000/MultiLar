# Build Your Bridge — hackathon requirements and autonomous tool selection
Updated 2026-12-07 ICT. Source: owner-provided Stellar Passport Challenges screenshot (demo.stellarpassport.xyz, supplied in chat on 2026-12-07); public organizer page https://www.risein.com/programs/build-your-bridge-hackathon checked the same day.

## Challenge evidence
The screenshot specifies building on Stellar in Payments & Remittances, DeFi & Savings, or Open / Builder Tools. MultiLar targets DeFi & Savings. The screenshot states: "Using two or more ecosystem tools (Reflector, Trustless Work, Passkey Kit / Smart Wallets, ZK on Soroban) earns a bonus." Track prizes shown: first 600 USDC, second 300 USDC, third 200 USDC. This is a bonus criterion, not a mandatory Reflector integration or an exhaustive judging rubric. Bonus weight and organizer interpretation of individual integrations are not specified. Do not count Axelar, Blend or ordinary browser wallets toward this specific bonus without organizer confirmation.
The separate Stellar Payments with Fystack & Gaian challenge requires at least one of those APIs for a payments/remittances application; it is not MultiLar's selected challenge. Do not impose that requirement on MultiLar.
Public organizer page identifies Stellar Chile, Stellar Türkiye and Rise In as organizers and support from Trustless Work and Reflector. Existing RD13/D02 submission checks remain applicable: public repository linked on Stellar Passport, member GitHub-linked profiles, eligibility, exact deadline/timezone and treatment of pre-kickoff work/self-deployed fixtures. Verify current rules before publication; do not assume submission or eligibility complete.

## Owner direction and delegated optimization
The owner selected external oracle pricing (ADR 011) because of the competition's ecosystem integration incentive. Prefer Reflector for meaningful price consumption, contingent on exact asset and network coverage. Target two or more distinct listed tool categories if technically feasible without sacrificing core E2E safety or schedule. Work autonomously researches all four candidates with Stellar Raven and official/pinned sources, compares meaningful use, actual testnet access, permissions, cost, compatibility, time, security and proof required, and selects the simplest viable combination. Do not add a partner dependency or silently change approved custody, rights, or asset scope. Escalate only material decisions; continue independent work.
| Tool | Candidate MultiLar use (not verified or approved integration) | Required investigation |
|---|---|---|
| Reflector | External collateral and reference prices consumed by Blend via SEP-40 mapping | Supported testnet stock symbols, denomination, timestamps, stablecoin mapping, external asset versus receipt address, exact runtime interface |
| Passkey Kit / Smart Wallets | Stellar user wallet signing and receipt/lending/redeem flow | Contract-address recipients, auth trees, wallet funding, deployment, session/recovery UX, actual Blend and controller authorization |
| Trustless Work | Evaluate genuine escrow need in cancellation or settlement without duplicating vault custody | Access, trust boundaries, licensing, testnet, no extra asset custodian or redundant escrow |
| ZK on Soroban | Evaluate a real verifiable claim/privacy need | Proof semantics, verifier availability, cost, compatibility with Axelar trust and deadlines; avoid decorative proof |
Initial research priority: Reflector plus Passkey Kit / Smart Wallets; this is a delegated candidate combination, not proof of feasibility or a fixed second-tool decision. Compare alternatives rather than forcing two integrations. Preserve mock price scenarios solely as clearly labeled isolated testing, not evidence of a live Reflector integration. Record actual testnet calls, source/configuration, contract IDs, user-flow impact and reproducible evidence for each counted tool. If fewer than two are feasible, document why and preserve the working core demo; do not misrepresent bonus eligibility.

## Source links
- https://www.risein.com/programs/build-your-bridge-hackathon
- https://reflector.network/docs
- https://reflector.network/docs/interface
- https://reflector.network/oracles
- https://developers.stellar.org/ (smart wallet documentation discovery)
Reflector official docs state SEP-40-compatible public consumption interfaces and testnet/mainnet deployments. They do not establish that AAPL or the specific receipt asset is supported on testnet. Verify directly before finalizing. No integration, transaction or organizer confirmation performed by this update.
