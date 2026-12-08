# Frontend system design (SD3)

Next.js App Router with Server Component shells and small Client Components for wallets, read refresh, forms and timeline. No Server Actions for signing, no duplicate BFF or app-managed wallet secret. The browser reads the [public API](api.md) and performs separate pinned RPC preflight. Wallet adapters, chain codecs and unsigned transaction builders run in Client Components. The same origin routes /v1 to NestJS. Configure CSP and explicit RPC origins; no third-party analytics, wallet address joins or secret frontend environment variables.

## Route and component contract

| Route | Components and read contract | Allowed future action |
|---|---|---|
| / | DeploymentBanner, HealthSummary, navigation. Config + health. Show Sepolia/Stellar Testnet and trusted price relayer disclosure. | None. |
| /collateral | WalletPair, AmountInput, ChainCheck, IntentReview, OperationProgress. Config, proof of READY/direct source allowance and balance, raw source/receipt preview. | EVM approve exact required amount to vault when needed, then lock after confirmed allowance; collect separately verified Stellar destination and display decoded recipient. |
| /positions | PositionTable, OracleBadge, CreditForm, TxReview. Config, positions, health; show shares separately from wallet tokens and debt estimate. | Direct Blend requests 2/3 on receipt, 4/5 on TUSD for borrower. Lender test workflow uses 0/1 in separately scoped fixture role. Use actor for from/spender/to, fresh exact simulation and caller review. Do not compute restrictions from a local LTV or price-movement rule. |
| /redeem | ReceiptBalance, DestinationInput, FeeBreakdown. Direct Stellar token wallet balance plus config; expose position status separately. | Holder redeem on controller with exact units, EVM destination and fee. If receipt is in pool, offer separate repay/withdraw flows based on live Blend eligibility. No manual receipt burn. |
| /operations | OperationsTable, filters by explicit domain and address or pending tx hash. Render as_of and stale coverage. | Refresh and navigate to operation; never link EVM and Stellar identity silently. |
| /operations/[id] | Timeline, EvidenceLinks, ActionPanel; config by domain and operation detail. Show final outcome via terminal_role, and every overlay. | Advisory same-intent top-up/execute/cancel/ACK/redeem only after direct preflight and explicit wallet consent. An unknown outcome disables replacement. |
| /demo/liquidation | Operator-only-in-practice public read view, bound to enabled fixture flag. Show auction age, protocol data and actor outcomes. | Maker/keeper actions use separate authorized wallet/CLI runbooks. Browser route is observational. |

At narrow widths stack steps and fees in document order. Keep wallet and deployment identities visible in the confirmation view. Readable error text, accessible status announcements, focus on invalid field, no color-only states. No automatic prompts on navigation. For data loading preserve usable last-known views labelled by original height/timestamp. Empty, wrong network, stale, conflict, restore needed, budget exhausted and missing history each have distinct status/actions. On disconnection permit read-only timelines. Deep links retain the explicit original domain.

## Wallet and intent state

Keep independent EVM and Stellar accounts/network in a client provider. EIP-1193 requests eth_requestAccounts, eth_chainId and eth_sendTransaction; subscribe/unsubscribe to account/network changes. Stellar Varial G-account baseline uses isConnected, requestAccess, getAddress, getNetworkDetails and signTransaction(XDR, networkPassphrase/address). Optional C-account stays outside healthy prerequisites. Verify connected signer, route identities, role/authority, compatible chain, current manifest, exact target/call/value, original evidence (for recovery), live limits and fee quote validity before enabling review.

Draft → validating → review_ready → awaiting_wallet → submitted/unknown → source_final → operation-linked. Terminal error paths are rejected, invalidated, proved_failed or confirmed; rejection returns to an editable draft with no operation. Keep at most one active sign request per account/network in the page and coordinate browser tabs where supported. Other wallets/tabs may still race; on-chain rules govern. Any account, chain, manifest, reserve binding, amount, destination, sequence, fee quote or expiry change invalidates prepared data. Store only {local_id, domain, chain, account, tx_hash?, operation_id?, first_seen_at, state} in local attempt storage; never persist signed XDR, secrets or unsigned approval details. Scope to this browser, remove terminal watches after 7 days, keep authoritative history on the timeline.

