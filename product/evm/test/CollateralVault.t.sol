// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {CollateralVault} from "../src/CollateralVault.sol";
import {CollateralWire} from "../src/CollateralWire.sol";
import {TestAapl} from "../src/TestAapl.sol";

interface Vm {
    function deal(address account, uint256 newBalance) external;
    function expectRevert(bytes4 selector) external;
    function expectRevert(bytes calldata data) external;
}

contract MockGateway {
    error TransportUnavailable();

    bytes public outbound;
    bool public unavailable;
    mapping(bytes32 => bool) private approvals;

    function callContract(string calldata, string calldata, bytes calldata payload) external {
        if (unavailable) revert TransportUnavailable();
        outbound = payload;
    }

    function setUnavailable() external {
        unavailable = true;
    }

    function approve(
        address receiver,
        bytes32 command,
        string calldata chain,
        string calldata peer,
        bytes calldata payload
    ) external {
        approvals[keccak256(abi.encode(receiver, command, chain, peer, keccak256(payload)))] = true;
    }

    function validateContractCall(bytes32 command, string calldata chain, string calldata peer, bytes32 payloadHash)
        external
        returns (bool)
    {
        bytes32 key = keccak256(abi.encode(msg.sender, command, chain, peer, payloadHash));
        bool approved = approvals[key];
        delete approvals[key];
        return approved;
    }
}

contract MockGasService {
    address public refundAddress;

    function payNativeGasForContractCall(address, string calldata, string calldata, bytes calldata, address refund)
        external
        payable
    {
        refundAddress = refund;
    }
}

