#!/usr/bin/env bash
# Moarvex installer.
#
# Installs the `moa` command from this checkout, from the published package, or
# from the Git repository. Every mutation goes through `run`, so --dry-run is
# honest. User data under $MOARVEX_HOME is never touched.
#
#   ./install.sh                      install from this checkout
#   ./install.sh --from npm           install the published package
#   ./install.sh --from git           clone and build into ~/.local/share
#   ./install.sh --prefix /usr/local  choose the install prefix
#   ./install.sh --dry-run            print every step, change nothing
#
# Exit codes: 0 success, 1 prerequisite or verification failure, 2 usage error.
set -euo pipefail

readonly TOOL=moarvex
readonly CLI=moa
readonly PACKAGE=@moarvex/moa
readonly REPO=https://github.com/izynu/Moarvex.git
readonly ENGINE_MIN_NODE=24.22.3

PREFIX=${PREFIX:-$HOME/.local}
BIN_DIR=$PREFIX/bin
STATE_DIR=${XDG_DATA_HOME:-$HOME/.local/share}/moarvex
HOME_DIR=${MOARVEX_HOME:-$HOME/.moarvex}
SOURCE=auto
CHANNEL=latest
DRY_RUN=0
ASSUME_YES=0
MANAGE_PATH=1
SKIP_HEALTH=0

START_EPOCH=$(date +%s)
STEP=0
STEPS=8

# ---------------------------------------------------------------- output ----
if [[ -t 1 ]] && [[ -z ${NO_COLOR:-} ]]; then
  C_RESET=$'\033[0m'; C_DIM=$'\033[2m'; C_BOLD=$'\033[1m'
  C_MINT=$'\033[38;5;115m'; C_RED=$'\033[31m'; C_AMBER=$'\033[33m'
else
  C_RESET=''; C_DIM=''; C_BOLD=''; C_MINT=''; C_RED=''; C_AMBER=''
fi

say()  { printf '%s\n' "$*"; }
step() { STEP=$((STEP + 1)); printf '\n%s[%d/%d]%s %s%s%s\n' "$C_MINT" "$STEP" "$STEPS" "$C_RESET" "$C_BOLD" "$*" "$C_RESET"; }
ok()   { printf '  %s+%s %s\n' "$C_MINT" "$C_RESET" "$*"; }
warn() { printf '  %s!%s %s\n' "$C_AMBER" "$C_RESET" "$*" >&2; }
die()  { printf '  %sx%s %s\n' "$C_RED" "$C_RESET" "$*" >&2; exit 1; }
dim()  { printf '%s%s%s\n' "$C_DIM" "$*" "$C_RESET"; }
usage() { sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'; }

elapsed() { printf '%d:%02d' $(( ($(date +%s) - START_EPOCH) / 60 )) $(( ($(date +%s) - START_EPOCH) % 60 )); }

# Run a mutating command, honouring --dry-run.
run() {
  if (( DRY_RUN )); then
    printf '  %s would run: %s\n%s' "$C_DIM" "$*" "$C_RESET"
    return 0
  fi
  "$@"
}

# Run a long command with a spinner and elapsed seconds on a terminal.
run_timed() {
  local label=$1; shift
  if (( DRY_RUN )); then printf '  %s would run: %s\n%s' "$C_DIM" "$*" "$C_RESET"; return 0; fi
  local begin=$SECONDS
  if [[ -t 1 ]]; then
    "$@" >"$TMP_LOG" 2>&1 &
    local pid=$! frames='|/-\' i=0
    while kill -0 "$pid" 2>/dev/null; do
      i=$(( (i + 1) % 4 ))
      printf '\r  %s%s%s %s  %ss' "$C_MINT" "${frames:$i:1}" "$C_RESET" "$label" $((SECONDS - begin))
      sleep 0.2
    done
    if wait "$pid"; then
      printf '\r  %s+%s %s  %ss%s\n' "$C_MINT" "$C_RESET" "$label" $((SECONDS - begin)) "$C_RESET"
    else
      printf '\r  %sx%s %s failed after %ss\n' "$C_RED" "$C_RESET" "$label" $((SECONDS - begin)) >&2
      tail -n 25 "$TMP_LOG" >&2
      exit 1
    fi
  else
    "$@" >"$TMP_LOG" 2>&1 || { printf '  x %s failed\n' "$label" >&2; tail -n 25 "$TMP_LOG" >&2; exit 1; }
    printf '  + %s (%ss)\n' "$label" $((SECONDS - begin))
  fi
}

confirm() {
  (( ASSUME_YES )) && return 0
  [[ -t 0 ]] || return 0
  local reply
  read -r -p "  $1 [y/N] " reply </dev/tty
  [[ $reply == [yY]* ]]
}

# ------------------------------------------------------------- arguments ----
while (($#)); do
  case $1 in
    --from) [[ $# -ge 2 ]] || { say "unknown option: --from needs a value"; exit 2; }; SOURCE=$2; shift 2 ;;
    --from=*) SOURCE=${1#*=}; shift ;;
    --prefix) [[ $# -ge 2 ]] || { say "unknown option: --prefix needs a value"; exit 2; }; PREFIX=$2; shift 2 ;;
    --prefix=*) PREFIX=${1#*=}; shift ;;
    --channel) [[ $# -ge 2 ]] || { say "unknown option: --channel needs a value"; exit 2; }; CHANNEL=$2; shift 2 ;;
    --channel=*) CHANNEL=${1#*=}; shift ;;
    --home) [[ $# -ge 2 ]] || { say "unknown option: --home needs a value"; exit 2; }; HOME_DIR=$2; shift 2 ;;
    --home=*) HOME_DIR=${1#*=}; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    --yes|-y) ASSUME_YES=1; shift ;;
    --no-rc) MANAGE_PATH=0; shift ;;
    --skip-health) SKIP_HEALTH=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) say "unknown option: $1"; usage; exit 2 ;;
  esac
done
BIN_DIR=$PREFIX/bin

case $SOURCE in
  auto) [[ -f package.json ]] && grep -q '@moarvex/root' package.json && SOURCE=source || SOURCE=npm ;;
  source|npm|git) ;;
  *) say "unknown option: --from $SOURCE (expected source, npm, or git)"; exit 2 ;;
esac

TMP_LOG=$(mktemp -t zynu-install.XXXXXX)
trap 'rm -f "$TMP_LOG"' EXIT

# ----------------------------------------------------------- prerequisites ---
say "${C_BOLD}Moarvex installer${C_RESET}  ${C_DIM}$(uname -s) $(uname -m)${C_RESET}"
(( DRY_RUN )) && dim "dry run: nothing will be changed"

step "Checking the environment"
case $(uname -s) in
  Linux|Darwin) ok "platform: $(uname -s) $(uname -m)" ;;
  *) die "unsupported platform $(uname -s); Moarvex runs on Linux and macOS" ;;
