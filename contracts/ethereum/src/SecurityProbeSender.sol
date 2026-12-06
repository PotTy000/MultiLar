// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {IAxelarGateway} from "@axelar-network/axelar-gmp-sdk-solidity/contracts/interfaces/IAxelarGateway.sol";
import {IAxelarGasService} from "@axelar-network/axelar-gmp-sdk-solidity/contracts/interfaces/IAxelarGasService.sol";

/// @notice Disposable Sepolia-only Phase 0 fixture. Never use for collateral or production.
contract SecurityProbeSender {
    address public immutable owner;
    IAxelarGateway public immutable gateway;
    IAxelarGasService public immutable gasService;
    mapping(bytes32 => bool) public sent;

    error Unauthorized();
    error InvalidProbe();

    constructor(address gateway_, address gas_) {
        if (block.chainid != 11155111 || gateway_.code.length == 0 || gas_.code.length == 0) revert InvalidProbe();
        owner = msg.sender;
        gateway = IAxelarGateway(gateway_);
        gasService = IAxelarGasService(gas_);
    }

    function probe(bytes32 nonce, string calldata target, bytes calldata payload) external payable {
        if (msg.sender != owner) revert Unauthorized();
        if (nonce == bytes32(0) || sent[nonce] || msg.value == 0 || bytes(target).length != 56
            || bytes(target)[0] != 0x43 || payload.length > 96) revert InvalidProbe();
        sent[nonce] = true;
        gasService.payNativeGasForContractCall{value:msg.value}(
            address(this), "stellar-2026-q1-2", target, payload, msg.sender
        );
        gateway.callContract("stellar-2026-q1-2", target, payload);
    }
}
