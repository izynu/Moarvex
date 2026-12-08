# Moarvex site

The static marketing site for Moarvex: plain HTML, one stylesheet, one small
script, no build step, no framework and no CDN. Open any page directly in a
browser, or serve the directory with any static file server.

## Contents

| Path | What it is |
|---|---|
| `index.html` | Landing page: the product, what ships, how a launch runs, the download. |
| `install.html` | Install overview: the five steps, and which path to take. |
| `install-requirements.html` | Step 1. Node version, platform, disk, and the installer's own version test. |
| `install-download.html` | Step 2. The Windows desktop installer, with the large download button. |
| `install-cli.html` | Step 3. `install.sh` from a checkout, Git or npm, quoted from the script, plus update and remove. |
| `install-verify.html` | Step 4. `moa --version`, the profile composition check, and `moa web`. |
| `install-providers.html` | Step 5. Add a key, pick a model, and the two errors that mean "no key yet". |
| `docs.html` | The `moa` reference: profiles, web and headless flags, plugins, configuration, skills, troubleshooting. |
| `providers.html` | The nine provider routes with protocol, base URL and key variable; custom endpoints and model limits. |
| `privacy.html` | Privacy policy for the site and the local software. |
| `terms.html` | Terms of use; the MIT licence and the retained upstream DeepSeek notice. |
| `contact.html` | Where to send questions, bugs, plugin ideas and security reports. |
| `assets/site.css` | The single stylesheet: full-bleed layout, the app palette, the motion system. |
| `assets/site.js` | Scroll reveal, the sticky header edge, copy, and anchor scrolling. |
| `assets/mark.svg` | The brand mark, one rose pen stroke on a 32-unit grid. |
| `assets/favicon.svg` | Favicon, the same mark on a rounded near-black tile. |
| `check-links.py` | The link, structure and site-contract checker described below. |
| `.github/workflows/pages.yml` | Publishes the directory to GitHub Pages on a push to `main`. |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are, without Jekyll. |

Content was taken from the product tree: `README.md`, `install.sh`,
`update.sh`, `uninstall.sh`, `packages/bundle/base/providers.cordis.patch.yml`,
`packages/bundle/base/cordis.patch.yml`, the desktop package and
`docs/user/guide/`.

## Design system

- **Full bleed.** No centred column. Every section spans the viewport, and the
  only inset is `--gutter: clamp(16px, 2.2vw, 56px)`. The root font size grows
  with the viewport, so the page scales up at 1920 and 2560 instead of leaving
  blank side margins. At 1440, 1920 and 2560 the widest content block measures
  100% of the viewport width, with zero horizontal overflow.
- **Palette.** Dark only, because these are the desktop app's dark tokens.
  `--dsw-static-brand-100..900` is the rose ramp copied from
  `packages/client/ui-theme/src/styles/design-platform.css`
  (`body[data-ds-dark-theme]`), and the alias layer is the same file's
  `--dsw-alias-*` group. Base `#131215`, surface `#1a181c`, primary `#f0a6c0`,
  accent `#a9b6f5`, text `#f7f3f5`, muted `#a197a0`. No green anywhere.
- **Mark.** The letter M as one unbroken path, `M7 24V10l9 9 9-9v14`, stroke
  2.6, round caps, 32-unit grid. It draws itself once on first load with
  `stroke-dasharray`, and the animation is disabled under reduced motion.
- **Motion.** An IntersectionObserver reveal per section, `transform` and
  `opacity` only, staggered 70ms per item through `--i`, easing
  `cubic-bezier(0.22, 1, 0.36, 1)`. The header gains a glass edge after 24px of
  scroll. Anchors scroll smoothly and land below the sticky header. Cards and
  buttons transition in 170-190ms. Reduced motion replaces all of this with a
  static state.

## The download button

Every page carries a download anchor in its header. The landing page and
`install-download.html` carry a large one. The target is fixed:

```
https://github.com/izynu/Moarvex/releases/latest/download/Moarvex-Setup-x64.exe
```

It is a plain `<a href download>`, so the browser saves the file rather than
navigating to it. **The link returns 404 until a release with that asset name is
published.** That is expected: the release is a separate task, and the site
should not be edited to hide it. `check-links.py` asserts the exact URL and the
`download` attribute, but it does not fetch the URL.

