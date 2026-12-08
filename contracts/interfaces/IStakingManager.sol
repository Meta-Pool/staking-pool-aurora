// SPDX-License-Identifier: MIT
pragma solidity 0.8.18;

import "./IStakedAuroraVault.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IStakingManager {
    event AltWithdraw(address indexed _caller, address indexed _receiver, address indexed _owner, uint256 _assets);
    event CleanOrdersQueue(uint256 _nextCleanTimestamp);
    event MaxDepositorsUpdate(uint256 _maxDepositors, address _sender);
    event MaxWithdrawOrdersUpdate(uint256 _maxWithdrawOrders, address _sender);
    event MinWithdrawOrderAmountUpdate(uint256 _minWithdrawOrderAmount, address _sender);
    event NewDepositorAdded(address _depositor, address _sender);
    event UpdateProcessWithdrawOrders(bool _isProcessStopped, address _sender);

    error AboveMaxMinWithdrawOrderAmount();
    error AboveMaxOrders();
    error BellowMaxOrders();
    error BelowMinWithdrawOrderAmount(uint256 minAmount);
    error BelowCurrentLength();
    error DepositorExists();
    error DepositorsLimitReached();
    error InvalidChange();
    error InvalidIndex();
    error InvalidZeroAddress();
    error InvalidZeroAmount();
    error MaxOrdersExceeded(uint256 maxOrders);
    error NoDepositors();
    error NotEnoughBalance();
    error Unauthorized();
    error VaultAndManagerStillAttached();
    error WaitForNextCleanOrders();

    function alternativeWithdraw(uint256 _assets, address _receiver) external;
    function auroraStaking() external view returns (address);
    function auroraToken() external view returns (IERC20);
    function changeMaxWithdrawOrders(uint256 _maxWithdrawOrders) external;
    function changeMinWithdrawOrderAmount(uint256 _amount) external;
    function cleanOrdersQueue() external;
    function createWithdrawOrder(uint256 _assets, address _receiver) external;
    function depositorExists(address _depositor) external view returns (bool);
    function getAvailableAssets(address _account) external view returns (uint256);
    function getAvailableTimestamp(bool _isWithdrawOrder) external view returns (uint256);
    function getDepositorShares(address _depositor) external view returns (uint256);
    function getDepositorsLength() external view returns (uint256);
    function getPendingOrderAssets(address _account) external view returns (uint256);
    function getTotalAssetsFromDepositor(address _depositor) external view returns (uint256);
    function getTotalAssetsFromDepositors() external view returns (uint256);
    function getTotalPendingOrders() external view returns (uint256);
    function getTotalWithdrawOrders() external view returns (uint256);
    function getWithdrawOrderAssets(address _account) external view returns (uint256);
    function insertDepositor(address _depositor) external;
    function nextDepositor() external view returns (address);
    function setNextDepositor() external;
    function stAurVault() external view returns (IStakedAuroraVault);
    function totalAssets() external view returns (uint256);
    function transferAurora(address _receiver, address _owner, uint256 _assets) external;
}