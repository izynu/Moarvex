/** Plugin moa requirement checks prefer engines.moa, retain exact mismatches, and never inherit exemption entries. */

import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import semver from 'semver'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { evaluatePluginCompatibility, getDshRuntimeVersion, pluginCompatibilityWarning } from '../src/plugin-compatibility.ts'

const runtime = '0.1.7-alpha.1'
const identity = { name: '@example/plugin', version: '2.0.0' }
const incompatible = { ...identity, peerDependencies: { '@moarvex/moa': '^0.2.0' } }

function check(peerDependencies: object) {
  return evaluatePluginCompatibility({ ...identity, peerDependencies }, {}, runtime)
}

afterEach(() => vi.restoreAllMocks())

describe('moa runtime version', () => {
  it('reads the exact version with a string path accepted by executable virtual filesystems', () => {
    const { version: expected } = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }
    const read = vi.spyOn(fs, 'readFileSync')
    expect(getDshRuntimeVersion()).toBe(expected)
    expect(semver.valid(expected)).not.toBeNull()
    expect(read).toHaveBeenCalledWith(fileURLToPath(new URL('../package.json', import.meta.url)), 'utf8')
  })

  it.each([{}, { version: null }, { version: 1 }, { version: '' }, { version: 'not-semver' }])(
    'rejects an invalid or absent package version: %j', (manifest) => {
      vi.spyOn(fs, 'readFileSync').mockReturnValueOnce(JSON.stringify(manifest))
      expect(() => getDshRuntimeVersion()).toThrow('Invalid moa runtime version')
    },
  )

  it.each(['null', '[]', '1', '"text"'])('rejects non-object package JSON: %s', (contents) => {
    vi.spyOn(fs, 'readFileSync').mockReturnValueOnce(contents)
    expect(() => getDshRuntimeVersion()).toThrow('app-boot package.json must be an object')
  })

  it('propagates malformed JSON and read failures', () => {
    const read = vi.spyOn(fs, 'readFileSync').mockReturnValueOnce('{')
    expect(() => getDshRuntimeVersion()).toThrow(SyntaxError)
    read.mockImplementationOnce(() => { throw new Error('manifest unavailable') })
    expect(() => getDshRuntimeVersion()).toThrow('manifest unavailable')
  })
})

