const { assert, expect } = require("chai")
const { network, deployments, getNamedAccounts, ethers } = require("hardhat")
const { developmentChains } = require("../../helper-hardhat-config")

!developmentChains.includes(network.name)
    ? describe.skip
    : describe("FundMe", async function () {
          console.info("Fundme test Js ,network name :", network.name)
          console.info("Testing FundMe......")
          let fundMe
          let deployer
          let mockV3Aggregator

          let fundMeContract
          let mockV3AggregatorContract

          const sendValue = ethers.parseEther("1")

          beforeEach(async function () {
              console.info("S++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++")
              await deployments.fixture(["all"])
              deployer = (await getNamedAccounts()).deployer
              console.log("Test deployer:", deployer)
              // 部署信息对象 FundMe 用于获取abi 和地址信息
              fundMe = await deployments.get("FundMe")
              console.log(`Test beforeEach FundMe Address :${fundMe.address}`)
              // 部署信息对象 MockV3Aggregator
              mockV3Aggregator = await deployments.get("MockV3Aggregator")
              console.log(`Test beforeEach MockV3Aggregator Address :${mockV3Aggregator.address}`)

              // 获取智能合约实例对象
              fundMeContract = await ethers.getContractAt(fundMe.abi, fundMe.address)
              //   console.info("FundMe Contract", fundMeContract)
              mockV3AggregatorContract = await ethers.getContractAt(mockV3Aggregator.abi, mockV3Aggregator.address)
              //   console.info("MockV3AggregatorContract Contract", mockV3AggregatorContract)
              console.info("E++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++")
          })

          describe("constructor", async function () {
              it("sets the aggregator addresses correctly", async function () {
                  //   const priceFeed = await fundMe["priceFeed"]()
                  const priceFeed = await fundMeContract.getPriceFeed()
                  console.log(`Constructor Mock3Aggregator.address : ${mockV3Aggregator.address}`)
                  console.log(`Constructor PriceFeed.address : ${priceFeed}`)
                  assert.equal(priceFeed, mockV3Aggregator.address)
              })

              it("Owner is deploy", async function () {
                  //   const priceFeed = await fundMe["priceFeed"]()
                  const owner = await fundMeContract.getOwner()
                  console.log("Constructor owner ,deploy", owner, deployer)
                  assert.equal(deployer, owner)
              })
          })

          describe("fund", async function () {
              it("Fails if you don't send enough ETH", async function () {
                  await expect(fundMeContract.fund()).to.be.revertedWith("You need to spend more ETH!")
              })

              it("updated the amount funded data structure", async function () {
                  await fundMeContract.fund({ value: sendValue })
                  const response = await fundMeContract.getAddressToAccountFunded(deployer)
                  console.info("response", response)
                  assert.equal(response.toString(), sendValue.toString())
              })
              it("Adds funder to array of funders", async function () {
                  await fundMeContract.fund({ value: sendValue })
                  const funder = await fundMeContract.getFunder(0)
                  console.info("funder,deployer", funder, deployer)
                  assert.equal(deployer, funder)
              })

              it("get funder account to array of addressToAmountFunded", async function () {
                  await fundMeContract.fund({ value: sendValue })
                  const account = await fundMeContract.getAddressToAccountFunded(deployer)
                  console.info("deployer account", account)
              })
          })

          describe("withdraw", async function () {
              beforeEach(async () => {
                  await fundMeContract.fund({ value: sendValue })
              })
              it("withdraw ETH from single founder", async () => {
                  console.info("withdraw ETH from single founder...")
                  //Arrange -> Act ->Assertovi
                  //const fundMeBalance = await fundMeContract.provider.getBalance(fundMe.address) 新版本不可用修改为下面的语句
                  //const fundMeBalance = await fundMeContract.runner.provider.getBalance(fundMe.address)
                  const fundMeBalance = await ethers.provider.getBalance(fundMe.address)

                  console.info("fundMeBalance:", fundMeBalance)
                  const deployerBalance = await ethers.provider.getBalance(deployer)
                  console.info("deployerBalance:", deployerBalance)

                  // Act - 获取gas价格（使用正确的方法）
                  const txResp = await fundMeContract.withdraw()
                  const txReceipt = await txResp.wait(1)
                  console.info(txReceipt)

                  const { gasUsed, gasPrice, cumulativeGasUsed, fee } = txReceipt
                  console.info(gasUsed, gasPrice, cumulativeGasUsed, fee)

                  const fundMeBalanceEnd = await ethers.provider.getBalance(fundMe.address)
                  console.info("fundMeBalanceEnd:", fundMeBalanceEnd)
                  const deployerBalanceEnd = await ethers.provider.getBalance(deployer)
                  console.info("deployerBalanceEnd:", deployerBalanceEnd)

                  assert.equal(fundMeBalanceEnd, 0)
                  assert.equal(fundMeBalance + deployerBalance, deployerBalanceEnd + fee)
              })

              it("allows us to withdraw with multiple funders", async () => {
                  const accounts = await ethers.getSigners()
                  // 模拟账户进账
                  for (let i = 1; i < 15; i++) {
                      const fundeMeTempContract = await fundMeContract.connect(accounts[i])
                      await fundeMeTempContract.fund({ value: sendValue })
                  }
                  // 获取合约账户的资金
                  const fundMeBalance = await ethers.provider.getBalance(fundMe.address)
                  console.info("fundMeBalance:", fundMeBalance)
                  // 部署账户的资金
                  const deployerBalance = await ethers.provider.getBalance(deployer)
                  console.info("deployerBalance:", deployerBalance)

                  // Act - 获取gas价格（使用正确的方法）
                  const txResp = await fundMeContract.withdraw()
                  const txReceipt = await txResp.wait(1)
                  console.info(txReceipt)
                  const { gasUsed, gasPrice, cumulativeGasUsed, fee } = txReceipt
                  console.info(gasUsed, gasPrice, cumulativeGasUsed, fee)

                  const fundMeBalanceEnd = await ethers.provider.getBalance(fundMe.address)
                  console.info("fundMeBalanceEnd:", fundMeBalanceEnd)
                  const deployerBalanceEnd = await ethers.provider.getBalance(deployer)
                  console.info("deployerBalanceEnd:", deployerBalanceEnd)

                  assert.equal(fundMeBalanceEnd, 0)
                  assert.equal(fundMeBalance + deployerBalance, deployerBalanceEnd + fee)

                  //make sure that the funders are reset properly
                  await expect(fundMeContract.getFunder(0)).to.be.reverted

                  for (let i = 1; i < 15; i++) {
                      console.info("accounts", await accounts[i])
                      assert.equal(await fundMeContract.getAddressToAccountFunded(accounts[i].address), 0)
                  }
              })

              it("Only allow the owner to withdraw", async () => {
                  const accounts = await ethers.getSigners()
                  const attacker = accounts[1]
                  const attackerConnectContract = await fundMeContract.connect(attacker)
                  //
                  //   await expect(attackerConnectContract.withdraw()).to.be.revertedWithCustomError(
                  //       fundMeContract,
                  //       "FundMe__NotOwner"
                  //   )
                  //   0.8 之后版本不可使用 await expect(attackerConnectContract.withdraw()).to.be.rejectedWith("FundMe__NotOwner")
                  await expect(attackerConnectContract.withdraw()).to.be.rejectedWith("FundMe__NotOwner()")
                  console.log("Only allow the owner to withdraw success!")
              })
              it("cheaperWithdraw ETH from single founder", async () => {
                  console.info("cheaperWithdraw ETH from single founder...")
                  //Arrange -> Act ->Assertovi
                  //const fundMeBalance = await fundMeContract.provider.getBalance(fundMe.address) 新版本不可用修改为下面的语句
                  //const fundMeBalance = await fundMeContract.runner.provider.getBalance(fundMe.address)
                  const fundMeBalance = await ethers.provider.getBalance(fundMe.address)

                  console.info("fundMeBalance:", fundMeBalance)
                  const deployerBalance = await ethers.provider.getBalance(deployer)
                  console.info("deployerBalance:", deployerBalance)

                  // Act - 获取gas价格（使用正确的方法）
                  const txResp = await fundMeContract.cheaperWithdraw()
                  const txReceipt = await txResp.wait(1)
                  console.info(txReceipt)

                  const { gasUsed, gasPrice, cumulativeGasUsed, fee } = txReceipt
                  console.info(gasUsed, gasPrice, cumulativeGasUsed, fee)

                  const fundMeBalanceEnd = await ethers.provider.getBalance(fundMe.address)
                  console.info("fundMeBalanceEnd:", fundMeBalanceEnd)
                  const deployerBalanceEnd = await ethers.provider.getBalance(deployer)
                  console.info("deployerBalanceEnd:", deployerBalanceEnd)

                  assert.equal(fundMeBalanceEnd, 0)
                  assert.equal(fundMeBalance + deployerBalance, deployerBalanceEnd + fee)
              })

              it("allows us to cheaperWithdraw with multiple funders", async () => {
                  const accounts = await ethers.getSigners()
                  // 模拟账户进账
                  for (let i = 1; i < 15; i++) {
                      const fundeMeTempContract = await fundMeContract.connect(accounts[i])
                      await fundeMeTempContract.fund({ value: sendValue })
                  }
                  // 获取合约账户的资金
                  const fundMeBalance = await ethers.provider.getBalance(fundMe.address)
                  console.info("fundMeBalance:", fundMeBalance)
                  // 部署账户的资金
                  const deployerBalance = await ethers.provider.getBalance(deployer)
                  console.info("deployerBalance:", deployerBalance)

                  // Act - 获取gas价格（使用正确的方法）
                  const txResp = await fundMeContract.cheaperWithdraw()
                  const txReceipt = await txResp.wait(1)
                  console.info(txReceipt)
                  const { gasUsed, gasPrice, cumulativeGasUsed, fee } = txReceipt
                  console.info(gasUsed, gasPrice, cumulativeGasUsed, fee)

                  const fundMeBalanceEnd = await ethers.provider.getBalance(fundMe.address)
                  console.info("fundMeBalanceEnd:", fundMeBalanceEnd)
                  const deployerBalanceEnd = await ethers.provider.getBalance(deployer)
                  console.info("deployerBalanceEnd:", deployerBalanceEnd)

                  assert.equal(fundMeBalanceEnd, 0)
                  assert.equal(fundMeBalance + deployerBalance, deployerBalanceEnd + fee)

                  //make sure that the funders are reset properly
                  await expect(fundMeContract.getFunder(0)).to.be.reverted

                  for (let i = 1; i < 15; i++) {
                      console.info("accounts", await accounts[i])
                      assert.equal(await fundMeContract.getAddressToAccountFunded(accounts[i].address), 0)
                  }
              })
          })
      })
