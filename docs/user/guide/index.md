# Get started with Moarvex

English | [中文](index.zh.md)

Moarvex is an open-source agent harness: a model-driven agent that reads and edits workspace files, runs commands, calls tools, and keeps a durable Session log. Every capability is a plugin on [Cordis](https://github.com/cordiverse/cordis), and a running `moa` is a plugin tree composed at boot. Moarvex is a rebranded derivative of Moarvex under the MIT License, and the upstream notice stays in the [license](../../../LICENSE).

## Install

`install.sh` installs the `moa` command from a checkout, from the Git repository, or from the published package. It needs Node.js 24.22.3 or newer 24.x, or 26.13.1 or newer, on Linux or macOS, and the checkout and Git channels also need pnpm. Pass `--dry-run` to print every step without changing anything. The `--from npm` channel needs `@moarvex/moa` on the npm registry; when it is absent, the checkout channel is the supported path.

```sh
git clone https://github.com/izynu/Moarvex.git
cd Moarvex
./install.sh
```

## Start the Web UI

`moa web` serves the browser UI at `http://127.0.0.1:3080` and opens it for a local launch. An SSH launch prints the host URL only, because the SSH client or editor owns the forwarded address. Pass `--no-open` to serve without opening a browser.

```sh
moa web
```

## Configure a model

Open **Settings → Models** and enter a provider key. The base bundle ships nine provider routes, and none serves a request until its key resolves:

| Route | Protocol | Key variable |
|---|---|---|
| `numes` | `openai-completions` | `NUMES_API_KEY` |
| `nvidia` | `openai-completions` | `NVIDIA_API_KEY` |
| `groq` | `openai-completions` | `GROQ_API_KEY` |
| `coarena` | `anthropic-messages` | `COARENA_API_KEY` |
| `tokenharbor` | `anthropic-messages` | `TOKENHARBOR_API_KEY` |
| `openrouter` | `anthropic-messages` | `OPENROUTER_API_KEY` |
| `kenari` | `anthropic-messages` | `KENARI_API_KEY` |
| `crowllm` | `anthropic-messages` | `CROWLLM_API_KEY` |
| `logfare` | `anthropic-messages` | `LOGFARE_API_KEY` |

A key typed on that page is stored in `$MOARVEX_HOME/.credentials.yaml`. `nvidia`, `groq`, and `openrouter` resolve their model lists from the installed pi-ai catalog, so their key is enough. The other six need at least one model ID added under **Models** before they serve. The DeepSeek API card reads a DeepSeek API key on its own route. Model changes take effect on the next request without a restart. The [model configuration guide](./providers.md) covers every route, custom endpoints, and the profile patch.

## Choose a workspace

Click **Choose workspace**, add the project directory where you started `moa`, and select it. The `moa` process uses its invoking directory as the default filesystem location, but a fresh Web UI has no selected workspace until you add one. The session composer remains unavailable until a workspace is selected.

## Run a task

Start a session and send:

> Summarize this repository and identify its main packages.

The agent can read and edit workspace files, run commands, delegate work, and maintain a plan. The Web UI asks before operations that require approval under the active permission policy.

## Continue

- [Configure models](./providers.md)
- [Send messages between Sessions](../session-control.md)
- [Use the Python SDK](./python-sdk.md)
- [Publish the Web UI behind a reverse proxy](./public-deployments.md)
- [Uninstall MOA Desktop](./desktop-uninstall-cleanup.md)
- [Use other CLI modes](../../../apps/cli/README.md)
- [Develop a plugin](../develop/basic/index.md)
