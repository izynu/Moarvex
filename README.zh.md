# Moarvex

[English](README.md) | 中文

[![License: MIT](https://img.shields.io/badge/license-MIT-f0a6c0?labelColor=131215&style=flat-square)](LICENSE) [![Platform: Linux, macOS, Windows](https://img.shields.io/badge/platform-Linux%20%7C%20macOS%20%7C%20Windows-131215?labelColor=f0a6c0&style=flat-square)](#install) [![Desktop: Windows x64](https://img.shields.io/badge/desktop-Windows%20x64-a9b6f5?labelColor=131215&style=flat-square)](#desktop) [![Website](https://img.shields.io/badge/website-izynu.github.io%2FMoarvex-f0a6c0?labelColor=131215&style=flat-square)](https://izynu.github.io/Moarvex)

<img src=".github/assets/banner.svg" alt="Moarvex：玫瑰色笔触标记与字标" width="760">

Moarvex（`moa`）是一个开源 agent harness（智能体框架）。它运行一个由模型驱动的 agent：该 agent 读写工作区文件、运行命令、调用工具，并保留可持久化的会话日志。你可以通过浏览器 UI、桌面应用、一次性 headless 运行、SDK 服务器或 ACP 自动化服务器来驱动它。

产品的每一部分都是 [Cordis](https://github.com/cordiverse/cordis) 上的插件，运行中的 `moa` 是一棵在启动时按有序层组装的插件树。扩展 Moarvex 的方式是在其他插件旁边挂载一个插件，而不是给某个特权核心打补丁。

Moarvex 衍生自 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)，依 MIT 许可证使用。本仓库承载该项目的品牌重塑；上游版权声明保留在 [LICENSE](LICENSE) 中。

当前版本：`0.2.3-alpha.4`。Moarvex 是实验性的开发者预览软件，请预期破坏兼容性的变更；运行前请阅读 [SAFETY.zh.md](SAFETY.zh.md)。

<a id="install"></a>

## 安装

[`install.sh`](install.sh) 可从当前检出目录、Git 仓库或已发布的 npm 包安装 `moa` 命令。它需要 Linux 或 macOS 上的 Node.js 24.22.3 或更高的 24.x 版本，或 26.13.1 或更高版本。检出目录与 Git 两种渠道还需要 pnpm。`$MOARVEX_HOME` 下的用户数据永远不会被改动。在 Windows 上，请改用[桌面安装程序](#desktop)。

### 从检出目录安装

```sh
git clone https://github.com/izynu/Moarvex.git
cd Moarvex
./install.sh
```

脚本会安装依赖并编译产物，把启动器写入 `~/.local/bin/moa`，创建 `~/.moarvex/cordis.patch.yml`，将可执行文件目录加入 `PATH`，然后检查 `moa --version` 是否有输出，以及 `web` profile 是否能组装成功。先传入 `--dry-run` 可以只打印每一步而不做任何改动。

### 从 Git 仓库安装

```sh
./install.sh --from git
```

该渠道会克隆到 `~/.local/share/moarvex/src`，在那里构建，并安装同一个启动器。之后运行 [`update.sh`](update.sh) 会从该检出目录重新构建。

### 从已发布的包安装

```sh
./install.sh --from npm
```

该渠道会运行 `npm install --prefix ~/.local/lib/moarvex @moarvex/moa@latest`，并要求 npm registry 上存在 `@moarvex/moa`。如果该包尚未发布，这一步会失败，此时受支持的路径是检出目录或 Git 渠道。`--channel` 可选择 `latest` 之外的标签。

### 安装器选项

| 选项 | 作用 |
|---|---|
| `--from source` | 从当前检出目录构建。在检出目录内这是默认值。 |
| `--from git` | 在数据目录下克隆并构建仓库。 |
| `--from npm` | 从 registry 安装已发布的包。 |
| `--prefix <dir>` | 选择安装前缀。默认：`~/.local`。 |
| `--channel <tag>` | 为已发布渠道选择 npm 标签。默认：`latest`。 |
| `--home <dir>` | 用指定目录代替 `~/.moarvex` 作为 Harness home。 |
| `--dry-run` | 打印每一步，不做任何改动。 |
| `--yes`、`-y` | 不询问，直接接受提示。 |
| `--no-rc` | 不改动 shell 启动文件。 |
| `--skip-health` | 跳过 `moa --version` 与 profile 检查。 |

<a id="desktop"></a>

## 桌面应用

桌面应用在原生窗口中运行同一个工作区，并自带运行时，因此机器上不需要 Node.js 或 pnpm。Windows x64 版本以 `.exe` 安装程序发布：

[下载适用于 Windows 的 Moarvex（x64）](https://github.com/izynu/Moarvex/releases/download/moa-latest/Moarvex-Setup-x64.exe)

运行安装程序，然后从开始菜单打开 **Moarvex**。安装程序会把 `moa` 命令注册到当前用户的 `PATH`，之后新打开的终端即可运行它。安装后的用户数据位于 `%USERPROFILE%\.moarvex`，设置了 `%MOARVEX_HOME%` 时使用该值；卸载不会删除这些数据。

桌面应用通过**设置 → 常规**保持自身为最新版本。维护行提供**检查更新**，它会下载、校验并安装更新的版本；还提供**卸载 Moarvex…**，它会从这台电脑移除应用，同时把会话与设置保留在 Harness home 中。

更新、打包与 Windows 签名见 [`apps/desktop/README.zh.md`](apps/desktop/README.zh.md)。项目网站是 [izynu.github.io/Moarvex](https://izynu.github.io/Moarvex)。

<a id="run"></a>

## 运行

### 运行 Web UI

```sh
moa web
```

该命令在 `http://127.0.0.1:3080` 提供浏览器 UI，并在本机启动时打开它。通过 SSH 启动时只打印宿主机 URL，因为本地转发地址由 SSH 客户端或编辑器持有。传入 `--no-open` 可在不打开浏览器的情况下提供服务；`--port 0` 让操作系统挑选一个空闲端口。[Web UI 指南](docs/user/guide/index.zh.md)从服务器已运行的状态继续。

<a id="run-from-source"></a>

### 从源码运行

如需直接运行检出目录：

```sh
pnpm install
pnpm run build
pnpm moa web
```

`pnpm run build` 准备仓库产物，`pnpm moa web` 直接使用这些产物启动而不重新构建。从检出目录安装时，[`install.sh`](install.sh) 运行的是范围更窄的 `pnpm run build:artifacts`。

### profile 与 `moa --help`

`moa --help` 列出启动器自身的选项，`moa --profile web --help` 列出该应用的选项。启动器只解析自己的选项，其余参数交给被启动的应用。

profile 是存放在 `$MOARVEX_HOME/profiles/<name>` 下的具名组装。它按顺序叠放自己的组合包，存放你安装到其中的插件，并保存你自己的 `cordis.patch.yml`。`web`、`headless`、`sdk`、`sdk-minimal` 和 `acp` 作为模板随发行版交付，并在首次使用时初始化；`moa <name>` 等同于 `moa --profile <name>`。打印任一 profile 的组装结果：

```sh
moa --profile web --dump-config
```

它打印出的任何条目都可以被你自己的 patch 替换。

## 模型提供商

一个模型提供商由一条路由、一种协议、一个 base URL、一个凭据变量和至少一个模型组成。base 组合包声明九条路由，每条路由在能够提供服务之前保持休眠：没有密钥的路由不注册任何内容，没有可解析模型的路由同样不注册任何内容。

### 随附的提供商路由

| 路由 | 协议 | Base URL | 密钥变量 | 模型来自目录 |
|---|---|---|---|---|
| `numes` | `openai-completions` | `https://api.numes.ai/api/v1` | `NUMES_API_KEY` | 否，需声明 `models` |
| `nvidia` | `openai-completions` | `https://integrate.api.nvidia.com/v1` | `NVIDIA_API_KEY` | 是 |
| `groq` | `openai-completions` | `https://api.groq.com/openai/v1` | `GROQ_API_KEY` | 是 |
| `coarena` | `anthropic-messages` | `https://coarena.ai/api` | `COARENA_API_KEY` | 否，需声明 `models` |
| `tokenharbor` | `anthropic-messages` | `https://tokenharbor.ai` | `TOKENHARBOR_API_KEY` | 否，需声明 `models` |
| `openrouter` | `anthropic-messages` | `https://openrouter.ai/api` | `OPENROUTER_API_KEY` | 是 |
| `kenari` | `anthropic-messages` | `https://kenari.id` | `KENARI_API_KEY` | 否，需声明 `models` |
| `crowllm` | `anthropic-messages` | `https://crowllm.com` | `CROWLLM_API_KEY` | 否，需声明 `models` |
| `logfare` | `anthropic-messages` | `https://logfare.ai` | `LOGFARE_API_KEY` | 否，需声明 `models` |

这些条目位于 [`packages/bundle/base/providers.cordis.patch.yml`](packages/bundle/base/providers.cordis.patch.yml)，并合并进 `llm-pi-ai` 条目。DeepSeek 路由单独配置，保持不变。

`nvidia`、`groq` 与 `openrouter` 这三条路由从已安装目录解析模型。其余六条为手工声明：已安装目录并不描述它们，因此未声明 `models` 列表的路由即使设置了密钥也无法解析出模型，仍保持休眠。使用这类路由前，请先为它加入至少一个模型 id。

### 配置提供商

在环境中设置密钥变量，或在**设置 → 模型**中输入密钥，后者会将其存入 `$MOARVEX_HOME/.credentials.yaml`。模型变更在下一次请求时生效，不需要重启。如需手工声明路由或为其补上模型，请编辑 `$MOARVEX_HOME/profiles/<profile>/cordis.patch.yml`；完整写法见[模型配置指南](docs/user/guide/providers.zh.md)。

## 配置

Moarvex 把所有用户数据保存在同一个根目录下：默认为 `~/.moarvex`，设置了 `$MOARVEX_HOME` 时使用该值，否则使用传给安装器的 `--home` 值。设置、凭据、profile 与会话状态都存放在这里。

| 变量 | 默认值 | 用途 |
|---|---|---|
| `MOARVEX_HOME` | `~/.moarvex` | Harness home：profile、设置、凭据与会话。空值视为未设置。 |
| `MOARVEX_AGENTS_HOME` | `~/.agents` | 共享 agent 根目录，包含其 `skills` 目录。 |
| `MOARVEX_WEB_URL` | 未设置 | 提供给工具与运行时上下文的 Web UI 地址。 |

home patch `$MOARVEX_HOME/cordis.patch.yml` 在每一层 profile 之后应用，因此放在其中的条目会出现在每个 profile 中。安装器会创建该文件，其中是空条目列表和标明九个密钥变量的注释；加入你需要的条目后重新启动 profile。

## 技能

skill（技能）是一个提示词文件加目录元数据：一段 Markdown 正文，以及说明技能名称和加载时机的 YAML frontmatter。它不包含可执行代码。模型通过 `skill` 工具加载技能，人也可以按名称直接调用。

### 发现根目录

本地提供方按 rank 顺序扫描根目录；rank 较低者在技能重名时胜出。

| Rank | 来源 | 根目录 |
|---|---|---|
| 100 | `project-moa` | `<projectRoot>/.moarvex/skills` |
| 200 | `project-agents` | `<projectRoot>/.agents/skills` |
| 300 | `custom` | 配置的 `customSkillDirs` |
| 400 | `user-moa` | `<MOARVEX_HOME>/skills` |
| 500 | `user-agents` | `<MOARVEX_AGENTS_HOME>/skills` |
| 600 | `bundled` | `bundledSkillDir`，或 `$MOARVEX_BUNDLED_SKILL_DIR` |

项目根目录是最近一个包含 `.git` 的祖先目录；不存在时使用当前目录。一个根目录下存放 `<name>/SKILL.md` 目录包或扁平的 `<name>.md` 文件；不支持在根目录之下递归发现，名称采用 kebab-case。

### 随附技能

[`skills/`](skills) 中的十个技能目录镜像于 [`packages/bundle/base/skills/`](packages/bundle/base/skills)。把 `MOARVEX_BUNDLED_SKILL_DIR` 指向任一目录树，即可在 bundled rank 上提供它们。

| 技能 | 用途 |
|---|---|
| `binary-analysis` | 反汇编、调试、模糊测试与原生代码分诊 |
| `containers-cloud` | 容器、编排与云安全 |
| `host-hardening` | 主机上的 sudo、权限、rootkit、软件包与审计日志 |
| `network-security` | 端口、服务、抓包与 TLS 评估 |
| `payloads-wordlists` | 精选的 payload 列表、字典与漏洞利用参考 |
| `practice-labs` | 刻意存在漏洞的应用、CTF 与训练平台 |
| `security-audit` | 完整的代码库、API 与 CLI 安全审查工作流 |
| `security-recon` | 子域名枚举、DNS、存活主机与 HTTP 指纹识别 |
| `web-browsing` | 读取页面、提取数据与驱动真实浏览器 |
| `web-security-testing` | 注入、XSS、访问控制、CORS 与认证缺陷 |

十个技能均可加载。其中三个描述含冒号，这些值已加引号，因此 YAML 解析器将每个都读作单个字符串，而不是嵌套映射。

## 架构

运行中的 `moa` 是一棵插件树。profile 把有序的层叠放到空条目列表之上：它的组合包、它自己的 patch 文件、home patch，最后是任何 `--patch` overlay。组合包在 `package.json` 的 `moa.profile` 或 `moa.bundle` 中声明自己，因此每次插入都仍可被上层的层打补丁。

[架构指南](docs/architecture.zh.md)负责包映射、轮次流程与能力 seam；如果插件模型对你来说是新的，请先读 [Cordis 入门](docs/cordis-primer.zh.md)。[CLI 参考](apps/cli/README.zh.md)负责启动模式，[docs/subsystems/](docs/subsystems/README.zh.md) 为每个子系统保存一页参考。

## 安全

运行 Moarvex 之前请阅读 [SAFETY.zh.md](SAFETY.zh.md)。它是实验性软件，尚未经过安全审计。它可以执行模型生成的代码与命令、加载第三方插件，并访问你开放给它的网络、进程、凭据与文件。沙箱与审批提示可以降低风险，但不保证隔离，因此不要把 Moarvex 当作处理不受信工作的唯一控制手段。

## 参与贡献

请先阅读 [CONTRIBUTING.zh.md](CONTRIBUTING.zh.md)。项目目前不接受外部 pull request；受支持的参与方式包括 GitHub Discussions、带有 `moa-plugin` 话题的插件包以及文档。报告缺陷时请附上可复现的步骤。

## 许可证与署名

Moarvex 依 [MIT License](LICENSE) 发布。该文件保留了上游的 DeepSeek 声明，因为本作品派生自 DeepSeek Harness，而该项目同样由该许可证覆盖。第三方依赖及其许可证见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

Moarvex 与 DeepSeek 没有关联，未获其赞助，也未获其认可。
