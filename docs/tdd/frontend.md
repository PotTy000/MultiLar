# Frontend

The Next.js browser lets users lock mock source collateral, use an existing Blend fixture and redeem their own receipt. Wallets authorize chain actions. HTTP config/operation/position reads explain the workflow and never authorize a balance change. All code paths below are planned.

## Screens and components

| Route / location | Components | Inputs and reads |
|---|---|---|
| /, apps/web/app/page | DeploymentBanner, HealthSummary, navigation | GET config/health; explicitly label both testnets, valueless mocks and trusted D05 publisher |
| /collateral | WalletPair, SourceAmount, BeneficiaryInput, FeeReview, IntentReview | Separate EVM/Stellar identities; source amount text, destination G/C; READY, token balance/allowance and config |
| /positions | PositionTable, OracleBadge, CreditForm, RepayForm, WithdrawForm | Explicit pool/domain/account; show wallet underlying, supply/collateral/debt shares, debt estimate, price age and auction |
| /redeem | ReceiptBalance, EvmDestination, FeeReview | Wallet-owned receipt quantity, canonical EVM beneficiary and exact fees/deadline |
| /operations | OperationsTable, account/domain filter | GET operations by explicit original address or chain+tx_hash |
| /operations/[id] | Timeline, EvidenceLinks, RecoveryActions | GET operation and config for original domain; every overlay plus proof of terminal effect |
| /demo/liquidation | AuctionView and ActorOutcomeView | Public observation only, optional fixture flag; separate operator tools perform maker/keeper actions |

Lender supply/withdraw UI is limited to the labelled isolated-fixture role workflow. The baseline borrower UI offers TUSD credit only; direct unmodified Blend entry points remain part of future negative validation. Optional contract-wallet/C-account flow stays independent of required G-account demo. Explicit receipt transfer uses its token interface and is included in rights testing; a basic holder wallet can perform it outside the primary demo screens.

## Components and dependencies

```mermaid
flowchart TB
  R["App Router shells"]
  Q["Read client and evidence views"]
  W["Client wallet provider"]
  F["Forms and intent review"]
  P["Pure codecs and exact builders"]
  C["RPC preflight and confirmation watcher"]
  R --> Q
  R --> F
  F --> W
  F --> P
  P --> C
  C --> W
  C -->|"query hash or operation"| Q
```