esac

command -v node >/dev/null 2>&1 || die "Node.js is required; install $ENGINE_MIN_NODE or newer from https://nodejs.org"
node_ok=$(node -e '
  const [maj, min, pat] = process.versions.node.split(".").map(Number)
  const bad = maj < 24 || (maj === 24 && (min < 22 || (min === 22 && pat < 3))) || (maj === 25)
  process.stdout.write(bad ? "no" : "yes")
')
[[ $node_ok == yes ]] || die "Node.js $(node -p 'process.versions.node') is unsupported; install $ENGINE_MIN_NODE or newer"
ok "node $(node -p 'process.versions.node')"

if [[ $SOURCE != npm ]] && ! command -v pnpm >/dev/null 2>&1; then
  if command -v corepack >/dev/null 2>&1; then run corepack enable >/dev/null 2>&1 || true; fi
  command -v pnpm >/dev/null 2>&1 || die "pnpm is required to build from source; run 'corepack enable'"
fi
[[ $SOURCE == npm ]] || ok "pnpm $(pnpm --version)"

# ----------------------------------------------------------------- install ---
case $SOURCE in
  source)
    step "Building from this checkout"
    [[ -f package.json ]] || die "no package.json here; run this script from the repository, or use --from npm"
    run_timed "installing dependencies" pnpm install --frozen-lockfile
    run_timed "compiling artifacts" pnpm run build:artifacts
    CLI_ENTRY=$PWD/apps/cli/lib/bin.js
    ;;
  npm)
    step "Installing the published package"
    command -v npm >/dev/null 2>&1 || die "npm is required for --from npm"
    run mkdir -p "$PREFIX/lib" "$BIN_DIR"
    run_timed "downloading $PACKAGE@$CHANNEL" \
      npm install --prefix "$PREFIX/lib/moarvex" --no-audit --no-fund "$PACKAGE@$CHANNEL"
    CLI_ENTRY=$PREFIX/lib/moarvex/node_modules/@moarvex/moa/lib/bin.js
    ;;
  git)
    step "Cloning and building"
    src=$STATE_DIR/src
    if [[ -d $src/.git ]]; then
      run_timed "updating checkout" git -C "$src" pull --ff-only
    else
      run mkdir -p "$STATE_DIR"
      run_timed "cloning" git clone --depth 1 "$REPO" "$src"
    fi
    run_timed "installing dependencies" pnpm --dir "$src" install --frozen-lockfile
    run_timed "compiling artifacts" pnpm --dir "$src" run build:artifacts
    CLI_ENTRY=$src/apps/cli/lib/bin.js
    ;;
esac
(( DRY_RUN )) || [[ -f $CLI_ENTRY ]] || die "the compiled CLI is missing at $CLI_ENTRY"

step "Installing the launcher"
run mkdir -p "$BIN_DIR" "$STATE_DIR"
NODE_PATH=$(command -v node)
shim=$BIN_DIR/$CLI
shim_body="#!/usr/bin/env bash
# Moarvex launcher, written by install.sh. Remove with uninstall.sh.
set -euo pipefail
export MOARVEX_HOME=\"\${MOARVEX_HOME:-$HOME_DIR}\"
exec \"$NODE_PATH\" \"$CLI_ENTRY\" \"\$@\""
if [[ -f $shim ]] && [[ $(cat "$shim") == "$shim_body" ]]; then
  ok "launcher unchanged: $shim"