EVM: parse input as integer from decimal text, require amount divisible by 10^11 (7 effective decimal places) and check converted units/cap. Build pinned target and exact ABI selector, args and fee in Wei; compare decoded call to intent immediately before provider handoff. Check current chain/account/allowance, receipt from exact approval and chain READY state; refresh deadline and expiring quote. Wallet signs/broadcasts. Compare returned tx against expected properties and finalized receipt; hash returned alone means submitted, failed verification is unknown/warning. If provider returns no hash and no definitive rejection, persist a hashless unknown marker scoped to the connected account and require inspection of wallet history and chain evidence before any replacement. A reload restores the unresolved marker before permitting retry. Never assume payment failure from a transport timeout.

Stellar: build exact controller or Blend call and bind current account sequence, network, contract ID, auth tree, payer and bounded validity. In a future authorized runtime obtain an unsigned Soroban simulation with exact invocation. If restoration is required, use the pinned restoration-aware transaction or a separately reviewed restore transaction, then refresh sequence and rerun simulation. Reject unknown auth semantics and verify assembly including resource fee and read-write footprint. After wallet signing, re-decode the signed XDR; compare unsigned envelope contents and expected authorization with the reviewed intent before send. RPC acceptance only means queued. Verify getTransaction SUCCESS and matching contract facts/readback. If hash is known with unresolved state, lookup by hash and then query /v1/operations using domain, chain and tx_hash to link nonce; poll initially at 5s, back off to 30s and resume on visibility/focus. A status lookup outside RPC retention is unknown until alternative verified evidence is found. Retain operation ID when confirmed; only show reconciled from the verified projection.

Fees are separate native chain fee, Axelar deposit/top-up and optional refund. Show exact payer, quote age, cap, recipient and body before approval. Cancel action requires original depositor and on-chain +3600s trigger. ACK is funding of the existing terminal cancellation. Refund recipient is original depositor and remains fixed. Mint winning the race directs user to holder redemption. A stale observer never authorizes nor alone invalidates a separately verified user exit. Show timeline evidence with the relevant explorer network. Never expose the oracle publisher, pool admin or infrastructure wallets through baseline user flows.

[Next.js component boundary](https://nextjs.org/docs/app/getting-started/server-and-client-components) · [EIP-1193](https://eips.ethereum.org/EIPS/eip-1193) · [Pinned Varial source](https://github.com/stellar/freighter/tree/8cac3de02dd59d758088c050859c80dbf8b87c4b)

## Frontend component architecture

```mermaid
flowchart TB
  A["Next.js App Router / shared server shells"]
  A --> H["/ — DeploymentBanner / HealthSummary"]
  A --> C["/collateral — WalletPair / AmountInput / IntentReview"]
  A --> P["/positions — PositionTable / OracleBadge / CreditForm"]
  A --> R["/redeem — ReceiptBalance / DestinationInput / FeeBreakdown"]
  A --> O["/operations — OperationsTable"]
  A --> D["/operations/id — Timeline / EvidenceLinks / ActionPanel"]
  A --> L["/demo/liquidation — public observational view"]
  C --> W["Client wallet provider / intent review"]
  P --> W
  R --> W
  D --> W
  W --> B["Exact unsigned builders / pinned codecs"]
  B --> Q["Independent RPC preflight"]
  Q --> X["EVM wallet or Stellar wallet"]
  X --> S["Chain submission / hash watcher"]
  H --> API["Public read client / GET v1"]
  C --> API
  P --> API
  R --> API
  O --> API
  D --> API
  L --> API
  S --> O
  API --> N["NestJS read API"]
```

The signer is always the selected wallet, never the server shell or HTTP API. Stellar signed XDR is checked in the browser before RPC submission. The liquidation page observes; separately authorized maker/keeper tooling executes. Invalidation and unknown outcomes follow the wallet and intent state contract above.

