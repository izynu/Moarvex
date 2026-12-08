/** The package names the plugin manager protects, hides, orders, or marks experimental. */

/**
 * Plugin packages the plugin manager refuses to disable or remove, because management itself needs them; a bundle that
 * contains one is read-only as well. Removing a name drops only this `management-required` refusal; the manager's own
 * entry, installation-carried bundles, and unaddressable rows stay protected by their own rules.
 */
export const PROTECTED_PLUGINS: ReadonlySet<string> = new Set([
  '@moarvex/plugin-manager', '@moarvex/cordis-plugin-loader',
  '@moarvex/cordis-plugin-include', '@moarvex/api-gateway',
  '@moarvex/host-webserver', '@moarvex/client-modules',
  '@moarvex/client-ui-plugin-manager',
  '@moarvex/host-plugin-inventory', '@moarvex/typert-registry',
  '@moarvex/api-remotes', '@moarvex/api-remote-access',
  '@moarvex/cordis-plugin-timer', '@moarvex/client-connection',
  '@moarvex/host-frontend-static', '@moarvex/tools',
  '@moarvex/hmr',
])

/**
 * Built-in profile bundles, the standalone worktree tool, the Computer Use MCP profile
 * bundle, and the execution environment option, which have no plugin manager page, also
 * while enabled. Their Host availability and activation stay intact, so a deployment's
 * configuration still enables them.
 */
export const HIDDEN_BUNDLES: ReadonlySet<string> = new Set([
  '@moarvex/base',
  '@moarvex/web-app',
  '@moarvex/desktop-host',
  '@moarvex/headless',
  '@moarvex/sdk-app',
  '@moarvex/acp-app',
  '@moarvex/sdk-minimal',
  '@moarvex/experimental-tool-worktree',
  '@moarvex/cua-mcp',
  '@moarvex/client-ui-environment',
])

/** Bundles whose plugin manager cards and details require the Desktop renderer. */
export const DESKTOP_ONLY_BUNDLES: ReadonlySet<string> = new Set([
  '@moarvex/office-frame-forwarding-bundle',
])

/**
 * The optional bundles the plugin manager's main and More lists rank first, in this order. {@link MORE_BUNDLES}, not
 * this list, decides whether a bundle appears on the main list.
 */
export const EXTENSION_BUNDLES: readonly string[] = [
  '@moarvex/experimental-voice-input-bundle',
  '@moarvex/read-aloud-bundle',
  '@moarvex/experimental-plugin-market-bundle',
  '@moarvex/experimental-auto-review',
]

/**
 * The optional bundles the plugin manager's main list leaves out until the profile enables them; its More list,
 * which includes every eligible bundle, ranks them last in this order.
 */
export const MORE_BUNDLES: readonly string[] = [
  '@moarvex/experimental-inspector-profile',
  '@moarvex/cua-bundle',
  '@moarvex/timeline',
  '@moarvex/experimental-terminal-bundle',
  '@moarvex/experimental-cot-translation-bundle',
  '@moarvex/experimental-session-search',
  '@moarvex/experimental-session-titles-bundle',
  '@moarvex/experimental-badge-skill-bundle',
  '@moarvex/experimental-ralph-bundle',
  '@moarvex/deepseek-chat-import',
  '@moarvex/office-frame-forwarding-bundle',
  '@moarvex/session-auto-resume',
  '@moarvex/subagent-codex',
  '@moarvex/subagent-claude-code',
]

/** Official bundles the plugin manager marks with the Experimental badge. */
export const EXPERIMENTAL_BUNDLES: ReadonlySet<string> = new Set([
  '@moarvex/cua-bundle',
  '@moarvex/cua-mcp',
  '@moarvex/timeline',
  '@moarvex/experimental-terminal-bundle',
  '@moarvex/experimental-voice-input-bundle',
  '@moarvex/read-aloud-bundle',
  '@moarvex/experimental-auto-review',
  '@moarvex/experimental-inspector-profile',
  '@moarvex/experimental-forge-bundle',
  '@moarvex/experimental-tool-worktree',
  '@moarvex/experimental-cot-translation-bundle',
  '@moarvex/experimental-session-search',
  '@moarvex/experimental-session-titles-bundle',
  '@moarvex/experimental-badge-skill-bundle',
  '@moarvex/experimental-ralph-bundle',
  '@moarvex/experimental-plugin-market-bundle',
  '@moarvex/experimental-liveshare',
  '@moarvex/deepseek-chat-import',
  '@moarvex/session-auto-resume',
  '@moarvex/client-ui-connectors',
  '@moarvex/client-ui-environment',
  '@moarvex/office-frame-forwarding-bundle',
])
