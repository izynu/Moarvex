# 贡献

[English](CONTRIBUTING.md) | 中文

Moarvex 是实验性的开发者预览项目。目前不接受外部 PR（Pull Request）；受支持的参与方式包括 GitHub Discussions、带有 `moa-plugin` 话题的插件包，以及文档修订。报告缺陷时请附上可复现的步骤。

本页说明贡献者在本地需要运行的步骤：搭建、构建、测试、必须通过的门禁，以及任何改动都不得破坏的身份约束。

## 搭建

在 Linux 或 macOS 上安装 Node.js 24.22.3 或更新的 24.x 版本，或 26.13.1 或更新版本。启用 Corepack，使 `package.json` 中固定的 `pnpm@11.28.5` 可以解析。然后在仓库根目录安装依赖：

```sh
corepack enable
pnpm install
```

安装同时会配置工作树本地的 Lefthook 钩子。若因跳过 `postinstall` 而缺失，运行 `node scripts/install-lefthook.mjs`。`pnpm run typecheck` 成功退出即表示搭建完成。

## 构建

`pnpm run build` 会产出全部产物，然后对聚合测试程序与脚本程序做类型检查。`pnpm run build:artifacts` 只产出产物，`pnpm run build:check` 只针对磁盘上已有的产物做类型检查。日常开发使用 `build:artifacts`；在声明完成之前，应在最新产物之后运行 `build:check`，或单独运行一次 `build`。

一次完整构建需要数分钟，内存峰值超过 5 GB。切勿对同一检出处同时运行两次构建。

## 测试

```sh
pnpm run test
pnpm run test:docs
pnpm run test:e2e
pnpm run doc-sync
```

`test` 运行单元测试套件；`test:docs` 在不构建的情况下运行文档正文与配对门禁；`test:e2e` 运行真实 API 测试，未设置 `DEEPSEEK_API_KEY` 时自动跳过；`doc-sync` 运行包含站点构建的完整文档聚合。

`pnpm run test:coverage` 是 CI 覆盖率门禁，对包源码按文件强制阈值。请运行覆盖改动面的最小检查；穷举矩阵由 CI 负责。

## 门禁

每个 PR 都必须通过 `.github/workflows/` 中的 CI 工作流。文档套件必须保持通过，双语文档的改动必须同时包含两种语言：

```sh
pnpm exec tsx scripts/verify-translation-pairing.ts --write --all
pnpm run test:docs
```

发布序列有独立门禁。打 tag 之前，先校验版本基线与发布顺序，然后在无凭据的情况下演练打包：

```sh
pnpm run release:verify --family moa
pnpm run release:pack --family moa --out dist/npm
```

## 身份约束

本次改名确定了一组名称，它们出现在已发布的包名、磁盘路径、环境变量和 provider 标识中。任何改动都不得重命名以下内容，否则会破坏已发布的消费者、已保存的用户数据或上游约定：

- npm scope `@moarvex/` 与 CLI 命令 `moa`。
- Harness 主目录 `~/.moarvex` 与环境变量 `MOARVEX_HOME`，以及其余 `MOARVEX_` 前缀。
- `deepseek-official` provider 路由、`DEEPSEEK_API_KEY` 环境变量，以及所有模型 id。
- `@deepseek-ai/libreoffice-kit` 依赖，它是按版本引用的外部包。
- MIT 许可证文本以及 `LICENSE` 中的上游 DeepSeek 版权声明。
- `docs/persistence-changes/` 下的冻结记录，它们描述已发布的 Session 格式。

品牌资产与语气由 [BRAND_GUIDELINES.zh.md](BRAND_GUIDELINES.zh.md) 规定。不要手工编辑 `node_modules/`、`.git/` 或生成的构建产物。
