# Frontend

The frontend uses Next.js, React and TypeScript. It reads indexed data from the [API](api.md) and prepares transactions in the browser. Users sign Sepolia transactions with their EVM wallet and Stellar transactions with their Stellar wallet. Verify network, signer and live contract state before signing. The frontend never receives custody keys or signs for users.

Display USTRY, S-USTRY and USDC on the applicable screens. Resolve asset and contract addresses from [Deployment](deployment.md#deployment-configuration).

Contract interfaces: [Vault](smart-contract.md#sepolia-token-and-vault), [Controller](smart-contract.md#stellar-controller), [Blend](smart-contract.md#blend-pool-interfaces-and-ownership).

## Pages

| Screen | Display | Actions |
|---|---|---|
| /collateral | USTRY balance, amount, Stellar recipient, source confirmation and mint progress | Connect both wallets independently, approve vault allowance, lock USTRY |
| /positions | Wallet S-USTRY, pool reserves, collateral, debt, interest, risk and auction status | Supply collateral, borrow USDC, repay, withdraw |
| /redeem | Owned S-USTRY, EVM payout address, burn and release progress | Redeem S-USTRY |
| /operations/{id} | Status, warnings, transaction records and fee breakdown | Refresh, cancel, ACK or verified original-message recovery |
| /demo/liquidation | Configured auction, separate maker and borrower positions and settlement | Independent maker and borrower actions under configured test roles |

Use the existing operation-history API to list activities, the operation-detail API for progress and recovery, and the position API for cached Blend data. Read config and health for deployment readiness and stale-price warnings. Wallet balances and signing checks use live chain reads. No new API or page is required.

## Enablement and progress

| User action | Live checks before preparation | State shown after submission |
|---|---|---|
| Lock collateral | Validate Sepolia identity and signer, route READY, token balance, Stellar destination control and exact representable amount. Confirm finalized vault allowance after approval, then recheck before locking. Preflight the exact payable call and fee bounds. | Show source confirmation and receipt mint as separate milestones. A finalized lock with pending delivery is shown as USTRY locked, awaiting S-USTRY. |
| Supply and borrow | Verify the connected Stellar borrower's available S-USTRY, active reserve and pool, fresh USTRY/USDC observation and available reserve quotes, available USDC and exact ordered Blend call. | Show the verified wallet and position changes after successful Stellar finality. Pending receipt delivery gives no new spendable balance. |
| Repay | Read exact current liability and wallet funds for the gross transfer and fees. Prepare the action only if Blend preflight succeeds. | Show the confirmed repayment and remaining debt. Render collateral withdrawal as a separate action. |
| Withdraw | Check the coherent position, actual pool cash, current auction evidence and the matching Blend withdrawal request. Revalidate each separately from repayment. | Show the receipt entering the wallet only after finalized evidence. |
| Redeem | Verify the receipt holder's Stellar balance, exact Sepolia address, route, projected amount and fee bounds. | Show the finalized burn separately from the finalized Sepolia release. |
| Cancel or recover | Require verified evidence for the exact original leg and recheck all current actor, route, state, timing and fee conditions including the connected payer's exact fee authorization for an ACK, under [API action hints](api.md#operation-evidence-and-actions) and the [bridge rules](bridge-delivery.md#funding-and-retry). | Keep the operation pending until the matching terminal result is verified. Show original and recovery transactions under the same operation. |

On account/network change, discard unsigned preparations, refresh live checks and preserve submitted intents under their original domain and signer. Display last-known indexed facts with warnings when stale. Signing requires live validation. Show unmatched destination effects using [Database status definitions](database.md#operation-status-and-balance-reconciliation).

## Wallet adapters

| Chain | Wallet operations |
|---|---|
| Ethereum Sepolia | EIP-1193: eth_requestAccounts, eth_chainId, eth_sendTransaction; accountsChanged and chainChanged listeners |
| Stellar Testnet | Varial/Freighter: isConnected, requestAccess, getAddress, getNetworkDetails, signTransaction(xdr,{networkPassphrase,address}); signedTxXdr and signerAddress |

Async browser adapters expose `prepare(action,context)->Prepared`, `submit(prepared)->Submission`, `resolve(submission)->Submission`. Context binds domain, manifest digest, signer, chain, contract, method and arguments.

| Prepared request | Fields |
|---|---|
| EVM | from, to, data, value, chainId, observed sender nonce, deadline, quote, gas ceiling, fee-per-gas ceiling |
| Stellar | signer, passphrase, sequence, exact XDR, fee ceilings, bounds, expected auth tree, instruction |

- Revalidate before signing. For Stellar, verify returned signed body, network and required signatures before broadcast; reject changes to destination, source, sequence, arguments, fee, validity or auth scopes. Include required restore footprint.
- For EVM, verify the exact request before eth_sendTransaction. Read back from/to/data/value/chain/nonce and authorized fees by transaction hash; no pre-broadcast signed envelope is returned. Treat discrepancies as incidents, not reversible broadcasts. Check on-chain GMP fee cap and deadline independently.
- Confirm contract-wallet C-address control only in the validated compatible optional lane. Treat queued submissions as provisional until verified final metadata.

## Pending submissions and recovery

Reserve each intent in a same-origin IndexedDB read/write transaction before invoking the wallet. Other tabs must honor it. This journal is local to the browser, separate from PostgreSQL.

| Journal data | Purpose |
|---|---|
| Domain, compatible manifest lineage, original attachment, chain, signer | Preserve the original deployment and actor |
| Intent digest | Stable economic identity: domain, chain, sender, action, beneficiary and amount or original operation ID |
| Attempt fingerprint | Exact signed/prepared body, separate from economic identity |
| Sequence/nonce, validity, transaction hash | Resolve the original submission (nullable where unknown) |
| Status | submitted, unknown, known_failed, confirmed |

Persist the journal before wallet submission. Stellar derives the transaction hash from the verified signed envelope before RPC send; store the hash, not signed XDR. Recover an EVM hashless response only through canonical sender+nonce+body or independently verified wallet activity.

1. Check unresolved entries for the same domain before another send, including after compatible configuration changes.
2. Clear a reservation only after verified final outcome or authoritative expiry preventing any valid execution with no effects. Failure requires an exact finalized failed receipt with no business effect.
3. Timeout, unrelated nonce use and API 404 do not prove failure. Keep unknown intents reserved. New quotes, fees, bounds, sequences or compatible attachments do not clear them.
4. Clear unsigned preparations on wallet, network, bounds, manifest or relevant position changes. Preserve pending records; read-only API hints never sign replacements.

Verify initial trust using release-embedded plan digest, chain anchors, scope, direct readback and wallet chain identity; do not trust candidate API contents alone.

[Wallet source](https://github.com/stellar/freighter/tree/8cac3de02dd59d758088c050859c80dbf8b87c4b)