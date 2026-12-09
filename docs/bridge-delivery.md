# Bridge delivery

## Route identity and units

The route binds USTRY and its vault on Ethereum Sepolia (EIP-155 chain 11155111) to the S-USTRY contract and its controller on Stellar Testnet. Configure Gateway, Gas Service, XLM SAC and exact Axelar aliases through [deployment](deployment.md). An EVM address is 20 raw bytes with canonical lowercase 0x spelling for app metadata. A Stellar peer is a canonical uppercase 56-character contract StrKey, checksum verified. Signed gateway peer fields retain their original spelling for approval queries. Stellar Testnet network ID is SHA-256 of UTF-8 `Test SDF Network ; September 2015`.

The amount factor is 100000000000 USTRY raw units per S-USTRY raw unit. Positive wire amount is u64, capped at 1000000000000 per amount and aggregate in vault accounting. Reject nonmultiples of the factor before debit and check multiplication on release/refund. No float, price or rounding enters custody conversion.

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

LOCK address kind 0 = Ed25519 account and 1 = contract. Encode raw Ed25519 public key or raw contract ID, then create that exact SCAddress variant on receipt. Reject zero address, invalid kind, wrong bounds, route, version, lengths or trailing bytes. The Stellar controller also rejects its own infrastructure addresses in [contracts](smart-contract.md#stellar-controller). RELEASE excludes zero and vault. Require every non-READY nonce in 1..u64::MAX, and READY nonce exactly 1. LOCK/RELEASE use separate checked source counters, starting at 1, and exhaustion rejects without wrapping. CANCEL and ACK share original LOCK nonce and digest. Gateway and business replay keys are independent. Reject malformed messages before changing contract state. [LOCK/RELEASE vectors](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/design/phase1-wire-v1.md#golden-vectors), [READY/CANCEL/ACK vectors](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/design/e2e-verification.md#wire-reference-vectors)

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

1. Submit outbound via the exact manifest Gateway address and case-sensitive alias. Destination is the configured canonical Stellar StrKey or lowercase EVM 0x address. Store source tx hash and actual gateway event position.
2. EVM uses Axelar's inherited `execute(bytes32 commandId,string sourceChain,string sourceAddress,bytes payload)`. Stellar uses derived `execute(source_chain:String,message_id:String,source_address:String,payload:Bytes)`. Each SDK consumes approval for exact original arguments and Keccak-256 payload. EVM business handler compares source alias and exact Stellar peer, Stellar compares source alias and source peer decoded from exact ASCII "0x" prefix plus 40 hexadecimal digits to 20 bytes. Hex case may vary in the incoming Axelar approval string; pass the exact string for approval and normalize only in comparison.
3. Domain/nonce/kind/quantity/recipient and business state are checked even for a new approved transport ID. The transfer or state change and approval consumption succeed in the same transaction. A revert rolls both back. An out-of-order distinct nonce is allowed except where a specific prerequisite (terminal state, ACK, readiness) requires earlier evidence.
4. Destination approval is advisory for apps until verified against the exact Gateway and original bytes. Stellar queries `is_message_approved(source_chain,message_id,source_address,contract_address,payload_hash)` and `is_message_executed(source_chain,message_id)`. EVM queries `isContractCallApproved(commandId,sourceChain,sourceAddress,vault,payloadHash)`. EVM command processing does not prove the business handler ran. Confirm successful receipt/metadata and matched business state. A false approval alone leaves ambiguous outcome.

[Axelar EVM executable](https://github.com/axelarnetwork/axelar-gmp-sdk-solidity/blob/30196ca7cb9479fd5f79f0668523bd2a488093ed/contracts/executable/AxelarExecutable.sol), [Stellar executable](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gateway/src/executable.rs), [Stellar Gateway queries](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gateway/src/messaging_interface.rs)

### Upstream event correlation

EVM outbound uses pinned `ContractCall(address indexed sender,string destinationChain,string destinationContractAddress,bytes32 indexed payloadHash,bytes payload)`. Stellar outbound uses `ContractCalledEvent{caller:Address,destination_chain:String,destination_address:String,payload_hash:BytesN<32>,payload:Bytes}` decoded from pinned Axelar IntoEvent ABI, whose data holds payload. Stellar destination uses MessageApprovedEvent/MessageExecutedEvent with exact Message and validated successful controller invocation. EVM consensus destination uses `ContractCallApproved(bytes32 indexed commandId,string sourceChain,string sourceAddress,address indexed contractAddress,bytes32 indexed payloadHash,bytes32 sourceTxHash,uint256 sourceEventIndex)` and successful matched app invocation. Bind raw emitted source tx/index against exact original Stellar event, Axelar candidate ID/transport and manually verified route mapping when necessary. Never compute a consensus command ID using an Amplifier-only ID derivation. Preserve exact approval string, emitter and full payload. Emitters and ABI must match the selected deployed Gateway/proxy implementation. If a transaction contains multiple calls and the indexer cannot match the events, it leaves the operation incomplete.

Fee observations use pinned EVM NativeGasPaidForContractCall, NativeGasAdded and Refunded, or Stellar GasPaidEvent, GasAddedEvent and GasRefundedEvent. Match initial deposit by same source transaction/route/payload, top-up/refund by original structured transport identity. Exact spend uses chain evidence; an unavailable or ambiguous amount stays unknown.

[Sepolia official configuration](https://github.com/axelarnetwork/axelar-contract-deployments/blob/main/axelar-chains-config/info/testnet.json), [EVM consensus approval ABI](https://github.com/axelarnetwork/axelar-cgp-solidity/blob/main/contracts/interfaces/IAxelarGateway.sol), [Stellar Gateway events](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gateway/src/event.rs), [Stellar gas events](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gas-service/src/event.rs)

## Funding and retry

| Leg | Funding | Send and top-up |
|---|---|---|
| LOCK, CANCEL | Depositor's exact signed payable wei at or below the signed cap and before or at signed UNIX deadline | `payNativeGasForContractCall(vault,stellarAlias,controller,payload,depositor)`, then `callContract`. Top-up `addNativeGas(sourceTxHash,gatewayLogIndex,refundAddress)` with the payer's refund address. |
| RELEASE | Redeeming holder authorizes exact XLM gas payment in stroops plus applicable outer transaction fee | Controller names paying holder as spender. |
| READY, ACK | READY is setup-funded, ACK can be separately funded by any payer | Separate exact payer auth for fee with no control over the body or beneficiary. |
| Stellar gas primitives | XLM SAC, independently tracked outer fee source | `pay_gas(controller,sepAlias,vault,payload,payer,Token{address:xlm_sac,amount:fee},empty_metadata)` then `call_contract`. `add_gas(controller,original_message_id,payer,Token{address:xlm_sac,amount:fee})` for top-up. Refund is mediated by the gas service operator. |

For Stellar enforce a positive exact fee at or below the signed cap and a current ledger at or before the signed last ledger. An EVM quote is at most 120 seconds old. A Stellar quote is at most 24 ledgers old. Check asset, exact payload/route, live fee ceiling and expiry when preparing. Refund identities, spend and actual inclusion/resources remain separately observable. A quote or approval is not payment evidence.

1. Verify finalized original source event, payload, Keccak and business SHA-256, manifest and successful source receipt. Identify EVM source by tx hash and exact log index. Stellar ContractCalled carries payload and peer metadata, without the Axelar message ID. Obtain the candidate original from Axelar transport metadata and bind it to the exact finalized source transaction/event and route. Preserve exact Stellar message ID including prefix and suffix. Cursor or event ordinal alone cannot reconstruct it.
2. Check destination status and pending outcome. When still approved, use same-intent permissionless execution and fresh fee/restoration data. When verified underfunded and not yet delivered, select same-intent top-up. Resolve unknown previous outcomes before continuing. A known failed source call with no committed business operation may permit signed retry, but no new nonce is minted for a delayed successful source call.
3. Users pay ordinary actions and user-attributable recovery. Sponsor may pay an evidenced MultiLar-attributable recovery leg. Unknown or disputed cause remains pending with optional independently user-funded recovery. Enforce test recovery ceilings of two submitted attempts per leg, 0.005 test ETH and 5 test XLM per intent, 0.05 test ETH and 50 test XLM per deployment. Track separate cap by native unit. The sponsor operator owns a private durable fee-only budget journal. Reserve both deployment/token and intent/token totals and per-leg attempt count atomically under a lock on the scoped budget; a per-request dedupe key never substitutes for aggregate caps. Count all live reservations and finalized spend. Reserve amount before submission keyed by domain/business intent/leg/method/evidence digest, with bounded outer fees plus deposit, releasing reservation only after actual cost or verified failure. ACK funding does not change the terminal cancellation. If the recovery budget runs out, show the operation as pending. A fee shortfall never authorizes a transfer.

[Fee ABI on EVM](https://github.com/axelarnetwork/axelar-gmp-sdk-solidity/blob/30196ca7cb9479fd5f79f0668523bd2a488093ed/contracts/interfaces/IAxelarGasService.sol), [Fee ABI on Stellar](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gas-service/src/interface.rs), [Route and recovery evidence](https://github.com/PotTy000/MultiLar/blob/5225fda231e110b2003208e9e0ce98d7900e21ed/docs/design/e2e-collateral-control.md)
