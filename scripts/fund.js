const { getNamedAccounts, ethers, network, deployments } = require("hardhat")

async function main() {
    const { deployer } = await getNamedAccounts()
    const chainId = network.config.chainId

    // const fundMe = await ethers.getContract("FundMe", deployer)
    console.log(network.config)

    console.log("Fund Network:", network.name)
    console.log("Fund Chain ID:", chainId)
    console.log("Fund Deployer:", deployer)

    const fundMe = await ethers.getContract("FundMe", deployer)
    console.log("Fund FundMe contract...")
    console.log("Fund FundMe address:", await fundMe.getAddress())

    const txResp = await fundMe.fund({ value: ethers.parseEther("1") })
    const txReceipt = await txResp.wait(1)
    console.log(txReceipt)
}

main()
    .then(() => process.exit(0))
    .catch((err) => {
        console.log(err)
        process.exit(1)
    })
