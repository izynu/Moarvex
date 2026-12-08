/** Which native Computer Use providers the Host has enabled, as its plugin inventory reports them. */
import type { Context } from '@moarvex/cordis'
import type {} from '@moarvex/api-remotes/client'
import type {} from '@moarvex/client-ui-plugin-manager/client'
import type { RemoteResult } from '@moarvex/typert-protocol'
import type { CuaKeyPlatform } from './actions/key-notation.ts'

/** Operating system each native provider package controls. */
const PROVIDER_PLATFORMS: ReadonlyMap<string, CuaKeyPlatform> = new Map([
  ['@moarvex/cua-macos', 'macos'],
  ['@moarvex/cua-windows', 'windows'],
])

/**
 * Read the operating systems of the enabled native providers.
 * @param inventory Host plugin inventory Remote.
 * @returns One operating system per enabled native provider in inventory order, or the failed read.
 */
export async function readNativePlatforms(inventory: Context['remote']['pluginInventory']): Promise<RemoteResult<CuaKeyPlatform[]>> {
  const result = await inventory.list()
  if (!result.ok) return result
  const platforms = result.value.entries.flatMap((entry) => {
    const platform = entry.enabled ? PROVIDER_PLATFORMS.get(entry.moduleName) : undefined
    return platform === undefined ? [] : [platform]
  })
  return { ok: true, value: platforms }
}
