import {
  SafeProvider,
  SafeAccountConfig,
  SafeDeploymentConfig,
  predictSafeAddress
} from '@safe-global/protocol-kit'
import { SafeVersion } from '@safe-global/safe-core-sdk-types'

import * as dotenv from 'dotenv'

dotenv.config()

const RPC_URL = process.env.RPC_URL ?? 'https://sepolia.gateway.tenderly.co';
const OWNERS = process.env.OWNERS ?? '0x680cde08860141F9D223cE4E620B10Cd6741037E';
const TRESHOLD = process.env.TRESHOLD ?? '1';
const INITIAL_SALT_NONCE = process.env.INITIAL_SALT_NONCE ?? '0';
const SAFE_VERSION = process.env.SAFE_VERSION ?? '1.3.0';
const ITERATIONS = process.env.ITERATIONS ?? '1';

// This script can be used to generate a custom Safe address

const config: Config = {
  // REQUIRED PARAMETERS
  rpcUrl: RPC_URL,
  owners: OWNERS.split(','),
  // OPTIONAL PARAMETERS
  safeVersion: parseSafeVersion(SAFE_VERSION),
  threshold: parseInt(TRESHOLD),
  initialSaltNonce:  parseInt(INITIAL_SALT_NONCE),// initial saltNonce
  iterations: parseInt(ITERATIONS)
}

function parseSafeVersion(version: string): SafeVersion {
  return version as SafeVersion;
}

async function generateSafeAddresses() {
  let saltNonce = config.initialSaltNonce

  const safeAccountConfig: SafeAccountConfig = {
    owners: config.owners,
    threshold: config.threshold
  }

  const chainId = await safeProvider.getChainId()

  // infinite loop to search a valid Safe addresses
  for (let i=0; i<config.iterations; i++) {
    // we updete the Deployment config with the current saltNonce
    const safeDeploymentConfig: SafeDeploymentConfig = {
      saltNonce: saltNonce.toString(), // this change each iteraction
      safeVersion: config.safeVersion
    }

    // we predict the Safe address using the current saltNonce
    const predictedSafeAddress = await predictSafeAddress({
      safeProvider,
      chainId,
      safeAccountConfig,
      safeDeploymentConfig
    })

    console.log('SaltNonce: ', saltNonce, ' Safe Address: ', predictedSafeAddress)

    saltNonce++
  }
}

const safeProvider = new SafeProvider({
  provider: config.rpcUrl
})

const start = Date.now()

console.log('Config: ', config)

generateSafeAddresses()

interface Config {
  safeVersion: SafeVersion
  rpcUrl: string
  owners: string[]
  threshold: number
  initialSaltNonce: number
  iterations: number
}