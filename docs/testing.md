# Testing

This document defines planned acceptance tests. No new runtime results are claimed.

**Workflow**

1. Read the linked specification and define a failing test for the expected behavior.
2. Implement the smallest change that passes the test.
3. Run the affected tests and full regression suite before merging.
4. Record code revision, deployment configuration, chain anchors, inputs, signers, fee limits, approval IDs and resulting state. Keep simulation and finalized transaction evidence separate.

| Layer | Tool / environment |
|---|---|
| Ethereum contracts | Foundry (`forge test`): unit, integration, fuzz and invariant tests |
| Stellar contracts | Soroban SDK (`cargo test`): unit, integration and exact authorization tests |
| Backend | NestJS, PostgreSQL: indexing, projections and read API |
| Frontend | Browser: wallet validation and pending submission recovery |
| End to end | Authorized Sepolia and Stellar Testnet deployment, actual Reflector source data |

Mocked authorization or delivery is not proof of live integration.

## Bridge and collateral

| Test | What to try | Expected result |
|---|---|---|
| Message encoding | Use all five reference messages and the READY fingerprint inputs. Try incorrect offsets, byte order, version, domain, body, length, network, peer, asset and configuration. | Both chains produce identical bytes. The READY fingerprint uses the exact preimage. Reject trailing bytes and invalid bindings before any state changes. |
| Opening deposits | Attempt a lock before READY. Send READY with the wrong fingerprint or peer, then send a valid READY and repeat it. | The vault accepts no deposit until the route is ready. Confirm one valid READY on both chains. If another authorized payer sends it first, recover that original message. A repeat has no effect. |
| Asset identity | Check contract metadata for USTRY and S-USTRY, and the code, issuer and derived contract for USDC. Try a same-symbol asset with an unconfigured contract or issuer. | USTRY reports 18 decimals and S-USTRY and USDC use 7. The manifest, vault, Blend pool, oracle and app agree on the bound asset addresses. A same-symbol asset cannot substitute for a configured asset. |
| Amounts and replay | Lock 3 USTRY in raw units (`3e18`), then try `3e18+1`. Exercise quantity caps, zero or invalid recipients, a zero nonce, an unapproved address spelling and a repeated operation nonce with a new gateway approval. | An exact deposit of 3 USTRY credits 30,000,000 S-USTRY raw units. Reject amounts that cannot be represented and preserve the backing cap. A nonce can mint or release funds only once. Check transaction finality separately from gateway approval. |
| Archived records | Restore an archived lock that was already used, an archived cancellation, a live receipt balance and an allowance. | Restore the original rights and recorded states. Missing state never permits replay or a replacement operation. |
| Receipt transfers and redemption | Test full and partial transfers, allowance limits and revocation, and a positive ordinary burn. Redeem from two holders to their respective addresses. | The holder receives the exact transferred amount. A positive ordinary burn leaves balances unchanged. Redemption burns receipts only with the current holder's authorization. |

## Pool setup and borrowing

| Test | What to try | Expected result |
|---|---|---|
| Contract initialization | Deploy and initialize each legacy child. Try the wrong signer, address, digest or arguments, a repeated initialization and a retry after a timeout. | Each deploy-and-initialize pair is atomic. A failed transaction leaves neither a publicly accessible uninitialized contract nor a consumed setup flag. Verify the deployed code and configuration against the pinned release. |
| Opening the pool | Check role allocations, 95 CPAL, the threshold boundary, fresh prices, reserves, invalid setup and insufficient funds. Record the exact Wasm, nested authorization, contract addresses, initialization rollback, reserve indices, pool registration and status, resource use and fees from authorized simulations or transactions. | The pool enforces its own reserve and status rules. Test roles remain separate. The app keeps `credit_ready` false when prices are missing or stale, or liquidity is insufficient, even when Blend reports status 0. |
| Pool accounting | With both reserves active, supply, repay and withdraw. Try borrowing S-USTRY directly. | Blend maintains the expected supply and debt shares, underlying balances and cash balance. No S-USTRY debt remains, and pool operations leave the vault backing unchanged. |
| Invalid prices and open auctions | Use price ages of 600 and 601 seconds and try missing prices, future observations and the wrong source denomination. Try repayment and withdrawal with and without debt, during an open auction, and when repaying more than is owed. Try stale-auction deletion at start+499 and start+500. | The quote is valid at 600 seconds and stale at 601. An invalid quote blocks new borrowing. Check the result of each repayment or withdrawal separately. The wallet covers the gross debit before receiving any refund. Confirm exact share changes after the transaction. |
| Borrow, repay and release collateral | Use a fresh Reflector USTRY/USDC price, a funded lender and available pool liquidity. Run the demo with test assets. Maker funding and a matured reserve update are unnecessary. | Finalize the lock, mint and supply, borrow 40 USDC, repay, withdraw, burn S-USTRY and release USTRY. Match the two chains' records and verify that no debt or backing remains for the demo position. Use actual Reflector data throughout. |

