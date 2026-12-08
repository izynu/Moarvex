/** Evaluate plugin moa requirements (`engines.moa`, else moa peers) without importing plugin code. */

import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import semver from 'semver'

/** The product package whose version a plugin peer may require. */
const MOA_PACKAGE = '@moarvex/moa'

/** Package scope the product publishes under; vendored packages share it but keep their own version lines. */
const MOA_SCOPE = '@moarvex/'

/** Ranges pnpm rewrites to the installed version of the package they name. */
const WORKSPACE_RANGES = ['workspace:^', 'workspace:~', 'workspace:*']

/** Unmet moa requirements and the exact plugin/runtime exemption decision. */
export interface PluginCompatibility {
  name: string
  version: string
  runtimeVersion: string
  /** Only requirements the running moa version does not satisfy: `engines.moa`, or moa peer package names. */
  requirements: Record<string, string>
  exempted: boolean
}

function objectOf(value: unknown, field: string): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error(`${field} must be an object`)
  }
  return value as Record<string, unknown>
}

function runtimeVersionOf(value: unknown): string {
  if (typeof value !== 'string' || semver.valid(value) === null) {
    throw new Error(`Invalid moa runtime version: ${JSON.stringify(value)}; expected a semantic version`)
  }
  return value
}

function identityField(manifest: Record<string, unknown>, field: 'name' | 'version'): string {
  const value = Object.hasOwn(manifest, field) ? manifest[field] : undefined
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Plugin manifest ${field} must be a non-empty string when moa requirements are unmet`)
  }
  return value
}

/**
 * Read this app-boot package's version in both source and bundled installations.
 * @returns the validated runtime semantic version, preserving its exact spelling.
 * @throws if package.json cannot be read or its version is missing or invalid.
 */
export function getDshRuntimeVersion(): string {
  // The executable's virtual filesystem intercepts string paths, not URL arguments.
  const filename = fileURLToPath(new URL('../package.json', import.meta.url))
  const manifest = objectOf(JSON.parse(fs.readFileSync(filename, 'utf8')), 'app-boot package.json')
  return runtimeVersionOf(Object.hasOwn(manifest, 'version') ? manifest.version : undefined)
}

function satisfies(runtimeVersion: string, range: string): boolean {
  return range.trim() !== '' && semver.satisfies(runtimeVersion, range, { includePrerelease: true })
}

function unmetRequirements(
  fields: Record<string, unknown>,
  runtimeVersion: string,
  installedVersionOf: (name: string) => string | undefined = () => undefined,
): Record<string, string> {
  const engines = Object.hasOwn(fields, 'engines') ? objectOf(fields.engines, 'Plugin manifest engines') : {}
  if (Object.hasOwn(engines, 'moa')) {
    const range = engines.moa
    if (typeof range !== 'string') throw new Error('Plugin manifest engines.moa must be a string')
    return satisfies(runtimeVersion, range) ? {} : { 'engines.moa': range }
  }
  if (!Object.hasOwn(fields, 'peerDependencies')) return {}
  const dependencies = objectOf(fields.peerDependencies, 'Plugin manifest peerDependencies')
  const unmet: Record<string, string> = {}
  for (const [name, range] of Object.entries(dependencies)) {
    if (typeof range !== 'string') {
      throw new Error(`Plugin manifest peerDependencies[${JSON.stringify(name)}] must be a string`)
    }
    if (name !== MOA_PACKAGE && !name.startsWith(MOA_SCOPE)) continue
    // The product's own package is the running runtime, so a workspace range or an ordinary range both resolve to it.
    // Every other scoped name is read against the version installed for it: the scope holds vendored packages that
    // keep their own version lines, and pnpm writes their ranges into the packed manifest as ordinary semver
    // (`~4.2.0-alpha.3`) rather than leaving the `workspace:` protocol in place, so a `workspace:` form that survives
    // into a manifest is accepted for whatever version the installation resolved. Outside an installation nothing
    // resolved, so only the product package can be answered and any other scoped name is unmet.
    const installed = name === MOA_PACKAGE ? undefined : installedVersionOf(name)
    const met = name === MOA_PACKAGE
      ? WORKSPACE_RANGES.includes(range) || satisfies(runtimeVersion, range)
      : installed !== undefined && (WORKSPACE_RANGES.includes(range) || satisfies(installed, range))
    if (!met) unmet[name] = range
  }
  return unmet
}

/**
 * Check the plugin's moa requirements against the runtime. An own `engines.moa` range decides alone and
 * peerDependencies are ignored; otherwise every @moarvex/moa or @moarvex/* peer must match.
 * Prereleases participate in ranges. For peers only, workspace:^, workspace:~, and workspace:* name the version
 * the installation resolved for that package, which is the running runtime for the product's own packages and a
 * separate line for vendored ones; other empty or invalid ranges, including any workspace: `engines.moa`, are unmet.
 * @param manifest - parsed plugin package.json; inherited fields are ignored.
 * @param exemptions - exact plugin name@version keys mapped to exact runtime versions.
 * @param runtimeVersion - running moa version, defaulting to this app-boot package.
 * @param installedVersionOf - resolves the version installed for a peer package name; absent without an installation.
 * @returns unmet requirements and exemption status, or undefined when every requirement is met.
 * @throws for malformed manifest engines or peer fields, invalid runtime versions, or missing identity on a mismatch.
 */
export function evaluatePluginCompatibility(
  manifest: object,
  exemptions: Readonly<Record<string, readonly string[]>> = {},
  runtimeVersion = getDshRuntimeVersion(),
  installedVersionOf?: (name: string) => string | undefined,
): PluginCompatibility | undefined {
  runtimeVersionOf(runtimeVersion)
  const fields = objectOf(manifest, 'Plugin manifest')
  const requirements = unmetRequirements(fields, runtimeVersion, installedVersionOf)
  if (Object.keys(requirements).length === 0) return undefined
  const name = identityField(fields, 'name')
  const version = identityField(fields, 'version')
  const key = `${name}@${version}`
  const exemptedVersions = Object.hasOwn(exemptions, key) ? exemptions[key] : undefined
  const exempted = exemptedVersions?.includes(runtimeVersion) === true
  return { name, version, runtimeVersion, requirements, exempted }
}

/**
 * Describe unmet requirements, their risk, and the exact-version remedy.
 * Surfaces with their own grant mechanism or locale render the structured result themselves.
 * @param issue - incompatible plugin/runtime result, including exempted mismatches.
 * @returns an English diagnostic for logs and stderr.
 */
export function pluginCompatibilityWarning(issue: PluginCompatibility): string {
  const key = `${issue.name}@${issue.version}`
  return `Plugin ${key} is incompatible with moa ${issue.runtimeVersion}: requirements ${JSON.stringify(issue.requirements)}. `
    + 'Running it may cause crashes or data loss. '
    + 'Update the plugin or install a plugin version compatible with this moa runtime. '
    + `To accept this risk explicitly, grant the exact-version exemption for ${key} on moa ${issue.runtimeVersion} with \`moa plugin allow-version\` or the plugin manager, then retry the installation or restart moa. `
    + `Exact-version exemption: ${issue.exempted ? 'active' : 'not active'}.`
}
