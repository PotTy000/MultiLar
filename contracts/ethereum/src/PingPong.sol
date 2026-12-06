// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {AxelarExecutable} from "@axelar-network/axelar-gmp-sdk-solidity/contracts/executable/AxelarExecutable.sol";
import {IAxelarGasService} from "@axelar-network/axelar-gmp-sdk-solidity/contracts/interfaces/IAxelarGasService.sol";

/// @notice Testnet connectivity probe only. Does not custody assets.
contract PingPong is AxelarExecutable {
    address public immutable owner;
    IAxelarGasService public immutable gasService;
    string public stellarChain;
    string public stellarPeer;
    bool public configured;
    // 0 = unused, 1 = ping sent, 2 = pong received
    mapping(bytes32 => uint8) public state;

    error Unauthorized();
    error InvalidConfig();
    error InvalidMessage();
    error WrongPeer();
    error InvalidState();

    event PingSent(bytes32 indexed id);
    event PongReceived(bytes32 indexed id, bytes32 indexed commandId);

    constructor(address gateway_, address gasService_) AxelarExecutable(gateway_) {
        if (gateway_.code.length == 0 || gasService_.code.length == 0) revert InvalidConfig();
        owner = msg.sender;
        gasService = IAxelarGasService(gasService_);
    }

    // One-time binding: deploy both endpoints before configuring either.
    function configure(string calldata chain, string calldata peer) external {
        if (msg.sender != owner) revert Unauthorized();
        if (configured || bytes(chain).length == 0 || bytes(peer).length != 56 ||
            bytes(peer)[0] != 0x43) revert InvalidConfig();
        stellarChain = chain;
        stellarPeer = peer;
        configured = true;
    }

    function sendPing(bytes32 id) external payable {
        if (msg.sender != owner) revert Unauthorized();
        if (!configured || id == bytes32(0) || msg.value == 0) revert InvalidConfig();
        if (state[id] != 0) revert InvalidState();
        state[id] = 1;
        bytes memory payload = abi.encode(uint8(1), uint8(1), id);
        gasService.payNativeGasForContractCall{value: msg.value}(
            address(this), stellarChain, stellarPeer, payload, msg.sender
        );
        gateway().callContract(stellarChain, stellarPeer, payload);
        emit PingSent(id);
    }

    function _execute(bytes32 commandId, string calldata sourceChain,
        string calldata sourceAddress, bytes calldata payload) internal override {
        if (!configured || keccak256(bytes(sourceChain)) != keccak256(bytes(stellarChain)) ||
            keccak256(bytes(sourceAddress)) != keccak256(bytes(stellarPeer))) revert WrongPeer();
        if (payload.length != 96) revert InvalidMessage();
        (uint8 version, uint8 kind, bytes32 id) = abi.decode(payload, (uint8, uint8, bytes32));
        if (version != 1 || kind != 2 || id == bytes32(0)) revert InvalidMessage();
        if (state[id] != 1) revert InvalidState();
        state[id] = 2;
        emit PongReceived(id, commandId);
    }
}
