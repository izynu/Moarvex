#!/usr/bin/env bash
# Moarvex updater.
#
# Reuses install.sh from a Git or source installation so the update path is the
# same code path as a fresh install. Published (npm) installations update
# through the installer's npm mode. User data under $MOARVEX_HOME is never touched.
#
#   ./update.sh                 update from the recorded installation source
#   ./update.sh --check         report whether an update is available
#   ./update.sh --from npm      override the recorded source
#   ./update.sh --dry-run       print every step, change nothing
#
# Exit codes: 0 success or already current, 1 failure, 2 usage error.
set -euo pipefail

readonly TOOL=moarvex
readonly CLI=moa
readonly REPO=https://github.com/izynu/Moarvex.git

SOURCE=
DRY_RUN=0
CHECK_ONLY=0
START_EPOCH=$(date +%s)
STATE_DIR=${XDG_DATA_HOME:-$HOME/.local/share}/moarvex
RECORD=$STATE_DIR/installation.json

if [[ -t 1 ]] && [[ -z ${NO_COLOR:-} ]]; then
  C_RESET=$'\033[0m'; C_DIM=$'\033[2m'; C_BOLD=$'\033[1m'
  C_MINT=$'\033[38;5;115m'; C_RED=$'\033[31m'; C_AMBER=$'\033[33m'
else
  C_RESET=''; C_DIM=''; C_BOLD=''; C_MINT=''; C_RED=''; C_AMBER=''
fi
say()  { printf '%s\n' "$*"; }
ok()   { printf '  %s+%s %s\n' "$C_MINT" "$C_RESET" "$*"; }
warn() { printf '  %s!%s %s\n' "$C_AMBER" "$C_RESET" "$*" >&2; }
die()  { printf '  %sx%s %s\n' "$C_RED" "$C_RESET" "$*" >&2; exit 1; }
dim()  { printf '%s%s%s\n' "$C_DIM" "$*" "$C_RESET"; }
run()  { if (( DRY_RUN )); then printf '  %s would run: %s\n%s' "$C_DIM" "$*" "$C_RESET"; else "$@"; fi; }
usage() { sed -n '2,13p' "$0" | sed 's/^# \{0,1\}//'; }

while (($#)); do
  case $1 in
    --from) [[ $# -ge 2 ]] || { say "unknown option: --from needs a value"; exit 2; }; SOURCE=$2; shift 2 ;;
    --from=*) SOURCE=${1#*=}; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    --check) CHECK_ONLY=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) say "unknown option: $1"; usage; exit 2 ;;
  esac
done

command -v "$CLI" >/dev/null 2>&1 || die "moa is not installed; run install.sh first"
current=$("$CLI" --version 2>/dev/null || echo unknown)
say "${C_BOLD}Moarvex update${C_RESET}  ${C_DIM}installed $current${C_RESET}"

# Recover the source the installation recorded; a fresh checkout defaults to git.
if [[ -z $SOURCE ]]; then
  if [[ -f $RECORD ]]; then
    SOURCE=$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1])).get("source","npm"))' "$RECORD" 2>/dev/null || echo npm)
  else
    SOURCE=git
  fi
fi
ok "source: $SOURCE"

# Latest published version, used for the check and for npm updates.
latest=$(npm view "@moarvex/moa@${CHANNEL:-latest}" version 2>/dev/null || true)
if [[ -n $latest ]]; then
  ok "available: $latest"
  if [[ $latest == "$current" ]]; then
    say "  already current"
    (( CHECK_ONLY )) && exit 0
    exit 0
  fi
fi
(( CHECK_ONLY )) && exit 0

# Run the installer from the matching source, which owns build, links, and health.
case $SOURCE in
  git)
    src=$STATE_DIR/src
    [[ -d $src/.git ]] || die "no checkout at $src; run install.sh --from git"
    dirty=$(git -C "$src" status --porcelain)
    [[ -z $dirty ]] || die "the checkout at $src has local changes; commit or discard them first"
    ok "fast-forwarding $src"
    run git -C "$src" pull --ff-only
    run bash "$src/install.sh" --from source --yes
    ;;
  source)
    # The record names the compiled entry; its checkout is the tree two levels
    # above `apps/cli/lib`. This is authoritative even when the launcher lives
    # elsewhere, as with a non-default --prefix.
    entry=$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1])).get("entry",""))' "$RECORD" 2>/dev/null || true)
    dir=${entry%/apps/cli/lib/*}
    if [[ -n $entry && -f $dir/install.sh && -f $dir/package.json ]] \
      && grep -q '@moarvex/moa-root' "$dir/package.json"; then
      ok "checkout: $dir"
      run bash "$dir/install.sh" --from source --yes
    else
      warn "the recorded checkout ($dir) is missing; falling back to the published package"
      run bash "$(dirname "$0")/install.sh" --from npm --yes
    fi
    ;;
  npm)
    run bash "$(dirname "$0")/install.sh" --from npm --yes
    ;;
  *) die "unknown recorded source: $SOURCE" ;;
esac

after=$("$CLI" --version 2>/dev/null || echo unknown)
printf '\n  %sMoarvex updated%s  %s -> %s  (%ss)\n' \
  "$C_BOLD" "$C_RESET" "$current" "$after" "$(( $(date +%s) - START_EPOCH ))"