## Liquidation, cancellation and recovery

| Test | What to try | Expected result |
|---|---|---|
| Auction limits | Use a separate test deployment to vary maker funds, auction age, rounding inputs and the available lot. Include a competing fill. | Respect Blend's auction limits, age rules and rounding. A competing fill or undersized lot fails acceptance. Report any remaining shares or debt. A controlled test does not verify the external oracle integration. |
| Partial liquidation and both withdrawals | After the borrowing demo, apply the timelocked factor change, use a fresh USTRY/USDC observation, create the auction with the 40% target and have the maker fill 100% of the available lot within the allowed bounds. | Confirm the fill belongs to the auction under test. The maker clears its debt, the borrower withdraws the remaining collateral, and each holder redeems separately. Their combined asset balances reconcile. An expired price at execution, expired ledger bounds, a different auction, insufficient output or residual debt leaves the test incomplete. |
| Cancellation and refund | Try cancellation at 3,599 and 3,600 seconds from source lock and from a different signer. Run mint-first and cancel-first cases. Restore the archived cancellation record, submit an incorrect or duplicate ACK and retry a failed payout. | The original depositor can request cancellation at 3,600 seconds; reject the earlier or unauthorized requests. Only a lock that never minted a receipt can be refunded, and the original depositor receives it. A failed payout rolls back approval consumption and the state changes. A timeout never authorizes a refund or marks the operation complete. |
| Message delivery and fees | Preserve the original Stellar message ID and suffix. Try withheld approval, a delayed message, a different fee payer, insufficient fees, recovery budget limits and restoration. | Retry only the verified original operation or keep it pending. Never create a second operation for a delayed message. Record inclusion fees, GMP charges, standalone restoration costs, caps and refunds separately. The payload and beneficiary stay the same. |

## Application and oracle

| Test | What to try | Expected result |
|---|---|---|
| Indexer recovery and reconciliation | Replay cursors, read full and empty pages, expire a cursor, switch providers and reset the network. Include duplicates, destination-first events, missing amounts, conflicting records, multiple warnings and a stale chain head. Compare matching and mismatched chain heights, including direct donations to the vault. | The indexer resumes atomically without losing events. Arrival order does not change the result. Unknown fields stay null. A reset never reuses the old route. Report discrepancies without changing asset balances. |
| Database and API | Verify the five tables and their API consumers. Replay a duplicate event; match source/destination and cancellation evidence; record distinct message retries, top-ups and refunds; advance a checkpoint across an empty range; read a coherent and then stale Blend position. Check pagination and domain isolation. | Events retain original evidence; operations link only uniquely matched events; messages preserve original identity and distinct fee facts; checkpoints retain verified headers and advance atomically; positions remain read-only snapshots. The API returns matching data without creating a sixth table. |
| Reconciliation without a report table | Recalculate backing at a compatible finalized cut, then repeat with a missing predecessor or conflicting header. | Compare L=S+M+R+Q from verified evidence. Mark uncertain results incomplete; keep audit evidence in existing logs. Do not modify on-chain balances. |
| Wallet signing and retries | Switch account or chain, alter transaction, authorization or fee fields, and reload after a submission with no returned hash. Update to a compatible deployment attachment. | Reject altered or stale signing requests. The wallet still finds the original pending transaction after reload or a compatible update. An unrelated nonce or HTTP 404 never authorizes a retry. |
| Price publication | Try the pinned USTRY/USDC sample, an expired observation, a mismatched source ledger and hash, the wrong denomination, a large valid price change and a nonpositive or out-of-range price. Check both reserve reads and their timestamp. Overlap publisher sessions, rotate the key and restart with an uncertain pending transaction. | Relay the raw USTRY/USDC result unchanged. Verify the S-USTRY quote equals the source sample and the USDC quote is 1 USDC at 14 decimals, both with the original timestamp. Reject invalid or duplicate updates. A revoked or incorrect publisher and an unauthorized guardian cannot update the contract. Restarting preserves the original observation time. Verify pause and recovery after failures. |

## Traceability

| Area | Source of expected behavior |
|---|---|
| Lock, READY, redemption, cancellation, retries and archived state | [Bridge message rules](bridge-delivery.md) and [custody contracts](smart-contract.md) |
| Healthy demo, auction settlement and both exits | [Blend integration](smart-contract.md#blend-pool-interfaces-and-ownership) and [deployment prerequisites](deployment.md#deployment-order) |
| Price validity, publication and recovery | [Oracle](oracle.md) |
| Query consistency, wallet signing and pending recovery | [Database](database.md), [API](api.md) and [frontend](frontend.md) |

Record static specification checks separately from future runtime results. See the [prior acceptance design](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/design/e2e-verification.md#expanded-acceptance-design) for supporting protocol cases.
