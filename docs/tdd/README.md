# MultiLar Technical Design Document

This TDD defines the proposed MultiLar testnet product, the exact interfaces between its components and the dependency-ordered implementation handoff. It follows the supplied TOSBI document structure while using MultiLar's approved cross-chain custody, receipt, lending-fixture and oracle decisions.

Revision 2.0, 2026-12-08 ICT. Revised TDD Acceptance Gate PASS at design level; [criterion assessment](decisions-and-risks.md#revised-acceptance-assessment). Revision started from main `816fe835010fdc9437600149b757f6ba7ea021e2`. The immutable reviewed package commit and revised acceptance outcome are recorded in [progress](../project/progress.md). Previous v1.0 PASS and its diagram supplement are historical results; this revision addresses the owner's format/depth rejection.

## How to use it

- Picking up design work: read [the task registry](../project/e2e-gap-worklist.md#tdd-revision-tasks), its linked specification and the current checkpoint. TDD-R01–R08 are the sole revision task IDs.
- Picking up an implementation package later: read [implementation-plan.md](implementation-plan.md), the exact producer and consumer definitions and relevant [test scenarios](testing.md#scenario-matrix). Implementation requires separate explicit owner authorization after revised acceptance.
- Reading the system: begin with architecture, then contract/wire interfaces, database, backend/API/oracle and frontend. Deployment and testing describe how later work can prove the design.
- Changing an interface: revise its canonical definition, every caller/consumer mapping, affected examples/diagrams/scenarios and the [decision/finding log](decisions-and-risks.md). Record proposed versus implemented behavior accurately.

## Scope and evidence

Approved architecture covers one valueless TEST-USTRY source mock on Sepolia, one mlUSTRY receipt on Stellar Testnet, Axelar messaging, an unmodified isolated Blend/Comet fixture and D05 Reflector-derived trusted Testnet pricing. Healthy V3.c is the required demo. V4.c/AUD03 and failure/recovery are additional full technical E2E validation.

Existing historical prototype code/tests and prior public source observations keep their original scope. New product signatures, types, schemas, errors and example responses are proposed implementation targets. External APIs are source-verified at stated revisions. No new runtime result is established by this TDD.

## Contents

| Document | Covers |
|---|---|
| [architecture.md](architecture.md) | Components and planned locations, who calls whom, split lifecycle sequences, units and accounting |
| [smart-contract.md](smart-contract.md) | Vault/controller/receipt/bootstrap entry points and views, types, storage, parameters, algorithms, events, errors, wire and external calls |
| [database.md](database.md) | Observer and isolated publisher schema, constraints, writer/readers, access contracts, transactions, replay, ERD and recovery |
| [backend.md](backend.md) | Observer modules and dependencies, ingestion/projection, field provenance, position math, reconciliation, state diagrams and limits |
| [api.md](api.md) | Every GET route, complete request/response examples, exact shared types, validation, errors and pagination |
| [oracle.md](oracle.md) | Exact source binding, adapter types/history, publication/guardian state, provenance, outbox and limits |
| [frontend.md](frontend.md) | Screens/fields, data queries, action contracts, wallet preparation/sign/confirm, unknown-state recovery and worked operations |
| [deployment.md](deployment.md) | Design versions and upstream Wasm identities, roles, manifest/journal schema, ordered C/F stages, config, fees, CI and recovery |
| [testing.md](testing.md) | Test workflow/layers, evidence state, 44 concrete scenarios and IV-B06 future runtime obligations |
| [decisions-and-risks.md](decisions-and-risks.md) | Decisions, risks, original and discovered revision findings, producer/consumer review and acceptance evidence |
| [implementation-plan.md](implementation-plan.md) | I0–I8 implementation dependencies, exact design inputs, completion and deviation procedure |

## Glossary

| Term | Meaning |
|---|---|
| Domain | Immutable 32-byte bridge route identity, distinct from plan/manifest/config hashes |
| Lock | Source deposit with positive u64 nonce and normalized receipt units |
| Minted / Cancelled | Mutually exclusive persistent destination terminal states per original lock |
| READY | One authenticated activation from bound controller to vault |
| CANCEL / ACK | Original lock cancellation request / authenticated terminal never-minted acknowledgement |
| Redeem / RELEASE | Holder-authorized receipt burn and immutable source payout message |
| Receipt | Transferable 7-decimal mlUSTRY mock backing claim; partial SEP-41 plain-Address interface |
| Blend b/d shares | Collateral/supply and liability position units, distinct from wallet underlying |
| D05 pair | Same-frame USTRY/USDC × USDC/USD valuation, trusted Testnet publisher |
| As-of | Verified source frontier/header and observation time, never asset authorization |
| Reconciled | Exact accepted source/destination proof with applicable causal accounting; current authority explicitly reported |
| Overlay | Independent diagnostic flag; several can coexist without erasing final asset facts |
| B06 | Deferred actual setup/role/auth/resource/fee/fixture verification |
| D02 | Separate owner-controlled publication boundary |

## Authority and change procedure

Approved owner decisions and architecture govern custody, rights, trust and scope. This revised TDD supplies the detailed product interfaces/app contracts; [the control-plane specification](../design/e2e-collateral-control.md#detailed-tdd-interface-revision--2026-12-08-ict) points to exact refinements. Original LOCK/RELEASE vectors and source-pinned upstream interfaces remain authoritative for their stated definitions. TOSBI's implemented-code precedence does not apply to unimplemented MultiLar targets.

New routine interface names, schemas, read views and error symbols are delegated engineering decisions with documented rationale. Do not infer an admin/custody power or new lending policy from a presentation change. Material changes use the existing owner backlog. Keep producer/consumer definitions aligned and mark superseded definitions as history.

The [cross-component review](decisions-and-risks.md#cross-component-review) and [acceptance assessment](decisions-and-risks.md#revised-acceptance-assessment) provide criterion-level evidence. Persistence/link checks support review but cannot establish specification completeness on their own.

## Static cross-component acceptance

This retained link target points to the [revised criterion assessment](decisions-and-risks.md#revised-acceptance-assessment). The earlier v1.0 review is historical; current outcome requires the immutable reviewed revision recorded in progress.md.
