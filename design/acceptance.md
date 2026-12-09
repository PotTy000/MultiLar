# Acceptance tests

For each test, record the code revision, deployment manifest, chain anchors, inputs, signers, fee limits, approval IDs and resulting state. Keep simulation results separate from finalized transaction results.

## Bridge and collateral

| Test | What to try | Expected result |
|---|---|---|
| Message encoding | Use all five reference messages and the READY fingerprint inputs. Try incorrect offsets, byte order, version, domain, body, length, network, peer, asset and configuration. | Both chains produce identical bytes. The READY fingerprint uses the exact preimage. Reject trailing bytes and invalid bindings before any state changes. |
| Opening deposits | Attempt a lock before READY. Send READY with the wrong fingerprint or peer, then send a valid READY and repeat it. | The vault accepts no deposit until the route is ready. Confirm one valid READY on both chains. If another authorized payer sends it first, recover that original message. A repeat has no effect. |
| Amounts and replay | Lock 3 tokens in raw units (`3e18`), then try `3e18+1`. Exercise quantity caps, zero or invalid recipients, a zero nonce, an unapproved address spelling and a repeated operation nonce with a new gateway approval. | An exact deposit of 3 tokens credits 30,000,000 receipt units. Reject amounts that cannot be represented and preserve the backing cap. A nonce can mint or release funds only once. Check transaction finality separately from gateway approval. |
| Archived records | Restore an archived lock that was already used, an archived cancellation, a live receipt balance and an allowance. | Restore the original rights and recorded states. Missing state never permits replay or a replacement operation. |
| Receipt transfers and redemption | Test full and partial transfers, allowance limits and revocation, and a positive ordinary burn. Redeem from two holders to their respective addresses. | The holder receives the exact transferred amount. A positive ordinary burn leaves balances unchanged. Redemption burns receipts only with the current holder's authorization. |

## Pool setup and borrowing

| Test | What to try | Expected result |
|---|---|---|
| Contract initialization | Deploy and initialize each legacy child. Try the wrong signer, address, digest or arguments, a repeated initialization and a retry after a timeout. | Each deploy-and-initialize pair is atomic. A failed transaction leaves neither a publicly accessible uninitialized contract nor a consumed setup flag. Verify the deployed code and configuration against the pinned release. |
| Opening the pool | Check role allocations, 95 CPAL, the threshold boundary, fresh prices, reserves, invalid setup and insufficient funds. Record the exact Wasm, nested authorization, contract addresses, initialization rollback, reserve indices, pool registration and status, resource use and fees from authorized simulations or transactions. | The pool enforces its own reserve and status rules. Test roles remain separate. The app keeps `credit_ready` false when prices are missing or stale, or liquidity is insufficient, even when Blend reports status 0. |
| Pool accounting | With both reserves active, supply, repay and withdraw. Try borrowing mlUSTRY directly. | Blend maintains the expected supply and debt shares, underlying balances and cash balance. No mlUSTRY debt remains, and pool operations leave the vault backing unchanged. |
| Invalid prices and open auctions | Use price ages of 600 and 601 seconds and try missing, future or mixed-source prices. Try repayment and withdrawal with and without debt, during an open auction, and when repaying more than is owed. Try stale-auction deletion at start+499 and start+500. | The quote is valid at 600 seconds and stale at 601. An invalid quote blocks new borrowing. Check the result of each repayment or withdrawal separately. The wallet covers the gross debit before receiving any refund. Confirm exact share changes after the transaction. |
| Borrow, repay and release collateral | Use fresh Reflector prices, a funded lender and available pool liquidity. Run the demo with test assets. Maker funding and a matured reserve update are unnecessary. | Finalize the lock, mint and supply, borrow 40 TUSD, repay, withdraw, burn the receipt and release the original asset. Match the two chains' records and verify that no debt or backing remains for the demo position. Use actual Reflector data throughout. |

