# Loadable Harness plugin packages

This file is GENERATED from workspace manifests (`scripts/gen-plugin-packages.ts`) and verified fresh by `pnpm run verify-plugin-packages` (part of `doc-sync`); do not edit it by hand.

Every package below exports a Cordis plugin that a bundle patch can name in a Loader row. `Config` marks packages whose row accepts a `config` mapping; read the mounted schema from `Config.listConfigs` through `cordis_inspect` (filter by `name`, then query the `entry` id) when available, otherwise from the package README. Packages under `experimental` are pre-stable.

## account

| Package | Config | Description |
|---|---|---|
| `@moarvex/deepseek-account` | yes | Sign in to DeepSeek and manage account credentials and notifications |
| `@moarvex/deepseek-auth` | no | DeepSeek request authentication (ctx.deepseekAuth): choose between the API key and the account sign-in for one DeepSeek API request and release its headers |

## acp

| Package | Config | Description |
|---|---|---|
| `@moarvex/acp` | yes | Automation-only Agent Client Protocol server for driving Moarvex agents over JSON-RPC stdio |

## api

| Package | Config | Description |
|---|---|---|
| `@moarvex/api-gateway` | yes | Typert Remote Host dispatcher and Client API endpoint |
| `@moarvex/api-job-controller` | yes | Job Remote observation stream and the reference-counted client job-output service |
| `@moarvex/api-remote-access` | no | Method-level Remote access control for non-owner Peers and the per-Peer access snapshot |
| `@moarvex/api-remotes` | no | Remote BFF assembly for application-selected Host capabilities |
| `@moarvex/api-session-controller` | yes | Session Remote commands, cold reads, and live control transport |
| `@moarvex/api-settings-controller` | yes | Remote owner for the configuration surfaces over the settings-domain seams |
| `@moarvex/api-terminal-controller` | yes | Session-owned interactive terminals with shell discovery, screen recovery and typed Remote control |
| `@moarvex/api-workspace-controller` | yes | Workspace Remote commands and reconnect-safe state transport |
| `@moarvex/api-workspace-files` | yes | Workspace file service and Client resource provider: bounded reads, directory listing, and live metadata over the workspaceFiles Remote namespace, plus verified native desktop opening over desktopFiles |

## attachment

| Package | Config | Description |
|---|---|---|
| `@moarvex/attachment-local` | yes | Private content-addressed MOARVEX_HOME attachment storage |

## boot

| Package | Config | Description |
|---|---|---|
| `@moarvex/config-editor` | no | Persist plugin configuration through profile patches and Loader reconciliation |
| `@moarvex/hmr` | yes | Coordinated module and profile configuration hot reload |
| `@moarvex/plugin-manager` | yes | Current-profile plugin and bundle management shared by moa CLI, Web and agent tools |
| `@moarvex/plugin-market` | yes | Configured plugin market indexes for the Web Discover page and the plugin_market agent tool |
| `@moarvex/remote-config` | yes | Periodic remote configuration retrieval with persistent validated snapshots |

## browser-use

| Package | Config | Description |
|---|---|---|
| `@moarvex/browser-use` | no | Exclusive named browser-use provider registration |

## bundle

| Package | Config | Description |
|---|---|---|
| `@moarvex/acp-app` | no | The moa ACP profile bundle: automation-only JSON-RPC stdio and process lifecycle over moa-base |
| `@moarvex/headless` | yes | The moa one-shot bundle: a direct core Agent/Session runner over moa-base with no Host, HTTP, or browser layer |
| `@moarvex/sdk-app` | yes | The moa SDK profile bundle: stdio JSON-RPC serving and process lifecycle over moa-base |
| `@moarvex/web-app` | yes | The moa browser-surface bundle: the web patch layer over moa-base plus the runtime glue plugin (frontend dist serving, bash runtime variables, URL line) |

## client

