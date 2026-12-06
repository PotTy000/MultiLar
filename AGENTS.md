# MultiLar — Collaboration rules

## Purpose

This repository is the canonical source of truth for MultiLar. The human project owner and AI collaborators jointly discuss product design, features, architecture and technology selection.

## Working agreement

- Read this file, README.md and relevant existing documents before proposing or editing anything.
- Follow this sequence: product definition, business workflow, feature requirements, system architecture, technology selection, data and smart-contract design, implementation and verification.
- Discuss alternatives, trade-offs, assumptions, security risks and feasibility before making material decisions. Do not silently finalize architecture, scope or technology choices that the owner has not approved.
- Distinguish proposed, approved, implemented and verified work. Do not describe planned integrations as working features.
- After agreement, update the relevant repository documentation or code directly. Preserve existing decisions and unrelated changes; use focused commits with descriptive messages. Inspect the current branch and files before editing. Verify the committed changes by reading them back; report file paths, commit SHAs, tests performed and blockers honestly.
- Use authoritative sources and current documentation for research. Record source links and dates when relevant. Do not claim market novelty solely from an unsuccessful search.
- Evaluate RWA transfer restrictions, liquidity, oracle freshness, messaging trust, replay protection, liquidation delays and failure recovery before claiming safety or production readiness.
- Never commit secrets, private keys or credentials. Do not deploy mainnet contracts, transfer funds, change repository visibility, or perform destructive operations without explicit authorization.
- Use Vietnamese for project discussions by default; keep technical terms clear. Repository documentation may be written in English for international collaboration; confirm language preference if needed.

## Hackathon delivery rule — Zero Partnership Dependency (approved)

- Do not make the required MVP path depend on a partner response, listing approval from an external admin, private API key, real market maker or third-party capital.
- Prefer public testnet contracts, open-source SDKs and permitted self-deployed integration fixtures. A team-configured testnet pool using an existing lending protocol and test funds is allowed only for the demo; never reinterpret this as approval to operate a production lending pool.
- A team-controlled funded demo maker/liquidator may sign and execute genuine testnet liquidation. Octarine network/API and real makers are optional production candidates, not MVP blockers. Do not bypass access controls or use anyone else's capital.
- Distinguish actual testnet transactions, team-operated demo actors, mock dependencies and planned integrations. Do not claim partnership, production liquidity, supported assets or trustless messaging based on a fixture. Verify license, attribution and hackathon eligibility before submission.
- Keep production launch gates separate: existing external capital, asset listing and pricing approval, executable funded liquidation, issuer restrictions, security and restricted service permissions remain required where applicable.
- If a required public dependency is unavailable, document the blocker and an explicitly labelled fallback; do not silently downgrade an end-to-end integration to a simulation or assert success.

## Initial design status

The agreed product direction is cross-chain RWA collateral infrastructure on Stellar, with collateral remaining on its source chain and a lending demo. The owner has approved using existing Stellar lending pools rather than operating a MultiLar lending pool. The owner has approved issuing collateral receipt tokens on Stellar as the collateral representation approach. Asset-specific receipt tokens have also been approved instead of a unified basket token. Token standard, mint/burn/redeem semantics, exact source-chain and issuer mapping, partner listing, risk parameters and technical integration remain open; no integration is verified. Tokenless research remains historical alternative analysis. Zero Partnership Dependency and the test-only fixture exception are approved in ADR 003; the owner has selected stocks/ETFs (Option B) for the MVP collateral category in ADR 004, with TEST-AAPL/mlAAPL as the proposed initial demo naming and test-asset approach. The owner selected Ethereum Sepolia + Stellar Testnet and Axelar GMP as the first MVP route to validate (ADR 005); runtime verification is pending. Production asset, token standard, backing ratio, lending protocol, liquidation path, remaining stack and detailed scope are open. Proposed integrations must be validated before adoption.

## Documentation convention

Create additional documents under docs/ as needed. Record significant approved decisions with rationale, alternatives, consequences and status. Avoid generating speculative or redundant files before discussion.
