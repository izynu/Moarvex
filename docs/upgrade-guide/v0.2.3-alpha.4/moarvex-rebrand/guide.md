---
kind: upgrade-guide
description: "The CLI, npm scope, home directory, environment prefix, and shipped provider set differ from Moarvex; an upstream user migrates a launcher, a home directory, and provider rows."
---

# Migrating from Moarvex

English | [中文](guide.zh.md)

## Change

Moarvex is a rebranded derivative of Moarvex, released under the same MIT license. It keeps the plugin architecture, the profile and patch model, the Session format, and the file layout under the harness home. The externally perceptible surfaces change:

- The command is `moa`, published as `@moarvex/moa`. It replaces `moa` and `@moarvex/moa`.
- Every package carries the `@moarvex/` scope with no second prefix: `@moarvex/llm-pi-ai` is `@moarvex/llm-pi-ai`, and `@moarvex/base` is `@moarvex/base`. Vendor packages keep their names, so `@moarvex/cordis` is `@moarvex/cordis`.
- The harness home is `~/.moarvex`, overridden by `MOARVEX_HOME`. The default was `~/.moarvex` with `MOARVEX_HOME`.
- The environment prefix is `MOARVEX_`, so `MOARVEX_HOME`, `MOARVEX_TELEMETRY_DISABLED`, and `MOARVEX_USER_AGENT_SUFFIX` are `MOARVEX_HOME`, `MOARVEX_TELEMETRY_DISABLED`, and `MOARVEX_USER_AGENT_SUFFIX`. Variables the launcher exports to child processes, such as `MOARVEX_PROFILE` and `MOARVEX_INSTALL_DIR`, are `MOARVEX_PROFILE` and `MOARVEX_INSTALL_DIR`.
- A bundle declares itself under `moa.profile` or `moa.bundle`, and a compatibility range under `engines.moa`, replacing \1moa.profile`, \1moa.bundle`, and `engines.moa`.
- The shipped bundle adds nine provider routes: `numes`, `nvidia`, `groq`, `coarena`, `tokenharbor`, `openrouter`, `kenari`, `crowllm`, and `logfare`. They merge into the `llm-pi-ai` row and stay dormant until their key resolves. `nvidia`, `groq`, and `openrouter` resolve models from the installed catalog; the other six need model IDs before they serve. The `deepseek-official` and `deepseek-account` routes and the `DEEPSEEK_API_KEY` credential are unchanged.

A profile patch that only overrides a row's config by `id` needs no edit. A row that names a plugin package in `name`, and a profile manifest that lists bundles, does. A stored Session log and the settings under `profiles/` carry no package names and remain readable after the copy.

## Migration

1. Install the new command with `./install.sh` from the Moarvex checkout, or `npx @moarvex/moa web` for a one-off run. Remove the `moa` launcher the installer or Desktop wrote.
2. Move the harness home: `mv ~/.moarvex ~/.moarvex`, and replace a `MOARVEX_HOME` setting with `MOARVEX_HOME`. When you keep both, the two installations no longer share Sessions or credentials.
3. Rename environment variables: change every `MOARVEX_` prefix to `MOARVEX_` in shell startup files and deployment configuration. An unchanged `MOARVEX_HOME` is read by neither build. In `@moarvex/home-paths`, the constants `MOARVEX_HOME` and `MOARVEX_HOME_DIR_NAME` are now `MOARVEX_HOME_ENV` and `MOARVEX_HOME_DIR_NAME`, so a plugin importing them updates that import.
4. Rename package references in any patch, overlay, or profile manifest: `@moarvex/*` becomes `@moarvex/*` as the list above shows, and \1moa.profile`, \1moa.bundle`, and `engines.moa` become `moa.profile`, `moa.bundle`, and `engines.moa`. Run `moa --profile web --dump-config` and confirm every row resolves without a missing-package error.
5. Set the key for a new route by exporting its variable from the table in the [model configuration guide](../../../user/guide/providers.md), then enter a model under **Settings → Models** for `numes`, `coarena`, `tokenharbor`, `kenari`, `crowllm`, or `logfare`. Start the profile and confirm `moa --version` answers and the route's models appear in the picker.
