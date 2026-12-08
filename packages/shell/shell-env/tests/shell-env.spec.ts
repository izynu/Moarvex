/**
 * Registry tests for `@moarvex/shell-env`: built-in facts, contributor
 * ownership and validation, collection ordering, effect-scoped disposal, and
 * the explicit disposer contract.
 */

import { homedir } from 'node:os'
import { join, resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Context } from '@moarvex/cordis'
import type { ToolCallId } from '@moarvex/llm'
import type { Agent } from '@moarvex/agent'
import { SESSION_FORMAT_VERSION } from '@moarvex/session'
import type { ToolExecution } from '@moarvex/tools'
import { ShellEnvRegistry } from '@moarvex/shell-env'
import * as BashEnvPlugin from '@moarvex/shell-env'
import { brandString } from '@moarvex/brand'

const testToolSignal = new AbortController().signal

afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks() })

function execution(sessionId?: string): ToolExecution {
  return {
    signal: testToolSignal,
    token: Symbol('bash-env-test') as ToolExecution['token'],
    callId: brandString<ToolCallId>('bash-env-call'),
    rootCallId: brandString<ToolCallId>('bash-env-call'),
    name: 'bash',
    arguments: { command: 'true' },
    ...(sessionId === undefined
      ? {}
      : {
        agent: {
          session: {
            header: { version: SESSION_FORMAT_VERSION, id: sessionId, createdAt: 0, isSeeded: false },
          },
        } as unknown as Agent,
      }),
  }
}

