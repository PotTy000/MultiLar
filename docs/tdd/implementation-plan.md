# Future implementation dependency plan

Start only with explicit owner implementation authorization after acceptance. Sequencing below does not grant deployment or live validation authority. Use repository Markdown and the canonical checkpoint.

| Package | Dependencies | Definition of done for later execution |
|---|---|---|
| I0 / reviewed baseline | Owner request, TDD acceptance | Pin package versions and Wasm/ABI/source/CI inputs. Record exact decision deviations and adapters. Verify supported roles, provider methods and source-controlled interface snapshots. |
| I1 / contracts and wire | I0 | Complete selected TEST-USTRY bridge changes, controller/receipt and READY/cancel/ACK revisions, D05 adapter and exact events. Contract/unit and negative matrices V0–V2, V5 with no balance drift. |
| I2 / fixture and read model | I0, consumer contract artifacts as available | Build isolated upstream bootstrap and manifest verification in dependency order. Independently build PostgreSQL schema/ingest/work/health against pinned event fixtures and explicit migration/backup design. Keep DB and contract development independent where interfaces are frozen. |
| I3 / backend | I2 schema, I1 interface fixtures | Implement API/observer and isolated publisher, compare bound API response contracts, projection, ledger reads, backup restoration and no signer in API/observer. V6.a/c integration and negative evidence. |
| I4 / frontend | I3 API + I1 ABI fixtures | Implement Next.js routes, wallet/intent guard, exact amounts, display and recovery. Validate browser lifecycle against mocked draft/receipt evidence and later actual fixture. |
| I5 / authorized preflight, fixture and healthy path | I1–I4; separate authorization for chain actions | B06 role/auth/resources/fee evidence, exact C0–C3 F0–F6. Execute V3.c and capture real chain and UI evidence. Stop if identity, fees, exact price or upstream constraints fail. |
| I6 / technical E2E and release handoff | I5; appropriate additional execution authority | Complete V4.c/AUD03 and negative/recovery cases in separate schedule. Record remaining evidence accurately. Apply owner release permission D02 independently. |

First checkpoint after explicit implementation authorization is I0. Review main and exact acceptance commit ancestry before relying on any artifact. Reopen affected design if a pinned source contradiction changes interface or trust assumptions.
