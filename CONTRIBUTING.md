# Contributing

English | [中文](CONTRIBUTING.zh.md)

Moarvex is an experimental developer-preview project. External pull requests are not accepted at present; the supported ways to help are GitHub Discussions, plugin packages tagged with the `moa-plugin` topic, and documentation fixes. Report defects with the steps that reproduce them.

This page covers what a contributor runs locally: setup, build, test, the gates that must pass, and the identity constraints that a change must never break.

## Setup

Install Node.js 24.22.3 or a newer 24.x release, or 26.13.1 or newer, on Linux or macOS. Enable Corepack so the pinned `pnpm@11.28.5` from `package.json` resolves. Then install dependencies from the repository root:

```sh
corepack enable
pnpm install
```

The install also configures the worktree-local Lefthook hooks. If they are missing because `postinstall` was skipped, run `node scripts/install-lefthook.mjs`. Setup is complete when `pnpm run typecheck` exits successfully.

## Build

`pnpm run build` emits every artifact and then type-checks the aggregate test and script programs. `pnpm run build:artifacts` emits artifacts only, and `pnpm run build:check` type-checks only against artifacts already on disk. Development uses `build:artifacts`; before claiming completion, run `build:check` after the latest artifacts, or run `build` alone.

A full build takes several minutes and peaks above 5 GB of memory. Never run two builds against one checkout at once.

## Test

```sh
pnpm run test
pnpm run test:docs
pnpm run test:e2e
pnpm run doc-sync
```

`test` runs the unit suite, `test:docs` runs the documentation prose and pairing gates without a build, `test:e2e` runs the real-API tests and self-skips without `DEEPSEEK_API_KEY`, and `doc-sync` runs the full documentation aggregate including the site build.

`pnpm run test:coverage` is the CI coverage gate and enforces per-file thresholds on package sources. Run the smallest check that covers the changed surface; CI owns the exhaustive matrix.

## The gates

Every pull request must pass the CI workflows in `.github/workflows/`. The documentation suite must stay green, and a paired document change must include both languages:

```sh
pnpm exec tsx scripts/verify-translation-pairing.ts --write --all
pnpm run test:docs
```

The release sequence has its own gates. Before a tag, verify the version baseline and the publish order, then rehearse the pack without credentials:

```sh
pnpm run release:verify --family moa
pnpm run release:pack --family moa --out dist/npm
```

## Identity constraints

The rebrand fixed a set of names that appear in published package names, on-disk paths, environment variables, and provider identifiers. A change must not rename any of the following, because doing so breaks published consumers, saved user data, or the upstream contract:

- The npm scope `@moarvex/` and the CLI command `moa`.
- The harness home `~/.moarvex` and the `MOARVEX_HOME` environment variable, along with the rest of the `MOARVEX_` prefix.
- The `deepseek-official` provider route, the `DEEPSEEK_API_KEY` environment variable, and every model id.
- The `@deepseek-ai/libreoffice-kit` dependency, which is an external package referenced by version.
- The MIT license text and the upstream DeepSeek copyright notice in `LICENSE`.
- The frozen records under `docs/persistence-changes/`, which describe released Session formats.

Brand assets and tone are governed by [BRAND_GUIDELINES.md](BRAND_GUIDELINES.md). Do not edit `node_modules/`, `.git/`, or generated build output by hand.
