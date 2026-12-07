// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

library CollateralWire {
    error InvalidRelease();
    error InvalidStellarRecipient();

    bytes4 internal constant MAGIC = "MLAR";
    uint8 internal constant VERSION = 1;
    uint8 internal constant LOCK = 1;
    uint8 internal constant RELEASE = 2;
    uint256 internal constant SCALE = 1e11;
    uint64 internal constant MAX_UNITS = 1e12;

    function domain(address token, address vault, string memory stellarChain, string memory stellarController)
        internal
        pure
        returns (bytes32)
    {
        return sha256(
            abi.encodePacked(
                "MultiLar collateral v1",
                uint64(11155111),
                token,
                vault,
                sha256(bytes(stellarChain)),
                sha256(bytes(stellarController))
            )
        );
    }

    function encodeLock(bytes32 domainId, uint64 nonce, uint64 units, uint8 recipientKind, bytes32 recipient)
        internal
        pure
        returns (bytes memory)
    {
        if (recipientKind > 1 || recipient == bytes32(0)) revert InvalidStellarRecipient();
        return abi.encodePacked(MAGIC, VERSION, LOCK, domainId, nonce, units, recipientKind, recipient);
    }

    function decodeRelease(bytes32 domainId, bytes calldata payload)
        internal
        pure
        returns (uint64 nonce, uint64 units, address recipient)
    {
        if (
            payload.length != 74 || bytes4(payload[0:4]) != MAGIC || uint8(payload[4]) != VERSION
                || uint8(payload[5]) != RELEASE || bytes32(payload[6:38]) != domainId
        ) revert InvalidRelease();

        nonce = uint64(bytes8(payload[38:46]));
        units = uint64(bytes8(payload[46:54]));
        recipient = address(bytes20(payload[54:74]));
        if (nonce == 0 || units == 0 || units > MAX_UNITS || recipient == address(0)) revert InvalidRelease();
    }
}
