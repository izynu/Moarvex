import { mkdir, mkdtemp, realpath, rm, symlink, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  AGENTS_HOME_DIR_NAME,
  DEFAULT_AGENTS_HOME_DISPLAY,
  DEFAULT_MOARVEX_HOME_DISPLAY,
  MOARVEX_HOME_DIR_NAME,
  agentsHomeDisplay,
  canonicalizeWatchPath,
  defaultAgentsHome,
  defaultDshHome,
  moaCachePath,
  moaHomeDisplay,
  moaHomePath,
  moaPath,
  expandHomePath,
  resolveAgentsHome,
  resolveDshHome,
} from '@moarvex/home-paths'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('moa path helpers', () => {
  it('owns the shared default MOA home directory name', () => {
    expect(MOARVEX_HOME_DIR_NAME).toBe('.moarvex')
    expect(DEFAULT_MOARVEX_HOME_DISPLAY).toBe('~/.moarvex')
    expect(defaultDshHome()).toBe(join(homedir(), '.moarvex'))
  })

  it('expands tilde paths without changing non-tilde paths', () => {
    expect(expandHomePath('~')).toBe(homedir())
    expect(expandHomePath('~/.moarvex')).toBe(join(homedir(), '.moarvex'))
    expect(expandHomePath('~\\.moarvex')).toBe(join(homedir(), '.moarvex'))
    expect(expandHomePath('/tmp/.moarvex')).toBe('/tmp/.moarvex')
    expect(expandHomePath('~other/.moarvex')).toBe('~other/.moarvex')
  })

  it('resolves explicit path before MOARVEX_HOME and the default', () => {
    const envHome = join(homedir(), 'env-moa')

    expect(resolveDshHome('/tmp/explicit-moa', { MOARVEX_HOME: '~/env-moa' })).toBe(resolve('/tmp/explicit-moa'))
    expect(resolveDshHome(undefined, { MOARVEX_HOME: '~/env-moa' })).toBe(envHome)
    expect(resolveDshHome(undefined, {})).toBe(defaultDshHome())
  })

  it('treats an empty or whitespace-only MOARVEX_HOME as unset', () => {
    expect(resolveDshHome(undefined, { MOARVEX_HOME: '' })).toBe(defaultDshHome())
    expect(resolveDshHome(undefined, { MOARVEX_HOME: '   ' })).toBe(defaultDshHome())
  })

  it('joins child segments onto the resolved MOARVEX_HOME', () => {
    vi.stubEnv('MOARVEX_HOME', '~/env-moa')
    expect(moaHomePath()).toBe(join(homedir(), 'env-moa'))
    expect(moaHomePath('storages', 'cache')).toBe(join(homedir(), 'env-moa', 'storages', 'cache'))
  })

  it('labels a resolved home by whether it is the default root', () => {
    expect(moaHomeDisplay(resolve(defaultDshHome()))).toBe('~/.moarvex')
    expect(moaHomeDisplay('/some/other/root')).toBe('$MOARVEX_HOME')
  })

  it('owns the shared default agents home directory name', () => {
    expect(AGENTS_HOME_DIR_NAME).toBe('.agents')
    expect(DEFAULT_AGENTS_HOME_DISPLAY).toBe('~/.agents')
    expect(defaultAgentsHome()).toBe(join(homedir(), '.agents'))
  })

  it('resolves an explicit agents home before MOARVEX_AGENTS_HOME and the default', () => {
    const envHome = join(homedir(), 'env-agents')

    expect(resolveAgentsHome('/tmp/explicit-agents', { MOARVEX_AGENTS_HOME: '~/env-agents' })).toBe(resolve('/tmp/explicit-agents'))
    expect(resolveAgentsHome(undefined, { MOARVEX_AGENTS_HOME: '~/env-agents' })).toBe(envHome)
    expect(resolveAgentsHome(undefined, {})).toBe(defaultAgentsHome())
  })

  it('treats an empty or whitespace-only MOARVEX_AGENTS_HOME as unset', () => {
    expect(resolveAgentsHome(undefined, { MOARVEX_AGENTS_HOME: '' })).toBe(defaultAgentsHome())
    expect(resolveAgentsHome(undefined, { MOARVEX_AGENTS_HOME: '   ' })).toBe(defaultAgentsHome())
  })

  it('labels a resolved agents home by whether it is the default root', () => {
    expect(agentsHomeDisplay(resolve(defaultAgentsHome()))).toBe('~/.agents')
    expect(agentsHomeDisplay('/some/other/root')).toBe('$MOARVEX_AGENTS_HOME')
  })

  it.each([
    [undefined, join(homedir(), '.moarvex')],
    ['', join(homedir(), '.moarvex')],
    ['   ', join(homedir(), '.moarvex')],
    ['~/env-moa', join(homedir(), 'env-moa')],
    ['./relative-moa', resolve('./relative-moa')],
  ] as const)('resolves cache paths with MOARVEX_HOME=%j', (home, expectedHome) => {
    vi.stubEnv('MOARVEX_HOME', home)
    try {
      expect(moaCachePath()).toBe(join(expectedHome, 'cache'))
      expect(moaCachePath('models', 'index.json')).toBe(join(expectedHome, 'cache', 'models', 'index.json'))
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('resolves configured cache homes before the environment', () => {
    vi.stubEnv('MOARVEX_HOME', '~/env-moa')
    try {
      expect(moaCachePath({ moaHome: '~/explicit-moa' })).toBe(join(homedir(), 'explicit-moa', 'cache'))
      expect(moaCachePath({ moaHome: './explicit-moa' }, 'attachments', 'request-images'))
        .toBe(resolve('./explicit-moa/cache/attachments/request-images'))
      expect(moaCachePath({}, 'attachments')).toBe(join(homedir(), 'env-moa', 'cache', 'attachments'))
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it.each([
    [undefined, join(homedir(), '.moarvex')],
    ['', join(homedir(), '.moarvex')],
    ['~/env-moa', join(homedir(), 'env-moa')],
    ['./relative-moa', resolve('./relative-moa')],
  ] as const)('resolves category paths with MOARVEX_HOME=%j', (home, expectedHome) => {
    vi.stubEnv('MOARVEX_HOME', home)
    for (const category of ['config', 'data', 'state', 'cache', 'backup'] as const) {
      expect(moaPath(category)).toBe(join(expectedHome, category))
      expect(moaPath(category, 'owner', 'file.json')).toBe(join(expectedHome, category, 'owner', 'file.json'))
    }
  })

  it('resolves a configured category home before the environment', () => {
    vi.stubEnv('MOARVEX_HOME', '~/env-moa')
    expect(moaPath({ category: 'state', moaHome: '~/explicit-moa' }, 'logs')).toBe(join(homedir(), 'explicit-moa', 'state', 'logs'))
    expect(moaPath({ category: 'data', moaHome: undefined })).toBe(join(homedir(), 'env-moa', 'data'))
  })

  it('canonicalizes a watcher ancestor while preserving a missing suffix', async () => {
    const root = await mkdtemp(join(tmpdir(), 'moa-watch-path-'))
    const target = join(root, 'target')
    const alias = join(root, 'alias')
    try {
      await mkdir(target)
      await symlink(target, alias, process.platform === 'win32' ? 'junction' : 'dir')
      await expect(canonicalizeWatchPath(alias)).resolves.toBe(await realpath(target))
      await expect(canonicalizeWatchPath(join(alias, 'later', 'config.yml'))).resolves.toBe(
        join(await realpath(target), 'later', 'config.yml'),
      )
      const file = join(root, 'file')
      await writeFile(file, 'not a directory')
      await expect(canonicalizeWatchPath(join(file, 'child'))).rejects.toMatchObject({ code: 'ENOTDIR' })
    } finally {
      await rm(root, { recursive: true, force: true })
    }
  })
})