Next Server Component shells render structure/public configuration. Wallet modules load inside browser lifecycle or a qualified Client Component dynamic boundary. A use-client declaration still permits prerendering; never read window/localStorage or import a browser-global-only wallet module at server module evaluation. [Pinned Next directive](https://github.com/vercel/next.js/blob/v16.5.1/docs/01-app/03-api-reference/01-directives/use-client.mdx).

## Field validation and query contract

| Field / action | Validation / invalidation |
|---|---|
| Source amount | Decimal text≤18 places; convert exactly to u256 raw. Positive, divisible by 10^11, converted units≤10^12 and current vault cap. UI explains7 effective representable decimals. |
| Receipt/TUSD amount | Decimal text≤7 places; exact positive raw i128. Do not parse using floating point. |
| Stellar beneficiary | Canonical CRC-checked G/C, nonzero decoded32 bytes; verify user's chosen destination separately. Exclude controller/receipt/gateway/gas-service destinations for lock. C-account requires explicit supported-account confirmation. |
| EVM beneficiary | Canonical nonzero20 bytes, not vault; show network, address and signer-approved destination. |
| Operation ID | Parse exact domain/kind/nonce; original domain remains fixed after config switch/reset. |
| Fee/deadline | Exact native amount/unit and cap, quote≤120s on EVM or24 ledgers on Stellar; current chain deadline. Outer network fee and Axelar deposit shown separately. |
| Manifest or network/account changes | Invalidate every prepared transaction/quote/auth subtree and repeat reads. Preserve old submitted attempt under its original identity. |
| Position action | Exact actor/from/spender/to, reserve address/type/amount and current upstream preflight; null estimate allows explicitly entered amount only after fresh successful simulation. |

Queries are keyed by domain+manifest digest and account/pool/operation. Poll active hash/operation at5s initially, back off to 30s and refresh on focus. Stop foreground polling on hidden tab, retaining durable attempt. as_of freshness is independent of update_version; compare whole payload. All user-facing errors map to specific validation or known upstream/contract result.

## State and local attempt contract

```text
Draft -> validating -> review_ready -> awaiting_wallet
  -> submitted | unknown | rejected
submitted/unknown -> source_final | proved_failed | unknown
source_final -> operation_linked -> terminal_observed -> reconciled

AttemptRecord {
  local_id:string, domain:H32, chain:"evm"|"stellar", account:Address,
  intent_digest:H32, prepared_nonce:U64|null, tx_hash:H32|null,
  operation_id:string|null, first_seen_at:UTC,
  state:"awaiting_wallet"|"submitted"|"unknown"|"source_final"|
        "proved_failed"|"terminal_observed"|"reconciled"
}
```

local_id identifies only browser bookkeeping and is never a deployment/business identifier. Persist before wallet handoff, then update on response. Persist no signed XDR, keys or arbitrary executable payload. Rejection known before broadcast removes the pending attempt and returns to draft. Account/network switches invalidate a draft but do not discard an original submitted/unknown record. Keep at most one active signing request per account/network locally, and coordinate tabs when possible; protocols still enforce concurrency on chain.

When no tx hash is returned and the provider cannot prove rejection, persist unknown with original account, intent digest and any known prepared nonce. On reload require wallet-history/chain inspection to identify or prove failure before replacement. The UI presents manual lookup guidance and an input for the actual hash. Absence from the API alone cannot prove failure.

### Intent transitions

```mermaid
stateDiagram-v2
  direction TB
  Draft --> Validating
  Validating --> ReviewReady: fresh guards and exact data
  ReviewReady --> AwaitingWallet: explicit consent
  AwaitingWallet --> Draft: known rejection
  AwaitingWallet --> Submitted: known transaction hash
  AwaitingWallet --> Unknown: outcome uncertain
  Submitted --> Unknown: lookup unavailable
  Submitted --> SourceFinal: proved local effect
  Unknown --> SourceFinal: exact evidence found
  Unknown --> ProvedFailed: verified failed or never sent
  ProvedFailed --> Draft: new explicit review
  SourceFinal --> OperationLinked: observed business nonce
  OperationLinked --> TerminalObserved: matching destination effect
  TerminalObserved --> Reconciled: current verified correlation
```

Signing invalidation returns an unsigned draft to validation. Submitted/Unknown attempts keep their original identity. The watcher never transitions Unknown directly into a replacement submission.

## Wallet preparation and signing

### EVM

1. Explicitly connect with eth_requestAccounts and compare eth_chainId to 0xaa36a7. Track accountsChanged/chainChanged and remove listeners on unmount.
2. Read independent pinned manifest/config, on-chain READY, balance, allowance and current source head. If exact source allowance is insufficient, request approve(vault,rawAmount), then verify status=1 and decoded approval before enabling lock.
3. Build exact pinned ABI call, target, sender, value and fresh deadline. Display source raw/receipt raw, beneficiary, chain, exact deposit/cap, network-fee ceiling and expiration.
4. Re-read connected account/chain before eth_sendTransaction. Compare returned transaction target/input/value/from/chain to reviewed intent and store hash. A returned hash means submitted.
5. Poll exact receipt through finalized source evidence. A transport timeout is unknown. A proven failed source receipt may permit a new intent only after confirming no committed matching source effect.
6. Query operations by domain+chain+tx_hash to find business nonce once observed. Link the durable timeline and preserve the source proof.

### Stellar G-account baseline

Pinned [wallet API source](https://github.com/stellar/freighter/tree/8cac3de02dd59d758088c050859c80dbf8b87c4b/@stellar/freighter-api/src) establishes isConnected()→{isConnected,error?}, requestAccess()/getAddress()→{address,error?}, getNetworkDetails()→{network,networkUrl,networkPassphrase,sorobanRpcUrl?,error?}, signTransaction(xdr,{networkPassphrase,address})→{signedTxXdr,signerAddress,error?}. Check both error and nonempty result. Do not trust wallet-supplied arbitrary RPC URLs; use allowlisted release configuration and compare passphrase.

1. Build exact controller/receipt/Blend invocation for current actor, network, manifest and account sequence. Explicitly include fee-payer and the required holder/controller/token auth tree.
2. During later authorized execution, obtain read-only simulation for exact invocation. Review and assemble resource footprint/fee/auth. If restoration is required, use verified restore-aware preparation or a separate explicitly reviewed restore transaction, then refresh sequence and simulate again.
3. Display decoded invocation and asset/fee effects. Wallet signs. Re-decode signedTxXdr, check signerAddress plus full unsigned envelope contents, source/sequence/timebounds/network, contract/function/args, resources and auth against review.
4. Broadcast only after that check; persist deterministic hash even if RPC acceptance is unknown. sendTransaction acceptance is queued status, never final effect.
5. getTransaction SUCCESS plus matching contract metadata/readback establishes local effect. FAILED preserves actual fee proof without a successful asset event. NOT_FOUND/out-of-retention is unknown until verified alternative evidence.
6. Changes to amount/actor/sequence/manifest/ledger validity/quote invalidate prepared XDR and require new review; never silently change signed arguments.

## Action contracts

| Action | Direct interface | Required fresh proof | Completion |
|---|---|---|---|
| Lock | token.approve if needed, vault.lock | Exact source asset/allowance/READY/domain/fee/destination | Final Locked, then matching authenticated mint_v1 |
| Supply receipt | Blend.submit request 2 | Owned receipt balance, exact pool/reserve, actor auth | Successful pool state and actual token delta |
| Borrow TUSD | submit request 4 | Valid pair, status/liquidity and upstream health preflight | Exact TUSD transfer and liability shares |
| Repay | submit request 5 | Current accrued liability, sufficient gross TUSD amount and active-auction guards | Actual repay and zero/remaining shares readback |
| Withdraw collateral | submit request 3 | Current shares/rates/liquidity, exact upstream guards | Wallet receipt delta and remaining collateral shares |
| Redeem | controller.redeem | Wallet-held receipt, holder auth, recipient/fees/deadline | Local burn/redeem nonce then finalized exact EVM Released |
| Cancel request | vault.requestCancel | Original depositor, source time≥createdAt+3600, no requested/refunded state | Local CancelRequested; terminal race remains pending |
| Send ACK | controller.send_cancel_ack | Stored terminal Cancelled and ack_sent=false, payer exact auth/fee | Local ack_v1, then matching final CancelRefunded |
| Token transfer | receipt.transfer/transfer_from | Owner/spender auth, exact balance/allowance and supported address | Token delta; no change to bridge backing/supply |
| Lender supply/withdraw | Blend requests0/1 | Labelled fixture role, token balance or supply shares and pool guards | Actual supply shares or withdrawal token delta |
| Gas top-up | Original EVM addNativeGas or Stellar add_gas | Original message ID/payload, unpaid delivery evidence, same payer's approved cap | Confirm actual payment, keep original operation/nonce |
| Approved execute | Upstream executable execute | Exact current gateway approval/body/peer, no completed terminal business effect | Match actual business effect, not explorer delivery alone |

Upstream normal repayment may pull the entire requested gross amount and refund the excess when clearing final debt. Check gross wallet funding and inspect both transfers. Never claim net debt alone is sufficient spending balance. Lender and maker transfers may follow the same distinction. [Pinned repayment actions](https://github.com/blend-capital/blend-contracts-v2/blob/c19abee5b9be4f49e0cda9057e87d343e5dcc095/pool/src/pool/actions.rs).

## Worked user operations

Aliases in the following complete design inputs bind to the canonical illustrative identities in [API examples](api.md#conventions), with other holder/payer roles distinct in the future manifest. These are function-argument records, not signed envelopes or executed transactions. Deadlines/fees are illustrative review inputs, not estimates. Each operation repeats fresh preflight and wallet review.


```json
[
  {
    "id": "U01",
    "actor": "DepositorEvm",
    "target": "TEST-USTRY",
    "call": "approve",
    "args": [
      "Vault",
      "100000000000000000000"
    ],
    "value_wei": "0",
    "expect": "Verified allowance at least source raw amount"
  },
  {
    "id": "U02",
    "actor": "DepositorEvm",
    "target": "Vault",
    "call": "lock",
    "args": [
      "100000000000000000000",
      0,
      "0909090909090909090909090909090909090909090909090909090909090909",
      "1000000000000000",
      "1796677260"
    ],
    "value_wei": "400000000000000",
    "expect": "LOCK nonce7, 1000000000 raw receipt, final source then mint"
  },
  {
    "id": "U03",
    "actor": "BorrowerStellar",
    "target": "BlendPool",
    "call": "submit",
    "args": {
      "from": "BorrowerStellar",
      "spender": "BorrowerStellar",
      "to": "BorrowerStellar",
      "requests": [
        {
          "request_type": 2,
          "address": "Receipt",
          "amount": "1000000000"
        }
      ]
    },
    "expect": "Actual collateral shares and receipt transfer into pool"
  },
  {
    "id": "U04",
    "actor": "BorrowerStellar",
    "target": "BlendPool",
    "call": "submit",
    "args": {
      "from": "BorrowerStellar",
      "spender": "BorrowerStellar",
      "to": "BorrowerStellar",
      "requests": [
        {
          "request_type": 4,
          "address": "TUSD",
          "amount": "400000000"
        }
      ]
    },
    "expect": "Upstream-approved 40 TUSD, actual liability shares"
  },
  {
    "id": "U05",
    "actor": "BorrowerStellar",
    "target": "BlendPool",
    "call": "submit",
    "args": {
      "from": "BorrowerStellar",
      "spender": "BorrowerStellar",
      "to": "BorrowerStellar",
      "requests": [
        {
          "request_type": 5,
          "address": "TUSD",
          "amount": "401000000"
        }
      ]
    },
    "expect": "At reference zero accrual, gross40.1 in/refund0.1 and zero liability; live amounts require fresh simulation"
  },
  {
    "id": "U06",
    "actor": "BorrowerStellar",
    "target": "BlendPool",
    "call": "submit",
    "args": {
      "from": "BorrowerStellar",
      "spender": "BorrowerStellar",
      "to": "BorrowerStellar",
      "requests": [
        {
          "request_type": 3,
          "address": "Receipt",
          "amount": "1000000000"
        }
      ]
    },
    "expect": "At reference rates, owned wallet receipt1000000000 and zero collateral shares"
  },
  {
    "id": "U07",
    "actor": "BorrowerStellar",
    "target": "Controller",
    "call": "redeem",
    "args": [
      "BorrowerStellar",
      "1000000000",
      "6666666666666666666666666666666666666666",
      "100000",
      "200000",
      "2024"
    ],
    "expect": "Redeem nonce1; 1e9 raw burn; final EVM payout1e20 source raw"
  },
  {
    "id": "U08",
    "actor": "OriginalDepositorEvm",
    "target": "Vault",
    "call": "requestCancel",
    "args": [
      "7",
      "1000000000000000",
      "1796680860"
    ],
    "value_wei": "400000000000000",
    "expect": "Only eligible original lock after3600s; request is pending race, not refund"
  },
  {
    "id": "U09",
    "actor": "AckPayerStellar",
    "target": "Controller",
    "call": "send_cancel_ack",
    "args": [
      "7",
      "AckPayerStellar",
      "100000",
      "200000",
      "3024"
    ],
    "expect": "ACK only from Cancelled; final refund always to original depositor"
  },
  {
    "id": "U10",
    "actor": "HolderStellar",
    "target": "Receipt",
    "call": "transfer",
    "args": [
      "HolderStellar",
      "OtherHolderStellar",
      "30000000"
    ],
    "expect": "3 receipt units move; unchanged supply/backing; receiver independently redeems"
  },
  {
    "id": "U11",
    "actor": "LenderStellar",
    "target": "BlendPool",
    "call": "submit",
    "args": {
      "from": "LenderStellar",
      "spender": "LenderStellar",
      "to": "LenderStellar",
      "requests": [
        {
          "request_type": 0,
          "address": "TUSD",
          "amount": "20000000000"
        }
      ]
    },
    "expect": "Isolated fixture liquidity supply, separate noncollateral supply shares"
  },
  {
    "id": "U12",
    "actor": "LenderStellar",
    "target": "BlendPool",
    "call": "submit",
    "args": {
      "from": "LenderStellar",
      "spender": "LenderStellar",
      "to": "LenderStellar",
      "requests": [
        {
          "request_type": 1,
          "address": "TUSD",
          "amount": "10000000"
        }
      ]
    },
    "expect": "Withdraw1 TUSD if upstream utilization/liquidity guards permit"
  }
]
```

U01–U07 form the healthy reference lane. U08/U09 describe a separate never-minted cancellation scenario, not cancellation of the already minted healthy lock. U10 requires both holders' own independent redemption; U11 is fixture provisioning, and U12 is a separate lender withdrawal. Runtime accrued amounts replace no-accrual reference values.

Recovery examples use the original observed transport, not a new business intent:

```json
[
  {
    "id": "U13",
    "chain": "evm",
    "target": "EvmGasService",
    "call": "addNativeGas",
    "args": {
      "txHash": "0303030303030303030303030303030303030303030303030303030303030303",
      "logIndex": "2",
      "refundAddress": "0x5555555555555555555555555555555555555555"
    },
    "value_wei": "100000000000000",
    "prerequisite": "Verified original gateway message and same-intent gas shortage; budget reserved",
    "expect": "One observed additional deposit; original lock7 unchanged"
  },
  {
    "id": "U14",
    "chain": "stellar",
    "target": "StellarGasService",
    "call": "add_gas",
    "args": {
      "sender": "Controller",
      "message_id": "ORIGINAL_VERIFIED_MESSAGE_ID_VERBATIM",
      "spender": "RecoveryPayer",
      "token": {
        "address": "XlmSac",
        "amount": "100000"
      }
    },
    "prerequisite": "Use exact original gateway message ID with its prefix/index suffix; no guessed reconstruction",
    "expect": "Fee-only additional payment for existing RELEASE/ACK"
  },
  {
    "id": "U15",
    "chain": "evm",
    "target": "Vault",
    "call": "execute",
    "args": {
      "commandId": "0707070707070707070707070707070707070707070707070707070707070707",
      "sourceChain": "MANIFEST_STELLAR_ALIAS",
      "sourceAddress": "CAAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQC526",
      "payload": "EXACT_ORIGINAL_RELEASE_BYTES"
    },
    "prerequisite": "Current pinned gateway approves this exact immutable payload; source release absent",
    "expect": "Authenticated original release once; no new redeem nonce"
  }
]
```

The EVM top-up call's exact source payment signature and gas-service address must match the pinned deployment. Stellar approved manual execute uses the exact four source_chain/message_id/source_address/payload arguments in smart-contract.md. Fees for support follow [bounded sponsor policy](deployment.md#fee-policy); observer never submits them.

## Failure and recovery UI

| Condition | Message/action behavior |
|---|---|
| Wrong wallet/network or edited data | Invalidate draft, show exact required account/network and repeat preparation |
| Known wallet rejection | Return to editable draft; no created business operation |
| Unknown submission with or without hash | Preserve original attempt, inspect hash/history; disable replacement pending evidence |
| Source final, destination pending | Timeline with source hash; refresh and only evidenced same-intent recovery choices |
| Mint wins cancellation race | Display original mint and actual holder redemption path; no refund promise |
| Cancellation wins, ACK lacks fee | Show Cancelled and independent ACK payer flow; source collateral remains pending |
| RPC stale/history gap | Last known evidence timestamp/coverage plus all overlays; current reconciliation false where affected |
| Restore required | Explain required restoration fee and rerun exact preparation after restore |
| Oracle stale/paused | Show original frame/state; Blend action-specific preflight controls repay/withdraw options |
| Insufficient funding/budget | Exact asset/native shortfall, no alternate signer or payout |
| Positive ordinary burn request | Explain holder redeem operation and its source payout, preserve balance |
| Conflicting final evidence | Show proof references and frozen affected authority; no automatic compensating transaction |

## Responsive and accessible behavior

At narrow widths stack amount, destination, effects and fees in reading order. Keep network/domain and full reviewable beneficiary visible before signing. Use text with color, labelled controls, keyboard navigation, validation focus and aria-live updates for submitted/final/error status. Do not repeatedly announce polling results that did not change. Empty positions, no observed operation, disconnected wallet and unavailable data have distinct views. Public liquidation page exposes observations and role labels; ordinary users never receive pool-admin/publisher controls.
