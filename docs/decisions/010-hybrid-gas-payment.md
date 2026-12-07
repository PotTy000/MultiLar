# ADR 010 — Hybrid gas payment

> **D06 applicability:** Active stage is research and system design only. Actual execution, signing, simulation, measured fees and deployment evidence described here are future implementation/validation requirements, not current design prerequisites. See [canonical design gate](../project/e2e-design-gate.md) and [live task registry](../project/e2e-gap-worklist.md).
Date: 2026-12-07 ICT
Status: OWNER APPROVED — MVP fee responsibility policy; detailed mechanism and runtime unverified.

## Decision
The owner selected Option C (hybrid). Users pay normal lock and redeem network fees and cross-chain message fees. Users fund additional gas where the shortfall is attributable to their underfunding. MultiLar supports recovery costs attributable to MultiLar system faults, subject to an explicitly bounded test-only sponsorship budget. Team funds infrastructure initialization, including READY activation, and team-operated demo roles. Cancellation/refund fees are eligible for conditional sponsorship; exact attribution, coverage and payer rules for CANCEL and CANCEL_ACK must be finalized in G04. No blanket free transactions or unlimited reimbursement promise.

## Design boundaries
Distinguish source network transaction fees, Axelar delivery deposits, destination execution fees, top-ups and any service gas refunds; collateral refunds under ADR 009 are a separate accounting domain. Specify signed fee amounts/caps, quote expiry, permitted payers and actual fee refund recipient for each direction. Any sponsorship must be tied to an existing authenticated intent, with evidence-based fault classification, per-operation and aggregate budget limits, duplicate prevention and clear handling of unknown or mixed causes and exhausted budgets. Never change collateral amount, recipient, business nonce or custody rights in response to fee sponsorship. User authorization remains required where assets or user funds are spent. A separate narrowly scoped test gas payer or authorized operator may be evaluated; read-only observer remains read-only and holds no signing keys. Do not infer permission to access user keys, grant arbitrary contract privileges or charge real funds.

## Remaining engineering
G04 design (DONE in registry) reviews pinned Axelar and chain SDK fee payment/top-up/refund interfaces, define the attribution and sponsorship decision table, exact CANCEL/ACK fees and independent gas budgets, and specify manual recovery when sponsorship is unavailable. G08/G09/G10/G11/G12 must cover evidence, UX, operational funding/security boundaries and abuse/duplicate tests. No sponsor dependency may bypass authenticated settlement or compromise backing. This policy does not guarantee a recovery/refund SLA or automatic recovery. Production fee economics require separate review.

## Execution boundary
RESEARCH_AND_DESIGN_ONLY; design gate PASS under D06. No product code, deployment, funding, signing, real spend or new transactions authorized by this decision. D01 is delegated; RD11 pinned source-level compatibility is DONE; product runtime acceptance and B06 verification are deferred to implementation/validation under D06; D02 is publication-only; G04 detailed design is DONE in the canonical registry; runtime acceptance remains pending.