describe('plugin compatibility', () => {
  it('defaults to the installed runtime and needs no identity without mismatches', () => {
    expect(evaluatePluginCompatibility({})).toBeUndefined()
    expect(evaluatePluginCompatibility({ peerDependencies: { '@moarvex/moa': getDshRuntimeVersion() } })).toBeUndefined()
    expect(check({})).toBeUndefined()
  })

  it.each(['*', '^0.1.0', '~0.1.0', '>=0.1.0 <0.2.0', '0.1.x', '0.1.0 - 0.1.9', '^0.2.0 || ^0.1.0', runtime])(
    'includes prereleases in supported semver range %s', (range) => {
      // The product package is read against the runtime; every other scoped name against what is installed for it.
      expect(check({ '@moarvex/moa': range })).toBeUndefined()
      expect(evaluatePluginCompatibility({ ...identity, peerDependencies: { '@moarvex/moa': range, '@moarvex/session': range } },
        {}, runtime, () => runtime)).toBeUndefined()
    },
  )

  it.each(['workspace:^', 'workspace:~', 'workspace:*'])('resolves %s against the installation', (range) => {
    // The runtime answers for the product package itself, and the installation answers for any other scoped peer.
    expect(check({ '@moarvex/moa': range })).toBeUndefined()
    expect(evaluatePluginCompatibility({ ...identity, peerDependencies: { '@moarvex/session': range } }, {}, runtime,
      () => runtime)).toBeUndefined()
  })

  it('checks the intersection of moa requirements and returns only mismatches', () => {
    // Without an installation nothing answers for another scoped package, so each scoped peer is unmet.
    expect(check({
      '@moarvex/moa': '^0.1.0',
      '@moarvex/session': '>=0.2.0',
      '@moarvex/tools': '<0.1.0',
      '@moarvex/cordis': '^99.0.0',
    })).toEqual({
      ...identity,
      runtimeVersion: runtime,
      requirements: { '@moarvex/session': '>=0.2.0', '@moarvex/tools': '<0.1.0', '@moarvex/cordis': '^99.0.0' },
      exempted: false,
    })
    // With an installation, only the versions it actually holds decide.
    expect(evaluatePluginCompatibility({
      ...identity,
      peerDependencies: { '@moarvex/moa': '^0.1.0', '@moarvex/session': '>=0.2.0', '@moarvex/tools': '<0.1.0' },
    }, {}, runtime, name => ({ '@moarvex/session': '0.2.1-alpha.1', '@moarvex/tools': '0.1.0' })[name])).toEqual({
      ...identity,
      runtimeVersion: runtime,
      requirements: { '@moarvex/tools': '<0.1.0' },
      exempted: false,
    })
  })

  it.each(['^0.2.0', '>=0.1.7', 'broken', '', ' ', 'workspace:>=0.2.0', 'file:../moa', 'npm:moa@*'])(
    'fails closed for an incompatible or malformed range %j', (range) => {
      expect(check({ '@moarvex/moa': range })?.requirements).toEqual({ '@moarvex/moa': range })
    },
  )

  it('ignores other scopes and dependency fields, and checks scoped peers outside the product scope', () => {
    // `@deepseek-ai/*` names stay as upstream third-party packages such as the LibreOffice kit, so they are not
    // this product's requirements; neither are dependency fields other than peerDependencies.
    expect(check({
      '@deepseek-ai/libreoffice-kit': 'broken',
      '@other/moa': '^99', moa: '^99',
      constructor: '^99', hasOwnProperty: '^99', ['__proto__']: '^99',
    })).toBeUndefined()
    expect(evaluatePluginCompatibility({ dependencies: { '@moarvex/moa': '^99' } }, {}, runtime)).toBeUndefined()
  })

  it('reads a vendored peer range against the version installed for it', () => {
    // A packed manifest carries the rewritten range, such as the `~4.2.0-alpha.3` a workspace protocol became.
    const installed = (name: string): string | undefined => name === '@moarvex/cordis' ? '4.2.0-alpha.3' : undefined
    expect(evaluatePluginCompatibility({ ...identity, peerDependencies: { '@moarvex/cordis': '~4.2.0-alpha.3' } },
      {}, runtime, installed)).toBeUndefined()
    expect(evaluatePluginCompatibility({ ...identity, peerDependencies: { '@moarvex/cordis': 'workspace:~' } },
      {}, runtime, installed)).toBeUndefined()
    // The same range against another version, or outside an installation, stays unmet.
    expect(evaluatePluginCompatibility({ ...identity, peerDependencies: { '@moarvex/cordis': '~5.0.0' } },
      {}, runtime, installed)?.requirements).toEqual({ '@moarvex/cordis': '~5.0.0' })
    expect(check({ '@moarvex/cordis': '~4.2.0-alpha.3' })?.requirements)
      .toEqual({ '@moarvex/cordis': '~4.2.0-alpha.3' })
  })

  it.each([null, [], 'bad', 1, false, undefined])('rejects malformed peerDependencies: %j', (peerDependencies) => {
    expect(() => evaluatePluginCompatibility({ ...identity, peerDependencies }, {}, runtime)).toThrow('peerDependencies must be an object')
  })

  it.each([null, [], {}, 1, false, undefined])('rejects non-string peer ranges: %j', (range) => {
    for (const name of ['@moarvex/moa', '@moarvex/cordis']) {
      expect(() => check({ [name]: range })).toThrow(`peerDependencies[${JSON.stringify(name)}] must be a string`)
    }
  })

  it.each(['name', 'version'] as const)('requires own non-empty %s on a mismatch', (field) => {
    for (const value of [undefined, null, '', ' ', 3]) {
      expect(() => evaluatePluginCompatibility({ ...incompatible, [field]: value }, {}, runtime))
        .toThrow(`Plugin manifest ${field} must be a non-empty string`)
    }
    const inherited = Object.assign(
      Object.create({ [field]: identity[field] }) as object,
      Object.fromEntries(Object.entries(incompatible).filter(([name]) => name !== field)),
    )
    expect(() => evaluatePluginCompatibility(inherited, {}, runtime)).toThrow(`Plugin manifest ${field}`)
  })

  it('ignores inherited peer declarations and inherited peer entries', () => {
    expect(evaluatePluginCompatibility(Object.create(incompatible) as object, {}, runtime)).toBeUndefined()
    expect(check(Object.create(incompatible.peerDependencies) as object)).toBeUndefined()
    expect(evaluatePluginCompatibility(Object.assign(Object.create({ '@moarvex/moa': '^99' }) as object,
      { '@moarvex/session': '*' }), {}, runtime, () => runtime)).toBeUndefined()
  })

  it('rejects an invalid explicit runtime even when no peers are declared', () => {
    expect(() => evaluatePluginCompatibility({}, {}, 'invalid')).toThrow('Invalid moa runtime version')
  })

  it('rejects array plugin manifests', () => {
    expect(() => evaluatePluginCompatibility([], {}, runtime)).toThrow('Plugin manifest must be an object')
  })
})