## Liquidation, cancellation and recovery

| Test | What to try | Expected result |
|---|---|---|
| Auction limits | Use a separate test deployment to vary maker funds, auction age, rounding inputs and the available lot. Include a competing fill. | Respect Blend's auction limits, age rules and rounding. A competing fill or undersized lot fails acceptance. Report any remaining shares or debt. A controlled test does not verify the external oracle integration. |
| Partial liquidation and both withdrawals | After the borrowing demo, apply the timelocked factor change, use a matching live price pair, create the auction with the 40% target and have the maker fill 100% of the available lot within the allowed bounds. | Confirm the fill belongs to the auction under test. The maker clears its debt, the borrower withdraws the remaining collateral, and each holder redeems separately. Their combined asset balances reconcile. An expired price at execution, expired ledger bounds, a different auction, insufficient output or residual debt leaves the test incomplete. |
| Cancellation and refund | Run mint-first and cancel-first cases. Restore the archived cancellation record, submit an incorrect or duplicate ACK and retry a failed payout. | Only a lock that never minted a receipt can be refunded, and the original depositor receives it. A failed payout rolls back approval consumption and the state changes. A timeout never authorizes a refund or marks the operation complete. |
| Message delivery and fees | Preserve the original Stellar message ID and suffix. Try withheld approval, a delayed message, a different fee payer, insufficient fees, recovery budget limits and restoration. | Retry only the verified original operation or keep it pending. Never create a second operation for a delayed message. Record inclusion fees, GMP charges, standalone restoration costs, caps and refunds separately. The payload and beneficiary stay the same. |

## Application and oracle

| Test | What to try | Expected result |
|---|---|---|
| Indexer recovery and reconciliation | Replay cursors, read full and empty pages, expire a cursor, switch providers and reset the network. Include duplicates, destination-first events, missing amounts, conflicting records, multiple warnings and a stale chain head. Compare matching and mismatched chain heights, including direct donations to the vault. | The indexer resumes atomically without losing events. Arrival order does not change the result. Unknown fields stay null. A reset never reuses the old route. Report discrepancies without changing asset balances. |
| Wallet signing and retries | Switch account or chain, alter transaction, authorization or fee fields, and reload after a submission with no returned hash. Update to a compatible deployment attachment. | Reject altered or stale signing requests. The wallet still finds the original pending transaction after reload or a compatible update. An unrelated nonce or HTTP 404 never authorizes a retry. |
| Price publication | Try prices from different ledgers, an expired observation, the wrong denomination, a large valid price change and an overflowing calculation. Overlap publisher sessions, rotate the key and restart with an uncertain pending transaction. | Publish the pair atomically. Accept valid changes and reject invalid or duplicate updates. A revoked or incorrect publisher and an unauthorized guardian cannot update the contract. Restarting preserves the original observation time. Verify pause and recovery after failures. |

## Release and development order

A release requires a reproducible build, verified asset and role links, test results suitable for sharing and compliance with the applicable licenses. Public submission requires separate approval. End-to-end tests use finalized transactions, verify actual funding and signed limits, and reconcile each user's withdrawal or refund. [Original acceptance criteria](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/design/e2e-verification.md#expanded-acceptance-design)

| Work | Depends on | Deliverables |
|---|---|---|
| Bridge and contracts | Deployment scope, message format and custody rules | Codecs, token, vault, controller, receipt, storage and event definitions |
| Pool and oracle | Receipt and controller interfaces, pinned Blend and Comet releases | Price adapter and publisher, setup scripts and test pool |
| Indexer and API | Contract events, message format, Blend positions and oracle data | SQL migrations, ingestion on both chains, operation status and read API |
| Wallet app | Contract methods and read API | Request parsing, transaction preparation, wallet signing, status and retry handling |
| Integration | Completed components, deployment manifest, authorized operators and test funds | Repeatable deployment and results for all acceptance tests |
