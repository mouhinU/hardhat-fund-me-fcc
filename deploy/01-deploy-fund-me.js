// async function main() {
//   console.log("Hi ,Now Deploying FundMe contract...");
// }
// module.exports.default = main;

const { networkConfig, developmentChains } = require("../helper-hardhat-config")
const { network } = require("hardhat")
const { verify } = require("../utils/verify")
// const { helperConfig } = require("../helper-hardhat-config")
// const networkConfig = helperConfig.networkConfig

module.exports = async ({ getNamedAccounts, deployments }) => {
    console.log("Deploying FundMe contract...")
    const { deploy, log } = deployments
    const { deployer } = await getNamedAccounts()

    const chainId = network.config.chainId
    console.log(`chainId: ${chainId}`)
    console.log(`network.name: ${network.name}`)

    // const ethUsdPriceFeedAddress = networkConfig[chainId]["ethUsdPriceFeed"]
    // console.log(
    //     `Using Price Feed Address: ${ethUsdPriceFeedAddress} for chainId: ${chainId}`
    // )
    let ethUsdPriceFeedAddress
    if (developmentChains.includes(network.name)) {
        const ethUsdAggregator = await deployments.get("MockV3Aggregator")
        ethUsdPriceFeedAddress = ethUsdAggregator.address
    } else {
        ethUsdPriceFeedAddress = networkConfig[chainId]["ethUsdPriceFeed"]
    }
    console.log(
        `Using Price Feed Address: ${ethUsdPriceFeedAddress} for chainId: ${chainId} ,networkName : ${network.name}`
    )

    const args = [ethUsdPriceFeedAddress]
    const blockConfirmations = network.config.blockConfirmations || 1
    console.log("BLOCKCONFIRMATIONS:", blockConfirmations)
    const fundMe = await deploy("FundMe", {
        from: deployer,
        args: args,
        log: true,
        waitConfirmations: blockConfirmations,
    })
    console.log(`FundMe deployed at ${fundMe.address}`)

    // Verify the deployment
    if (!developmentChains.includes(network.name) && process.env.ETHERSCAN_API_KEY) {
        await verify(fundMe.address, args)
    }
}

module.exports.tags = ["all", "fundme"]

// module.exports = async (hre) => {
//   const { getNamedAccounts, deployments } = hre;
//   const { deploy, log } = deployments;
//   const { deployer } = await getNamedAccounts();
//   log("Deploying FundMe contract...");
//   const fundMe = await deploy("FundMe", {
//     from: deployer,
//     args: [],
//     log: true,
//   });
//   log(`FundMe deployed at ${fundMe.address}`);
// };
