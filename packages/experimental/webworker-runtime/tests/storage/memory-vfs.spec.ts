/**
 * The identity, timestamp, link, mutation, and durability-sink guarantees
 * MemoryVfs owes its consumers, asserted directly rather than through the
 * `node:fs` bridge.
 *
 * `fs-local` builds a version token from `dev:ino:size:mtimeNs:ctimeNs` and
 * refuses a write whose token moved since it read. Two properties carry that:
 * `ino` identifies the entry at a path, and `mtimeMs` moves on every write. The
 * timestamp cases freeze the clock, because these writes are in memory and two
 * revisions routinely land in the same millisecond — a real-clock test passes
 * whether or not the strict increment exists.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryVfs } from '../../src/storage/memory.ts'
import type { VfsBigIntStats, VfsMutation, VfsMutationSink, VfsStats } from '../../src/storage/types.ts'

const identity = (vfs: MemoryVfs, path: string): bigint =>
  (vfs.statSync(path, { bigint: true }) as VfsBigIntStats).ino

const linkCount = (vfs: MemoryVfs, path: string): bigint =>
  (vfs.statSync(path, { bigint: true }) as VfsBigIntStats).nlink

const modified = (vfs: MemoryVfs, path: string): number => (vfs.statSync(path) as VfsStats).mtimeMs

afterEach(() => { vi.restoreAllMocks() })

describe('entry identity', () => {
  it('distinguishes paths and holds each identity across repeated stats', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/moa/one.txt', 'one')
    vfs.seed('/moa/two.txt', 'two')
    const first = identity(vfs, '/moa/one.txt')
    expect(identity(vfs, '/moa/two.txt')).not.toBe(first)
    expect(identity(vfs, '/moa/one.txt')).toBe(first)
  })

  it('forgets the identities under a directory removed as a subtree', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/moa/skills/git/SKILL.md', '# git\n')
    const before = identity(vfs, '/moa/skills/git/SKILL.md')
    vfs.rmSync('/moa/skills', { recursive: true })
    vfs.seed('/moa/skills/git/SKILL.md', '# git rebuilt\n')
    expect(identity(vfs, '/moa/skills/git/SKILL.md')).not.toBe(before)
  })

  it('moves the source identity when a file replaces another path', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/moa/from.txt', 'moved')
    vfs.seed('/moa/to.txt', 'replaced')
    const [source, destination] = [identity(vfs, '/moa/from.txt'), identity(vfs, '/moa/to.txt')]
    vfs.renameSync('/moa/from.txt', '/moa/to.txt')
    const renamed = identity(vfs, '/moa/to.txt')
    expect(vfs.readFileSync('/moa/to.txt', 'utf8')).toBe('moved')
    expect([renamed === source, renamed === destination]).toEqual([true, false])
  })
})

describe('modification time', () => {
  it('hydrates explicit metadata without confusing timestamps with permission bits', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/moa/restored', 'value', { mode: 0o600, mtimeMs: 1_600_000_000_000 })
    vfs.seedDirectory('/moa/restored-directory', { mode: 0o700, mtimeMs: 1_600_000_000_001 })
    const stats = vfs.statSync('/moa/restored') as VfsStats
    const directory = vfs.statSync('/moa/restored-directory') as VfsStats
    expect([stats.mode & 0o777, stats.mtimeMs]).toEqual([0o600, 1_600_000_000_000])
    expect([directory.mode & 0o777, directory.mtimeMs]).toEqual([0o700, 1_600_000_000_001])
  })

  it('advances on every write even while the clock stands still', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000)
    const vfs = new MemoryVfs()
    vfs.seed('/moa/log.jsonl', 'first\n')
    const seeded = modified(vfs, '/moa/log.jsonl')
    vfs.writeFileSync('/moa/log.jsonl', 'second\n')
    const written = modified(vfs, '/moa/log.jsonl')
    vfs.appendFileSync('/moa/log.jsonl', 'third\n')
    const appended = modified(vfs, '/moa/log.jsonl')
    vfs.truncateSync('/moa/log.jsonl', 6)
    const truncated = modified(vfs, '/moa/log.jsonl')
    expect([written > seeded, appended > written, truncated > appended]).toEqual([true, true, true])
    // One millisecond per revision: the increment is the minimum that separates
    // two tokens, not a coarser bump that would skew a real timestamp.
    expect(truncated - seeded).toBe(3)
  })

  it('takes the clock once the clock has passed the entry', () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000)
    const vfs = new MemoryVfs()
    vfs.seed('/moa/log.jsonl', 'first\n')
    clock.mockReturnValue(1_700_000_005_000)
    vfs.writeFileSync('/moa/log.jsonl', 'second\n')
    expect(modified(vfs, '/moa/log.jsonl')).toBe(1_700_000_005_000)
  })

  it('extends truncation with zero bytes', async () => {
    const vfs = new MemoryVfs()
    vfs.seed('/moa/file', new Uint8Array([1, 2]))
    vfs.truncateSync('/moa/file', 5)
    expect([...vfs.readFileSync('/moa/file') as Uint8Array]).toEqual([1, 2, 0, 0, 0])
    const handle = vfs.open('/moa/file', 'r+')
    await handle.truncate(7)
    expect([...vfs.readFileSync('/moa/file') as Uint8Array]).toEqual([1, 2, 0, 0, 0, 0, 0])
  })

  it('advances a directory only when its immediate entry set changes', () => {
    vi.spyOn(Date, 'now').mockReturnValue(1_700_000_000_000)
    const vfs = new MemoryVfs()
    vfs.seedDirectory('/moa/workspace')
    const empty = modified(vfs, '/moa/workspace')
    vfs.writeFileSync('/moa/workspace/file.txt', 'one')
    const created = modified(vfs, '/moa/workspace')
    vfs.writeFileSync('/moa/workspace/file.txt', 'two')
    const rewritten = modified(vfs, '/moa/workspace')
    vfs.rmSync('/moa/workspace/file.txt')
    const removed = modified(vfs, '/moa/workspace')
    expect([created > empty, rewritten === created, removed > rewritten]).toEqual([true, true, true])
  })
})

describe('mutation publication', () => {
  it('publishes only committed runtime changes and keeps image seeding silent', () => {
    const vfs = new MemoryVfs()
    const mutations: VfsMutation[] = []
    vfs.subscribe((mutation) => { mutations.push(mutation) })
    vfs.seed('/moa/seeded.txt', 'seeded')
    expect(mutations).toEqual([])
    vfs.writeFileSync('/moa/seeded.txt', 'changed')
    vfs.mkdirSync('/moa/created')
    vfs.chmodSync('/moa/created', 0o700)
    vfs.renameSync('/moa/seeded.txt', '/moa/renamed.txt')
    vfs.rmSync('/moa/created', { recursive: true })
    expect(mutations.map(mutation => ({
      kind: mutation.kind,
      path: mutation.path,
      ...mutation.kind === 'write' ? { entryChanged: mutation.entryChanged } : {},
      ...mutation.kind === 'chmod' ? { mode: mutation.mode } : {},
    }))).toEqual([
      { kind: 'write', path: '/moa/seeded.txt', entryChanged: false },
      { kind: 'mkdir', path: '/moa/created' },
      { kind: 'chmod', path: '/moa/created', mode: 0o700 },
      { kind: 'remove', path: '/moa/seeded.txt' },
      { kind: 'write', path: '/moa/renamed.txt', entryChanged: true },
      { kind: 'remove', path: '/moa/created' },
    ])
    const renamed = mutations[4]
    expect(renamed?.kind === 'write' && new TextDecoder().decode(renamed.bytes)).toBe('changed')
    expect(() => { vfs.writeFileSync('/missing/file', 'no') }).toThrow(/ENOENT/)
    expect(mutations).toHaveLength(6)
  })

  it('contains a faulty observer and lets disposal stop later notifications', () => {
    const vfs = new MemoryVfs()
    vfs.seedDirectory('/moa')
    const reported = vi.spyOn(console, 'error').mockImplementation(() => {})
    const first = vfs.subscribe(() => { throw new Error('observer failed') })
    const seen: string[] = []
    const second = vfs.subscribe((mutation) => { seen.push(mutation.path) })
    vfs.writeFileSync('/moa/one', '1')
    first()
    second()
    vfs.writeFileSync('/moa/two', '2')
    expect(seen).toEqual(['/moa/one'])
    expect(reported).toHaveBeenCalledOnce()
  })

  it('feeds the same complete mutations to a durable sink and live subscribers', async () => {
    const recorded: VfsMutation[] = []
    let flushes = 0
    const sink: VfsMutationSink = {
      record: (mutation) => { recorded.push(mutation) },
      flush: async () => { flushes += 1 },
    }
    const vfs = new MemoryVfs({ sink })
    vfs.seedDirectory('/moa')
    const observed: VfsMutation[] = []
    vfs.subscribe((mutation) => { observed.push(mutation) })
    vfs.writeFileSync('/moa/log', 'a')
    vfs.appendFileSync('/moa/log', 'bc')
    await vfs.flush()
    expect(observed).toEqual(recorded)
    expect(observed[0]).toBe(recorded[0])
    expect(recorded[0]).toMatchObject({ kind: 'write', path: '/moa/log', mode: 0o644, entryChanged: true })
    expect(recorded[1]).toMatchObject({ kind: 'write', path: '/moa/log', mode: 0o644, entryChanged: false, appendedFrom: 1 })
    expect(recorded[1]?.kind === 'write' && new TextDecoder().decode(recorded[1].bytes)).toBe('abc')
    expect(flushes).toBe(1)
  })

  it('publishes descriptor writes at the file identity current path', () => {
    const mutations: VfsMutation[] = []
    const vfs = new MemoryVfs()
    vfs.seed('/moa/source', 'old')
    const descriptor = vfs.openFileSync('/moa/source', 'r+')
    vfs.subscribe((mutation) => { mutations.push(mutation) })
    vfs.renameSync('/moa/source', '/moa/destination')
    mutations.length = 0
    descriptor.write(0, new TextEncoder().encode('new'))
    expect(mutations.map(mutation => mutation.path)).toEqual(['/moa/destination'])
    expect(vfs.readFileSync('/moa/destination', 'utf8')).toBe('new')
    vfs.unlinkSync('/moa/destination')
    mutations.length = 0
    descriptor.write(0, new TextEncoder().encode('detached'))
    expect(mutations).toEqual([])
    expect(new TextDecoder().decode(descriptor.read(0, descriptor.stat().size))).toBe('detached')
  })

  it('reports the path identity through a BigInt file handle stat', async () => {
    const vfs = new MemoryVfs()
    vfs.seed('/moa/session.lock', '')
    const handle = vfs.open('/moa/session.lock', 'w')
    const held = await handle.stat({ bigint: true }) as VfsBigIntStats
    const current = vfs.statSync('/moa/session.lock', { bigint: true }) as VfsBigIntStats

    expect([held.dev, held.ino]).toEqual([current.dev, current.ino])
    await handle.chmod(0o600)
    expect((vfs.statSync('/moa/session.lock') as VfsStats).mode & 0o777).toBe(0o600)
    await handle.close()
  })

  it('decomposes a directory rename into replayable destination state', () => {
    const recorded: VfsMutation[] = []
    const vfs = new MemoryVfs({
      sink: { record: (mutation) => { recorded.push(mutation) }, flush: () => Promise.resolve() },
    })
    vfs.seedDirectory('/moa/staging/nested', { mode: 0o700 })
    vfs.seed('/moa/staging/nested/file', 'value', { mode: 0o600 })
    vfs.renameSync('/moa/staging', '/moa/published')

    expect(recorded.map(mutation => [mutation.kind, mutation.path])).toEqual([
      ['remove', '/moa/staging'],
      ['mkdir', '/moa/published'],
      ['mkdir', '/moa/published/nested'],
      ['write', '/moa/published/nested/file'],
    ])
    expect(recorded[3]).toMatchObject({ kind: 'write', mode: 0o600, entryChanged: true })
    expect(recorded[3]?.kind === 'write' && new TextDecoder().decode(recorded[3].bytes)).toBe('value')
  })
})

describe('directory rename', () => {
  it('rejects file, non-empty directory, and missing-parent destinations before mutation', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/moa/source/nested/file', 'source')
    vfs.seed('/moa/file', 'destination')
    vfs.seed('/moa/non-empty/child', 'destination')
    const mutations: VfsMutation[] = []
    vfs.subscribe((mutation) => { mutations.push(mutation) })

    expect(() => { vfs.renameSync('/moa/source', '/moa/file') })
      .toThrow(expect.objectContaining({ code: 'ENOTDIR' }))
    expect(() => { vfs.renameSync('/moa/source', '/moa/non-empty') })
      .toThrow(expect.objectContaining({ code: 'ENOTEMPTY' }))
    expect(() => { vfs.renameSync('/moa/source', '/missing/destination') })
      .toThrow(expect.objectContaining({ code: 'ENOENT' }))

    expect(vfs.readFileSync('/moa/source/nested/file', 'utf8')).toBe('source')
    expect(vfs.readFileSync('/moa/file', 'utf8')).toBe('destination')
    expect(vfs.readFileSync('/moa/non-empty/child', 'utf8')).toBe('destination')
    expect(mutations).toEqual([])
  })

  it('replaces an empty directory with the source subtree', () => {
    const vfs = new MemoryVfs()
    vfs.seedDirectory('/moa/source/nested', { mode: 0o700 })
    vfs.seed('/moa/source/nested/file', 'source')
    vfs.seedDirectory('/moa/destination', { mode: 0o711 })

    vfs.renameSync('/moa/source', '/moa/destination')

    expect(vfs.existsSync('/moa/source')).toBe(false)
    expect(vfs.readFileSync('/moa/destination/nested/file', 'utf8')).toBe('source')
    expect((vfs.statSync('/moa/destination') as VfsStats).mode & 0o777).toBe(0o755)
    expect((vfs.statSync('/moa/destination/nested') as VfsStats).mode & 0o777).toBe(0o700)
  })
})

describe('hard links', () => {
  it('shares identity, bytes, and mode until one name is removed', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/moa/session.jsonl', 'committed\n')
    vfs.linkSync('/moa/session.jsonl', '/moa/session-latest.jsonl')
    vfs.linkSync('/moa/session-latest.jsonl', '/moa/session-archive.jsonl')
    expect(identity(vfs, '/moa/session-latest.jsonl')).toBe(identity(vfs, '/moa/session.jsonl'))
    expect(linkCount(vfs, '/moa/session.jsonl')).toBe(3n)
    expect(vfs.readFileSync('/moa/session-latest.jsonl', 'utf8')).toBe('committed\n')
    const changedPaths: string[] = []
    vfs.subscribe((mutation) => { changedPaths.push(mutation.path) })
    vfs.appendFileSync('/moa/session.jsonl', 'appended\n')
    expect(changedPaths).toEqual([
      '/moa/session.jsonl',
      '/moa/session-latest.jsonl',
      '/moa/session-archive.jsonl',
    ])
    expect(vfs.readFileSync('/moa/session.jsonl', 'utf8')).toBe('committed\nappended\n')
    expect(vfs.readFileSync('/moa/session-latest.jsonl', 'utf8')).toBe('committed\nappended\n')
    vfs.chmodSync('/moa/session-latest.jsonl', 0o600)
    expect((vfs.statSync('/moa/session.jsonl') as VfsStats).mode & 0o777).toBe(0o600)
    vfs.unlinkSync('/moa/session-latest.jsonl')
    expect(linkCount(vfs, '/moa/session.jsonl')).toBe(2n)
    vfs.unlinkSync('/moa/session-archive.jsonl')
    expect(linkCount(vfs, '/moa/session.jsonl')).toBe(1n)
    expect(vfs.readFileSync('/moa/session.jsonl', 'utf8')).toBe('committed\nappended\n')
  })

  it('treats rename between names of the same node as a no-op', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/moa/source', 'value')
    vfs.linkSync('/moa/source', '/moa/alias')
    const mutations: VfsMutation[] = []
    vfs.subscribe((mutation) => { mutations.push(mutation) })

    vfs.renameSync('/moa/source', '/moa/alias')

    expect(vfs.readFileSync('/moa/source', 'utf8')).toBe('value')
    expect(vfs.readFileSync('/moa/alias', 'utf8')).toBe('value')
    expect(linkCount(vfs, '/moa/source')).toBe(2n)
    expect(mutations).toEqual([])
  })

  it('retargets linked names through file replacement and directory moves', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/moa/replacement', 'replacement')
    vfs.seed('/moa/target', 'old')
    vfs.linkSync('/moa/target', '/moa/target-alias')
    const replaced = vfs.openFileSync('/moa/target', 'r+')
    vfs.renameSync('/moa/replacement', '/moa/target')
    const mutations: VfsMutation[] = []
    vfs.subscribe((mutation) => { mutations.push(mutation) })

    replaced.write(0, new TextEncoder().encode('changed'))
    expect(mutations.map(mutation => mutation.path)).toEqual(['/moa/target-alias'])
    expect(vfs.readFileSync('/moa/target', 'utf8')).toBe('replacement')
    expect(vfs.readFileSync('/moa/target-alias', 'utf8')).toBe('changed')
    expect(linkCount(vfs, '/moa/target-alias')).toBe(1n)

    vfs.seed('/moa/tree/file', 'tree')
    vfs.linkSync('/moa/tree/file', '/moa/outside')
    const moved = vfs.openFileSync('/moa/tree/file', 'r+')
    vfs.renameSync('/moa/tree', '/moa/moved')
    mutations.length = 0
    moved.write(0, new TextEncoder().encode('moved'))
    expect(mutations.map(mutation => mutation.path)).toEqual(['/moa/outside', '/moa/moved/file'])
    expect(linkCount(vfs, '/moa/moved/file')).toBe(2n)

    vfs.rmSync('/moa/moved', { recursive: true })
    mutations.length = 0
    moved.write(0, new TextEncoder().encode('kept!'))
    expect(mutations.map(mutation => mutation.path)).toEqual(['/moa/outside'])
    expect(vfs.readFileSync('/moa/outside', 'utf8')).toBe('kept!')
    expect(linkCount(vfs, '/moa/outside')).toBe(1n)
  })

  it('rejects renaming a file over an existing directory', () => {
    const vfs = new MemoryVfs()
    vfs.seed('/moa/file', 'value')
    vfs.seedDirectory('/moa/directory')
    expect(() => { vfs.renameSync('/moa/file', '/moa/directory') }).toThrow(expect.objectContaining({ code: 'EISDIR' }))
    expect(vfs.readFileSync('/moa/file', 'utf8')).toBe('value')
    expect(vfs.statSync('/moa/directory').isDirectory()).toBe(true)
  })
})
