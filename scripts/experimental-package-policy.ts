/** Experimental package identities, publication policy, and npm names. */

/**
 * Experimental packages whose npm names omit the experimental prefix, by directory. Every new experimental package
 * belongs here so that promotion keeps its name; isolation checks and plugin-record ownership recognize an unprefixed
 * experimental name only through this map.
 */
export const EXPERIMENTAL_PACKAGE_NAME_EXCEPTIONS: Readonly<Record<string, string>> = {
  'packages/experimental/environment-local': '@moarvex/environment-local',
  'packages/experimental/environment-ssh-config': '@moarvex/environment-ssh-config',
  'packages/experimental/environment': '@moarvex/environment',
  'packages/experimental/environment-ssh': '@moarvex/environment-ssh',
  'packages/experimental/tool-environment': '@moarvex/tool-environment',
  'packages/experimental/cua': '@moarvex/cua',
  'packages/experimental/cua-bundle': '@moarvex/cua-bundle',
  'packages/experimental/cua-macos': '@moarvex/cua-macos',
  'packages/experimental/cua-mcp': '@moarvex/cua-mcp',
  'packages/experimental/cua-windows': '@moarvex/cua-windows',
  'packages/experimental/timeline': '@moarvex/timeline',
  'packages/experimental/frame-forwarding': '@moarvex/frame-forwarding',
  'packages/experimental/client-ui-office-frame-forwarding': '@moarvex/client-ui-office-frame-forwarding',
  'packages/experimental/office-frame-forwarding-bundle': '@moarvex/office-frame-forwarding-bundle',
  'packages/experimental/tool-session-query': '@moarvex/tool-session-query',
  'packages/experimental/session-title-all-prompts-llm': '@moarvex/session-title-all-prompts-llm',
  'packages/experimental/tool-terminal': '@moarvex/tool-terminal',
  'packages/experimental/terminal-panel': '@moarvex/terminal-panel',
  'packages/experimental/tool-ralph': '@moarvex/tool-ralph',
  'packages/experimental/skill-badge': '@moarvex/skill-badge',
  'packages/experimental/hook-protocol': '@moarvex/hook-protocol',
  'packages/experimental/hooks-claude-code': '@moarvex/hooks-claude-code',
  'packages/experimental/hooks-codex': '@moarvex/hooks-codex',
  'packages/experimental/webhook': '@moarvex/webhook',
  'packages/experimental/webhook-github': '@moarvex/webhook-github',
  'packages/experimental/forge-gitlab': '@moarvex/forge-gitlab',
  'packages/experimental/deepseek-chat-import': '@moarvex/deepseek-chat-import',
  'packages/experimental/session-auto-resume': '@moarvex/session-auto-resume',
  'packages/experimental/im': '@moarvex/im',
  'packages/experimental/im-connector': '@moarvex/im-connector',
  'packages/experimental/im-connector-lark': '@moarvex/im-connector-lark',
  'packages/experimental/im-connector-qq': '@moarvex/im-connector-qq',
  'packages/experimental/client-ui-im-connector': '@moarvex/client-ui-im-connector',
  'packages/experimental/im-bundle': '@moarvex/im-bundle',
  'packages/experimental/im-session-commands': '@moarvex/im-session-commands',
  'packages/experimental/im-telegram-store': '@moarvex/im-telegram-store',
  'packages/experimental/speech-to-text-deepseek': '@moarvex/speech-to-text-deepseek',
  'packages/experimental/sandbox-policy-git': '@moarvex/sandbox-policy-git',
  'packages/experimental/client-ui-connectors': '@moarvex/client-ui-connectors',
  'packages/experimental/client-ui-environment': '@moarvex/client-ui-environment',
  'packages/experimental/text-to-speech': '@moarvex/text-to-speech',
  'packages/experimental/text-to-speech-deepseek': '@moarvex/text-to-speech-deepseek',
  'packages/experimental/read-aloud': '@moarvex/read-aloud',
  'packages/experimental/client-ui-read-aloud': '@moarvex/client-ui-read-aloud',
  'packages/experimental/read-aloud-bundle': '@moarvex/read-aloud-bundle',
  'packages/experimental/client-ui-sidechat': '@moarvex/client-ui-sidechat',
  'packages/experimental/llm-mock': '@moarvex/llm-mock',
} satisfies Record<`packages/experimental/${string}`, `@moarvex/${string}`>

/** Legacy npm namespace, allowed only in `LEGACY_PREFIXED_EXPERIMENTAL_PACKAGE_DIRECTORIES`. */
export const EXPERIMENTAL_PACKAGE_NAME_PREFIX = '@moarvex/experimental-'

