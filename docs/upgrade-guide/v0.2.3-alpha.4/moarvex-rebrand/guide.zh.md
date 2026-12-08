---
kind: upgrade-guide
description: "CLI、npm scope、home 目录、环境变量前缀和随包提供的提供商集合都与 Moarvex 不同；上游用户需要迁移启动器、home 目录和提供商条目。"
---

# 从 Moarvex 迁移

[English](guide.md) | 中文

## 变更

Moarvex 是在同一 MIT 许可证下发布的 Moarvex 品牌重塑衍生项目。它保留插件架构、profile 与 patch 模型、会话格式，以及 harness home 下的文件布局。对外可感知的接口发生了变化：

- 命令是 `moa`，发布为 `@moarvex/moa`，取代 `moa` 与 `@moarvex/moa`。
- 每个包都带 `@moarvex/` scope 且不再有第二层前缀：`@moarvex/llm-pi-ai` 是 `@moarvex/llm-pi-ai`，`@moarvex/base` 是 `@moarvex/base`。vendor 包保留原名，因此 `@moarvex/cordis` 是 `@moarvex/cordis`。
- harness home 是 `~/.moarvex`，由 `MOARVEX_HOME` 覆盖。原默认值为 `~/.moarvex` 与 `MOARVEX_HOME`。
- 环境变量前缀是 `MOARVEX_`，因此 `MOARVEX_HOME`、`MOARVEX_TELEMETRY_DISABLED` 和 `MOARVEX_USER_AGENT_SUFFIX` 分别是 `MOARVEX_HOME`、`MOARVEX_TELEMETRY_DISABLED` 和 `MOARVEX_USER_AGENT_SUFFIX`。启动器导出的子进程变量，例如 `MOARVEX_PROFILE` 和 `MOARVEX_INSTALL_DIR`，分别是 `MOARVEX_PROFILE` 和 `MOARVEX_INSTALL_DIR`。
- 组合包通过 `moa.profile` 或 `moa.bundle` 声明自身，并通过 `engines.moa` 声明兼容范围，取代 \1moa.profile`、\1moa.bundle` 和 `engines.moa`。
- 随包组合包新增九条提供商路由：`numes`、`nvidia`、`groq`、`coarena`、`tokenharbor`、`openrouter`、`kenari`、`crowllm` 和 `logfare`。它们并入 `llm-pi-ai` 条目，并在各自密钥可解析之前保持休眠。`nvidia`、`groq` 和 `openrouter` 的模型来自已安装目录；其余六条需要模型 ID 才能提供服务。`deepseek-official` 与 `deepseek-account` 路由以及 `DEEPSEEK_API_KEY` 凭据保持不变。

只按 `id` 覆盖某条目配置的 profile patch 无需修改；在 `name` 中指定插件包名的条目，以及列出组合包的 profile manifest，则需要修改。已存储的会话日志和 `profiles/` 下的 settings 不携带包名，在复制后仍可读取。

## 迁移

1. 从 Moarvex 检出目录运行 `./install.sh` 安装新命令；一次性运行可用 `npx @moarvex/moa web`。删除安装器或桌面端此前写入的 `moa` 启动器。
2. 迁移 harness home：执行 `mv ~/.moarvex ~/.moarvex`，并把 `MOARVEX_HOME` 设置改为 `MOARVEX_HOME`。两者都保留时，两个安装不再共享会话或凭据。
3. 重命名环境变量：在 shell 启动文件和部署配置中把每个 `MOARVEX_` 前缀改为 `MOARVEX_`。两种构建都读不到未改名的 `MOARVEX_HOME`。在 `@moarvex/home-paths` 中，常量 `MOARVEX_HOME` 与 `MOARVEX_HOME_DIR_NAME` 现在分别是 `MOARVEX_HOME_ENV` 与 `MOARVEX_HOME_DIR_NAME`，导入它们的插件需要同步修改该导入。
4. 在任意 patch、overlay 或 profile manifest 中重命名包引用：按上述列表把 `@moarvex/*` 改为 `@moarvex/*`，把 \1moa.profile`、\1moa.bundle` 和 `engines.moa` 改为 `moa.profile`、`moa.bundle` 和 `engines.moa`。运行 `moa --profile web --dump-config`，确认每个条目都能解析且不报缺包错误。
5. 按[模型配置指南](../../../user/guide/providers.zh.md)中的表格导出新路由的密钥变量，然后在**设置 → 模型**中为 `numes`、`coarena`、`tokenharbor`、`kenari`、`crowllm` 或 `logfare` 输入模型。启动 profile，确认 `moa --version` 有输出且该路由的模型出现在选择器中。