contract CollateralVaultTest {
    Vm private constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    string private constant CHAIN = "stellar-2026-q1-2";
    string private constant CONTROLLER = "CAN3J7XBTGYWKD72BDIZ7JZXMUNHAH5EIU74QRFIBVE3KYWHJ5QCBXXU";
    bytes32 private constant DESTINATION = bytes32(uint256(123));
    address private constant HOLDER = address(0xBEEF);
    uint256 private constant DEPOSIT = 10 ether;

    TestAapl private token;
    MockGateway private gateway;
    MockGasService private gasService;
    CollateralVault private vault;

    function setUp() public {
        token = new TestAapl(address(this));
        gateway = new MockGateway();
        gasService = new MockGasService();
        vault = new CollateralVault(address(token), address(gateway), address(gasService), CHAIN, CONTROLLER);
        token.approve(address(vault), DEPOSIT);
        vm.deal(address(this), 1 ether);
    }

    function testDomainAndLockGoldenVector() public pure {
        bytes32 domainId = CollateralWire.domain(
            0x1111111111111111111111111111111111111111, 0x2222222222222222222222222222222222222222, CHAIN, CONTROLLER
        );
        require(domainId == 0x913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd25, "domain mismatch");
        bytes memory payload = CollateralWire.encodeLock(
            domainId, 1, 30_000_000, 0, 0x3333333333333333333333333333333333333333333333333333333333333333
        );
        require(
            keccak256(payload)
                == keccak256(
                    hex"4d4c41520101913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000010000000001c9c380003333333333333333333333333333333333333333333333333333333333333333"
                ),
            "LOCK vector mismatch"
        );
    }

    function testReleaseGoldenVector() public view {
        (uint64 nonce, uint64 units, address recipient) = this.decodeVector(
            hex"4d4c41520102913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd2500000000000000010000000001c9c3804444444444444444444444444444444444444444"
        );
        require(nonce == 1 && units == 30_000_000, "RELEASE integer fields mismatch");
        require(recipient == 0x4444444444444444444444444444444444444444, "RELEASE recipient mismatch");
    }

    function decodeVector(bytes calldata payload) external pure returns (uint64, uint64, address) {
        return CollateralWire.decodeRelease(0x913608ca2079c5478ea7d44e92cbcbd0ef6145fe3f1dd88376496169f9addd25, payload);
    }

    function testLockAndOutOfOrderPartialReleases() public {
        require(vault.lock{value: 1}(DEPOSIT, 0, DESTINATION) == 1, "wrong first nonce");
        require(vault.accountedBacking() == DEPOSIT, "wrong backing");
        require(token.balanceOf(address(vault)) == DEPOSIT, "wrong vault balance");
        require(address(gasService).balance == 1 && gasService.refundAddress() == address(this), "wrong gas payment");

        bytes memory payload = abi.encodePacked(
            bytes4("MLAR"), uint8(1), uint8(1), vault.domainId(), uint64(1), uint64(100_000_000), uint8(0), DESTINATION
        );
        require(keccak256(gateway.outbound()) == keccak256(payload), "wrong outbound payload");

        deliver(bytes32(uint256(1)), 2, 30_000_000);
        require(vault.accountedBacking() == 7 ether && token.balanceOf(HOLDER) == 3 ether, "wrong partial state");

        deliver(bytes32(uint256(2)), 1, 70_000_000);
        require(vault.accountedBacking() == 0 && token.balanceOf(HOLDER) == DEPOSIT, "wrong final state");
        require(vault.released(1) && vault.released(2), "release ids not consumed");
    }

    function testInexactAmountLeavesStateUntouched() public {
        vm.expectRevert(CollateralVault.InvalidAmount.selector);
        vault.lock{value: 1}(DEPOSIT - 1, 0, DESTINATION);
        require(vault.lastLockNonce() == 0 && vault.accountedBacking() == 0, "state changed on rejection");
        require(token.allowance(address(this), address(vault)) == DEPOSIT, "allowance changed on rejection");
    }

    function testLockRollsBackWhenTransportUnavailable() public {
        gateway.setUnavailable();
        vm.expectRevert(MockGateway.TransportUnavailable.selector);
        vault.lock{value: 1}(DEPOSIT, 0, DESTINATION);
        require(vault.lastLockNonce() == 0 && vault.accountedBacking() == 0, "vault state changed");
        require(token.balanceOf(address(vault)) == 0 && address(gasService).balance == 0, "funds moved");
    }

    function testDirectDepositDoesNotIncreaseAvailableBacking() public {
        token.transfer(address(vault), 1 ether);
        bytes32 command = bytes32(uint256(1));
        bytes memory payload = releasePayload(1, 10_000_000);
        gateway.approve(address(vault), command, CHAIN, CONTROLLER, payload);
        vm.expectRevert(CollateralVault.InvalidAmount.selector);
        vault.execute(command, CHAIN, CONTROLLER, payload);
        require(!vault.released(1) && token.balanceOf(address(vault)) == 1 ether, "donation counted as backing");
    }

    function testGatewayApprovalAndExactPeerAreRequired() public {
        vault.lock{value: 1}(DEPOSIT, 0, DESTINATION);
        bytes32 command = bytes32(uint256(1));
        bytes memory payload = releasePayload(1, 10_000_000);
        vm.expectRevert(bytes4(keccak256("NotApprovedByGateway()")));
        vault.execute(command, CHAIN, CONTROLLER, payload);

        gateway.approve(address(vault), command, "other-stellar-chain", CONTROLLER, payload);
        vm.expectRevert(CollateralVault.UnexpectedSource.selector);
        vault.execute(command, "other-stellar-chain", CONTROLLER, payload);

        require(!vault.released(1) && vault.accountedBacking() == DEPOSIT, "release state changed");
    }

    function testReleaseNonceIsConsumedExactlyOnce() public {
        vault.lock{value: 1}(DEPOSIT, 0, DESTINATION);
        deliver(bytes32(uint256(1)), 1, 10_000_000);
        bytes32 command = bytes32(uint256(2));
        bytes memory payload = releasePayload(1, 10_000_000);
        gateway.approve(address(vault), command, CHAIN, CONTROLLER, payload);
        vm.expectRevert(abi.encodeWithSelector(CollateralVault.ReleaseAlreadyProcessed.selector, uint64(1)));
        vault.execute(command, CHAIN, CONTROLLER, payload);
        require(vault.accountedBacking() == 9 ether && token.balanceOf(HOLDER) == 1 ether, "balance changed");
    }

    function releasePayload(uint64 nonce, uint64 units) private view returns (bytes memory) {
        return abi.encodePacked(bytes4("MLAR"), uint8(1), uint8(2), vault.domainId(), nonce, units, HOLDER);
    }

    function deliver(bytes32 command, uint64 nonce, uint64 units) private {
        bytes memory payload = releasePayload(nonce, units);
        gateway.approve(address(vault), command, CHAIN, CONTROLLER, payload);
        vault.execute(command, CHAIN, CONTROLLER, payload);
    }
}
