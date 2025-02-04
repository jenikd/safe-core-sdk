import { SafeAccountConfig, SafeFactory } from '@safe-global/protocol-kit'
import { SafeVersion } from '@safe-global/safe-core-sdk-types'

import * as dotenv from 'dotenv'

dotenv.config()

const RPC_URL = process.env.RPC_URL ?? 'https://sepolia.gateway.tenderly.co';
const DEPLOYER_PK = process.env.DEPLOYER_PK ?? '';
const OWNERS = process.env.OWNERS ?? '0x680cde08860141F9D223cE4E620B10Cd6741037E';
const TRESHOLD = process.env.TRESHOLD ?? '1';
const INITIAL_SALT_NONCE = process.env.INITIAL_SALT_NONCE ?? '0';
const SAFE_VERSION = process.env.SAFE_VERSION ?? '1.3.0';
const ITERATIONS = process.env.ITERATIONS ?? '1';

interface Config {
  RPC_URL: string
  DEPLOYER_ADDRESS_PRIVATE_KEY: string
  DEPLOY_SAFE: {
    OWNERS: string[]
    THRESHOLD: number
    SALT_NONCE: string
    SAFE_VERSION: string
  }
  iterations: number
}

const config: Config = {
  RPC_URL: RPC_URL,
  DEPLOYER_ADDRESS_PRIVATE_KEY: DEPLOYER_PK,
  DEPLOY_SAFE: {
    OWNERS: OWNERS.split(','),
    THRESHOLD: parseInt(TRESHOLD), // <SAFE_THRESHOLD>
    SALT_NONCE: INITIAL_SALT_NONCE,
    SAFE_VERSION: parseSafeVersion(SAFE_VERSION)
  },
  iterations: parseInt(ITERATIONS)
}


function parseSafeVersion(version: string): SafeVersion {
  return version as SafeVersion;
}

function getSaltNonce(nonce: string, iteraction: number): string {
  return (parseInt(nonce) + iteraction).toString()
}

async function main() {
  const safeVersion = config.DEPLOY_SAFE.SAFE_VERSION as SafeVersion

  console.log('safe config: ', config.DEPLOY_SAFE)

  for (let iteraction = 0; iteraction < config.iterations; iteraction++) {
    
    const saltNonce = getSaltNonce(config.DEPLOY_SAFE.SALT_NONCE, iteraction)
  
    // Create SafeFactory instance
    const safeFactory = await SafeFactory.init({
      provider: config.RPC_URL,
      signer: config.DEPLOYER_ADDRESS_PRIVATE_KEY,
      safeVersion
    })

    // Config of the deployed Safe
    const safeAccountConfig: SafeAccountConfig = {
      owners: config.DEPLOY_SAFE.OWNERS,
      threshold: config.DEPLOY_SAFE.THRESHOLD
    }

    // Predict deployed address
    const predictedDeploySafeAddress = await safeFactory.predictSafeAddress(
      safeAccountConfig,
      saltNonce
    )

    console.log('Predicted deployed Safe address:', predictedDeploySafeAddress)

    function callback(txHash: string) {
      console.log('Transaction hash:', txHash)
    }

    // Deploy Safe
    const safe = await safeFactory.deploySafe({
      safeAccountConfig,
      saltNonce,
      callback
    })

    console.log('Deployed Safe:', await safe.getAddress())

    console.log('---------------------------------------------------')
  }
}

main()
