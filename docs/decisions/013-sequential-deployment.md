# ADR 013 — Sequential deployment and authenticated one-time binding

> **D06 applicability:** Active stage is research and system design only. Actual execution, signing, simulation, measured fees and deployment evidence described here are future implementation/validation requirements, not current design prerequisites. See [canonical design gate](../project/e2e-design-gate.md) and [live task registry](../project/e2e-gap-worklist.md).
Date: 2026-12-07 ICT
Status: OWNER APPROVED — deployment strategy and exact design runbook specified; runtime unverified.

## Decision
The owner selected Option A: deploy MultiLar contracts sequentially, obtain their actual addresses, and complete authenticated one-time binding rather than require precomputed addresses for the MultiLar cross-chain route. Preserve ADR 008's authenticated READY gate. This does not prohibit deterministic address derivation where an unmodified upstream dependency (such as Blend/Comet bootstrap) requires it.

## Baseline sequence
1. Verify network identities and chain anchors, gateway/gas-service addresses, pinned artifacts, authorized test actors and funding.
2. Deploy the selected valueless mock token on Sepolia (TEST-AAPL is the historical prototype) and a Stellar controller with authenticated setup authority fixed at construction; controller starts unbound and rejects asset actions.
3. Deploy the dedicated receipt token with the controller as its immutable mint authority.
4. Deploy the Sepolia vault with exact token and Stellar controller addresses; vault starts unready.
5. Bind the controller once to the exact vault and receipt, validate configuration and domain, consume setup authority. No later peer replacement or privileged asset movement.
6. Send authenticated READY via Axelar and verify finalized Ethereum activation. Initialization is team-funded under ADR 010; recover the same READY message if delivery is delayed.
7. Complete the independently provisioned Blend/Comet fixture, reserve configuration, external oracle mapping and required test funding under ADRs 006/007/011. Independent setup may run in parallel when prerequisites permit. Collateral readiness is distinct from lending readiness; withhold demo asset distribution and full lending UX until applicable checks pass.

## Recovery and evidence
Require a versioned immutable deployment manifest with network identities and verified chain anchors, source commits, artifact hashes, contract identities, route domain, actor roles, finalized transaction hashes and stage results. Before resuming, read authoritative on-chain state and compare exact configuration; never blindly redeploy, reinitialize or resend after an uncertain result. Stop a mismatched route before activation. A failed immutable binding may require a new deployment domain; preserve old evidence and never migrate outstanding backing or pending operations without separate approved design. No rollback across finalized chains is assumed.

## Remaining engineering
G07 finalized the dependency DAG, exact constructor/bind APIs and authentication, upstream bootstrap requirements, manifest schema, stage checks and recovery/reset procedures, with G03/G04/G05/G06/G12. See the [manifest](../design/e2e-collateral-control.md#selected-deployment-manifest-g07b) and [future acceptance cases](../design/e2e-verification.md#manifest-bound-acceptance-g12b) for unauthorized or duplicate initialization, partial deployment, wrong domain/peer, delayed READY, reset and manifest mismatch. No deployment, product code, signing or transactions authorized. RESEARCH_AND_DESIGN_ONLY; design gate PASS under D06. D01 is delegated; RD11 pinned source-level compatibility is DONE; product runtime acceptance and B06 verification are deferred to implementation/validation under D06. D02 is publication-only.

D07: no standalone epoch/UUID. Use the actual bridge domain for live route identification, the plan digest for predeployment journals only, and independent explicit upstream salts for address derivation. D08 separates healthy-demo readiness from maker funding and liquidation timelock.
