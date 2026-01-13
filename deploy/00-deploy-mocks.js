const { network } = require("hardhat")
const { developmentChains, DECIMALS, INITIAL_ANSWER } = require("../helper-hardhat-config")

module.exports = async ({ getNamedAccounts, deployments }) => {
    const { deploy, log } = deployments
    const { deployer } = await getNamedAccounts()
    const chainId = network.config.chainId
    console.log(`chainId: ${chainId}`)
    console.log(`network.name: ${network.name}`)
    // 本地部署 Mock 合约
    if (developmentChains.includes(network.name)) {
        console.log("----------------------------------------------------")
        console.log("Deploying Mock contract...")
        console.log("Local network detected! Deploying mocks...")
        const ethUsdAggregator = await deploy("MockV3Aggregator", {
            contract: "MockV3Aggregator",
            from: deployer,
            log: true,
            args: [DECIMALS, INITIAL_ANSWER], // 8 decimal places, 2000.00000000 price
        })
        console.log(`MockV3Aggregator deployed at ${ethUsdAggregator.address}`)
        console.log("Mocks Deployed!")
        console.log("----------------------------------------------------")
    }
}

module.exports.tags = ["all", "mocks"]