/** Existing experimental packages that keep the legacy prefix until a rename; this list must not grow. */
export const LEGACY_PREFIXED_EXPERIMENTAL_PACKAGE_DIRECTORIES: readonly string[] = [
  'packages/experimental/api-speech-to-text',
  'packages/experimental/auto-review',
  'packages/experimental/badge-skill-bundle',
  'packages/experimental/browser-use-chrome-devtools-mcp',
  'packages/experimental/browser-use-playwright-mcp',
  'packages/experimental/browser-use-runtime',
  'packages/experimental/browser-use-stagehand-native',
  'packages/experimental/claude-code-mods',
  'packages/experimental/client-ui-claude-code-mods',
  'packages/experimental/client-ui-cot-translation',
  'packages/experimental/client-ui-forge',
  'packages/experimental/client-ui-stats',
  'packages/experimental/client-ui-voice-input',
  'packages/experimental/computer-use-cua-driver-mcp',
  'packages/experimental/computer-use-cua-driver-native',
  'packages/experimental/cot-translation-bundle',
  'packages/experimental/forge',
  'packages/experimental/forge-bundle',
  'packages/experimental/forge-github',
  'packages/experimental/forge-session',
  'packages/experimental/inspector',
  'packages/experimental/inspector-profile',
  'packages/experimental/liveshare',
  'packages/experimental/liveshare-protocol',
  'packages/experimental/plugin-market-bundle',
  'packages/experimental/ralph-bundle',
  'packages/experimental/session-inspector',
  'packages/experimental/session-search',
  'packages/experimental/session-titles-bundle',
  'packages/experimental/speech-to-text',
  'packages/experimental/speech-to-text-sensevoice',
  'packages/experimental/subagent-oar',
  'packages/experimental/terminal-bundle',
  'packages/experimental/tool-subagent-oar',
  'packages/experimental/tool-worktree',
  'packages/experimental/translator',
  'packages/experimental/voice-input-bundle',
  'packages/experimental/webworker-packer',
  'packages/experimental/webworker-runtime',
  'packages/experimental/worktree',
]
const unprefixedNames = new Set(Object.values(EXPERIMENTAL_PACKAGE_NAME_EXCEPTIONS))

/**
 * Identify an experimental npm package independently of its installed directory.
 * @param name - complete npm package name, without a version or subpath.
 * @returns Whether the name uses the legacy prefix or appears in `EXPERIMENTAL_PACKAGE_NAME_EXCEPTIONS`.
 */
export function isExperimentalPackageName(name: string): boolean {
  return name.startsWith(EXPERIMENTAL_PACKAGE_NAME_PREFIX) || unprefixedNames.has(name)
}

/**
 * Find experimental identities in module ids, paths, subpaths, or npm alias specifications.
 * @param reference - package reference or bundler/runtime module identifier.
 * @returns Whether a delimited package name identifies an experimental capability.
 */
export function hasExperimentalPackageReference(reference: string): boolean {
  const normalized = reference.replaceAll('\\', '/')
  return [...normalized.matchAll(/(?:^|[/:\u0000])(@moarvex\/[^/@?#:\s]+)(?=$|[/@?#:])/g)]
    .some(([, name]) => name !== undefined && isExperimentalPackageName(name))
}

/**
 * Derive the package-owned plugin record namespace without changing persisted names.
 * @param name - complete experimental npm package name.
 * @returns Capability suffix, or undefined for a non-experimental name.
 */
export function experimentalPackageRecordNamespace(name: string): string | undefined {
  if (!isExperimentalPackageName(name)) return undefined
  return name.slice(name.startsWith(EXPERIMENTAL_PACKAGE_NAME_PREFIX) ? EXPERIMENTAL_PACKAGE_NAME_PREFIX.length : '@moarvex/'.length)
}

/** Experimental packages excluded from public releases and npm baselines. */
export const PRIVATE_EXPERIMENTAL_PACKAGE_DIRECTORIES: readonly string[] = []

/**
 * Whether an experimental package publishes under the default-public policy.
 * @param directory - repository-relative package directory.
 * @param privateDirectories - experimental directories excluded from publication.
 * @returns Whether the package publishes with the moa family.
 */
export function isPublicExperimentalPackageDirectory(
  directory: string,
  privateDirectories: readonly string[] = PRIVATE_EXPERIMENTAL_PACKAGE_DIRECTORIES,
): boolean {
  return /^packages\/experimental\/[^/]+$/.test(directory)
    && !privateDirectories.includes(directory)
}
