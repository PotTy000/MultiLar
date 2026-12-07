// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @notice Valueless MultiLar demo collateral with 18 decimals.
contract TestAapl is ERC20 {
    uint256 public constant INITIAL_SUPPLY = 100_000 ether;

    constructor(address initialHolder) ERC20("MultiLar Test AAPL", "TEST-AAPL") {
        _mint(initialHolder, INITIAL_SUPPLY);
    }
}
