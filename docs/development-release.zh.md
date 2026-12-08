# 发布操作手册

[English](development-release.md) | 中文

本页给出从一次已提交的版本走到已发布的 npm 发行版与已部署文档站点的有序步骤。它把任何持有检出处的人都能运行的步骤，与只有仓库所有者才能执行的步骤分开。

## 仓库负责的范围

- [`.github/workflows/release.yml`](../.github/workflows/release.yml) 测试、构建、打包并发布 `moa` 家族。发布只从 `moa-v*` tag 运行，且只经由 `npm-publish` 环境。
- [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) 构建文档站点并部署到 `https://izynu.github.io/Moarvex`。
- [`scripts/release/families.ts`](../scripts/release/families.ts) 定义发布家族：`moa` 家族以一个共享版本发布 `packages/*/*` 与 `apps/*`，并以 `moa-v` 打 tag；`vendor` 家族让每个 vendored 包沿各自的版本线发布。预发布版本按通道取 `alpha`、`canary` 或 `next` 的 dist-tag；稳定版本取 npm 的 `latest`。

## 任何人都能运行的步骤

### 1. 提升版本

版本记录在 manifest 中并被提交，而不是在 CI 内部推导。提升家族版本并让命令完成提交：

```sh
pnpm run release:moa patch
```

根 manifest、每个可发布的成员以及每个私有 workspace 包一起变更。命令会打印在提交合并后要创建的 tag。它不会打 tag，也不会推送。

### 2. 校验基线与发布顺序

```sh
pnpm run release:verify --family moa
```

未设置 `RELEASE_PUBLISH=true` 时，此命令检查家族共享同一个版本并解析出可安装的发布顺序。它会打印该顺序：一次部分发布恰好留下该顺序的一个前缀，因此这个顺序能告诉你一次失败的运行在注册表上留下了什么。

### 3. 无凭据演练打包

```sh
pnpm run build:official
pnpm run release:pack --family moa --out dist/npm
pnpm run release:pack --family vendor --out dist/npm-vendor
pnpm --dir native/system run build:ts
pnpm --dir native/system/packages/entry pack --pack-destination "$PWD/dist/npm-landlock"
pnpm run release:verify-packed-install --family moa --from dist/npm --from dist/npm-vendor --from dist/npm-landlock
```

构建会把 `@moarvex/moa` 的文档树就位，缺少它时 `release:pack` 会拒绝运行。最后一步把打包后的 tarball 安装到一个临时消费者中，因此缺失文件或无法解析的版本范围会在此处失败，而不是在注册表处失败。

### 4. 运行文档门禁

```sh
pnpm exec tsx scripts/verify-translation-pairing.ts --write --all
pnpm run test:docs
```

配对命令会重新记录每个已确认的双语对；`test:docs` 运行快速文档聚合，须打印 `21 passed, 0 failed`。

### 5. 以项目页基路径构建站点

```sh
DOCS_BASE=/Moarvex/ pnpm run docs:build
```

这正是 Pages 工作流使用的基路径。以默认的 `/` 构建只能证明正文与链接，不能证明部署后的资源路径。

## 只有仓库所有者能执行的步骤

### 1. 启用 GitHub Pages

在仓库设置中打开 **Pages**，把 **Build and deployment → Source** 设为 **GitHub Actions**。否则 `actions/deploy-pages` 没有目标，部署作业会失败。`github-pages` 环境在首次部署时创建；若希望在站点上线前设置审批，请在其中添加必需的审查者。

### 2. 创建 npm 令牌与密钥

创建一个对 `@moarvex` scope 有发布权限的 npm 自动化令牌，然后把它添加为 `NPM_TOKEN` 密钥。把它放在 `npm-publish` 环境上而不是整个仓库上，并为该环境添加必需的审查者，使 tag 无法在未经批准时发布。

如果 `@moarvex` scope 尚不存在，请在 npm 上创建它并确认 scope 所有者与发布账号一致。`release:publish` 会在写入前读取注册表：对于已发布且 integrity 相同的版本会跳过，对于已发布但字节不同的版本会失败，因为那意味着内容在未提升版本的情况下发生了变化。

### 3. 合并、打 tag、推送

在版本提升提交合并到 `master` 之后：

```sh
git tag moa-v0.2.3-alpha.4
git push origin master
git push origin moa-v0.2.3-alpha.4
```

tag 名必须等于树中携带的版本。`release:verify` 会拒绝不命名该家族所发布版本的 tag，因此拼错的 tag 会在第一道门禁处失败，而不是发布错误的字节。

### 4. 观察两个工作流

tag 会启动 `release.yml`，依次运行测试、构建与打包，然后经由 `npm-publish` 环境发布。它同时会启动 `pages.yml`，以 `/Moarvex/` 构建站点并部署。要重试一次部分的 npm 发布时，只重跑 `publish` 作业并复用同一份 tarball 产物；重新构建会改变签名后的字节，注册表会拒绝它们。

### 5. 确认已部署的站点

打开 `https://izynu.github.io/Moarvex` 并确认资源加载正常：缺失基路径会显示为无样式页面，这正是 `DOCS_BASE` 取值要防止的失败。自定义域未配置 DNS，因此这就是应使用的 URL。

## 说明

- 九个 provider 路由以休眠状态随产品发布。环境中没有 API key 的路由存在但不会被使用；不要在随产品发布的默认值中启用其中之一。
- 上游标识保持固定：`deepseek-official` 路由、`DEEPSEEK_API_KEY`、所有模型 id，以及 `@deepseek-ai/libreoffice-kit`。完整列表见 [CONTRIBUTING.zh.md](../CONTRIBUTING.zh.md)。
