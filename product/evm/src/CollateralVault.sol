// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {AxelarExecutable} from "@axelar/contracts/executable/AxelarExecutable.sol";
import {IAxelarGasService} from "@axelar/contracts/interfaces/IAxelarGasService.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {CollateralWire} from "./CollateralWire.sol";

/// @notice Testnet vault for a single TEST-AAPL/Axelar/Stellar route.
contract CollateralVault is AxelarExecutable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    error InvalidConfiguration();
    error InvalidAmount();
    error MissingGasPayment();
    error InexactTransfer();
    error UnexpectedSource();
    error ReleaseAlreadyProcessed(uint64 nonce);
    error InvalidReleaseRecipient();

    event Locked(uint64 indexed nonce, address indexed depositor, uint64 units, uint8 recipientKind, bytes32 recipient);
    event Released(uint64 indexed nonce, address indexed recipient, uint64 units, bytes32 commandId);

    IERC20 public immutable token;
    IAxelarGasService public immutable gasService;
    bytes32 public immutable domainId;
    bytes32 private immutable stellarChainHash;
    bytes32 private immutable stellarControllerHash;

    string public stellarChain;
    string public stellarController;
    uint256 public accountedBacking;
    uint64 public lastLockNonce;
    mapping(uint64 => bool) public released;

    constructor(address token_, address gateway_, address gasService_, string memory chain_, string memory controller_)
        AxelarExecutable(gateway_)
    {
        bytes memory controllerBytes = bytes(controller_);
        if (
            block.chainid != 11155111 || token_.code.length == 0 || gateway_.code.length == 0
                || gasService_.code.length == 0 || bytes(chain_).length == 0 || controllerBytes.length != 56
                || controllerBytes[0] != "C"
        ) revert InvalidConfiguration();

        token = IERC20(token_);
        gasService = IAxelarGasService(gasService_);
        stellarChain = chain_;
        stellarController = controller_;
        stellarChainHash = keccak256(bytes(chain_));
        stellarControllerHash = keccak256(controllerBytes);
        domainId = CollateralWire.domain(token_, address(this), chain_, controller_);
    }

    function lock(uint256 amount, uint8 recipientKind, bytes32 recipient)
        external
        payable
        nonReentrant
        returns (uint64)
    {
        if (msg.value == 0) revert MissingGasPayment();
        uint256 maxBacking = uint256(CollateralWire.MAX_UNITS) * CollateralWire.SCALE;
        if (amount == 0 || amount > maxBacking - accountedBacking || amount % CollateralWire.SCALE != 0) {
            revert InvalidAmount();
        }
        uint64 units = uint64(amount / CollateralWire.SCALE);
        uint64 nonce = lastLockNonce + 1;
        bytes memory payload = CollateralWire.encodeLock(domainId, nonce, units, recipientKind, recipient);

        lastLockNonce = nonce;
        accountedBacking += amount;
        uint256 previousBalance = token.balanceOf(address(this));
        token.safeTransferFrom(msg.sender, address(this), amount);
        if (token.balanceOf(address(this)) != previousBalance + amount) revert InexactTransfer();

        gasService.payNativeGasForContractCall{value: msg.value}(
            address(this), stellarChain, stellarController, payload, msg.sender
        );
        gateway().callContract(stellarChain, stellarController, payload);
        emit Locked(nonce, msg.sender, units, recipientKind, recipient);
        return nonce;
    }

    function _execute(
        bytes32 commandId,
        string calldata sourceChain,
        string calldata sourceAddress,
        bytes calldata payload
    ) internal override nonReentrant {
        if (
            keccak256(bytes(sourceChain)) != stellarChainHash
                || keccak256(bytes(sourceAddress)) != stellarControllerHash
        ) {
            revert UnexpectedSource();
        }
        (uint64 nonce, uint64 units, address recipient) = CollateralWire.decodeRelease(domainId, payload);
        if (recipient == address(this)) revert InvalidReleaseRecipient();
        if (released[nonce]) revert ReleaseAlreadyProcessed(nonce);
        uint256 amount = uint256(units) * CollateralWire.SCALE;
        if (amount > accountedBacking) revert InvalidAmount();

        released[nonce] = true;
        accountedBacking -= amount;
        _transferRelease(recipient, amount);
        emit Released(nonce, recipient, units, commandId);
    }

    function _transferRelease(address recipient, uint256 amount) private {
        uint256 previousVaultBalance = token.balanceOf(address(this));
        uint256 previousRecipientBalance = token.balanceOf(recipient);
        token.safeTransfer(recipient, amount);
        if (
            token.balanceOf(address(this)) + amount != previousVaultBalance
                || token.balanceOf(recipient) != previousRecipientBalance + amount
        ) revert InexactTransfer();
    }
}
