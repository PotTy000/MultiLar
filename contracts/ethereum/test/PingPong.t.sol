// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;
import {PingPong} from "../src/PingPong.sol";

interface Vm { function deal(address who, uint256 amount) external; }
contract MockGateway {
    mapping(bytes32 => bool) private approvals;
    bytes public sent;
    function key(bytes32 command, string memory chain, string memory peer, address target, bytes32 hash)
        public pure returns (bytes32) {
        return keccak256(abi.encode(command, chain, peer, target, hash));
    }
    function approve(bytes32 command, string calldata chain, string calldata peer, address target, bytes calldata data) external {
        approvals[key(command, chain, peer, target, keccak256(data))] = true;
    }
    function validateContractCall(bytes32 command, string calldata chain, string calldata peer, bytes32 hash)
        external returns (bool) {
        bytes32 k = key(command, chain, peer, msg.sender, hash);
        if (!approvals[k]) return false;
        delete approvals[k];
        return true;
    }
    function callContract(string calldata, string calldata, bytes calldata payload) external { sent = payload; }
}
contract MockGas {
    uint256 public paid;
    function payNativeGasForContractCall(address, string calldata, string calldata, bytes calldata, address)
        external payable { paid += msg.value; }
}
contract Stranger {
    function configure(PingPong p) external { p.configure("bad", "bad"); }
}
contract PingPongTest {
    Vm constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    string constant CHAIN = "stellar-test";
    string constant PEER = "CB2JYOOZPHO43R57TC5PXV22QICKIDC5NKRF62BZG2J6JYFUIQPIAYY3";
    bytes32 constant ID = bytes32(uint256(42));
    MockGateway g;
    MockGas gas;
    PingPong p;
    function setUp() public {
        g = new MockGateway(); gas = new MockGas(); p = new PingPong(address(g), address(gas));
        p.configure(CHAIN, PEER);
        vm.deal(address(this), 1 ether);
    }
    function payload(uint8 kind, bytes32 id) internal pure returns (bytes memory) {
        return abi.encode(uint8(1), kind, id);
    }
    function execute(bytes32 command, string memory chain, string memory peer, bytes memory data, bool approved)
        internal returns (bool) {
        if (approved) g.approve(command, chain, peer, address(p), data);
        (bool ok,) = address(p).call(abi.encodeWithSelector(p.execute.selector, command, chain, peer, data));
        return ok;
    }
    function testRoundTripAndReplay() public {
        p.sendPing{value: 1}(ID);
        require(p.state(ID) == 1 && gas.paid() == 1);
        require(keccak256(g.sent()) == keccak256(payload(1, ID)));
        require(execute(bytes32(uint256(1)), CHAIN, PEER, payload(2, ID), true));
        require(p.state(ID) == 2);
        require(!execute(bytes32(uint256(1)), CHAIN, PEER, payload(2, ID), false));
        require(!execute(bytes32(uint256(2)), CHAIN, PEER, payload(2, ID), true));
        require(p.state(ID) == 2);
    }
    function testWrongPeerMalformedAndUnapproved() public {
        p.sendPing{value: 1}(ID);
        require(!execute(bytes32(uint256(1)), CHAIN, "wrong", payload(2, ID), true));
        require(!execute(bytes32(uint256(2)), "wrong", PEER, payload(2, ID), true));
        require(!execute(bytes32(uint256(3)), CHAIN, PEER, hex"1234", true));
        require(!execute(bytes32(uint256(4)), CHAIN, PEER, payload(1, ID), true));
        require(!execute(bytes32(uint256(5)), CHAIN, PEER, payload(2, ID), false));
        require(!execute(bytes32(uint256(6)), CHAIN, PEER, payload(2, bytes32(uint256(43))), true));
        require(p.state(ID) == 1);
    }
    function testDuplicateSendAndConfig() public {
        p.sendPing{value: 1}(ID);
        (bool ok,) = address(p).call{value: 1}(abi.encodeCall(p.sendPing,(ID)));
        require(!ok);
        (ok,) = address(p).call(abi.encodeCall(p.configure,(CHAIN,PEER)));
        require(!ok);
        PingPong fresh = new PingPong(address(g),address(gas));
        Stranger stranger = new Stranger();
        (ok,) = address(stranger).call(abi.encodeCall(stranger.configure,(fresh)));
        require(!ok && !fresh.configured());
    }
}
