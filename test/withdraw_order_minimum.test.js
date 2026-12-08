const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");
const { depositPoolFixture } = require("./test_setup");

const E = ethers.utils.parseEther;

async function fixture() {
  const f = await loadFixture(depositPoolFixture);
  const [, , , , operator, , , alice, bob] = await ethers.getSigners();
  const vault = f.StakedAuroraVaultContract;
  const manager = f.stakingManagerContract;
  await f.auroraTokenContract.connect(bob).approve(vault.address, E("500"));
  await vault.connect(bob).deposit(E("500"), bob.address);
  const withdraw = (assets, receiver = bob.address) =>
    vault.connect(bob).withdraw(assets, receiver, bob.address);
  const newAddress = () => ethers.Wallet.createRandom().address;
  return { vault, manager, operator, alice, bob, withdraw, newAddress };
}

describe("Minimum amount for a new withdraw order", function () {
  it("rejects a dust order and leaves shares and queue untouched", async function () {
    const { vault, manager, bob, withdraw, newAddress } = await fixture();
    const shares = await vault.balanceOf(bob.address);
    for (const amount of [ethers.BigNumber.from(1), E("1").sub(1)]) {
      await expect(withdraw(amount, newAddress()))
        .to.be.revertedWithCustomError(manager, "BelowMinWithdrawOrderAmount")
        .withArgs(E("1"));
    }
    expect(await vault.balanceOf(bob.address)).to.equal(shares);
    expect(await manager.getTotalWithdrawOrders()).to.equal(0);
    expect(await manager.totalWithdrawInQueue()).to.equal(0);
  });

  it("also applies to redeem", async function () {
    const { vault, manager, bob } = await fixture();
    await expect(vault.connect(bob).redeem(1000, bob.address, bob.address))
      .to.be.revertedWithCustomError(manager, "BelowMinWithdrawOrderAmount");
  });

  it("accepts the exact minimum, then any amount on the same order", async function () {
    const { manager, bob, withdraw } = await fixture();
    await withdraw(E("1"));
    await withdraw(1);
    expect(await manager.getTotalWithdrawOrders()).to.equal(1);
    expect(await manager.getWithdrawOrderAssets(bob.address)).to.equal(E("1").add(1));
  });

  it("lets only the operator change it, within the upper bound", async function () {
    const { manager, operator, alice, withdraw } = await fixture();
    await expect(manager.connect(alice).changeMinWithdrawOrderAmount(E("5"))).to.be.reverted;
    await expect(manager.connect(operator).changeMinWithdrawOrderAmount(E("1")))
      .to.be.revertedWithCustomError(manager, "InvalidChange");
    await expect(manager.connect(operator).changeMinWithdrawOrderAmount(E("100").add(1)))
      .to.be.revertedWithCustomError(manager, "AboveMaxMinWithdrawOrderAmount");
    await expect(manager.connect(operator).changeMinWithdrawOrderAmount(E("5")))
      .to.emit(manager, "MinWithdrawOrderAmountUpdate")
      .withArgs(E("5"), operator.address);
    await expect(withdraw(E("4"))).to.be.revertedWithCustomError(manager, "BelowMinWithdrawOrderAmount");
    await withdraw(E("5"));
  });
});
