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

## Initial design status

The agreed product direction is cross-chain RWA collateral infrastructure on Stellar, with collateral remaining on its source chain and a lending demo. The owner has approved using existing Stellar lending pools rather than operating a MultiLar lending pool. The owner has approved issuing collateral receipt tokens on Stellar as the collateral representation approach. Asset-specific receipt tokens have also been approved instead of a unified basket token. Token standard, mint/burn/redeem semantics, exact source-chain and issuer mapping, partner listing, risk parameters and technical integration remain open; no integration is verified. Tokenless research remains historical alternative analysis. The detailed MVP scope and technology stack are not yet finalized. Proposed integrations must be validated before adoption.

## Documentation convention

Create additional documents under docs/ as needed. Record significant approved decisions with rationale, alternatives, consequences and status. Avoid generating speculative or redundant files before discussion.
