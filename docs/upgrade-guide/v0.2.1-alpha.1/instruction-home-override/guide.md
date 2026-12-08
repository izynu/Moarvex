---
kind: upgrade-guide
description: "The `agent-instructions` row no longer accepts `moaHome`; instruction loading always resolves the harness home from `$MOARVEX_HOME` or `~/.moarvex`."
---

# Instruction loading resolves one harness home

English | [中文](guide.zh.md)

## Change

`@moarvex/agent-instructions` removed its `moaHome` config field. The plugin resolves the harness home through `resolveDshHome()` from `@moarvex/home-paths`, like every other harness consumer: the home is `$MOARVEX_HOME` when it is set and non-blank, otherwise `~/.moarvex`, with tilde expansion.

A `cordis.yml`, profile patch, or `--patch` overlay that still sets `moaHome` on the `agent-instructions` row has no effect: the row keeps the stray key and the plugin ignores it, so instruction loading follows the process home. Other providers, such as `skill-filesystem` and `shell-env`, keep their own home fields; this removal covers the instruction loader only.

## Migration

1. Delete `moaHome` from the `agent-instructions` row in `cordis.yml`, `$MOARVEX_HOME/cordis.patch.yml`, `$MOARVEX_HOME/profiles/<profile>/cordis.patch.yml`, and any `--patch` overlay.
2. Where the override pointed at a non-default home, export `MOARVEX_HOME` for the process instead, so every harness consumer reads that home.
3. Confirm with `moa --profile <profile> --dump-config` that the `agent-instructions` row lists only its remaining fields, and that a new session's first request shows `Instructions from: $MOARVEX_HOME/AGENTS.md` (or `~/.moarvex/AGENTS.md`) when that file exists.
