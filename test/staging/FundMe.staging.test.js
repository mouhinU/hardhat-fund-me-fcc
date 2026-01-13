const { assert, expect } = require("chai")
const { network, deployments, getNamedAccounts, ethers } = require("hardhat")
const { developmentChains } = require("../../helper-hardhat-config")

developmentChains.includes(network.name)
    ? describe.skip
    : describe("FundMe", async function () {
          this.timeout(120000) // 将超时时间增加到120秒

          console.info("Fundme Staging Js ,network name :", network.name)
          console.info("Staging FundMe......")
          let fundMe
          let deployer
          let fundMeContract

          const sendValue = ethers.parseEther("0.02")
          beforeEach(async function () {
              console.info("S++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++")
              await deployments.fixture(["all"])
              deployer = (await getNamedAccounts()).deployer
              console.log("Staging deployer:", deployer)
              // 部署信息对象 FundMe 用于获取abi 和地址信息
              fundMe = await deployments.get("FundMe")
              // 获取智能合约实例对象
              fundMeContract = await ethers.getContractAt(fundMe.abi, fundMe.address)
              console.info("E++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++")
          })

          it("Fails if you don't send enough ETH", async function () {
              await expect(fundMeContract.fund()).to.be.revertedWith("You need to spend more ETH!")
          })

          it("Allows people to  withdraw", async () => {
              await fundMeContract.fund({ value: sendValue })
              const sendBalance = await ethers.provider.getBalance(fundMe.address)
              console.log("Allows people to  withdraw  sendBalance", sendBalance)
              await fundMeContract.withdraw()
              const balance = await ethers.provider.getBalance(fundMe.address)
              console.log("Allows people to  withdraw  balance", balance)
              assert.equal(balance.toString(), "0")
          })
      })
