const { expect } = require("chai");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");
const { liquidityPoolFixture } = require("./test_setup");

async function fixture() {
  const f = await loadFixture(liquidityPoolFixture);
  const pool = f.liquidityPoolContract;
  const owner = f.liquidity_provider;
  const spender = f.alice;
  const shares = (await pool.balanceOf(owner.address)).div(10);
  return { pool, owner, spender, shares };
}

describe("LiquidityPool redeem and withdraw by a third party", function () {
  it("redeem burns the owner's shares and spends the allowance", async function () {
    const { pool, owner, spender, shares } = await fixture();
    const ownerBefore = await pool.balanceOf(owner.address);
    const spenderBefore = await pool.balanceOf(spender.address);
    await pool.connect(owner).approve(spender.address, shares);
    await pool.connect(spender).redeem(shares, spender.address, owner.address);
    expect(await pool.balanceOf(owner.address)).to.equal(ownerBefore.sub(shares));
    expect(await pool.balanceOf(spender.address)).to.equal(spenderBefore);
    expect(await pool.allowance(owner.address, spender.address)).to.equal(0);
  });

  it("withdraw burns the owner's shares", async function () {
    const { pool, owner, spender, shares } = await fixture();
    const assets = await pool.previewRedeem(shares);
    const toBurn = await pool.previewWithdraw(assets);
    const ownerBefore = await pool.balanceOf(owner.address);
    await pool.connect(owner).approve(spender.address, toBurn);
    await pool.connect(spender).withdraw(assets, spender.address, owner.address);
    expect(await pool.balanceOf(owner.address)).to.equal(ownerBefore.sub(toBurn));
  });

  it("a caller without allowance cannot redeem", async function () {
    const { pool, owner, spender, shares } = await fixture();
    await expect(
      pool.connect(spender).redeem(shares, spender.address, owner.address)
    ).to.be.revertedWith("ERC20: insufficient allowance");
  });
});
