# Phase 1 collateral wire v1

> **D06 applicability:** This document specifies the design and future execution requirements; any deployment, signing, simulation, measured fee, live auth trace or actual address requirement is implementation/validation only. The [design gate](../project/e2e-design-gate.md) and [registry](../project/e2e-gap-worklist.md) govern current work. TEST-USTRY/mlUSTRY is selected; earlier AAPL examples are historical unless explicitly retained as generic wire vectors.

2026-12-07 ICT. Delegated testnet design for the historical single TEST-AAPL prototype; the required MVP will bind one selected mock stock/ETF/bond under ADR 004/011. Independent of ordinary receipt burn policy. Review deployed gateway and chain aliases again before any live setup. This wire is separate from the Phase 0 probe.

## Route and integer accounting

One Sepolia vault binds one source token and one Stellar Testnet controller for one receipt class. The Stellar controller must bind its dedicated receipt once, authorize only backed issuance and hold no arbitrary release authority. The vault holds its exact bound mock source token (TEST-AAPL in historical vectors), never a receipt or a stablecoin. Its constructor is Sepolia-only (chain ID 11155111). The vault fixes the gateway, gas service, token, Stellar route label and Stellar controller StrKey at deployment. Deploy/configure the Stellar controller and validate both sides before advertising the route. No peer change or asset migration is defined for v1.

Source units are 18-decimal TEST-AAPL raw units. Wire receipt quantities use 7 decimals, backed quantity-for-quantity, and encoded as unsigned 64-bit integers. The cap is 100,000 tokens (1,000,000,000,000 receipt units), equal to the fixed demo supply. Source amounts must be positive multiples of 100,000,000,000; conversion is integer division. Release reverses this scaling exactly. The cap applies to the aggregate accounted source balance and must also cap aggregate receipt liabilities on Stellar. These quantities do not imply a price or an LTV.

The 32-byte domain is SHA-256 over the following concatenation, with exact byte widths and no delimiters:

1. ASCII `MultiLar collateral v1` (22 bytes).
2. Sepolia chain ID as big-endian u64.
3. Source token then vault address, 20 raw bytes each.
4. SHA-256 of exact UTF-8 Axelar Stellar chain label, then SHA-256 of exact 56-character uppercase Stellar controller StrKey.

Verify the live current Stellar Testnet Axelar alias and the controller StrKey against the deployed account before configuration. Stellar must also validate the exact authorized Sepolia chain alias and vault address from the gateway, comparing normalized 20-byte EVM addresses. Bind all configuration before accepting any mint. A Stellar testnet reset requires a new test deployment and domain. Do not reuse old contract identities across replacement deployments.