else
  if [[ -f $shim ]]; then
    backup=$STATE_DIR/backups/$(date +%Y%m%d-%H%M%S)
    run mkdir -p "$backup"
    run cp "$shim" "$backup/moa"
    ok "backed up the previous launcher to $backup"
  fi
  if (( DRY_RUN )); then
    printf '  %s would write: %s\n%s' "$C_DIM" "$shim" "$C_RESET"
  else
    printf '%s\n' "$shim_body" >"$shim"
    chmod 0755 "$shim"
    ok "launcher: $shim"
  fi
fi

step "Preparing the harness home"
run mkdir -p "$HOME_DIR"
if [[ -f $HOME_DIR/cordis.patch.yml ]]; then
  ok "keeping your existing $HOME_DIR/cordis.patch.yml"
else
  patch_body='# Moarvex home patch: rows applied after every profile.
#
# The Zynu provider routes ship in the base bundle and stay dormant until this
# file names them. Add the key for a provider to your environment
# (NUMES_API_KEY, NVIDIA_API_KEY, GROQ_API_KEY, COARENA_API_KEY,
# TOKENHARBOR_API_KEY, OPENROUTER_API_KEY, KENARI_API_KEY, CROWLLM_API_KEY,
# LOGFARE_API_KEY), then pick a model under Settings, Models.
[]'
  if (( DRY_RUN )); then
    printf '  %s would write: %s/cordis.patch.yml\n%s' "$C_DIM" "$HOME_DIR" "$C_RESET"
  else
    printf '%s\n' "$patch_body" >"$HOME_DIR/cordis.patch.yml"
    ok "created $HOME_DIR/cordis.patch.yml"
  fi
fi

step "Updating PATH"
if (( MANAGE_PATH == 0 )); then
  dim "skipped (--no-rc)"
elif [[ :$PATH: == *:$BIN_DIR:* ]]; then
  ok "$BIN_DIR is already on PATH"
else
  envdir=${XDG_CONFIG_HOME:-$HOME/.config}/environment.d
  run mkdir -p "$envdir"
  if (( DRY_RUN )); then
    printf '  %s would write: %s/moarvex.conf\n%s' "$C_DIM" "$envdir" "$C_RESET"
  else
    printf 'PATH=%s:$PATH\n' "$BIN_DIR" >"$envdir/moarvex.conf"
    ok "added $BIN_DIR to $envdir/moarvex.conf"
  fi

  rc=$HOME/.bashrc
  [[ ${SHELL##*/} == zsh ]] && rc=$HOME/.zshrc
  if [[ -f $rc ]] && grep -qF '# >>> moarvex >>>' "$rc"; then
    ok "PATH block already present in $rc"
  elif (( DRY_RUN )); then
    printf '  %s would append a PATH block to %s\n%s' "$C_DIM" "$rc" "$C_RESET"
  else
    touch "$rc"
    {
      printf '\n%s\n' '# >>> moarvex >>>'
      printf '%s\n' 'case ":$PATH:" in *:"'"$BIN_DIR"'":*) ;; *) export PATH="'"$BIN_DIR"':$PATH" ;; esac'
      printf '%s\n' '# <<< moarvex <<<'
    } >>"$rc"
    :
  fi
fi

step "Verifying the installation"
if (( DRY_RUN )); then
  dim "skipped (dry run)"
elif (( SKIP_HEALTH )); then
  dim "skipped (--skip-health)"
else
  [[ -x $shim ]] || die "the launcher is not executable"
  version=$("$shim" --version 2>&1) || die "moa --version failed: $version"
  ok "moa $version"
  # Composition check: the web profile's bundle tree must resolve from the
  # installed artifacts, which proves the plugins and their patch files load.
  "$shim" --profile web --dump-default-config >/dev/null 2>&1 || die "the web profile does not compose; run '$CLI --profile web --dump-default-config' to see why"
  ok "web profile composes"
fi

step "Record the installation"
if (( DRY_RUN )); then
  dim "skipped (dry run)"
else
  printf '{"source":"%s","channel":"%s","entry":"%s","bin":"%s","installed":"%s"}\n' \
    "$SOURCE" "$CHANNEL" "$CLI_ENTRY" "$shim" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" >"$STATE_DIR/installation.json"
  ok "wrote $STATE_DIR/installation.json"
fi

step "Summary"
printf '  %-12s %s\n' "command" "$BIN_DIR/$CLI"
printf '  %-12s %s\n' "source" "$SOURCE"
printf '  %-12s %s\n' "home" "$HOME_DIR"
printf '  %-12s %s\n' "elapsed" "$(elapsed)"
printf '\n  Start the web interface:  %s%s web%s\n' "$C_MINT" "$CLI" "$C_RESET"
printf '  Update later:             %s%s/update.sh%s\n' "$C_MINT" "$(cd "$(dirname "$0")" && pwd)" "$C_RESET"
printf '  Remove everything:        %s%s/uninstall.sh%s\n\n' "$C_MINT" "$(cd "$(dirname "$0")" && pwd)" "$C_RESET"