| Package | Config | Description |
|---|---|---|
| `@moarvex/client-config` | no | Types of browser-synced plugin configuration |
| `@moarvex/client-connection` | yes | Authenticated RPC transport and generation lifecycle |
| `@moarvex/client-file-upload` | no | Agent-scoped browser file upload, streaming intake, and staged receipt service |
| `@moarvex/client-hmr` | yes | Web client graph and rebuilt-bundle delivery over an authenticated Remote stream |
| `@moarvex/client-locale` | no | Locale plugin: Host-backed preference, extensible language catalog, browser fallback, and typed built-in dictionaries |
| `@moarvex/client-modules` | no | Client module system, dual-face: node half composes the __MOARVEX_BOOT__ entry graph (incremental moa.client scan, bundle route, index tap, webPlugins service); browser half is the lazy-CJS module table the vendored cordis Loader consumes as its internal seam |
| `@moarvex/client-product-analytics` | yes | Desktop product event collection and authenticated Host reporting |
| `@moarvex/client-remote-connection` | yes | QR login, private login links, and owner-approved browser pairing |
| `@moarvex/client-resources` | no | Unified client resource model: protocol-registered providers turn URL addresses into live values, consumed through the useResource global standard hook |
| `@moarvex/client-script-realm` | no | Direct-reference script environments and Cordis-owned provider registration |
| `@moarvex/client-script-realm-iframe` | no | Optional iframe ScriptRealm provider |
| `@moarvex/client-shortcuts` | yes | Application keyboard command registry and physical-key routing |
| `@moarvex/client-ui-account-notifications` | yes | Display account notifications and refresh localized content |
| `@moarvex/client-ui-action-cards` | no | Action cards below completed answers: the shared card frame, kind bodies and the layer that hides the answer blocks offering them |
| `@moarvex/client-ui-agent-preset` | no | Agent-preset surfaces: the default for later sessions, this session's seat, and the composition editor |
| `@moarvex/client-ui-agent-team` | no | Web shared task board for a subagent tree |
| `@moarvex/client-ui-approval` | no | Approval composer takeover over the scoped Remote Event waterfall |
| `@moarvex/client-ui-attachment` | no | Dynamic attachment presentation plugin for conversation input, message-image, and trajectory image slots |
| `@moarvex/client-ui-brand-official` | no | Official Moarvex brand artwork and click-triggered home background |
| `@moarvex/client-ui-chat` | no | Chat Conversation target, node definitions, renderers, and details surface |
| `@moarvex/client-ui-commands` | no | Client command surface: global directory cache, '/' source, three command UI kinds, popupSelect registry |
| `@moarvex/client-ui-connector-account` | no | Connector account surfaces: the Host registry CLI app plugins and MCP connectors register their accounts with, and the Plugins page section, title tag, activation prompt, and notices it serves over one Remote |
| `@moarvex/client-ui-context-menu` | yes | Typed, plugin-extensible context menus with captured targets and shared Web presentation |
| `@moarvex/client-ui-conversation` | no | Target-neutral Conversation assembly, shell, composer, queue, and view navigation |
| `@moarvex/client-ui-creation-recommendations` | no | Body of the personalized page card: location choice, creation progress, Undo and Restore |
| `@moarvex/client-ui-deliverables` | no | Changed-files card with per-file comparison tabs, delivery cards, and clickable final-response file references for Web |
| `@moarvex/client-ui-directory-picker-browse` | no | In-app directory browsing surface: provider of the `directory.browser.web` Component Factory, rendering the host's listing and creation primitives |
| `@moarvex/client-ui-directory-picker-native` | no | Native directory-picker surface: provider of the `directory.browser.native` Component Factory, a renderless driver of the local Desktop or Host OS chooser |
| `@moarvex/client-ui-dockkit` | no | Docking layout kit: split-tree engine with invertible operations, and the React components that render and drive it (zero cordis) |
| `@moarvex/client-ui-entry-customization` | no | Customize plugin entries in the left sidebar, conversation views, and right sidebar, and quickly create new plugins. |
| `@moarvex/client-ui-file-actions` | no | Original-file saving and image clipboard actions for Web and Desktop |
| `@moarvex/client-ui-file-drag` | no | Application-owned file drag transfers and localized failure feedback |
| `@moarvex/client-ui-goal` | no | Session goal surface: GoalBar docked above the composer, read from the goal session projection |
| `@moarvex/client-ui-input-trigger` | no | Input trigger pipeline: '/' and '@' detection, candidate menu, pick routing to registered sources |
| `@moarvex/client-ui-jobs` | no | Session panel background-job list with on-demand streaming record panels |
| `@moarvex/client-ui-layout` | no | Shell plugin: three-column AppFrame with drag handles, ctx.layout viewing-state service (navigation + panels) |
| `@moarvex/client-ui-message-feedback` | no | The Web feedback surface: per-message Like/Dislike in the assistant-message action strip and the feedback dialog behind both ratings and /feedback, backed by the messageFeedback and sessionFeedback Host Remotes |
| `@moarvex/client-ui-model-selection` | no | Model selection over the shared model catalog, Session projection, and session.selectModel |
| `@moarvex/client-ui-open-in-app` | no | Session application submenus and native opening controls for directories and previewed files |
| `@moarvex/client-ui-permission-presets` | no | Permission surfaces: a new-session default in General settings and a current-session /permission popup over the permissions projection |
| `@moarvex/client-ui-plan` | no | Plan mode controls, persistent transcript plan cards, and sidebar Markdown previews |
| `@moarvex/client-ui-plugin-manager` | yes | Plugin management for the moa web client: the sidebar Plugins panel installs, enables, disables, retries, and composes installed plugin packages |
| `@moarvex/client-ui-plugin-market` | no | Discover tab of the moa web Plugins page: browse configured plugin market indexes and install their bundles |
| `@moarvex/client-ui-plugin-recommendations` | no | Official plugin card body with catalog text and enabling |
| `@moarvex/client-ui-primitives` | no | Pure React atoms for the moa web UI: controls, icons, markdown, and JSON inspectors (zero cordis) |
| `@moarvex/client-ui-react` | no | React, React DOM, and TanStack Virtual, provided to the browser module table by one replaceable row |
| `@moarvex/client-ui-reference` | no | Unified Web @file and @session reference source |
| `@moarvex/client-ui-renderer` | no | Browser UI renderer: React slot bindings, ctx.uiRenderer, and the assembled application root |
| `@moarvex/client-ui-responsive` | no | Window media-query answers and mobile-device detection for every Web Client Slot component |
| `@moarvex/client-ui-schedule` | no | Host task management page and Session reminder catalog |
| `@moarvex/client-ui-secret-mask` | no | Web display masking for recognized credentials in sent user text |
| `@moarvex/client-ui-session` | no | Session Controller adapter for React and session-scoped slots |
| `@moarvex/client-ui-session-panel` | no | Floating Session panel opened from the Session header, composed of sections that plugins register |
| `@moarvex/client-ui-session-status` | no | Client Session status table over Host reading records: running state, the effective pending interaction, and read or unread reminders shared by clients of one Host |
| `@moarvex/client-ui-settings` | no | Settings domain base plugin: shared configuration forms and the canonical settings slot-type contract |
| `@moarvex/client-ui-settings-account` | yes | Manage DeepSeek login and open Platform billing pages |
| `@moarvex/client-ui-settings-agent-loop` | no | Settings page of the agent loop on the moa web client's Plugins page: the parallel tool-call cap of the agent-loop namespace |
| `@moarvex/client-ui-settings-general` | no | Settings ownerless-copy and product onboarding plugin: the General section, shell trigger/header chrome content, settings dictionaries, and the versioned welcome notice |
| `@moarvex/client-ui-settings-models` | yes | Models settings and shared product-onboarding dialogs over existing settings and credential joins |
| `@moarvex/client-ui-settings-session-log` | no | General settings control for Session-log upload with DeepSeek API requests |
| `@moarvex/client-ui-settings-shell` | no | Settings page of the shell executor on the moa web client's Plugins page: the command timeout and the per-stream output cap of the shell namespace |
| `@moarvex/client-ui-settings-subagent` | no | Settings page of Subagent delegation on the moa web client's Plugins page: recursion depth, parallel capacity, the default Subagent model, and the models agents may choose for subagents |
| `@moarvex/client-ui-settings-web-search` | no | Settings page for web search and fetch on the moa web client's Plugins page: the Search and Fetch provider menus, the DeepSeek Search API result count, DeepSeek Search and Fetch API billing, and legacy Messages search settings |
| `@moarvex/client-ui-shortcuts` | no | Keyboard shortcut reference, recording, and local preference editing |
| `@moarvex/client-ui-sidebar` | no | Sidebar plugin: session multi-level tree, search, grouping, state dots |
| `@moarvex/client-ui-sidebar-browser` | no | Sandboxed Web browser tabs for the right Sidebar |
| `@moarvex/client-ui-sidebar-documentpreview` | yes | Extensible Sidebar previews for Office documents, spreadsheets, Markdown, code, images, PDF, HTML, and plain text |
| `@moarvex/client-ui-sidebar-files` | no | The workspace files page and one workspace directory tree per pane beside docked and floating file previews, listed lazily over the workspaceFiles Remote namespace |
| `@moarvex/client-ui-sidebar-right` | no | Right Sidebar: the docking surface's session-bound state, its panel and header expand control, and the navigation service over it |
| `@moarvex/client-ui-sidebar-terminal` | no | Interactive shell tabs for the right Sidebar |
| `@moarvex/client-ui-skill` | no | Web skill references and the dedicated skill tool row |
| `@moarvex/client-ui-slots` | no | Slot registry pure core: typed ordinary Slots and reusable Component Factories, derived props, Store seats, and renderer installation |
| `@moarvex/client-ui-subagent` | no | Subagent conversation catalog, continuation routing UI, and '@' reference source |
| `@moarvex/client-ui-theme` | yes | Theme plugin: Host bootstrap for the pre-plugin palette; ThemeRuntime for light/dark/system state and icon replacements; --dsw-* token styles and Appearance settings row |
| `@moarvex/client-ui-tool` | no | Client Tool call-tree renderer and keyed per-tool presentation slot |
| `@moarvex/client-ui-trajectory` | yes | Trajectory event ledger and timing overview with live tool-result inspection |
| `@moarvex/client-ui-user-questions` | no | Web ask_user_question composer takeover and plan-review presentation UI |
| `@moarvex/client-ui-workflow-run` | no | Durable workflow-run Conversation Node and nested member disclosure for moa web |
| `@moarvex/client-ui-workspace` | no | Workspace picker plugin: one WorkspacePicker registered into the sidebar and empty-state workspace slots |