## Approved readiness extension (not implemented)
[ADR 008](../decisions/008-authenticated-vault-readiness.md) requires an authenticated READY control message from the fully bound Stellar controller before the vault accepts LOCK. G03 finalized exact encoding and compatibility in the [canonical control-plane specification](e2e-collateral-control.md#detailed-v1-control-plane-specification--2026-12-07-ict). The following LOCK/RELEASE layout and test vectors remain unchanged historical feasibility evidence; they do not yet specify READY.

## Binary messages

All offsets are zero-based. Integers are unsigned big-endian. Reject incorrect length, header, version, kind, domain, zero nonce, zero/out-of-cap quantity, and invalid recipient. Do not pad or accept trailing bytes.

| Offset | Width | Field |
|---|---:|---|
| 0 | 4 | ASCII `MLAR` |
| 4 | 1 | version = 1 |
| 5 | 1 | kind: 1 = LOCK, 2 = RELEASE |
| 6 | 32 | asset/deployment domain |
| 38 | 8 | source-side operation nonce, starts at 1 per kind/domain |
| 46 | 8 | normalized receipt units |
| 54 | 1 + 32 | LOCK only, kind 0 for Ed25519 account or 1 for contract, then raw 32-byte address payload |
| 54 | 20 | RELEASE only, raw nonzero EVM destination, excluding the vault itself |

LOCK length 87; RELEASE length 74. LOCK rejects all-zero raw address and unknown address kind. On Stellar, construct the corresponding XDR address arm. Reject unrepresentable addresses; deployment and UI must check that the user controls the destination. RELEASE requires holder-authorized explicit redemption. Each destination stores replay protection by domain/kind/nonce separately from transport approvals. Because one immutable domain applies to each vault and it only handles inbound RELEASE, its local storage key can be the RELEASE nonce. No arrival ordering requirement.

## State and recovery

A LOCK atomically debits exact tokens, allocates a nonce, increments accounted backing, pays the funded Axelar gas service and submits the call. An approved RELEASE atomically consumes its business nonce, decrements accounted backing and transfers the exact source amount to the specified holder destination. Gateway validation and business validation must both pass; all effects roll back on transfer or transport failure. There is no admin mint, unlock, force release or surplus recovery. Direct deposits are excluded from accounted backing. No unilateral timeout refund or replacement lock intent for a delayed message. ADR 009 uses the authenticated CANCEL/CANCEL_ACK extension specified in the canonical control-plane design; current LOCK/RELEASE vectors remain historical evidence. Recover the existing message after checking exact source, approval, payload and destination state.

The Stellar implementation must preserve persistent replay data across archival, use bounded TTL extension/restoration, test enforced holder/controller authorization and emit reconciliable operation IDs. Restricted ordinary burn and exact accounting are specified; exhaustion/deployment preflight remains future runtime validation. Confirm both languages against the same golden vectors before any cross-chain deployment.

## Golden vectors

Inputs: token `0x1111111111111111111111111111111111111111`, vault `0x2222222222222222222222222222222222222222`, chain label `stellar-2026-q1-2`, controller `CAN3J7XBTGYWKD72BDIZ7JZXMUNHAH5EIU74QRFIBVE3KYWHJ5QCBXXU`. The historical controller is a string fixture for this calculation; do not use it as the product controller. Both messages have nonce 1, amount 30,000,000 receipt units (3 tokens).

- Domain: `913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd25`
- LOCK to account payload of repeated byte `33`: `4d4c41520101913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000010000000001c9c380003333333333333333333333333333333333333333333333333333333333333333`
- RELEASE to EVM address of repeated byte `44`: `4d4c41520102913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000010000000001c9c3804444444444444444444444444444444444444444`

Sources: [Axelar executable at 30196ca](https://github.com/axelarnetwork/axelar-gmp-sdk-solidity/blob/30196ca7cb9479fd5f79f0668523bd2a488093ed/contracts/executable/AxelarExecutable.sol), [Stellar persistent state archival](https://github.com/stellar/stellar-protocol/blob/f00668e450b9df6f541061f78d104d095cce8ee9/core/cap-0062.md).

## Historical Stellar implementation checkpoint (future implementation only)

The wire library is compiled and tested. The contract adapter remains to implement. Use the pinned [Stellar Axelar executable](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gateway/src/executable.rs) and [gas service interface](https://github.com/axelarnetwork/axelar-amplifier-stellar/blob/6bcf034cd2cacc1899d2231c9b9cd362f4c6e2eb/contracts/stellar-axelar-gas-service/src/interface.rs). The probe demonstrates its SDK usage, but its unconditional maximum TTL and mock-auth coverage are poor defaults for product code.

1. Construct the controller with fixed Gateway, gas service and a one-time setup authority. Bind the Sepolia vault and the dedicated receipt after both addresses exist. Derive the domain from the controller's canonical own address, exact Stellar route alias, source token and vault. Consume setup authority after binding and gate all message handling on complete configuration.
2. On approved EXECUTE, parse the exact EVM peer bytes and verify chain/peer, decode the v1 payload, materialize the typed Soroban recipient and treat a persistent recorded nonce as used. Store the operation and issue the receipt atomically with controller-only authorization. Record the transport ID separately for reconciliation. Plan bounded TTL extension and test restoration of archived replay entries with a real ledger footprint before deployment; archived state must never be interpreted as unused.
3. For holder-authorized explicit redemption, check gas and reject the source vault as recipient before burning. Emit the RELEASE for precisely the holder's burned units. Outbound gas payer must authorize their own test-XLM payment. Persist nonce, typed destination and quantity so recovery can identify the same message. A failed synchronous Gateway or gas call must roll back the receipt and state. An asynchronous delay must preserve the original claim.
4. Build test doubles that require actual auth tree matching. Cover mint authority, holder-only burn, rejected new intents after duplicate business IDs, rollback, zero and maximum quantities, restored storage, and lifecycle balances. A temporary fixture may use the controller's explicit burn interface only. D01 now selects restricted ordinary burn with explicit redemption; RD11 pinned source-level compatibility is DONE; product runtime acceptance remains pending. No product implementation before design gate PASS and separate authorization.

### Read-only gateway presence

On 2026-12-07 ICT, the [Axelar published testnet configuration](https://github.com/axelarnetwork/axelar-contract-deployments/blob/main/axelar-chains-config/info/testnet.json) still contained `ethereum-sepolia` and `stellar-2026-q1-2`. Sepolia `eth_getCode` returned nonempty responses for the published Gateway `0xe432150cce91c13a887f7D836923d5597adD8E31` and Gas Service `0xbE406F0189A0B4cf3A05C286473D23791Dd44Cc6`. Stellar `getLedgerEntries` returned live instance keys at ledger 6,116,176 for Gateway `CB2JYOOZPHO43R57TC5PXV22QICKIDC5NKRF62BZG2J6JYFUIQPIAYY3` (live until 6,998,434) and Gas Service `CCLZOCGHHC6F6JCZHEUP53LDQHRBPPCNRYXOVFZFS3O63OGRC47CKCGV` (live until 6,980,879). Generate Stellar instance keys via the same `instance_key` used by `scripts/testnet/check-blend.py`. Presence is preliminary evidence; verify interfaces, epoch, quotes, balances and product peer bindings immediately before live use.
