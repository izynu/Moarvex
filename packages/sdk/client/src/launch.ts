/**
 * Resolve the public SDK launch configuration to one moa subprocess.
 * @module @moarvex/sdk-client/launch
 */

import { existsSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { HarnessClientOptions } from './types.ts'

/** Default bound for a profile to answer the SDK initialize handshake. */
export const DEFAULT_INITIALIZE_TIMEOUT_MS = 10_000

/** Internal generic process launch used by the transport and fake-runtime tests. */
export interface RuntimeProcessOptions {
  command: string
  args: string[]
  cwd?: string
  /** Materialize the complete child environment when the client starts its subprocess. */
  environment: () => NodeJS.ProcessEnv
  description: string
  initializeTimeoutMs: number
  requestTimeoutMs?: number
  shutdownTimeoutMs?: number
  disposeEofGraceMs?: number
  disposeGraceMs?: number
}

/** Node argv plus internal profile patches required by one resolved moa entry. */
export interface MoaNodeLaunch {
  /** Arguments before the profile selector. */
  nodeArgs: string[]
  /** Internal patches applied below caller-supplied patches. */
  patches: string[]
  /** Environment values required by the resolved entry mode. */
  environment: NodeJS.ProcessEnv
}

interface PackageManifest {
  version?: unknown
  bin?: unknown
}

/** Read a package manifest from one resolved package.json URL. */
function manifest(url: string): PackageManifest {
  return JSON.parse(readFileSync(fileURLToPath(url), 'utf8')) as PackageManifest
}

/**
 * Resolve and version-check a moa executable from package manifests.
 * @param moaManifestUrl - resolved URL of the moa package manifest.
 * @param clientManifestUrl - resolved URL of the SDK client manifest.
 * @returns the absolute moa executable path.
 */
export function resolveDshBinFromManifests(moaManifestUrl: string, clientManifestUrl: string): string {
  const moaManifest = manifest(moaManifestUrl)
  const clientManifest = manifest(clientManifestUrl)
  if (typeof moaManifest.version !== 'string' || moaManifest.version !== clientManifest.version) {
    throw new Error(`moa SDK client ${String(clientManifest.version)} requires the same moa version, got ${String(moaManifest.version)}`)
  }
  const bin = typeof moaManifest.bin === 'object' && moaManifest.bin !== null
    ? (moaManifest.bin as Record<string, unknown>).moa
    : moaManifest.bin
  if (typeof bin !== 'string' || bin === '') throw new Error('@moarvex/moa declares no moa executable')
  return resolve(dirname(fileURLToPath(moaManifestUrl)), bin)
}

/**
 * Resolve and version-check the built moa executable installed with this SDK.
 * @returns the absolute built executable path, whether or not it exists in a source checkout.
 */
export function installedDshBin(): string {
  return resolveDshBinFromManifests(
    import.meta.resolve('@moarvex/moa/package.json'),
    new URL('../package.json', import.meta.url).href,
  )
}

/**
 * Resolve the Node launch for one same-version moa package.
 * @param moaManifestUrl - resolved URL of the moa package manifest.
 * @param clientManifestUrl - resolved URL of the SDK client manifest.
 * @param sourceLoaderUrl - optional absolute tsx loader URL for deterministic tests.
 * @returns built output, or the source entry plus its compatibility patch and tsx environment.
 */
export function resolveDshNodeLaunchFromManifests(
  moaManifestUrl: string,
  clientManifestUrl: string,
  sourceLoaderUrl?: string,
): MoaNodeLaunch {
  const bin = resolveDshBinFromManifests(moaManifestUrl, clientManifestUrl)
  if (existsSync(bin)) return { nodeArgs: [bin], patches: [], environment: {} }

  const packageDir = dirname(fileURLToPath(moaManifestUrl))
  const sourceBin = resolve(packageDir, 'src/bin.ts')
  const sourcePatch = resolve(packageDir, 'src/sdk-source.cordis.patch.yml')
  const sourceTsconfig = resolve(packageDir, 'tsconfig.json')
  if (!existsSync(sourceBin) || !existsSync(sourcePatch) || !existsSync(sourceTsconfig)) {
    throw new Error(
      `@moarvex/moa is missing its built executable ${bin} and complete source launch files ${sourceBin}, ${sourcePatch}, ${sourceTsconfig}`,
    )
  }
  const loader = sourceLoaderUrl ?? import.meta.resolve('tsx/esm')
  return {
    nodeArgs: ['--import', loader, sourceBin],
    patches: [sourcePatch],
    environment: { TSX_TSCONFIG_PATH: sourceTsconfig },
  }
}

/**
 * Resolve the installed moa package to a built or source Node launch.
 * @returns the launch descriptor for the current checkout or installed package.
 */
function installedDshNodeLaunch(): MoaNodeLaunch {
  return resolveDshNodeLaunchFromManifests(
    import.meta.resolve('@moarvex/moa/package.json'),
    new URL('../package.json', import.meta.url).href,
  )
}

/**
 * Resolve caller-relative filesystem inputs and construct canonical moa argv.
 * @param options - public SDK launch options.
 * @param callerCwd - parent-process directory used for lexical resolution.
 * @returns one generic subprocess spec for the JSON-RPC transport.
 */
export function resolveDshLaunch(
  options: HarnessClientOptions = {},
  callerCwd: string = process.cwd(),
): RuntimeProcessOptions {
  const profile = options.profile ?? 'sdk'
  const moaLaunch = options.moaBin === undefined
    ? installedDshNodeLaunch()
    : { nodeArgs: [resolve(callerCwd, options.moaBin)], patches: [], environment: {} }
  const patches = [
    ...moaLaunch.patches,
    ...(options.patches ?? []).map(path => resolve(callerCwd, path)),
  ]
  const moaHome = options.moaHome === undefined ? undefined : resolve(callerCwd, options.moaHome)
  return {
    command: process.execPath,
    args: [...moaLaunch.nodeArgs, '--profile', profile, ...patches.flatMap(path => ['--patch', path])],
    ...options.processCwd === undefined ? {} : { cwd: resolve(callerCwd, options.processCwd) },
    environment: () => ({
      ...(options.env ?? process.env),
      ...moaLaunch.environment,
      ...moaHome === undefined ? {} : { MOARVEX_HOME: moaHome },
    }),
    description: `moa profile ${JSON.stringify(profile)}`,
    initializeTimeoutMs: options.initializeTimeoutMs ?? DEFAULT_INITIALIZE_TIMEOUT_MS,
    ...options.requestTimeoutMs === undefined ? {} : { requestTimeoutMs: options.requestTimeoutMs },
    ...options.shutdownTimeoutMs === undefined ? {} : { shutdownTimeoutMs: options.shutdownTimeoutMs },
    ...options.disposeEofGraceMs === undefined ? {} : { disposeEofGraceMs: options.disposeEofGraceMs },
    ...options.disposeGraceMs === undefined ? {} : { disposeGraceMs: options.disposeGraceMs },
  }
}
