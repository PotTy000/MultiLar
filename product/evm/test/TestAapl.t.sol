// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {TestAapl} from "../src/TestAapl.sol";

contract TokenSpender {
    function spend(TestAapl token, address from, address recipient, uint256 amount) external {
        token.transferFrom(from, recipient, amount);
    }
}

contract TestAaplTest {
    address private constant RECIPIENT = address(0xA11CE);
    TestAapl private token;
    TokenSpender private spender;

    function setUp() public {
        token = new TestAapl(address(this));
        spender = new TokenSpender();
    }

    function testFixedInitialSupplyAndMetadata() public view {
        require(token.decimals() == 18, "wrong decimals");
        require(keccak256(bytes(token.symbol())) == keccak256("TEST-AAPL"), "wrong symbol");
        require(token.totalSupply() == 100_000 ether, "wrong supply");
        require(token.balanceOf(address(this)) == token.totalSupply(), "wrong initial allocation");
    }

    function testDirectTransferMovesExactAmount() public {
        uint256 amount = 1 ether + 1;
        require(token.transfer(RECIPIENT, amount), "transfer failed");
        require(token.balanceOf(RECIPIENT) == amount, "recipient amount rounded");
        require(token.balanceOf(address(this)) == token.INITIAL_SUPPLY() - amount, "sender mismatch");
        require(token.totalSupply() == token.INITIAL_SUPPLY(), "supply changed");
    }

    function testVaultStyleTransferConsumesAllowance() public {
        uint256 amount = 3 ether;
        token.approve(address(spender), 5 ether);
        spender.spend(token, address(this), RECIPIENT, amount);
        require(token.balanceOf(RECIPIENT) == amount, "recipient mismatch");
        require(token.allowance(address(this), address(spender)) == 2 ether, "allowance mismatch");
    }

    function testTransferWithoutAllowanceReverts() public {
        try spender.spend(token, address(this), RECIPIENT, 1) {
            revert("unapproved transfer succeeded");
        } catch (bytes memory reason) {
            bytes4 expected = bytes4(keccak256("ERC20InsufficientAllowance(address,uint256,uint256)"));
            require(bytes4(reason) == expected, "unexpected revert");
        }
        require(token.balanceOf(RECIPIENT) == 0, "unauthorized recipient credit");
    }

    function testZeroInitialHolderReverts() public {
        try new TestAapl(address(0)) {
            revert("zero initial holder accepted");
        } catch (bytes memory reason) {
            bytes4 expected = bytes4(keccak256("ERC20InvalidReceiver(address)"));
            require(bytes4(reason) == expected, "unexpected revert");
        }
    }
}