## compaction

| Package | Config | Description |
|---|---|---|
| `@moarvex/command-compact` | no | Human-facing slash command for explicit session compaction |
| `@moarvex/compaction-basic` | yes | Token-meter-driven compaction policy and LLM summarization backend for the Moarvex |
| `@moarvex/compaction-image-offload` | no | Durable image offload for image-capable routes: replace over-budget request images with placeholders and retry |
| `@moarvex/compaction-tool-result-pruner` | yes | Replay-safe model-free head/middle/tail pruning for tool-result surface nodes |

## computer-use

| Package | Config | Description |
|---|---|---|
| `@moarvex/computer-use` | no | Exclusive named computer-use provider registration |

## connector

| Package | Config | Description |
|---|---|---|
| `@moarvex/cli-account` | yes | Host Service of CLI app plugins: each plugin registers its third-party CLI and account, and the Service gives the model the CLI's absolute path, runs one account operation at a time, and shows the account on the Plugins page |
| `@moarvex/dingtalk` | yes | DingTalk plugin: the official dws CLI with its skills, and sign-in from the Plugins page |
| `@moarvex/feishu` | yes | Feishu plugin: the official lark-cli with its embedded skills, and account connection from the Plugins page |
| `@moarvex/linear` | yes | Linear plugin: Linear's hosted MCP server, authorized through the shared MCP manager |
| `@moarvex/notion` | yes | Notion plugin: Notion's hosted MCP server, authorized through the shared MCP manager |
| `@moarvex/tencent-docs` | yes | Tencent Docs plugin: Tencent Docs' hosted MCP server, authorized through the shared MCP manager |
| `@moarvex/tencent-meeting` | yes | Tencent Meeting plugin: the official tmeet with its skill, and account connection from the Plugins page |
| `@moarvex/upstream-skills` | yes | Host Service of CLI app plugins: each plugin registers its entry skill and a pinned directory of the vendor's GitHub repository, and the Service downloads that directory into the MOA cache and lists the entry skill over it |
| `@moarvex/wecom` | yes | WeCom plugin: the official wecom-cli with its skills, and authorization from the Plugins page |

## context

| Package | Config | Description |
|---|---|---|
| `@moarvex/agent-instructions` | yes | Workspace context loader for AGENTS.md/CLAUDE.md instruction files |
| `@moarvex/file-reference-local` | yes | Local-filesystem ctx.fileReferences provider with bounded fuzzy indexes |
| `@moarvex/harness-dev-context` | no | Model context naming the Moarvex checkout and Web GUI URL without letting either change the system prompt |
| `@moarvex/session-reference` | yes | Cross-session snapshot references and durable untrusted model context (ctx.sessionReferenceResolver) |
| `@moarvex/time-context` | yes | Durable per-step context with the current time and elapsed time |
| `@moarvex/tmux-context` | yes | Opt-in durable per-step context with this agent's tmux pane and window location |

## core

| Package | Config | Description |
|---|---|---|
| `@moarvex/agent` | no | Agent interface, registry, initiator scope, and event vocabulary for the Moarvex |
| `@moarvex/agent-default-model` | yes | Default model selection shared by Agent entry points |
| `@moarvex/agent-loop` | yes | The concrete agent loop plugin for the Moarvex |
| `@moarvex/agent-tool-presentation` | yes | Deprecated tool presentation selector; use moa-tool-registry-native or moa-tool-registry-ptc directly |
| `@moarvex/session-store` | no | Event-sourced session store for the Moarvex: the plugin that provides ctx.sessions |
| `@moarvex/system-prompt` | yes | System prompt assembly registry for the Moarvex |
| `@moarvex/tool-registry-native` | no | Native tool registry plugin |
| `@moarvex/tool-registry-ptc` | yes | PTC program execution, tool bindings, and generated SDK prompts |
| `@moarvex/tools` | no | Tool registry and execution pipeline for the Moarvex |

