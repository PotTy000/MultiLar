# Bridge delivery

## Route identity and units

The route connects the USTRY vault on Ethereum Sepolia to the S-USTRY controller on Stellar Testnet using Axelar GMP.

| Configuration | Requirement |
|---|---|
| Ethereum | EIP-155 chain 11155111; addresses are 20 raw bytes, lowercase 0x in app metadata |
| Stellar | Testnet network ID = SHA-256 of UTF-8 `Test SDF Network ; September 2015`; peers are checksum-verified uppercase 56-character contract StrKeys |
| Axelar | Configured Gateway, Gas Service, XLM SAC and exact aliases from [Deployment](deployment.md) |

Preserve the original signed gateway peer strings for approval queries.

One S-USTRY raw unit represents 100000000000 USTRY raw units. Use positive u64 message amounts, capped at 1000000000000 per amount and aggregate backing. Reject nonmultiples before locking and check multiplication on payout. No floating-point arithmetic or rounding.

`domain = SHA256(ASCII("MultiLar collateral v1") || BE64(11155111) || source_token[20] || vault[20] || SHA256(UTF8(stellar_alias)) || SHA256(UTF8(controller_strkey)))`.

`ready_digest = SHA256(ASCII("MultiLar ready config v1") || seven 32-byte SHA256 terms || BE64(100000000000) || BE64(1000000000000) || U8(1))`. The seven terms hash exact UTF-8 in this order: Stellar Testnet passphrase, Sepolia alias, Stellar alias, Stellar Gateway StrKey, Stellar Gas Service StrKey, native XLM SAC StrKey, receipt StrKey. The controller hard-checks the intended network ID and uses its ledger network ID as the first already-hashed term. The vault address and source token enter the domain. Neither digest depends on JSON, public explorer status, plan digest or deployment epoch.

## Message format

All records prefix offsets 0 to 3 ASCII MLAR, offset 4 version byte 1, offset 5 kind byte and offsets 6 to 37 domain. All integer suffix fields are unsigned big-endian.

| Kind | Direction | Suffix by zero-based offset | Total bytes |
|---|---|---|---:|
| 1 LOCK | Vault to Controller | 38 nonce u64, 46 units u64, 54 destination kind u8, 55 raw destination [32] | 87 |
| 2 RELEASE | Controller to Vault | 38 nonce u64, 46 units u64, 54 EVM beneficiary [20] | 74 |
| 3 READY | Controller to Vault | 38 constant nonce u64=1, 46 ready_digest [32] | 78 |
| 4 CANCEL | Vault to Controller | 38 original LOCK nonce u64, 46 original units u64, 54 SHA-256 of entire original LOCK [32] | 86 |
| 5 CANCEL_ACK | Controller to Vault | Identical 48-byte suffix to CANCEL | 86 |

**Validation**

