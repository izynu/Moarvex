import { executeToolFixture } from '@moarvex/tool-testkit'
import * as NativeToolRegistry from '@moarvex/tool-registry-native'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createUnpublishedSession, MemorySessionDataService, unsupportedModel, provideWorkingDirectoryFixture, unsupportedInbox } from '@moarvex/agent-loop-testkit'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { Context } from '@moarvex/cordis'
import Loader from '@moarvex/cordis-plugin-loader'
import Include from '@moarvex/cordis-plugin-include'
import { brandString } from '@moarvex/brand'
import type { ToolCallId } from '@moarvex/llm'
import { type SessionId } from '@moarvex/session'
import AgentRegistry from '@moarvex/agent'
import type { Agent } from '@moarvex/agent'
import SystemPrompt from '@moarvex/system-prompt'
import ToolRuntime from '@moarvex/tools'
import TerminalSessionService from '@moarvex/terminal'
import SandboxProvider from '@moarvex/sandbox'
import type { ConfinedArgv, SandboxPolicy } from '@moarvex/sandbox'
import SandboxPolicyService from '@moarvex/sandbox-policy'
import PersistedSessionDataService from '@moarvex/session-data-persisted'
import SessionProjectionRegistry from '@moarvex/session-projection'
import LocalSubprocessRuntime from '@moarvex/subprocess-local'
import * as TerminalLocal from '@moarvex/terminal-bash'
import * as ToolPty from '@moarvex/tool-terminal'

let root: string | undefined
let context: Context | undefined

afterEach(async () => {
  await context?.fiber.dispose()
  context = undefined
  if (root !== undefined) await rm(root, { recursive: true, force: true })
  root = undefined
})

class PassthroughSandbox extends SandboxProvider {
  async confine(argv: readonly string[], _policy: SandboxPolicy): Promise<ConfinedArgv> {
    return { argv: [...argv], enforcement: 'full', denialSignatures: [], runnerFailureRules: [] }
  }
}

async function agent(ctx: Context, fixtureCtx: Context): Promise<Agent> {
  const scope = ctx.plugin(() => {})
  const id = brandString<SessionId>('pty-loader-agent')
  const session = await createUnpublishedSession(fixtureCtx, { id })
  const value: Agent = {
    id, options: {}, session, model: unsupportedModel(),
    inbox: unsupportedInbox(),
    status: 'idle',
    ctx: scope.ctx,
    send: () => {},
    followup: () => {}, steer: () => {}, inject: () => {}, cancel() {},
    runMaintenance: job => job(new AbortController().signal),
    whenIdle: () => Promise.resolve(),
  }
  await ctx.agents.register(value)
  return value
}

function resultText(result: { content: { type: string; text?: string }[] }): string {
  return result.content.filter(block => block.type === 'text').map(block => block.text).join('')
}

const suite = process.platform === 'linux' || process.platform === 'darwin' ? describe : describe.skip

suite('terminal real Loader composition through cordis.yml', () => {
  it('boots cordis.yml and preserves shell state across real tool calls', async () => {
    root = await mkdtemp(join(tmpdir(), 'moa-pty-loader-'))
    const configPath = join(root, 'cordis.yml')
    await writeFile(configPath, [
      "- name: '@moarvex/agent'",
      "- name: '@moarvex/system-prompt'",
      "- name: '@moarvex/tools'",
      "- name: '@moarvex/tool-registry-native'",
      "- name: '@moarvex/terminal'",
      "- name: '@moarvex/test-sandbox'",
      "- name: '@moarvex/session-data-persisted'",
      "- name: '@moarvex/session-projection'",
      "- name: '@moarvex/sandbox-policy'",
      '  config:',
      '    mode: danger-full-access',
      `    workspaceRoot: ${JSON.stringify(root)}`,
      "- name: '@moarvex/subprocess-local'",
      "- name: '@moarvex/terminal-bash'",
      '  config:',
      '    pollIntervalMs: 10',
      '    exactProbeAfterMs: 20',
      '    idleSilenceMs: 250',
      '    handoffGraceMs: 250',
      '    timeoutMs: 2000',
      '    disposeGraceMs: 500',
      "- name: '@moarvex/tool-terminal'",
      '',
    ].join('\n'))

    context = new Context()

    provideWorkingDirectoryFixture(context)
    context.baseUrl = pathToFileURL(root).href + '/'
    await context.plugin(Loader)
    context.loader.builtins.include = Include
    const modules = new Map<string, unknown>([
      ['@moarvex/agent', AgentRegistry],
      ['@moarvex/system-prompt', SystemPrompt],
      ['@moarvex/tools', ToolRuntime],
      ['@moarvex/tool-registry-native', NativeToolRegistry],
      ['@moarvex/terminal', TerminalSessionService],
      ['@moarvex/test-sandbox', PassthroughSandbox],
      ['@moarvex/session-data-persisted', PersistedSessionDataService],
      ['@moarvex/session-projection', SessionProjectionRegistry],
      ['@moarvex/sandbox-policy', SandboxPolicyService],
      ['@moarvex/subprocess-local', LocalSubprocessRuntime],
      ['@moarvex/terminal-bash', TerminalLocal],
      ['@moarvex/tool-terminal', ToolPty],
    ])
    context.loader.internal = {
      version: 'v2',
      async import(specifier: string) {
        if (!modules.has(specifier)) throw new Error(`unexpected Loader import: ${specifier}`)
        return modules.get(specifier)
      },
    } as unknown as NonNullable<typeof context.loader.internal>
    await context.loader.create({ name: 'cordis:include', config: { path: pathToFileURL(configPath).href } })
    await context.loader.await()

    const fixtureCtx = context.isolate('sessionData')
    await fixtureCtx.plugin(MemorySessionDataService)
    const owner = await agent(context, fixtureCtx)
    const signal = new AbortController().signal
    const spawn = await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('spawn'), name: 'terminal_open', arguments: { type: 'shell', name: 'main', cwd: root }, agent: owner,
    })
    expect(resultText(spawn)).toContain('started terminal session pty-1 (main)')

    await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('state'), name: 'terminal_send', arguments: { sessionId: 'pty-1', text: 'export KEEP=loader; cd /' }, agent: owner,
    })
    const read = await executeToolFixture(context, {
      signal, callId: brandString<ToolCallId>('read'), name: 'terminal_send', arguments: { sessionId: 'pty-1', text: 'printf "cwd=%s keep=%s\\n" "$PWD" "$KEEP"' }, agent: owner,
    })
    expect(resultText(read)).toContain('cwd=/ keep=loader')
    expect(context.terminals.list(owner)).toHaveLength(1)
  }, 15_000)
})