## credentials

| Package | Config | Description |
|---|---|---|
| `@moarvex/authorization` | no | Authorization seam (ctx.authorization): plugin-owned flows that obtain a credential through a conversation with the human |
| `@moarvex/credentials-local` | yes | File-backed credentials provider ($MOARVEX_HOME/.env under the live process environment) for the Moarvex |

## deliverables

| Package | Config | Description |
|---|---|---|
| `@moarvex/deliverable-file-references` | no | Shared model guidance for file links and deliverables across Moarvex hosts |
| `@moarvex/tool-present` | yes | Explicit workspace file delivery declarations for the Moarvex |
| `@moarvex/workspace-changes` | yes | Per-turn workspace file changes recorded from git working-tree snapshots and whole-file captures, with per-file comparisons, for the Moarvex |

## document

| Package | Config | Description |
|---|---|---|
| `@moarvex/office-kit` | yes | Shared Office rendering, conversion, and recalculation with bounded queues and caching |
| `@moarvex/tool-document` | yes | Model-facing Office tools for rendering, converting, and recalculating documents |

## experimental

| Package | Config | Description |
|---|---|---|
| `@moarvex/client-ui-connectors` | no | Plugins page tab that lists, installs, and opens the official connectors and manages custom MCP servers |
| `@moarvex/client-ui-environment` | no | New Session option that chooses the execution environment and directory the Session's tool calls run in |
| `@moarvex/client-ui-im-connector` | no | IM bots page in the sidebar: add Feishu/Lark or QQ bots by QR code or credentials in a dialog, edit access and dispatch, check readiness |
| `@moarvex/client-ui-office-frame-forwarding` | yes | Experimental Desktop Office native read-only preview |
| `@moarvex/client-ui-read-aloud` | no | Read assistant replies aloud from the message action row |
| `@moarvex/client-ui-sidechat` | no | Branch the conversation at its current point into a side conversation that opens in the right Sidebar |
| `@moarvex/cua` | yes | Shared Computer Use application objects, authorization, and logged tool execution |
| `@moarvex/cua-macos` | yes | macOS native provider for shared Computer Use application and window objects |
| `@moarvex/cua-mcp` | yes | Computer Use as an MCP stdio server: a moa profile bundle that exposes cua_run_code to external agent harnesses |
| `@moarvex/cua-windows` | yes | Windows C# computer use through shared application and window objects |
| `@moarvex/deepseek-chat-import` | yes | Import DeepSeek chat exports as stored Sessions in a chosen Workspace |
| `@moarvex/environment` | yes | Runs tool-owned functions in provider-managed execution processes, with calls back to host handlers |
| `@moarvex/environment-local` | yes | Local execution environment provider using a managed Node process |
| `@moarvex/environment-ssh` | yes | OpenSSH transport for the execution environment, with strict host-key checking |
| `@moarvex/environment-ssh-config` | yes | Execution environments contributed from OpenSSH configuration aliases |
| `@moarvex/experimental-api-speech-to-text` | yes | Authenticated experimental speech transcription for browser clients |
| `@moarvex/experimental-auto-review` | no | Per-tool LLM authorization review for the Moarvex Auto permission preset |
| `@moarvex/experimental-browser-use-chrome-devtools-mcp` | yes | Experimental per-Session Chromium browser tools through chrome-devtools-mcp |
| `@moarvex/experimental-browser-use-playwright-mcp` | yes | Experimental per-Session Chromium browser tools through @playwright/mcp |
| `@moarvex/experimental-browser-use-stagehand-native` | yes | Experimental Stagehand browser tools with separately configured native models |
| `@moarvex/experimental-claude-code-mods` | yes | Experimental bridge: load Claude Code mods (hooks modules) and run their hook chains on Moarvex extension points |
| `@moarvex/experimental-client-ui-claude-code-mods` | no | Web band above the prompt for Claude Code mods: draws each session's mod tree and sends button presses back to the bridge |
| `@moarvex/experimental-client-ui-cot-translation` | yes | Optional machine translation of expanded reasoning, preserving original Session text |
| `@moarvex/experimental-client-ui-forge` | yes | Session panel entries for a Session's change requests, with a worktree option for new Sessions and its Host Remote |
| `@moarvex/experimental-client-ui-stats` | no | Per-turn and per-step context, timing, cache, and tool-cost table contributed as an experimental conversation View |
| `@moarvex/experimental-client-ui-voice-input` | no | Record speech and insert editable text into the conversation draft |
| `@moarvex/experimental-computer-use-cua-driver-mcp` | yes | Experimental computer use through an installed Cua Driver MCP executable |
| `@moarvex/experimental-computer-use-cua-driver-native` | no | Experimental computer-use provider embedding the Cua Driver native npm SDK |
| `@moarvex/experimental-forge` | yes | Provider-neutral change request registry with shared status polling |
| `@moarvex/experimental-forge-github` | yes | GitHub provider for the experimental forge registry, read through the GitHub CLI on the host |
| `@moarvex/experimental-forge-session` | yes | Binds change requests to the Session that created, pushed, or tracked them |
| `@moarvex/experimental-inspector` | yes | Experimental cross-realm CDP hub for Host debugging and Client Runtime inspection |
| `@moarvex/experimental-session-inspector` | no | Experimental virtualized Session log and live Chat group/node inspectors |
| `@moarvex/experimental-speech-to-text` | yes | Experimental speech recognition with independently selectable providers |
| `@moarvex/experimental-speech-to-text-sensevoice` | yes | Local SenseVoice ONNX transcription with a managed sherpa-onnx process |
| `@moarvex/experimental-subagent-oar` | yes | Experimental one-shot subagents through OAR runtimes |
| `@moarvex/experimental-tool-subagent-oar` | yes | Delegate standalone tasks to configured external subagent providers |
| `@moarvex/experimental-tool-worktree` | no | Model tool that creates and enters a new Git worktree |
| `@moarvex/experimental-translator` | yes | Machine translation with reusable Session results |
| `@moarvex/experimental-worktree` | yes | Creates a named Git worktree and changes the calling Session working directory |
| `@moarvex/forge-gitlab` | yes | GitLab provider for the experimental forge registry, read and written through the GitLab CLI on the host |
| `@moarvex/frame-forwarding` | yes | Experimental native frame forwarding: transferable channels whose producer processes present frames through Desktop shared textures |
| `@moarvex/hooks-claude-code` | yes | Bridge plugin: run a Claude Code hooks.json / settings hook config on the Moarvex interception seams |
| `@moarvex/hooks-codex` | yes | Bridge plugin: run a Codex hooks.json hook config on the Moarvex interception seams |
| `@moarvex/im` | yes | Platform-neutral IM host: intake, message store, im/message waterfall, hosted sessions, send funnel and output renderers |
| `@moarvex/im-connector` | no | IM bots created at run time: platform registration, bot records and secrets, adapter lifecycle and admission rules |
| `@moarvex/im-connector-lark` | no | Feishu / Lark bots for the IM connector: the lark platform, QR-code app registration and readiness checks |
| `@moarvex/im-connector-qq` | no | QQ official bots for the IM connector: the qq platform, QR-code bot binding and credential checks |
| `@moarvex/im-session-commands` | yes | Slash-command handling at the head of the moa-im message waterfall |
| `@moarvex/im-telegram-store` | no | Durable session storage of the Telegram IM adapter: authorization keys as credential records, update cursors and caches in a storage domain |
| `@moarvex/llm-mock` | yes | Keyless mock model route that answers every call with fixed text |
| `@moarvex/read-aloud` | yes | Experimental paced read-aloud of assistant replies for browser clients |
| `@moarvex/sandbox-policy-git` | no | Grants a Session that works in a linked Git worktree write access to its repository's Git directory |
| `@moarvex/session-auto-resume` | yes | Resume the Sessions a Host restart interrupted, asking first when the previous Host process stopped soon after starting |
| `@moarvex/session-title-all-prompts-llm` | yes | All-user-messages LLM provider plugin for Moarvex session titles |
| `@moarvex/skill-badge` | no | Bundled moa badge skill provider for Moarvex |
| `@moarvex/speech-to-text-deepseek` | yes | DeepSeek speech recognition through the /v1/tools/asr API, authenticated by the DeepSeek account or API key |
| `@moarvex/terminal-panel` | yes | Persistent Agent terminals shown in the Web sidebar, plus read-only access to the user's terminals |
| `@moarvex/text-to-speech` | yes | Experimental speech synthesis with independently registered providers |
| `@moarvex/text-to-speech-deepseek` | yes | DeepSeek speech synthesis through the /v1/tools/tts API, authenticated by the DeepSeek account or API key |
| `@moarvex/timeline` | yes | Replace Todo in long-running sessions with task trees, a live progress bar, and timed reports |
| `@moarvex/tool-environment` | yes | Lets the model switch the host that tool calls run on among registered execution environments |
| `@moarvex/tool-ralph` | yes | Model-facing fresh-agent Ralph loop over the workflow and subagent seams |
| `@moarvex/tool-session-query` | yes | Workspace-authorized model-facing session history search, trace, and event read tools |
| `@moarvex/tool-terminal` | yes | Six model-facing persistent PTY tools with owner isolation and generic background-job integration |
| `@moarvex/webhook` | no | Fire-and-forget webhook rule runtime that creates Workspace-backed Moarvex Sessions |
| `@moarvex/webhook-github` | yes | Signed GitHub HTTP webhook adapter for the Moarvex webhook runtime |

