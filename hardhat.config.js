require("@nomicfoundation/hardhat-toolbox")
require("hardhat-deploy")
require("hardhat-gas-reporter")
require("solidity-coverage")
require("@chainlink/env-enc").config()
require("@nomiclabs/hardhat-ethers")
require("./tasks/task")

/** @type import('hardhat/config').HardhatUserConfig */

const SEPOLIA_RPC_URL = process.env.SEPOLIA_RPC_URL || ""
const PRIVATE_KEY = process.env.PRIVATE_KEY || ""
const ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY || ""
const COINMARKETCAP_API_KEY = process.env.COINMARKETCAP_API_KEY || ""

// npx env-enc set

const date = Date.now()
console.info("当前时间:", date)
console.log("Hardhat Config Environment Variables:")

console.log(`SEPOLIA_RPC_URL: ${SEPOLIA_RPC_URL}`)

console.log(`PRIVATE_KEY: ${PRIVATE_KEY ? "****" + PRIVATE_KEY.slice(-4) : "Not Set"}`)
console.log(`ETHERSCAN_API_KEY: ${ETHERSCAN_API_KEY ? "****" + ETHERSCAN_API_KEY.slice(-4) : "Not Set"}`)

console.log(`COINMARKETCAP_API_KEY: ${COINMARKETCAP_API_KEY ? "****" + COINMARKETCAP_API_KEY.slice(-4) : "Not Set"}`)

/** @type import('hardhat/config').HardhatUserConfig */

const filePath = "./reports/" + date + "-gas-report.txt"
module.exports = {
    // "0.8.28",
    solidity: { compilers: [{ version: "0.8.28" }] },
    defaultNetwork: "hardhat",
    networks: {
        hardhat: {
            chainId: 1337,
        },
        sepolia: {
            url: SEPOLIA_RPC_URL,
            accounts: [PRIVATE_KEY],
            chainId: 11155111,
            blockConfirmations: 6,
            timeout: 100000000,
            // timeout默认 :40000ms
        },
        localhost: {
            url: "http://127.0.0.1:8545/",
            chainId: 1337,
        },
        hoodi: {
            url: "https://eth-hoodi.g.alchemy.com/v2/ZYL-7uUaIDhGhdhasgsTf",
            accounts: [PRIVATE_KEY],
            chainId: 560048,
            blockConfirmations: 6,
            timeout: 100000000,
        },
    },
    etherscan: {
        apiKey: ETHERSCAN_API_KEY,
    },

    gasReporter: {
        enabled: true,
        // enabled: false,
        currency: "USD",
        // outputFile: "gas-report.txt",
        outputFile: filePath,
        noColors: true,
        // coinmarketcap: COINMARKETCAP_API_KEY,
        gasPrice: 21,
        token: "ETH",
    },
    namedAccounts: {
        deployer: {
            default: 0,
        },
        user: {
            default: 1,
        },
    },
}
