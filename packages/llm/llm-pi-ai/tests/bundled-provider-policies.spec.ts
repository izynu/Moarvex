import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { load } from 'js-yaml'
import { resolveRetryPolicy } from '@moarvex/llm'

/**
 * The bundled routes absorb a rate limit the way the Zynu wrappers did. This
 * checks the shipped configuration, because the policy is only useful if every
 * route actually carries it.
 */
describe('bundled provider retry policies', () => {
  const patch = load(readFileSync(new URL('../../../bundle/base/providers.cordis.patch.yml', import.meta.url), 'utf8')) as Array<{
    config: { providers: Record<string, { retryPolicy?: Parameters<typeof resolveRetryPolicy>[0] }> }
  }>
  const providers = patch[0]!.config.providers

  it('configures the nine hosted routes beside the keyless local one', () => {
    expect(Object.keys(providers).sort()).toEqual([
      'coarena', 'crowllm', 'groq', 'kenari', 'logfare', 'numes', 'nvidia', 'ollama', 'openrouter', 'tokenharbor',
    ])
  })

  it('retries a rate limit long enough that a burst never reaches the caller', () => {
    for (const [route, profile] of Object.entries(providers)) {
      if (route === 'ollama') continue
      const policy = resolveRetryPolicy(profile.retryPolicy, `route "${route}"`)
      expect(policy.mode, route).toBe('normal')
      if (policy.mode !== 'normal') throw new Error(`route "${route}" is not a normal policy`)
      expect(policy.retryableCodes, route).toEqual(expect.arrayContaining(['RATE_LIMIT', 'TIMEOUT', 'TRANSPORT', 'SERVER']))
      expect(policy.maxRetries, route).toBe(12)
      expect(policy.maxDelayMs, route).toBe(60_000)
      expect(policy.initialDelayMs, route).toBe(1_000)
    }
  })
})
