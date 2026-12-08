# Implementation handoff

This is the dependency-ordered handoff for a separately authorized implementation run after revised TDD acceptance. Task execution status remains in [the canonical registry](../project/e2e-gap-worklist.md). All work packages below are planned.

## Work packages

| Package | Hard dependencies | Scope / exact design inputs | Definition of done |
|---|---|---|---|
| I0 — Baseline and dependency lock | Revised TDD PASS and owner implementation request | README, deployment versions/artifact hashes, all contract/API/schema definitions | Record accepted revision; qualify exact package/ABI/SCVal/engine/peer/security inputs and planned paths; no unreviewed drift |
| I1 — Bridge and receipt | I0 | smart-contract entry points/types/storage/errors/events/wire; original golden vectors | Implement TEST-USTRY route, controller/receipt and READY/CANCEL/ACK; T01–T07,T13–T18/T40 relevant unit/auth/rollback checks pass |
| I2 — Schema and observer | I0; frozen event/ABI definitions from I1 design | database schema/access/retention; backend VerifiedRange/projection/reconciliation | Real migrations/roles, at-least-once ingestion/work/frontier and exact output; T25–T32,T42 under isolated tests; no signer |
| I3 — Isolated oracle and fixture bootstrap | I0 and known planned receipt identity/interface | oracle config/history/writer/outbox; smart-contract bootstrap; deployment F0–F6 | Exact pub/guardian/body/time/fencing and atomic legacy bootstrap; T36–T40 plus mock role tests; runtime IDs/funding still gated |
| I4 — Public API | I2 and oracle read interface | Complete api routes/examples/error/field mapping | Routes validate and serialize exact schema including whole-tx fees, current reconciliation and coherent position math; T29–T33 |
| I5 — Browser | I1 ABI, I4 API contract, I3 adapter reads | frontend screen/fields/action/wallet/attempt contracts | U01–U15 behaviors with pinned codecs and error UX; T34–T35,T43 plus underlying action checks |
| I6 — Authorized fixture preflight and healthy demo | I1–I5 plus appropriate chain execution authority | C0–C3,F0–F6,D1; IV-B06; healthy V3.c | Verify real roles/IDs/artifacts/auth/resources/fees, run actual source→mint→credit→repay→withdraw→burn→release; retain receipts/projection and actual dust status |
| I7 — Separate technical E2E | I6 and authorized validation window/resources | V4.c/AUD03, failure/recovery/TTL/gas/backup, T01–T44 applicable | Maker and residual borrower independent exits, negative/runtime evidence, exact reconciliation; state achieved coverage honestly |
| I8 — Release handoff | Verified achieved product evidence and owner D02 decision | Sanitized permitted artifacts, upstream notices, organizer requirements | Owner-approved publication only; optional ecosystem claims supported by actual evidence |

Schema/backend development can use frozen interface fixtures while contracts are developed. It must be rerun against actual generated ABI/XDR and contract behavior before integration acceptance. Runtime operations never begin merely because local code/tests completed.

## Deviation procedure

For an in-scope implementation detail, inspect relevant producer and consumer, select a compatible solution, update the TDD and decision log with rationale, and rerun affected verification. A change in product promise, custody/trust, user rights, capital or publication follows the existing material-owner process. A source or runtime contradiction reopens only affected tasks and hard dependents. Do not weaken tests/guards to claim completion.

## Required handoff record

For each package record reviewed source/TDD commit, changed paths, generated artifact/version hashes, appropriate actual test outputs, unexecuted checks, failure findings and next dependency-ready task in progress.md. Keep keys, credentials and signed envelopes private. Code, schema and interface docs must agree before package completion.

First checkpoint after a separate explicit implementation request is I0. The current run stops at revised TDD acceptance.
