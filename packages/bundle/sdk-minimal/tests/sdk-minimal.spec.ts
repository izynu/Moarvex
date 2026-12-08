/** The standalone SDK-minimal bundle's complete declared Cordis tree. */

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { parseEntryYaml } from '@moarvex/cordis-plugin-include'

function packageName(specifier: string): string {
  return specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0]!
}

describe('moa-sdk-minimal bundle', () => {
  it('declares one standalone allowlisted tree with every row dependency', () => {
    const root = fileURLToPath(new URL('..', import.meta.url))
    const manifest = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8')) as {
      dependencies?: Record<string, string>
      moa?: { bundle?: { patch?: string } }
    }
    expect(manifest.moa?.bundle?.patch).toBe('./cordis.patch.yml')
    const patches = parseEntryYaml(readFileSync(resolve(root, manifest.moa!.bundle!.patch!), 'utf8')) as Array<{ insert?: Array<{ id?: string; inject?: string[]; name?: string; config?: Record<string, unknown>; disabled?: unknown }> }>
    expect(patches).toHaveLength(1)
    const rows = patches[0]?.insert ?? []
    expect(rows.map(row => [row.id, row.name])).toEqual([
      ['sdk-app-startup', '@moarvex/sdk-app'],
      ['sdk-jsonrpc-server', '@moarvex/sdk-jsonrpc-server'],
      ['deepseek-llm-api-extensions', '@moarvex/deepseek-llm-api-extensions'],
      ['session-log-deepseek', '@moarvex/session-log-deepseek'],
      ['plugin-package-inventory-deepseek', '@moarvex/plugin-package-inventory-deepseek'],
      ['deepseek-auth', '@moarvex/deepseek-auth'],
      ['llm-deepseek', '@moarvex/llm-deepseek-api-key'],
      ['sandbox', '@moarvex/sandbox-local'],
      ['filesystem', '@moarvex/fs-local'],
      ['attachment-local', '@moarvex/attachment-local'],
      ['tool-fs', '@moarvex/tool-fs'],
      ['working-directory', '@moarvex/working-directory'],
      ['session-projection', '@moarvex/session-projection'],
      ['token-meter', '@moarvex/token-meter'],
      ['compaction-basic', '@moarvex/compaction-basic'],
      ['image-offload', '@moarvex/compaction-image-offload'],
      ['sandbox-policy', '@moarvex/sandbox-policy'],
      ['subprocess', '@moarvex/subprocess-local'],
      ['pty', '@moarvex/terminal'],
      ['terminal-bash', '@moarvex/terminal-bash'],
      ['terminal-pwsh', '@moarvex/terminal-bash'],
      ['timer', '@moarvex/cordis-plugin-timer'],
      ['llm', '@moarvex/llm'],
      ['session', '@moarvex/session-store'],
      ['session-title', '@moarvex/session-title'],
      ['system-prompt', '@moarvex/system-prompt'],
      ['tools', '@moarvex/tools'],
      ['tool-registry-native', '@moarvex/tool-registry-native'],
      ['mcp-resources', '@moarvex/mcp-resources'],
      ['agent', '@moarvex/agent'],
      ['llm-retry', '@moarvex/llm-retry'],
      ['jobs', '@moarvex/jobs-local'],
      ['agent-loop', '@moarvex/agent-loop'],
      ['persistent-bash', '@moarvex/tool-bash-persistent'],
      ['persistent-pwsh', '@moarvex/tool-pwsh-persistent'],
      ['sessions', '@moarvex/session-persistence-jsonl'],
      ['session-data-persisted', '@moarvex/session-data-persisted'],
      ['session-checkpoint-policy', '@moarvex/session-checkpoint-policy'],
    ])
    expect(rows.find(row => row.id === 'sdk-app-startup')?.config).toEqual({ profile: 'sdk-minimal' })
    expect(rows.find(row => row.id === 'sdk-jsonrpc-server')).toMatchObject({
      inject: ['sdkAppStartup', 'loader'],
      config: { maxTokensAsSuccess: false },
    })
    expect(rows.find(row => row.id === 'llm-deepseek')?.config).toEqual({
      apiKeyEnv: 'DEEPSEEK_API_KEY',
      defaultContextWindow: { __jsExpr: 'Number(process.env.MOARVEX_CONTEXT_WINDOW ?? 1000000)' },
      streamIdleTimeoutMs: 172800000,
    })
    expect(rows.find(row => row.id === 'system-prompt')?.config).toEqual({
      includeHarnessIdentity: false,
      includeRuntimeContext: false,
      personaPrefix: { __jsExpr: "process.env.MOARVEX_SYSTEM_PROMPT ?? 'You are a helpful software engineer assistant.'" },
    })
    expect(rows.find(row => row.id === 'agent-loop')?.config).toEqual({ agents: [] })
    expect(rows.find(row => row.id === 'tool-fs')?.config).toEqual({ read: false, readImage: true, write: false, edit: false })
    expect(rows.find(row => row.id === 'compaction-basic')?.config).toBeUndefined()
    expect(rows.find(row => row.id === 'terminal-bash')).toMatchObject({
      disabled: { __jsExpr: "process.platform === 'win32'" },
    })
    expect(rows.find(row => row.id === 'terminal-pwsh')).toMatchObject({
      disabled: { __jsExpr: "process.platform !== 'win32'" },
      config: { shellDialect: 'pwsh', timeoutMs: 300000 },
    })
    expect(Object.keys(manifest.dependencies ?? {}).sort()).toEqual(
      [...new Set(rows.map(row => row.name).filter((name): name is string => name !== undefined).map(packageName))].sort(),
    )
  })
})
