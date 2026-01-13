const { getNamedAccounts, ethers, network, deployments } = require("hardhat")

async function main() {
    const { deployer } = await getNamedAccounts()
    const chainId = network.config.chainId

    // const fundMe = await ethers.getContract("FundMe", deployer)
    console.log(network.config)

    console.log("Withdraw Network:", network.name)
    console.log("Withdraw Chain ID:", chainId)
    console.log("Withdraw Deployer:", deployer)
    const deploymentsAll = await deployments.all()

    console.log("deploymentsAll", deploymentsAll)

    const fundMe = await ethers.getContract("FundMe", deployer)
    console.log("Withdraw FundMe contract...")
    console.log("Withdraw FundMe address:", await fundMe.getAddress())

    const txResp = await fundMe.withdraw()
    const txReceipt = await txResp.wait(1)
    console.log(txReceipt)
    console.log("Got it Back!")
}

main()
    .then(() => process.exit(0))
    .catch((err) => {
        console.log(err)
        process.exit(1)
    })