describe('engines.moa', () => {
  const failingPeers = { '@moarvex/moa': '^0.2.0' }
  const passingPeers = { '@moarvex/moa': '*' }
  function engines(moa: unknown, peerDependencies: object = {}) {
    return evaluatePluginCompatibility({ ...identity, engines: { moa }, peerDependencies }, {}, runtime)
  }

  it.each(['^0.1.0', '>=0.1.7-alpha.0', '0.1.x', runtime])('decides alone when satisfied by %s, ignoring failing peers', (range) => {
    expect(engines(range, failingPeers)).toBeUndefined()
  })

  it('decides alone when unsatisfied, ignoring passing peers', () => {
    expect(engines('^0.2.0', passingPeers)).toEqual({
      ...identity, runtimeVersion: runtime, requirements: { 'engines.moa': '^0.2.0' }, exempted: false,
    })
  })

  it.each(['', ' ', 'broken', 'workspace:^', 'workspace:*', 'workspace:~'])('treats %j as an unmet range', (range) => {
    expect(engines(range, passingPeers)?.requirements).toEqual({ 'engines.moa': range })
  })

  it.each([null, [], 'bad', 1, false, undefined])('rejects malformed engines: %j', (value) => {
    expect(() => evaluatePluginCompatibility({ ...identity, engines: value }, {}, runtime)).toThrow('Plugin manifest engines must be an object')
  })

  it.each([null, [], {}, 1, false, undefined])('rejects a non-string engines.moa: %j', (value) => {
    expect(() => engines(value, passingPeers)).toThrow('Plugin manifest engines.moa must be a string')
  })

  it('falls back to peers when engines has no own moa member', () => {
    const inherited = Object.create({ moa: '*' }) as object
    for (const value of [{}, { node: '>=99' }, inherited]) {
      expect(evaluatePluginCompatibility({ ...identity, engines: value, peerDependencies: failingPeers }, {}, runtime)?.requirements)
        .toEqual(failingPeers)
      expect(evaluatePluginCompatibility({ ...identity, engines: value, peerDependencies: passingPeers }, {}, runtime)).toBeUndefined()
    }
    expect(evaluatePluginCompatibility(Object.create({ engines: { moa: '^0.2.0' } }) as object, {}, runtime)).toBeUndefined()
  })

  it('applies exact-version exemptions to an engines mismatch', () => {
    const manifest = { ...identity, engines: { moa: '^0.2.0' } }
    expect(evaluatePluginCompatibility(manifest, { '@example/plugin@2.0.0': [runtime] }, runtime)).toMatchObject({
      requirements: { 'engines.moa': '^0.2.0' }, exempted: true,
    })
  })
})

describe('exact-version exemptions', () => {
  const exemptions = { '@example/plugin@2.0.0': [runtime] }

  it('exempts only the exact scoped plugin and runtime versions', () => {
    expect(evaluatePluginCompatibility(incompatible, exemptions, runtime)?.exempted).toBe(true)
    expect(evaluatePluginCompatibility({ ...incompatible, version: '2.0.1' }, exemptions, runtime)?.exempted).toBe(false)
    expect(evaluatePluginCompatibility({ ...incompatible, name: '@other/plugin' }, exemptions, runtime)?.exempted).toBe(false)
    expect(evaluatePluginCompatibility(incompatible, exemptions, '0.1.7-alpha.2')?.exempted).toBe(false)
    expect(evaluatePluginCompatibility(incompatible, exemptions, `${runtime}+build`)?.exempted).toBe(false)
  })

  it.each(['*', '^0.1.0', '0.1.7', '0.1.7-alpha.2'])('does not interpret exemption value %s as a range', (version) => {
    expect(evaluatePluginCompatibility(incompatible, { '@example/plugin@2.0.0': [version] }, runtime)?.exempted).toBe(false)
  })

  it('does not accept inherited exemptions, but accepts own entries on null-prototype maps', () => {
    expect(evaluatePluginCompatibility(incompatible, Object.create(exemptions) as typeof exemptions, runtime)?.exempted).toBe(false)
    const ownExemptions = Object.assign(Object.create(null) as object, exemptions)
    expect(evaluatePluginCompatibility(incompatible, ownExemptions, runtime)?.exempted).toBe(true)
  })

  it.each(['constructor', 'hasOwnProperty', '__proto__'])('handles plugin identity %s without prototype lookup', (name) => {
    const manifest = { ...incompatible, name }
    expect(evaluatePluginCompatibility(manifest, {}, runtime)?.exempted).toBe(false)
    expect(evaluatePluginCompatibility(manifest, { [`${name}@2.0.0`]: [runtime] }, runtime)?.exempted).toBe(true)
  })

  it('does not produce issues for compatible exempted plugins', () => {
    expect(evaluatePluginCompatibility({ ...identity, peerDependencies: { '@moarvex/moa': '*' } }, exemptions, runtime)).toBeUndefined()
  })
})

describe('compatibility warning', () => {
  it.each([false, true])('retains mismatch details and risk when exemption status is %s', (exempted) => {
    expect(pluginCompatibilityWarning({
      ...identity, runtimeVersion: runtime,
      requirements: { '@moarvex/moa': '^0.2.0', '@moarvex/session': 'broken' }, exempted,
    })).toBe(
      'Plugin @example/plugin@2.0.0 is incompatible with moa 0.1.7-alpha.1: '
      + 'requirements {"@moarvex/moa":"^0.2.0","@moarvex/session":"broken"}. '
      + 'Running it may cause crashes or data loss. '
      + 'Update the plugin or install a plugin version compatible with this moa runtime. '
      + 'To accept this risk explicitly, grant the exact-version exemption for @example/plugin@2.0.0 on moa 0.1.7-alpha.1 '
      + 'with `moa plugin allow-version` or the plugin manager, then retry the installation or restart moa. '
      + `Exact-version exemption: ${exempted ? 'active' : 'not active'}.`,
    )
  })
})
