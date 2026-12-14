import { statSync } from 'node:fs'
import { homedir } from 'node:os'
import { isAbsolute, join } from 'node:path'
import Schema from '@deepseek-ai/schemastery'
import { installCua } from '@deepseek-ai/dsh-cua'
import { CuaConfigFields } from '@deepseek-ai/dsh-cua/config'
import { DesktopCatalog } from './desktop.js'
import { linuxGuidance } from './guidance.js'
import { createLinuxChannel, LINUX_METHODS } from './native-bridge.js'

export const name = 'dsh-cua-linux'
export const inject = ['computerUse', 'tools', 'systemPrompt', 'subprocess', 'agents']

export const Config = Schema.object({
  ...CuaConfigFields,
  blockSystemInput: Schema.boolean().default(false),
  timeoutMs: CuaConfigFields.timeoutMs.default(60_000),
  connectTimeoutMs: CuaConfigFields.connectTimeoutMs.default(15_000),
  screenshotTimeoutMs: CuaConfigFields.screenshotTimeoutMs.default(30_000),
  axTimeoutMs: CuaConfigFields.axTimeoutMs.default(30_000),
  graceMs: CuaConfigFields.graceMs.default(5_000),
})

function executableFile(path) {
  try {
    const stat = statSync(path)
    return stat.isFile()
  } catch {
    return false
  }
}

function resolveBinary(command) {
  if (typeof command !== 'string' || command.length === 0) return undefined
  if (isAbsolute(command)) return executableFile(command) ? command : undefined
  if (command.includes('/')) return undefined
  for (const directory of (process.env.PATH ?? '').split(':')) {
    if (!directory) continue
    const candidate = join(directory, command)
    if (executableFile(candidate)) return candidate
  }
  return undefined
}

export function findComputerUseLinux(configured) {
  if (configured !== undefined) {
    if (!isAbsolute(configured)) throw new Error('helperPath must be an absolute path to the computer-use-linux executable')
    if (!executableFile(configured)) throw new Error(`computer-use-linux executable was not found at ${configured}`)
    return configured
  }
  const fromEnvironment = process.env.DSH_COMPUTER_USE_LINUX_BIN
  if (fromEnvironment) {
    const resolved = resolveBinary(fromEnvironment)
    if (!resolved) throw new Error('DSH_COMPUTER_USE_LINUX_BIN does not name an executable file')
    return resolved
  }
  const fromPath = resolveBinary('computer-use-linux')
  if (fromPath) return fromPath
  const home = process.env.HOME || homedir()
  for (const candidate of [
    join(home, '.local/share/mise/shims/computer-use-linux'),
    join(home, '.local/bin/computer-use-linux'),
    '/usr/local/bin/computer-use-linux',
    '/usr/bin/computer-use-linux',
  ]) {
    if (executableFile(candidate)) return candidate
  }
  throw new Error('computer-use-linux was not found. Install it and make it available on PATH, or set helperPath to its absolute executable path.')
}

export async function apply(ctx, config) {
  const binary = findComputerUseLinux(config.helperPath)
  const catalog = new DesktopCatalog()
  const capabilities = {
    platform: 'linux',
    systemInput: true,
    methods: [...LINUX_METHODS],
    appLevelAccessibility: true,
    keyboard: ['app', 'window'],
    browser: false,
    coordinateSpace: 'screenshot-pixels',
  }
  installCua(ctx, config, {
    helperPath: binary,
    createChannel: (owner, native) => createLinuxChannel(owner, native, binary, catalog),
    getGuidance: (kind, systemInput) => linuxGuidance(kind, systemInput),
    capabilities,
    acceptsPidSelector: true,
    permissionParameters: (_method, permission) => ({ permission }),
  })
}
