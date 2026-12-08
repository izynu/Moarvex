# Moarvex

English | [中文](README.zh.md)

[![License: MIT](https://img.shields.io/badge/license-MIT-f0a6c0?labelColor=131215&style=flat-square)](LICENSE) [![Platform: Linux, macOS, Windows](https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20Windows-131215?labelColor=f0a6c0&style=flat-square)](#install) [![Desktop: Windows x64](https://img.shields.io/badge/desktop-Windows%20x64-a9b6f5?labelColor=131215&style=flat-square)](#desktop) [![Website](https://img.shields.io/badge/website-izynu.github.io%2FMoarvex-f0a6c0?labelColor=131215&style=flat-square)](https://izynu.github.io/Moarvex)

<img src=".github/assets/banner.svg" alt="Moarvex: the rose pen mark and wordmark" width="760">

Moarvex (`moa`) is an open-source agent harness. It runs a model-driven agent that reads and edits workspace files, runs commands, calls tools, and keeps a durable Session log. You drive it through a browser UI, the Desktop application, a one-shot headless run, an SDK server, or the ACP automation server.

Every part of the product is a plugin on [Cordis](https://github.com/cordiverse/cordis), and a running `moa` is a plugin tree composed at boot from ordered layers. You extend Moarvex by mounting a plugin beside the others, not by patching a privileged core.

Moarvex is derived from [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness), used under the MIT License. This repository carries a rebrand of that project; the upstream copyright notice stays in [LICENSE](LICENSE).

Current version: `0.2.3-alpha.4`. Moarvex is experimental developer-preview software, so expect compatibility-breaking changes; read [SAFETY.md](SAFETY.md) before running it.

## Install

[`install.sh`](install.sh) installs the `moa` command from this checkout, from the Git repository, or from the published npm package. It needs Node.js 24.22.3 or newer 24.x, or 26.13.1 or newer, on Linux or macOS. The checkout and Git channels also need pnpm. User data under `$MOARVEX_HOME` is never touched. On Windows, use the [Desktop installer](#desktop) instead.

### Install from a checkout

```sh
git clone https://github.com/izynu/Moarvex.git
cd Moarvex
./install.sh
```

The script installs dependencies and compiles the artifacts, writes the launcher to `~/.local/bin/moa`, creates `~/.moarvex/cordis.patch.yml`, adds the binary directory to `PATH`, then checks that `moa --version` answers and that the `web` profile composes. Pass `--dry-run` first to print every step without changing anything.

### Install from the Git repository

```sh
./install.sh --from git
```

This channel clones into `~/.local/share/moarvex/src`, builds there, and installs the same launcher. A later [`update.sh`](update.sh) rebuilds from that checkout.

### Install from the published package

```sh
./install.sh --from npm
```

This channel runs `npm install --prefix ~/.local/lib/moarvex @moarvex/moa@latest` and needs `@moarvex/moa` on the npm registry. If that package is not published, the step fails and the checkout or Git channel is the supported path. `--channel` selects a tag other than `latest`.

### Installer flags

| Flag | Effect |
|---|---|
| `--from source` | Build from the current checkout. This is the default inside a checkout. |
| `--from git` | Clone and build the repository under the data directory. |
| `--from npm` | Install the published package from the registry. |
| `--prefix <dir>` | Choose the install prefix. Default: `~/.local`. |
| `--channel <tag>` | Select the npm tag for the published channel. Default: `latest`. |
| `--home <dir>` | Set the Harness home instead of `~/.moarvex`. |
| `--dry-run` | Print every step and change nothing. |
| `--yes`, `-y` | Accept prompts without asking. |
| `--no-rc` | Leave the shell startup files alone. |
| `--skip-health` | Skip the `moa --version` and profile checks. |

## Desktop

The Desktop application runs the same workspace in a native window, with a bundled runtime, so it does not need Node.js or pnpm on the machine. The Windows x64 build is published as an `.exe` installer:

[Download Moarvex for Windows (x64)](https://github.com/izynu/Moarvex/releases/download/moa-latest/Moarvex-Setup-x64.exe)

Run the installer, then open **Moarvex** from the Start menu. The installer registers the `moa` command in the current user's `PATH`, and the next terminal you open can run it. Installed user data lives under `%USERPROFILE%\.moarvex`, or `%MOARVEX_HOME%` when set, and an uninstall never removes it.

The Desktop application keeps itself current from **Settings → General**. The maintenance row offers **Check for updates**, which downloads, verifies, and installs a newer release, and **Uninstall Moarvex…**, which removes the application from this computer while leaving your Sessions and settings in the Harness home.

Updates, packing, and Windows signing are covered in [`apps/desktop/README.md`](apps/desktop/README.md). The project website is [izynu.github.io/Moarvex](https://izynu.github.io/Moarvex).

## Run

### Run the Web UI

```sh
moa web
```

The command serves the browser UI at `http://127.0.0.1:3080` and opens it for a local launch. An SSH launch prints the host URL only, because the SSH client or editor owns the forwarded address. Pass `--no-open` to serve without opening a browser; `--port 0` lets the operating system pick a free port. The [Web UI guide](docs/user/guide/index.md) continues from the running server.

### Run from source

To run a checkout directly:

```sh
pnpm install
pnpm run build
pnpm moa web
```

`pnpm run build` prepares the repository artifacts, and `pnpm moa web` boots from them without rebuilding. [`install.sh`](install.sh) runs the narrower `pnpm run build:artifacts` when it installs from a checkout.

### Profiles and `moa --help`

`moa --help` lists the launcher's own flags, and `moa --profile web --help` lists the flags of that app. The launcher parses only its flags and passes the rest to the booted app.

A profile is a named composition stored under `$MOARVEX_HOME/profiles/<name>`. It stacks its bundles in order, holds the plugins you install into it, and keeps your own `cordis.patch.yml`. The `web`, `headless`, `sdk`, `sdk-minimal`, and `acp` profiles ship as templates and initialize on first use; `moa <name>` is the same as `moa --profile <name>`. Print the composed tree for any profile:

```sh
moa --profile web --dump-config
```

Any row it prints can be replaced by a patch of your own.

## Model providers

A model provider is a route, a wire protocol, a base URL, a credential variable, and at least one model. The base bundle declares nine routes, and each one stays dormant until it can serve: nothing registers for a route with no key, and nothing registers for a route with no model it can resolve.

Three routes, `nvidia`, `groq`, and `openrouter`, resolve their models from the installed catalog. The other six are hand-declared: the installed catalog does not describe them, so a route that names no `models` list resolves no models and stays dormant even after you set its key. Add one model id to such a route before you use it.

### Shipped provider routes

| Route | Protocol | Base URL | Key variable | Models from catalog |
|---|---|---|---|---|
| `numes` | `openai-completions` | `https://api.numes.ai/api/v1` | `NUMES_API_KEY` | No, declare `models` |
| `nvidia` | `openai-completions` | `https://integrate.api.nvidia.com/v1` | `NVIDIA_API_KEY` | Yes |
| `groq` | `openai-completions` | `https://api.groq.com/openai/v1` | `GROQ_API_KEY` | Yes |
| `coarena` | `anthropic-messages` | `https://coarena.ai/api` | `COARENA_API_KEY` | No, declare `models` |
| `tokenharbor` | `anthropic-messages` | `https://tokenharbor.ai` | `TOKENHARBOR_API_KEY` | No, declare `models` |
| `openrouter` | `anthropic-messages` | `https://openrouter.ai/api` | `OPENROUTER_API_KEY` | Yes |
| `kenari` | `anthropic-messages` | `https://kenari.id` | `KENARI_API_KEY` | No, declare `models` |
| `crowllm` | `anthropic-messages` | `https://crowllm.com` | `CROWLLM_API_KEY` | No, declare `models` |
| `logfare` | `anthropic-messages` | `https://logfare.ai` | `LOGFARE_API_KEY` | No, declare `models` |

These rows live in [`packages/bundle/base/providers.cordis.patch.yml`](packages/bundle/base/providers.cordis.patch.yml) and merge into the `llm-pi-ai` row. The DeepSeek route is separate and unchanged.

### Configure a provider

Set the key variable in the environment, or enter the key in **Settings → Models**, which stores it in `$MOARVEX_HOME/.credentials.yaml`. Model changes apply to the next request without a restart. To declare a route or add its models by hand, edit `$MOARVEX_HOME/profiles/<profile>/cordis.patch.yml`; the [model configuration guide](docs/user/guide/providers.md) owns the full form.

## Configuration

Moarvex keeps all user data under one root: `~/.moarvex` by default, `$MOARVEX_HOME` when set, or the `--home` value passed to the installer. Settings, credentials, profiles, and session state live there.

| Variable | Default | Purpose |
|---|---|---|
| `MOARVEX_HOME` | `~/.moarvex` | Harness home: profiles, settings, credentials, Sessions. A blank value counts as unset. |
| `MOARVEX_AGENTS_HOME` | `~/.agents` | Shared agent root, including its `skills` directory. |
| `MOARVEX_WEB_URL` | unset | The Web UI URL advertised to tools and the runtime context. |

The home patch `$MOARVEX_HOME/cordis.patch.yml` applies after every profile layer, so a row placed there is present in every profile. The installer creates that file with an empty row list and comments naming the nine key variables; add the rows you want and start the profile again.

## Skills

A skill is a prompt file plus catalog metadata: a Markdown body and YAML frontmatter that names the skill and says when to load it. It carries no executable code. The model loads one through the `skill` tool, and a person can invoke it by name.

### Discovery roots

The local provider scans roots in rank order; a lower rank wins a duplicate skill name.

| Rank | Source | Root |
|---|---|---|
| 100 | `project-moa` | `<projectRoot>/.moarvex/skills` |
| 200 | `project-agents` | `<projectRoot>/.agents/skills` |
| 300 | `custom` | Configured `customSkillDirs` |
| 400 | `user-moa` | `<MOARVEX_HOME>/skills` |
| 500 | `user-agents` | `<MOARVEX_AGENTS_HOME>/skills` |
| 600 | `bundled` | `bundledSkillDir`, or `$MOARVEX_BUNDLED_SKILL_DIR` |

The project root is the nearest ancestor containing `.git`, or the current directory when there is none. A root holds `<name>/SKILL.md` directory bundles or flat `<name>.md` files; nested discovery below a root is not supported, and a name is kebab-case.

### Shipped skills

The ten skill directories in [`skills/`](skills) are mirrored in [`packages/bundle/base/skills/`](packages/bundle/base/skills). Point `MOARVEX_BUNDLED_SKILL_DIR` at either tree to offer them at the bundled rank.

| Skill | Use it for |
|---|---|
| `binary-analysis` | Disassembling, debugging, fuzzing, and triaging native code |
| `containers-cloud` | Container, orchestration, and cloud security |
| `host-hardening` | Sudo, permissions, rootkits, packages, and audit logging on a host |
| `network-security` | Ports, services, packet capture, and TLS assessment |
| `payloads-wordlists` | Curated payload lists, wordlists, and exploit references |
| `practice-labs` | Deliberately vulnerable apps, CTFs, and training platforms |
| `security-audit` | The full codebase, API, and CLI security review workflow |
| `security-recon` | Subdomain enumeration, DNS, live hosts, and HTTP fingerprinting |
| `web-browsing` | Reading pages, extracting data, and driving a real browser |
| `web-security-testing` | Injection, XSS, access control, CORS, and authentication flaws |

All ten load. Three of the descriptions contain a colon, so those values are quoted and the YAML parser reads each as one string rather than a nested mapping.

## Architecture

A running `moa` is a plugin tree. A profile stacks ordered layers onto an empty entry list: its bundles, its own patch file, the home patch, then any `--patch` overlay. A bundle declares itself in `package.json` under `moa.profile` or `moa.bundle`, so every insertion stays patchable by the layers above it.

The [architecture guide](docs/architecture.md) owns the package map, the turn flow, and the capability seams; start with the [Cordis primer](docs/cordis-primer.md) if the plugin model is new to you. The [CLI reference](apps/cli/README.md) owns launch modes, and [docs/subsystems/](docs/subsystems/README.md) holds one reference page per subsystem.

## Security

Read [SAFETY.md](SAFETY.md) before you run Moarvex. It is experimental software that has not had a security audit. It can execute model-generated code and commands, load third-party plugins, and reach the network, processes, credentials, and files you make available to it. Sandboxing and approval prompts reduce risk without guaranteeing isolation, so do not treat Moarvex as the only control for untrusted work.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. The project does not accept external pull requests at present; the supported ways to help are the GitHub Discussions, plugin packages tagged with the `moa-plugin` topic, and documentation. Report defects with the steps that reproduce them.

## License and attribution

Moarvex is released under the [MIT License](LICENSE). That file keeps the upstream DeepSeek notice, because this work derives from DeepSeek Harness, which the same license covers. Third-party dependencies and their licenses are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Moarvex is not affiliated with, sponsored by, or endorsed by DeepSeek.
