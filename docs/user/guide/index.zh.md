# Moarvex 快速开始

[English](index.md) | 中文

Moarvex 是一个开源 agent harness（智能体框架）：一个由模型驱动的 agent，它读写工作区文件、运行命令、调用工具，并保留可持久化的会话日志。每一项能力都是 [Cordis](https://github.com/cordiverse/cordis) 上的插件，运行中的 `moa` 是一棵在启动时组装的插件树。Moarvex 是 Moarvex 依 MIT 许可证进行的品牌重塑衍生项目，上游声明保留在[许可证](../../../LICENSE)中。

## 安装

`install.sh` 可从检出目录、Git 仓库或已发布的包安装 `moa` 命令。它需要 Linux 或 macOS 上的 Node.js 24.22.3 或更高的 24.x 版本，或 26.13.1 或更高版本；检出目录与 Git 两种渠道还需要 pnpm。传入 `--dry-run` 可打印每一步而不改动任何内容。`--from npm` 渠道需要 npm registry 上存在 `@moarvex/moa`；不存在时，检出目录渠道是受支持的路径。

```sh
git clone https://github.com/izynu/Moarvex.git
cd Moarvex
./install.sh
```

## 启动 Web UI

`moa web` 在 `http://127.0.0.1:3080` 提供浏览器 UI，并在本机启动时打开它。通过 SSH 启动时只打印宿主机 URL，因为本地转发地址由 SSH 客户端或编辑器持有。传入 `--no-open` 可在不打开浏览器的情况下提供服务。

```sh
moa web
```

## 配置模型

打开**设置 → 模型**并输入提供商密钥。base 组合包声明九条提供商路由，在各自的密钥可解析之前，没有任何一条会响应请求：

| 路由 | 协议 | 密钥变量 |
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

在该页输入的密钥存储在 `$MOARVEX_HOME/.credentials.yaml` 中。`nvidia`、`groq` 和 `openrouter` 的模型列表由已安装的 pi-ai 目录解析，因此只要密钥即可。其余六条路由需要先在**模型**一节添加至少一个模型 ID 才能提供服务。DeepSeek API 卡片在自有路由上读取 DeepSeek API 密钥。模型变更在下一次请求时生效，不需要重启服务器。完整的每一路由说明、自定义端点和 profile patch 见[模型配置指南](./providers.zh.md)。

## 选择工作区

点击**选择工作区**，添加启动 `moa` 时所在的项目目录，然后选中它。`moa` 进程会把启动时所在的目录作为默认文件系统位置；全新的 Web UI 则不会选中任何工作区，你需要添加一个工作区。选中工作区前，会话输入框不可用。

## 运行任务

启动一个会话并发送：

> Summarize this repository and identify its main packages.

Agent（智能体）可以读取和编辑工作区文件、运行命令、委派工作并维护计划。如果根据当前权限策略，某项操作需要审批，Web UI 会先询问你。

## 继续使用

- [配置模型](./providers.zh.md)
- [在 Session 之间发送消息](../session-control.zh.md)
- [使用 Python SDK](./python-sdk.zh.md)
- [在反向代理之后发布 Web UI](./public-deployments.zh.md)
- [卸载 MOA 桌面端](./desktop-uninstall-cleanup.zh.md)
- [使用其他 CLI 模式](../../../apps/cli/README.zh.md)
- [开发插件](../develop/basic/index.zh.md)
