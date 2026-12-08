/** Filesystem ownership for the Electron-managed desktop installation. */

import { join } from 'node:path'
import { resolveDshHome } from '@moarvex/home-paths'

/** Stable desktop installation paths under the shared Harness home. */
export interface DesktopPaths {
  readonly profile: string
  readonly lock: string
}

/**
 * Resolve every Electron-owned path without changing the shared data roots.
 * @param moaHome - Harness home shared with npm-installed moa.
 * @returns immutable desktop path set.
 */
export function resolveDesktopPaths(moaHome: string = resolveDshHome()): DesktopPaths {
  return {
    profile: join(moaHome, 'profiles', 'desktop'),
    lock: join(moaHome, 'profiles', 'desktop', 'lock'),
  }
}
