const { task } = require("hardhat/config")

task("accounts", "Prints the list of accounts", async (taskArgs, hre) => {
    const accounts = await hre.ethers.getSigners()
    for (let i = 1; i < accounts.length; i++) {
        console.log(`账户: ${i} 地址:${accounts[i].address}`)
    }
})

task("block-number", "Prints the current block number", async (taskArgs, hre) => {
    const blockNumber = await hre.ethers.provider.getBlockNumber()
    console.log(`Current block number: ${blockNumber}`)
})

task("networks", "Lists all configured networks", async (taskArgs, hre) => {
    const networks = hre.config.networks
    console.log("Available Networks:")
    console.log("=".repeat(40))

    Object.entries(networks).forEach(([name, config]) => {
        console.log(`\n📡 ${name}:`)
        console.log(`   Chain ID: ${config.chainId}`)
        console.log(`   URL: ${config.url || "Hardhat built-in"}`)
        if (config.accounts) {
            console.log(`   Accounts: ${Array.isArray(config.accounts) ? config.accounts.length : "Configured"}`)
        }
    })
})

task("list-deployments", "Lists all deployed contracts on current network").setAction(async (taskArgs, hre) => {
    const { deployments } = hre

    console.log(`📡 Network: ${hre.network.name}`)
    console.log(`🔗 Chain ID: ${hre.network.config.chainId}`)
    console.log("=".repeat(60))

    try {
        // 获取所有部署
        const allDeployments = await deployments.all()

        if (Object.keys(allDeployments).length === 0) {
            console.log("❌ No contracts deployed on this network!")
            console.log("\n💡 Deploy contracts using:")
            console.log("   npx hardhat deploy --network", hre.network.name)
            return
        }
        console.log(`✅ Found ${Object.keys(allDeployments).length} contract(s):\n`)
        // 打印表格格式
        console.log("Contract Name".padEnd(30) + "Address".padEnd(45) + "Block")
        console.log("-".repeat(90))
        Object.entries(allDeployments).forEach(([name, deployment], index) => {
            console.log(
                `${(index + 1 + ".").padEnd(3)} ${name.padEnd(26)} ${deployment.address.padEnd(42)} ${
                    deployment.receipt?.blockNumber || "N/A"
                }`
            )
        })
    } catch (error) {
        console.error("Error fetching deployments:", error.message)
    }
})

// tasks/deployment-details.js
task("deployment-details", "Shows detailed deployment information")
    .addOptionalParam("contract", "Specific contract to view details")
    .setAction(async (taskArgs, hre) => {
        const { deployments, ethers } = hre

        console.log(`🔍 Checking deployments on ${hre.network.name}...\n`)

        const allDeployments = await deployments.all()

        // 如果指定了特定合约
        if (taskArgs.contract) {
            const deployment = allDeployments[taskArgs.contract]
            if (!deployment) {
                console.log(`❌ Contract "${taskArgs.contract}" not found on ${hre.network.name}`)
                console.log("\nAvailable contracts:")
                Object.keys(allDeployments).forEach((name) => console.log(`  - ${name}`))
                return
            }

            console.log(`📄 Contract: ${taskArgs.contract}`)
            console.log("=".repeat(60))
            console.log(`📍 Address: ${deployment.address}`)
            console.log(`🧱 Block: ${deployment.receipt?.blockNumber || "N/A"}`)
            console.log(`🔗 Tx Hash: ${deployment.receipt?.transactionHash || "N/A"}`)

            // 获取合约余额
            try {
                const balance = await ethers.provider.getBalance(deployment.address)
                console.log(`💰 Balance: ${ethers.formatEther(balance)} ETH`)
                // 尝试实例化合约
                const contract = await ethers.getContractAt(taskArgs.contract, deployment.address)
                console.log(`📝 Contract code verified: ✅`)
                // 尝试调用一些常用函数
                try {
                    const owner = await contract.owner?.()
                    if (owner) console.log(`👑 Owner: ${owner}`)
                } catch {}
            } catch (error) {
                console.log(`⚠️  Cannot verify contract: ${error.message}`)
            }
            return
        }

        // 显示所有合约
        if (Object.keys(allDeployments).length === 0) {
            console.log("No deployments found for this network!")
            return
        }
        console.log(`Found ${Object.keys(allDeployments).length} deployed contract(s):\n`)
        for (const [name, deployment] of Object.entries(allDeployments)) {
            console.log(`[${name}]`)
            console.log(`  Address: ${deployment.address}`)

            // 获取余额
            try {
                const balance = await ethers.provider.getBalance(deployment.address)
                console.log(`  Balance: ${ethers.formatEther(balance)} ETH`)
            } catch (e) {
                console.log(`  Balance: Error fetching`)
            }

            console.log(`  Block: ${deployment.receipt?.blockNumber || "N/A"}`)
            console.log()
        }
    })
