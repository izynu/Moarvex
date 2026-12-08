# Release runbook

English | [中文](development-release.zh.md)

This page is the ordered path from a committed version to a published npm release and a deployed documentation site. It separates the steps anyone with the checkout can run from the steps only the repository owner can perform.

## What the repository owns

- [`.github/workflows/release.yml`](../.github/workflows/release.yml) tests, builds, packs, and publishes the `moa` family. Publication runs only from a `moa-v*` tag and only through the `npm-publish` environment.
- [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) builds the documentation site and deploys it to `https://izynu.github.io/Moarvex`.
- [`scripts/release/families.ts`](../scripts/release/families.ts) defines the release families: the `moa` family publishes `packages/*/*` and `apps/*` on one shared version and tags with `moa-v`, and the `vendor` family publishes each vendored package on its own version line. A prerelease takes the `alpha`, `canary`, or `next` dist-tag by channel; a stable version takes npm's `latest`.

## Steps anyone can run

### 1. Bump the version

The version lives in the manifests and is committed, not derived inside CI. Bump the family and let the command commit it:

```sh
pnpm run release:moa patch
```

The root manifest, every publishable member, and every private workspace package move together. The command prints the tag to create after the commit merges. It does not tag and does not push.

### 2. Verify the baseline and the publish order

```sh
pnpm run release:verify --family moa
```

Without `RELEASE_PUBLISH=true`, this checks that the family shares one version and resolves an installable publish order. It prints that order: a partial publication leaves exactly a prefix of it, so the order is what tells you what a failed run left on the registry.

### 3. Rehearse the pack without credentials

```sh
pnpm run build:official
pnpm run release:pack --family moa --out dist/npm
pnpm run release:pack --family vendor --out dist/npm-vendor
pnpm --dir native/system run build:ts
pnpm --dir native/system/packages/entry pack --pack-destination "$PWD/dist/npm-landlock"
pnpm run release:verify-packed-install --family moa --from dist/npm --from dist/npm-vendor --from dist/npm-landlock
```

The build stages the `@moarvex/moa` documentation tree, and `release:pack` refuses to run without it. The final step installs the packed tarballs into a throwaway consumer, so a missing file or an unresolvable range fails here rather than at the registry.

### 4. Run the documentation gates

```sh
pnpm exec tsx scripts/verify-translation-pairing.ts --write --all
pnpm run test:docs
```

The pairing command re-records every confirmed bilingual pair; `test:docs` runs the quick documentation aggregate and must print `21 passed, 0 failed`.

### 5. Build the site at the project base

```sh
DOCS_BASE=/Moarvex/ pnpm run docs:build
```

This is the exact base the Pages workflow uses. A build at the default `/` proves the prose and links but not the deployed asset paths.

## Steps only the repository owner can perform

### 1. Enable GitHub Pages

In the repository settings, open **Pages** and set **Build and deployment → Source** to **GitHub Actions**. Without this, `actions/deploy-pages` has no target and the deploy job fails. The `github-pages` environment is created on the first deployment; add required reviewers there if you want an approval gate before the site goes live.

### 2. Create the npm token and the secret

Create an npm automation token with publish rights to the `@moarvex` scope, then add it as the `NPM_TOKEN` secret. Put it on the `npm-publish` environment rather than on the whole repository, and add required reviewers to that environment so a tag cannot publish without approval.

If the `@moarvex` scope does not exist yet, create it on npm and confirm the scope owner matches the publishing account. `release:publish` reads the registry before writing: it skips a version already published with identical integrity, and it fails when a version is published with different bytes, because that means the content changed without a version bump.

### 3. Merge, tag, and push

After the version-bump commit is merged to `master`:

```sh
git tag moa-v0.2.3-alpha.4
git push origin master
git push origin moa-v0.2.3-alpha.4
```

The tag name must equal the version the tree carries. `release:verify` rejects a tag that names no version the family publishes, so a mistyped tag fails at the first gate instead of publishing the wrong bytes.

### 4. Watch the two workflows

The tag starts `release.yml`, which runs tests, then the build and pack, then publication through the `npm-publish` environment. It also starts `pages.yml`, which builds the site at `/Moarvex/` and deploys it. Re-run only the `publish` job to retry a partial npm publication against the same tarball artifact; rebuilding can change signed bytes and the registry will refuse them.

### 5. Confirm the deployed site

Open `https://izynu.github.io/Moarvex` and check that assets load: a missing base shows an unstyled page, and that is the failure the `DOCS_BASE` value exists to prevent. DNS is not configured for a custom domain, so this URL is the one to use.

## Notes

- The nine provider routes ship dormant. A route with no API key in the environment is present but unused; do not enable one in the shipped defaults.
- Upstream identifiers stay fixed: the `deepseek-official` route, `DEEPSEEK_API_KEY`, every model id, and `@deepseek-ai/libreoffice-kit`. See [CONTRIBUTING.md](../CONTRIBUTING.md) for the full list.
