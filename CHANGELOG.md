# Changelog

All notable changes to Moarvex are recorded here. Moarvex is a derivative of [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness), used under the MIT License; the rebrand is the work described below, and the upstream copyright notice stays in [LICENSE](LICENSE).

## 0.2.3-alpha.4

The first Moarvex release. It is a rebrand of Moarvex 0.2.3-alpha.4: the behaviour of the harness is upstream's, and the names, marks, and defaults below are this project's.

### Identity

- Renamed every workspace package from `@moarvex/*` to `@moarvex/*`. The installable command is `@moarvex/moa` with the `moa` binary; the workspace root is `@moarvex/root`.
- Renamed the CLI command to `moa` and the harness home to `~/.moarvex`, with the `MOARVEX_HOME` environment variable and the `MOARVEX_` prefix for the rest of the harness variables.
- Added a new mint mark and a mint-on-near-black palette (#78d8b4 on #111a17). The theme exposes the palette through the `--dsw-static-brand-*` and `--dsw-alias-*` tokens.
- Added install, update, and uninstall scripts that install the `moa` command from a checkout, from the Git repository, or from the published npm package.
- Kept the `deepseek-official` provider route, the `DEEPSEEK_API_KEY` environment variable, and every model id unchanged, so an existing DeepSeek configuration still works.

### Providers

- Added nine provider routes in `packages/bundle/base/providers.cordis.patch.yml`, merged into the `llm-pi-ai` row and dormant until their API key is present: `numes`, `nvidia`, and `groq` over the OpenAI completions API, and `coarena`, `tokenharbor`, `openrouter`, `kenari`, `crowllm`, and `logfare` over the Anthropic messages API.

### Skills

- Added ten bundled skills under `skills/`, mirrored in `packages/bundle/base/skills/`: `binary-analysis`, `containers-cloud`, `host-hardening`, `network-security`, `payloads-wordlists`, `practice-labs`, `security-audit`, `security-recon`, `web-browsing`, and `web-security-testing`.

### Documentation and release kit

- Added [SECURITY.md](SECURITY.md), [NOTICE](NOTICE), this changelog, and this project's [CONTRIBUTING.md](CONTRIBUTING.md) as a bilingual pair with [CONTRIBUTING.zh.md](CONTRIBUTING.zh.md).
- Added the GitHub Pages deployment workflow and the npm release workflow, and the release runbook in [docs/development-release.md](docs/development-release.md).

### Compatibility

This release keeps upstream's version number, `0.2.3-alpha.4`, because it carries upstream's behaviour. Read [SAFETY.md](SAFETY.md) before running it: Moarvex is experimental and has not had a security audit.