## extensions

| Package | Config | Description |
|---|---|---|
| `@moarvex/client-ui-cordis` | no | Cordis dynamic-plugin definition card: the keyed cordis_define tool row with its run/stop switch |
| `@moarvex/cordis-client-runner` | no | Browser half of dynamic dual-half plugin packages: event subscription, closure evaluation, guard facade, and loader entries |
| `@moarvex/cordis-host-runner` | yes | Dynamic package definition registry, host-half sandbox lifecycle, and invoke handler table for model-mounted dual-half packages |
| `@moarvex/creation-recommendations` | no | Create persistent removable interface plugins from explicit conversation needs |
| `@moarvex/plugin-recommendations` | no | Official plugin suggestions with explicit user activation and persistent conversation decisions |
| `@moarvex/tool-cordis` | no | Read-only runtime API inspection for Harness plugin development |

## feedback

| Package | Config | Description |
|---|---|---|
| `@moarvex/command-feedback` | no | Log-only session feedback: the record event, the sessionFeedback Host Remote, and the human-facing slash command |
| `@moarvex/message-feedback` | yes | Canonical Session-log ratings and notes for finalized assistant messages |

## fs

| Package | Config | Description |
|---|---|---|
| `@moarvex/fs-local` | yes | Local-filesystem implementation of the Moarvex filesystem seam (ctx.fs) |
| `@moarvex/fs-observation-policy` | no | File-context policy plugin for the Moarvex — observed-state, read-before-edit, and version-guarded write/edit added over the ctx.fs provider seam through the fs/* event gate (no service API) |
| `@moarvex/fs-sandbox` | yes | Sandbox-enforcing implementation of the Moarvex filesystem seam: fences write/edit by the per-call sandbox mode (read-only denies mutation, workspace-write contains it to the workspace + temp roots) while reads pass through |
| `@moarvex/tool-fs` | yes | Model-facing filesystem tools (read, write, edit) over the Moarvex filesystem seam (ctx.fs) |
| `@moarvex/tool-fs-search` | yes | Model-facing filesystem discovery tools (glob, grep) backed by the packaged ripgrep binary (@vscode/ripgrep) |
| `@moarvex/tool-str-replace-editor` | yes | Model-facing view, create, literal replace, and line insert tool over the Harness filesystem service |

## goal

| Package | Config | Description |
|---|---|---|
| `@moarvex/command-goal` | no | Human-facing slash command for persisted same-session goals |
| `@moarvex/goal` | yes | Event-sourced same-session goal state and lifecycle service for the Moarvex |
| `@moarvex/goal-round-driver` | no | Race-fenced same-session goal-round driver |
| `@moarvex/tool-goal` | yes | Model-facing same-session goal tools with execution-time authority checks |

## guard

| Package | Config | Description |
|---|---|---|
| `@moarvex/repeat-tool-reminder` | yes | Repeat-tool-call guard plugin: advisory reminders when an agent loops on identical tool calls |
| `@moarvex/tool-call-timeout-policy` | no | Tool-call timeout policy: a tools/execute wrapper that arms a per-tool deadline on exec.signal and returns TOOL_TIMEOUT when it wins |

## host

| Package | Config | Description |
|---|---|---|
| `@moarvex/host-authentication-desktop` | yes | Desktop private-channel authentication provider |
| `@moarvex/host-authentication-token` | yes | Default token authentication provider and HTTP cookie exchange |
| `@moarvex/host-directory-picker-auto` | no | Adaptive directory picker: resolves the host situation at boot, mounts the native or browse backend, and advertises that choice to its browser half, which fills ui-workspace's directory flows with the matching surface Factory |
| `@moarvex/host-directory-picker-browse` | yes | In-app browsing backend of the directory-picker seam (listing/creation primitives over the host filesystem) |
| `@moarvex/host-directory-picker-native` | no | Native-OS-chooser backend of the directory-picker seam for the Moarvex web GUI host |
| `@moarvex/host-frontend-static` | yes | SPA dist server for the Web shell: owns the webserver fallback seat, serving explicit index entries and static assets with traversal rejection and 404 misses |
| `@moarvex/host-open-in-app` | yes | Host half of open-in-app: resolved application catalog, icons, and the launch endpoint as three webServer routes |
| `@moarvex/host-plugin-inventory` | no | Read-only Remote projection of current Cordis Loader plugin state |
| `@moarvex/host-product-telemetry-otel` | yes | Explicit product usage events exported through OpenTelemetry HTTP logs |
| `@moarvex/host-webserver` | yes | Web route-registration plugin: HTTP and upgrade routes, per-Peer index transform taps, and static dist fallback |

## interaction

| Package | Config | Description |
|---|---|---|
| `@moarvex/action-cards` | yes | Optional action cards below answers: card state, user actions and status notices |
| `@moarvex/commands` | no | Plugin-owned human command registry for Moarvex UIs |
| `@moarvex/permission-presets` | yes | User-facing permission presets (ctx.permissionPresets) for the Moarvex: one product-level Permissions select bundling the sandbox-mode and approval-policy knobs, written through to their own session events |
| `@moarvex/tool-ask-user` | yes | Model-facing ask_user_question tool over the ctx.userQuestions seam |
| `@moarvex/user-approval` | yes | User-approval seam (ctx.approval) for the Moarvex: one-shot permission decisions dispatched to composed answerers over the approval/request waterfall, fail-closed by default |
| `@moarvex/user-questions` | no | Abstract user-questions seam (ctx.userQuestions) for asking the human during agent runs |

## jobs

| Package | Config | Description |
|---|---|---|
| `@moarvex/jobs-local` | yes | Process-local implementation of the Moarvex background job registry seam |
| `@moarvex/tool-jobs` | yes | Model-facing background job control tools (job_output, job_list, job_kill) over the ctx.jobs registry |

## llm

| Package | Config | Description |
|---|---|---|
| `@moarvex/deepseek-llm-api-extensions` | no | Additive request-field registry for the official DeepSeek LLM API adapter |
| `@moarvex/llm` | no | Provider-neutral LLM service interface for the Moarvex |
| `@moarvex/llm-deepseek-account` | yes | DeepSeek account provider authentication and discovery |
| `@moarvex/llm-deepseek-api-key` | yes | DeepSeek api-key provider authentication and discovery |
| `@moarvex/llm-pi-ai` | yes | pi-ai-backed DeepSeek adapter for the Moarvex LLM seam (design-verification twin of moa-llm-deepseek) |
| `@moarvex/llm-retry` | yes | Provider-routed LLM request retry policy for the Moarvex |
| `@moarvex/plugin-package-inventory-deepseek` | yes | Active Loader-backed plugin package inventory for official DeepSeek LLM API requests |
| `@moarvex/token-meter` | yes | Replay-aware token measurement service (ctx.tokenMeter) for the Moarvex |

## lsp

| Package | Config | Description |
|---|---|---|
| `@moarvex/lsp` | no | Abstract LSP capability seam (ctx.lsp) for the Moarvex — language-server provider registry keyed by branded id and extension mapping, order-independent per-query selection, normalized definition/references/implementation/hover requests and results, and the LspError taxonomy |
| `@moarvex/lsp-stdio` | yes | Generic stdio language-server provider for the Moarvex LSP capability seam (ctx.lsp) — spawns configured servers, translates JSON-RPC, and serves transient-open goToDefinition/findReferences/goToImplementation/hover queries in the host filesystem namespace |
| `@moarvex/tool-lsp` | yes | Model-facing lsp tool over the Moarvex LSP capability seam (ctx.lsp) — one read-only tool with goToDefinition/findReferences/goToImplementation/hover operations, one-based UTF-16 cursor coordinates, bounded location rendering, and hover normalization |

## mcp

| Package | Config | Description |
|---|---|---|
| `@moarvex/mcp-account` | no | MCP connector accounts on the Plugins page: each connector's OAuth server in the connector account registry, authorized through the MCP manager |
| `@moarvex/mcp-client` | yes | MCP client bridge: connects to MCP servers and registers their tools on ctx.tools |
| `@moarvex/mcp-manager` | yes | MCP server manager: a settings-driven fleet of mcp-client instances with runtime status, restart, and probe |
| `@moarvex/mcp-resources` | no | Scoped MCP resource discovery and reading through shared model tools |

## plan

| Package | Config | Description |
|---|---|---|
| `@moarvex/plan-mode` | yes | Logged per-agent plan mode with deployment guidance, a direct slash command, and a user-reviewed exit |

## preset

| Package | Config | Description |
|---|---|---|
| `@moarvex/agent-preset` | yes | Declare an Agent capability composition in Cordis YAML |
| `@moarvex/agent-preset-registry` | yes | Declarative Agent preset registry and profile-backed editing |
| `@moarvex/persona` | yes | Composition-authored deployment persona section for the Moarvex |

## ptc-runtime

| Package | Config | Description |
|---|---|---|
| `@moarvex/ptc-runtime-node` | yes | Node PTC execution with async function, REPL, scoped REPL and VM Script evaluators and optional retained state |

## sandbox

| Package | Config | Description |
|---|---|---|
| `@moarvex/sandbox-local` | yes | Local process-sandbox backends for the Moarvex sandbox seam: bwrap, the npm-distributed landlock-run launcher, macOS Seatbelt, or the Windows ACL restricted-token runner — functionally probed, fail-closed |
| `@moarvex/sandbox-policy` | yes | Per-call sandbox policy resolver and current model context: deployment fallbacks plus each session's mode and workspace root, shared by every enforcing capability family |

## schedule

| Package | Config | Description |
|---|---|---|
| `@moarvex/schedule` | yes | Host-wide durable reminders with shared management and delivery to existing or new Sessions |
| `@moarvex/tool-schedule` | no | Model-facing scheduled task tools (schedule_create, schedule_list, schedule_view, schedule_edit) over the Host ctx.schedule service |

## sdk

| Package | Config | Description |
|---|---|---|
| `@moarvex/sdk-jsonrpc-server` | yes | Stdio JSON-RPC server plugin for out-of-process Moarvex SDK clients |

## session

| Package | Config | Description |
|---|---|---|
| `@moarvex/message-quotes` | no | Selected-text quotation and Markdown blockquote presentation |
| `@moarvex/session-checkpoint-policy` | no | Semantic session durability checkpoints before model requests and tool side effects |
| `@moarvex/session-data-persisted` | no | Persisted SessionData service (ctx.sessionData): in-memory Session logs stored through the mounted session persistence backend |
| `@moarvex/session-log-deepseek` | yes | Incremental lossless session-log request extension for the official DeepSeek LLM API |
| `@moarvex/session-persistence-jsonl` | yes | JSONL durable session persistence backend for the Moarvex |
| `@moarvex/session-persistence-sqlite` | yes | SQLite Session event storage backend for the Moarvex |
| `@moarvex/session-projection` | no | Session-projection seam: the merge-extensible projection type table, the provider contract, and the ctx.sessionProjections registry serving whole current values of log-derived per-session state |
| `@moarvex/session-projection-cache` | yes | Persisted projection cache (ctx.sessionProjectionCache): durable per-session checkpoint records on the session_projcache storage domain (per-record layout), throttled write-behind, and the cached listing read |
| `@moarvex/session-stats` | no | Whole-log conversation counts and wall times projection (sessionStats) for the Moarvex |
| `@moarvex/session-telemetry-otel` | yes | Feedback-authorized Session logs over byte-bounded OpenTelemetry HTTP requests |
| `@moarvex/session-title` | yes | Log-backed session title service and provider registry for the Moarvex |
| `@moarvex/session-title-first-prompt-llm` | yes | First-message LLM provider plugin for Moarvex session titles |
| `@moarvex/session-turn-outline` | no | Whole-log turn outline projection (turnOutline) for the Moarvex |
| `@moarvex/tool-session-control` | no | Send model-authored messages to ordinary Web Sessions with acceptance receipts |
| `@moarvex/working-directory` | yes | Session working directories with durable changes and model context |

## session-query

| Package | Config | Description |
|---|---|---|
| `@moarvex/session-log-export` | yes | Web Session-log ZIP export and Session Markdown copy |
| `@moarvex/session-query-sqlite` | yes | Concrete ctx.sessionQuery backend with SQLite FTS5 search |
| `@moarvex/tool-session-list` | no | Read-only paginated Workspace and Session metadata tools |

## settings

| Package | Config | Description |
|---|---|---|
| `@moarvex/settings` | no | Abstract user-settings seam (ctx.settings) for the Moarvex |

## shared-texture

| Package | Config | Description |
|---|---|---|
| `@moarvex/shared-texture` | no | Host and Client shared-texture Cordis services (ctx.sharedTexture) and renderer bridge types |

## shell

| Package | Config | Description |
|---|---|---|
| `@moarvex/bash-local` | yes | Local-subprocess implementation of the Moarvex bash executor seam |
| `@moarvex/bash-sandbox` | yes | Sandbox-consuming implementation of the Moarvex bash executor seam (confines every command via ctx.sandbox, reports denial/enforcement result facts) |
| `@moarvex/pwsh-local` | yes | Local PowerShell implementation of the Moarvex bash executor seam |
| `@moarvex/pwsh-sandbox` | yes | Sandbox-consuming implementation of the Moarvex PowerShell executor seam (confines every command via ctx.sandbox, reports denial/enforcement result facts) |
| `@moarvex/shell-env` | yes | Tool-independent managed MOARVEX_* shell environment registry |
| `@moarvex/tool-bash` | yes | Model-facing bash tool with optional generic background-job and sandbox-escalation support |
| `@moarvex/tool-bash-persistent` | yes | Model-facing owner-scoped persistent Bash tool backed by the Harness PTY service |
| `@moarvex/tool-pwsh` | yes | Model-facing pwsh tool over the bash executor seam |
| `@moarvex/tool-pwsh-persistent` | yes | Model-facing owner-scoped persistent PowerShell tool backed by the Harness PTY service |

## skill

| Package | Config | Description |
|---|---|---|
| `@moarvex/skill` | yes | Agent skill provider registry for the Moarvex |
| `@moarvex/skill-filesystem` | yes | Local filesystem skill provider for the Moarvex |
| `@moarvex/skill-office` | yes | Bundled Word, PowerPoint, and Excel workflows and Office operation guidance |
| `@moarvex/tool-skill` | yes | Model-facing skill loading tool for the Moarvex |
| `@moarvex/tool-workspace-dependencies` | yes | The load_workspace_dependencies tool: absolute paths into a bundled Python, Node.js, and pnpm payload |

## spill

| Package | Config | Description |
|---|---|---|
| `@moarvex/spill-local` | yes | Local-filesystem implementation of the Moarvex spill storage seam (private session-scoped files) |
| `@moarvex/spill-policy` | yes | Token-budgeted tool-result retention with recoverable text and image paths |

## ssh

| Package | Config | Description |
|---|---|---|
| `@moarvex/fs-ssh` | no | Filesystem provider over the shared POSIX SSH helper |
| `@moarvex/sandbox-ssh` | no | Remote POSIX sandbox argv provider over the shared SSH helper |
| `@moarvex/ssh` | yes | Shared OpenSSH connection and versioned POSIX remote helper |
| `@moarvex/subprocess-ssh` | no | Subprocess and terminal provider over the shared POSIX SSH helper |

## storage

| Package | Config | Description |
|---|---|---|
| `@moarvex/storage` | no | Storage hub (ctx.storage): named backend registry plus mounted data-form facilities for the Moarvex |
| `@moarvex/storage-domain` | yes | Domain data form (ctx.storage.domain): schema-validated, event-emitting KV domains over storage backends for the Moarvex |
| `@moarvex/storage-json` | yes | JSON file KV storage backend for the Moarvex storage hub |
| `@moarvex/storage-sqlite` | yes | SQLite storage backend (kv facet) for the Moarvex storage hub |

## subagent

| Package | Config | Description |
|---|---|---|
| `@moarvex/subagent` | yes | Abstract subagent seam (ctx.subagents): named-provider registry for delegating to child agents |
| `@moarvex/subagent-acp` | yes | Out-of-process ACP subagent backend: drives a child agent in a spawned subprocess over the Agent Client Protocol |
| `@moarvex/subagent-claude-code` | yes | One-shot Claude Code subagent provider over the official Agent SDK |
| `@moarvex/subagent-codex` | yes | One-shot Codex subagent provider over the official app-server protocol |
| `@moarvex/subagent-moa-sdk` | yes | Out-of-process SDK subagent backend: drives a child Moarvex runtime subprocess over stdio JSON-RPC through the TypeScript SDK client |
| `@moarvex/subagent-fork-in-process` | yes | In-process fork subagent backend: runs a child agent seeded with a prefix of the parent's log |
| `@moarvex/subagent-spawn-in-process` | yes | In-process spawn subagent backend: runs a fresh child agent on ctx.agents |
| `@moarvex/tool-subagent` | yes | Model-facing subagent delegation tool over the ctx.subagents seam |
| `@moarvex/tool-subagent-control` | yes | Shared messaging, interruption, and child discovery tools for subagents |

## subprocess

| Package | Config | Description |
|---|---|---|
| `@moarvex/subprocess-local` | no | Local-subprocess implementation of the Moarvex subprocess seam |

## team

| Package | Config | Description |
|---|---|---|
| `@moarvex/agent-team` | yes | Shared task DAG and change waits for subagent trees |
| `@moarvex/tool-agent-team` | yes | Scoped model-facing Agent Teams tools over ctx.agentTeams |

## telemetry

| Package | Config | Description |
|---|---|---|
| `@moarvex/otel` | no | Cordis service for independent ordinary-event and byte-bounded Session-log OTLP channels |

## terminal

| Package | Config | Description |
|---|---|---|
| `@moarvex/terminal` | no | Persistent PTY session seam for the Moarvex — owner-scoped ids, backend registry, interactive sends, reads, signals, and awaited cleanup |
| `@moarvex/terminal-bash` | yes | Persistent shell PTY backend over the Moarvex subprocess terminal primitive |

## test-support

| Package | Config | Description |
|---|---|---|
| `@moarvex/llm-replay` | yes | Replay LLM plugin: short-circuits llm/stream with model chunks reconstructed from a recorded session JSONL (keyless snapshot tests) |

## todo

| Package | Config | Description |
|---|---|---|
| `@moarvex/tool-todo` | yes | Model-facing todo_write tool over the Moarvex event-sourced session log |

## typert

| Package | Config | Description |
|---|---|---|
| `@moarvex/typert-loader` | yes | Loader integration for generated Typert package contributions |

## web

| Package | Config | Description |
|---|---|---|
| `@moarvex/tool-web` | yes | Model-facing web tools (web_search, web_fetch) over the Moarvex web capability seam (ctx.web) |
| `@moarvex/web` | yes | Abstract web access capability seam (ctx.web) for the Moarvex — search/fetch provider registry, registration-order-independent selection, request/result vocabulary, and the WebError taxonomy |
| `@moarvex/web-deepseek-api` | yes | DeepSeek Search and Fetch API providers for the Moarvex web capability seam (ctx.web) |
| `@moarvex/web-fetch-http` | yes | Anonymous HTTP(S) fetch provider for the Moarvex web capability seam (ctx.web) |
| `@moarvex/web-search-deepseek` | yes | DeepSeek-backed search provider (native web_search via the Anthropic-compatible API) for the Moarvex web capability seam (ctx.web) |

## workflow

| Package | Config | Description |
|---|---|---|
| `@moarvex/tool-workflow` | yes | Model-facing workflow tool: run a JavaScript orchestration script over ctx.workflowEngine |
| `@moarvex/workflow-ptc` | yes | Workflow orchestration in the shared sandboxed Node PTC runtime |

## workspace

| Package | Config | Description |
|---|---|---|
| `@moarvex/workspace` | yes | Workspace entity registry (ctx.workspaceRegistry): durable workspace records with validated session attachment over the domain data form for the Moarvex |