describe('ShellEnvRegistry', () => {
  it('collects unconditional shell facts and the current agent session id', () => {
    const ctx = new Context()
    const registry = new ShellEnvRegistry(ctx, { moaHome: './test-moa-home' })

    expect(registry.collect(execution())).toEqual({
      MOARVEX_HOME: resolve('./test-moa-home'),
      MOARVEX_NODE_EXECUTABLE: process.execPath,
      MOARVEX_SHELL: '1',
    })
    expect(registry.collect(execution('session-a'))).toEqual({
      MOARVEX_HOME: resolve('./test-moa-home'),
      MOARVEX_NODE_EXECUTABLE: process.execPath,
      MOARVEX_SESSION_ID: 'session-a',
      MOARVEX_SHELL: '1',
    })
  })

  it('omits the Node executable inside a single-executable application', () => {
    vi.spyOn(process, 'getBuiltinModule').mockReturnValue({ isSea: () => true })
    expect(new ShellEnvRegistry(new Context()).collect(execution())).not.toHaveProperty('MOARVEX_NODE_EXECUTABLE')
  })

  it('keeps the Node executable where the runtime answers no single-executable module', () => {
    vi.spyOn(process, 'getBuiltinModule').mockReturnValue(undefined)
    expect(new ShellEnvRegistry(new Context()).collect(execution()).MOARVEX_NODE_EXECUTABLE).toBe(process.execPath)
  })

  it('collects the launcher-provided profile name, directory, and installation directory when a profile context exists', () => {
    const ctx = new Context()
    ctx.provide('profileContext', {
      name: 'web', dir: '/profiles/web', patchPath: '/profiles/web/cordis.patch.yml', installAnchor: '/moa/package.json',
      cwd: '/work', home: '/home', startedBundles: [], overlayPaths: [], telemetryDisabledEnv: undefined,
    })
    const registry = new ShellEnvRegistry(ctx, { moaHome: './test-moa-home' })
    expect(registry.collect(execution())).toMatchObject({
      MOARVEX_INSTALL_DIR: '/moa', MOARVEX_PROFILE: 'web', MOARVEX_PROFILE_DIR: '/profiles/web',
    })
    for (const key of ['MOARVEX_PROFILE', 'MOARVEX_INSTALL_DIR', 'MOARVEX_NODE_EXECUTABLE']) {
      expect(() => registry.register({
        name: `${key}-claimer`,
        variables: { [key]: { description: 'Reserved key.' } },
        resolve: () => ({}),
      })).toThrow(new RegExp(`reserved key "${key}"`))
    }
  })

  it('resolves MOARVEX_HOME from the ambient override or the user-home default', () => {
    vi.stubEnv('MOARVEX_HOME', './ambient-moa-home')
    const fromEnvironment = new ShellEnvRegistry(new Context())
    expect(fromEnvironment.collect(execution()).MOARVEX_HOME).toBe(resolve('./ambient-moa-home'))

    vi.stubEnv('MOARVEX_HOME', undefined)
    const fromDefault = new ShellEnvRegistry(new Context())
    expect(fromDefault.collect(execution()).MOARVEX_HOME).toBe(join(homedir(), '.moarvex'))
  })

  it('collects declared contributor variables and omits unavailable values', () => {
    const ctx = new Context()
    const registry = new ShellEnvRegistry(ctx, { moaHome: './test-moa-home' })
    registry.register({
      name: 'optional-session-fact',
      variables: {
        MOARVEX_SESSION_OPTIONAL: { description: 'Optional session-scoped test fact.' },
      },
      resolve: exec => exec.agent === undefined ? {} : { MOARVEX_SESSION_OPTIONAL: exec.agent.session.header.id },
    })
    registry.register({
      name: 'always-available-fact',
      variables: {
        MOARVEX_ALWAYS_AVAILABLE: { description: 'Always-available test fact.' },
      },
      resolve: () => ({ MOARVEX_ALWAYS_AVAILABLE: 'yes' }),
    })

    expect(registry.collect(execution())).not.toHaveProperty('MOARVEX_SESSION_OPTIONAL')
    expect(registry.collect(execution()).MOARVEX_ALWAYS_AVAILABLE).toBe('yes')
    expect(registry.collect(execution('session-b')).MOARVEX_SESSION_OPTIONAL).toBe('session-b')
    expect(registry.list()).toEqual([
      {
        contributor: 'always-available-fact',
        description: 'Always-available test fact.',
        key: 'MOARVEX_ALWAYS_AVAILABLE',
      },
      {
        contributor: 'optional-session-fact',
        description: 'Optional session-scoped test fact.',
        key: 'MOARVEX_SESSION_OPTIONAL',
      },
    ])
  })

  it('rejects duplicate variable ownership at registration time', () => {
    const ctx = new Context()
    const registry = new ShellEnvRegistry(ctx, { moaHome: './test-moa-home' })
    registry.register({
      name: 'first',
      variables: { MOARVEX_SHARED: { description: 'First owner.' } },
      resolve: () => ({ MOARVEX_SHARED: 'first' }),
    })

    expect(() => registry.register({
      name: 'second',
      variables: { MOARVEX_SHARED: { description: 'Second owner.' } },
      resolve: () => ({ MOARVEX_SHARED: 'second' }),
    })).toThrow(/MOARVEX_SHARED.*first.*second|MOARVEX_SHARED.*second.*first/)
  })

  it('rejects duplicate contributor names and malformed declarations', () => {
    const registry = new ShellEnvRegistry(new Context(), { moaHome: './test-moa-home' })
    registry.register({
      name: 'declared',
      variables: { MOARVEX_DECLARED: { description: 'Declared fact.' } },
      resolve: () => ({}),
    })

    expect(() => registry.register({
      name: 'declared',
      variables: { MOARVEX_ANOTHER: { description: 'Another fact.' } },
      resolve: () => ({}),
    })).toThrow(/already registered/)
    expect(() => registry.register({
      name: ' ',
      variables: { MOARVEX_BLANK_NAME: { description: 'Blank owner.' } },
      resolve: () => ({}),
    })).toThrow(/name must be non-empty/)
    expect(() => registry.register({
      name: 'invalid-key',
      variables: { moa_invalid: { description: 'Invalid key.' } } as unknown as Record<'MOARVEX_INVALID', { description: string }>,
      resolve: () => ({}),
    })).toThrow(/invalid key/)
    expect(() => registry.register({
      name: 'reserved-key',
      variables: { MOARVEX_HOME: { description: 'Reserved key.' } },
      resolve: () => ({}),
    })).toThrow(/reserved key/)
    expect(() => registry.register({
      name: 'blank-description',
      variables: { MOARVEX_BLANK_DESCRIPTION: { description: ' ' } },
      resolve: () => ({}),
    })).toThrow(/must describe/)
  })

  it('rejects undeclared variables returned by a contributor', () => {
    const ctx = new Context()
    const registry = new ShellEnvRegistry(ctx, { moaHome: './test-moa-home' })
    registry.register({
      name: 'drifted-provider',
      variables: { MOARVEX_DECLARED: { description: 'Declared fact.' } },
      resolve: () => ({ MOARVEX_UNDECLARED: 'bad' }),
    })

    expect(() => registry.collect(execution())).toThrow(/drifted-provider.*MOARVEX_UNDECLARED/)
    expect(() => registry.collect(execution())).toThrow(expect.objectContaining({ name: 'ShellEnvError', code: 'SHELL_ENV_CONTRIBUTION_INVALID' }))
  })

  it('rejects non-string values returned by a contributor', () => {
    const registry = new ShellEnvRegistry(new Context(), { moaHome: './test-moa-home' })
    registry.register({
      name: 'wrong-value-type',
      variables: { MOARVEX_STRING: { description: 'String fact.' } },
      resolve: () => ({ MOARVEX_STRING: 42 }) as unknown as Record<'MOARVEX_STRING', string>,
    })

    expect(() => registry.collect(execution())).toThrow(/wrong-value-type.*non-string.*MOARVEX_STRING/)
    expect(() => registry.collect(execution())).toThrow(expect.objectContaining({ name: 'ShellEnvError', code: 'SHELL_ENV_CONTRIBUTION_INVALID' }))
  })

  it('removes an effect-scoped contributor when its plugin is disposed', async () => {
    const ctx = new Context()
    const registry = new ShellEnvRegistry(ctx, { moaHome: './test-moa-home' })
    const fiber = await ctx.plugin({
      inject: ['shellEnv'],
      apply(inner: Context) {
        inner.shellEnv.register({
          name: 'temporary',
          variables: { MOARVEX_TEMPORARY: { description: 'Temporary fact.' } },
          resolve: () => ({ MOARVEX_TEMPORARY: 'present' }),
        })
      },
    })

    expect(registry.collect(execution()).MOARVEX_TEMPORARY).toBe('present')
    await fiber.dispose()
    expect(registry.collect(execution())).not.toHaveProperty('MOARVEX_TEMPORARY')
  })

  it('returns an explicit contributor disposer', () => {
    const registry = new ShellEnvRegistry(new Context(), { moaHome: './test-moa-home' })
    const dispose = registry.register({
      name: 'explicit-disposal',
      variables: { MOARVEX_EXPLICIT_DISPOSAL: { description: 'Explicitly disposed fact.' } },
      resolve: () => ({ MOARVEX_EXPLICIT_DISPOSAL: 'present' }),
    })

    expect(registry.collect(execution()).MOARVEX_EXPLICIT_DISPOSAL).toBe('present')
    dispose()
    expect(registry.collect(execution())).not.toHaveProperty('MOARVEX_EXPLICIT_DISPOSAL')
  })

  it('the plugin registers the service with no contributors on load', async () => {
    const ctx = new Context()
    await ctx.plugin(BashEnvPlugin)
    expect(ctx.shellEnv).toBeInstanceOf(ShellEnvRegistry)
    expect(ctx.shellEnv.list()).toEqual([])
  })
})
