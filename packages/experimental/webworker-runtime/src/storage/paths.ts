/**
 * Virtual root of the worker host's in-memory filesystem. Kept
 * in one module so the process shim, the path/os shims, and the VFS image
 * collector cannot drift apart.
 */

/** Virtual filesystem root; `process.cwd()` and every absolute path start here. */
export const MOARVEX_ROOT = '/moa'

/** `$MOARVEX_HOME`: durable-state directory inside the image. */
export const MOARVEX_HOME = `${MOARVEX_ROOT}/home`

/** Flat, symlink-free package tree resolved by the worker module loader. */
export const MOARVEX_NODE_MODULES = `${MOARVEX_ROOT}/node_modules`

/** Image configuration directory: the VFS manifest and the shipped agent presets. */
export const MOARVEX_CONFIG = `${MOARVEX_ROOT}/config`

/** Default (empty) workspace directory. */
export const MOARVEX_WORKSPACE = `${MOARVEX_ROOT}/workspace`

/** Temporary directory reported by `os.tmpdir()`. */
export const MOARVEX_TMP = `${MOARVEX_ROOT}/tmp`