- LOCK: destination kind 0 = Ed25519 account, 1 = contract. Decode the exact SCAddress variant; reject zero and the infrastructure addresses listed in [Smart contracts](smart-contract.md#stellar-controller).
- RELEASE: reject zero and vault recipients.
- Nonces: non-READY nonces are positive u64. LOCK and RELEASE have independent checked counters starting at 1; reject overflow. READY nonce is 1. CANCEL and ACK retain the original LOCK nonce and digest.
- Reject invalid route, version, kind, amount, length and trailing bytes before state changes. Gateway and business replay keys are independent.

Reference encodings: [LOCK/RELEASE](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/design/phase1-wire-v1.md#golden-vectors), [READY/CANCEL/ACK](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/design/e2e-verification.md#wire-reference-vectors).

## Reference messages

Wire domain for this fixture is `913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd25`. All nonces are one. LOCK is 30000000 units to the account arm of repeated byte 0x33; RELEASE beneficiary is repeated byte 0x44. READY here uses opaque digest 32 copies of `0x55`; the configuration fingerprint is verified independently.

```text
LOCK   4d4c41520101913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000010000000001c9c380003333333333333333333333333333333333333333333333333333333333333333
RELEASE 4d4c41520102913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000010000000001c9c3804444444444444444444444444444444444444444
READY  4d4c41520103913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000015555555555555555555555555555555555555555555555555555555555555555
CANCEL 4d4c41520104913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000010000000001c9c380709ace4e4085df7e7f5bb393f51b0bc411db06c54f98cf4895ce949a6bf70b7e
ACK    4d4c41520105913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000010000000001c9c380709ace4e4085df7e7f5bb393f51b0bc411db06c54f98cf4895ce949a6bf70b7e
```

For the READY fingerprint use both aliases `ethereum-sepolia` and `stellar-2026-q1-2`, the Testnet passphrase above, and the following fixture-only StrKeys in Gateway, Gas Service, XLM SAC and receipt order. The 265-byte preimage should hash to `0c31eb951345939cd738716bfae3a86a4f58d490bb9d253255e98ae40e6329c1`.

```text
CAAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQC526
CABAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAFNSZ
CABQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGAYDAMBQGCK3
CACAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAIBAEAQCAINCW
```

## Authorization and replay

1. Send through the configured Gateway using the exact alias and canonical destination address. Record source transaction hash and gateway event position.
2. Execute through the SDK entry points below. Approval must match the original arguments and Keccak-256 payload hash.
3. Check domain, nonce, kind, amount, recipient and business state independently of transport ID. Consume approval and apply business effects atomically; revert both on failure. Distinct nonces may arrive out of order unless a prerequisite is missing.
4. Confirm delivery using successful destination receipt/metadata and matched business state. Approval or EVM command processing alone does not prove delivery; a false approval alone is inconclusive.

| Chain | Execution | Approval query |
|---|---|---|
| Ethereum | `execute(bytes32 commandId,string sourceChain,string sourceAddress,bytes payload)` | `isContractCallApproved(commandId,sourceChain,sourceAddress,vault,payloadHash)` |
| Stellar | `execute(source_chain:String,message_id:String,source_address:String,payload:Bytes)` | `is_message_approved(source_chain,message_id,source_address,contract_address,payload_hash)`, `is_message_executed(source_chain,message_id)` |

Check the configured source alias on both chains. EVM compares the exact Stellar peer; Stellar decodes the EVM peer from ASCII 0x plus 40 hex digits and compares 20 raw bytes. Incoming hex case may vary: normalize only for comparison, not approval.

[Axelar EVM executable](https://github.com/axelarnetwork/axelar-gmp-sdk-solidity/blob/30196ca7cb9479fd5f79f0668523bd2a488093ed/contracts/executable/AxelarExecutable.sol), [Stellar executable](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gateway/src/executable.rs), [Stellar Gateway queries](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gateway/src/messaging_interface.rs)

### Upstream event correlation

| Chain | Outbound event | Destination evidence |
|---|---|---|
| Ethereum | `ContractCall(address indexed sender,string destinationChain,string destinationContractAddress,bytes32 indexed payloadHash,bytes payload)` | `ContractCallApproved(bytes32 indexed commandId,string sourceChain,string sourceAddress,address indexed contractAddress,bytes32 indexed payloadHash,bytes32 sourceTxHash,uint256 sourceEventIndex)` and successful matched app invocation |
| Stellar | `ContractCalledEvent{caller:Address,destination_chain:String,destination_address:String,payload_hash:BytesN<32>,payload:Bytes}` (pinned IntoEvent ABI; data contains payload) | MessageApprovedEvent/MessageExecutedEvent with exact Message and successful matched controller invocation |

Bind source transaction/index to the original Stellar event and Axelar candidate ID, using verified route mapping when needed. Do not derive a consensus command ID using an Amplifier-only derivation. Preserve exact approval strings, emitter and full payload; verify Gateway/proxy implementation and ABI. Leave ambiguous multi-call matches incomplete.

| Chain | Fee events |
|---|---|
| Ethereum | NativeGasPaidForContractCall, NativeGasAdded, Refunded |
| Stellar | GasPaidEvent, GasAddedEvent, GasRefundedEvent |

Match initial payment by source transaction, route and payload. Match top-ups/refunds by original transport identity. Record actual spend only from unambiguous chain evidence.

[Sepolia official configuration](https://github.com/axelarnetwork/axelar-contract-deployments/blob/main/axelar-chains-config/info/testnet.json), [EVM consensus approval ABI](https://github.com/axelarnetwork/axelar-cgp-solidity/blob/main/contracts/interfaces/IAxelarGateway.sol), [Stellar Gateway events](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gateway/src/event.rs), [Stellar gas events](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gas-service/src/event.rs)

## Funding and retry

| Leg | Funding | Send and top-up |
|---|---|---|
| LOCK, CANCEL | Depositor's exact signed payable wei at or below the signed cap and before or at signed UNIX deadline | `payNativeGasForContractCall(vault,stellarAlias,controller,payload,depositor)`, then `callContract`. Top-up `addNativeGas(sourceTxHash,gatewayLogIndex,refundAddress)` with the payer's refund address. |
| RELEASE | Redeeming holder authorizes exact XLM gas payment in stroops plus applicable outer transaction fee | Controller names paying holder as spender. |
| READY, ACK | READY is setup-funded, ACK can be separately funded by any payer | Separate exact payer auth for fee with no control over the body or beneficiary. |
| Stellar gas primitives | XLM SAC, independently tracked outer fee source | `pay_gas(controller,sepAlias,vault,payload,payer,Token{address:xlm_sac,amount:fee},empty_metadata)` then `call_contract`. `add_gas(controller,original_message_id,payer,Token{address:xlm_sac,amount:fee})` for top-up. Refund is mediated by the gas service operator. |

For Stellar enforce a positive exact fee at or below the signed cap and a current ledger at or before the signed last ledger. An EVM quote is at most 120 seconds old. A Stellar quote is at most 24 ledgers old. Check asset, exact payload/route, live fee ceiling and expiry when preparing. Refund identities, spend and actual inclusion/resources remain separately observable. A quote or approval is not payment evidence.

1. **Identify the original message.** Verify finalized source receipt, route, full payload, Keccak and business SHA-256, and deployment configuration. EVM uses transaction hash and gateway log index. Stellar ContractCalled does not include the Axelar message ID: obtain the candidate from Axelar metadata and match the original transaction/event and route. Preserve the complete ID, including prefix and suffix; cursor or ordinal alone is insufficient.
2. **Check delivery.** If still approved, execute the same intent with fresh fees/restoration data. If confirmed underfunded and undelivered, top up the original message. Resolve unknown outcomes first. Retry a source transaction only after verified failure with no committed business operation; never allocate another nonce for a delayed successful call.
3. **Assign fees.** Users pay ordinary actions and user-attributable recovery. The sponsor may pay evidenced MultiLar-attributable recovery; disputed or unknown cause stays pending, with optional independently user-funded recovery.

| Sponsor limit | Value |
|---|---|
| Attempts per leg | 2 |
| Per intent | 0.005 test ETH / 5 test XLM |
| Per deployment | 0.05 test ETH / 50 test XLM |

The sponsor keeps a private durable fee-only budget record. Reserve per-leg attempts and both intent and deployment totals atomically under a scoped lock, separately by native unit. Count pending reservations and finalized spend. Reserve bounded outer fees and deposits before submission using domain, business intent, leg, method and evidence digest. Release reservations only on actual cost or verified failure. Dedupe alone does not enforce aggregate caps.

ACK funding cannot change cancellation outcome. If funds run out, leave the operation pending. Fees never grant collateral transfer rights.

[Fee ABI on EVM](https://github.com/axelarnetwork/axelar-gmp-sdk-solidity/blob/30196ca7cb9479fd5f79f0668523bd2a488093ed/contracts/interfaces/IAxelarGasService.sol), [Fee ABI on Stellar](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gas-service/src/interface.rs), [Route and recovery evidence](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/design/e2e-collateral-control.md)