## Preview locally

Any static server works. From this directory:

```sh
python3 -m http.server 8000
```

Then open `http://127.0.0.1:8000/`. Opening a file as a `file://` URL also works;
the only script is the reveal, header, copy and anchor logic, which degrades to a
static page if JavaScript does not run.

## Checks to run before publishing

`check-links.py` walks every page, resolves every `href` and `src` against the
directory, checks fragment targets across pages, and reports pages missing a
title, meta description, `<main>`, skip link or `<h1>`. It reports duplicate ids,
and it scans every text file for retired identity strings. It also enforces the
site's own contracts: the header download anchor on all twelve pages, the exact
release URL with a `download` attribute, a previous and next link on each step
page, the `aria-current="step"` rail marker, the progress indicator, and the
`Step N of 5` count.

```sh
python3 check-links.py .
```

Exit status is 0 when clean and 1 when anything is wrong. It uses the standard
library only, and it needs no network.

## Deploy to GitHub Pages at https://izynu.github.io/Moarvex

Because there is no custom domain, no `CNAME` file is needed: GitHub Pages
serves a project site under `https://izynu.github.io/<repository>/`, so the
repository must be named `Moarvex` for the URL to read
`https://izynu.github.io/Moarvex/`.

### CNAME

No `CNAME` file is present, and none should be added while the site has no
custom domain. A `CNAME` naming a host that does not point at GitHub Pages makes
every page redirect to a host that does not resolve. Add one only when a domain
is configured.

### 1. Put the files in the repository

The files are the root of the site deployment, not necessarily the root of the
product repository. Either publish from a dedicated repository whose root is
this directory, or keep the directory in the product repository and let the
workflow publish it as the Pages artifact.

```sh
cd /path/to/site
git init -b main
git add .
git commit -m "Add Moarvex marketing site"
git remote add origin git@github.com:izynu/Moarvex-site.git
git push -u origin main
```

### 2. Turn on Pages with GitHub Actions

In the repository, open **Settings, Pages** and set **Source** to **GitHub
Actions**. Do not choose *Deploy from a branch* if you use the workflow below;
the two sources conflict.

### 3. The publishing workflow

`.github/workflows/pages.yml` publishes the directory as a Pages artifact on
every push to `main`, and can also be run by hand from the Actions tab. It has
two jobs: one uploads the site, the other deploys it. If the site lives in a
subdirectory rather than at the repository root, set `path:` under
`upload-pages-artifact` to that directory instead of `.`.

All internal links in the site are relative, so they work at
`https://izynu.github.io/Moarvex/` without a `<base>` tag.

### 4. Confirm the deploy

- `https://izynu.github.io/Moarvex/` serves `index.html`.
- `https://izynu.github.io/Moarvex/assets/site.css` returns CSS, not 404.
- Every nav link resolves, and the five install step pages chain in order.
- `.nojekyll` is present.

### 5. Adding a custom domain later

Only when a domain resolves to `izynu.github.io` through a `CNAME` DNS record
should a `CNAME` file be added here, containing the bare host name. Then set the
same host under **Settings, Pages, Custom domain** and tick **Enforce HTTPS**.

## Verifying after a change

Three checks, all run against the files as they are:

1. `python3 check-links.py .` prints 0 problems.
2. Render each page in headless Chromium at 1440, 1920, 2560, 390 and 360, and
   assert `document.scrollWidth <= innerWidth`, that the widest content block is
   at least 95% of the viewport on wide screens, that the header gains
   `is-scrolled` after scrolling, and that every revealed section carries
   `is-in`.
3. Render again with `prefers-reduced-motion: reduce` and assert every section is
   visible, untransformed, and the mark's `stroke-dashoffset` is 0 with no
   animation.

## Unverified

- The Pages deployment and the `izynu.github.io/Moarvex/` URL have not been run
  from GitHub. The workflow is the standard Pages artifact flow; the repository
  must be named `Moarvex` and Pages must be set to **GitHub Actions** for the URL
  to match.
- The download URL 404s until a release publishes `Moarvex-Setup-x64.exe`.
- The clipboard copy button was exercised only as compiled code; it fails
  silently where `navigator.clipboard` is unavailable.
