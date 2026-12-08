#!/usr/bin/env bash
# Moarvex uninstaller.
#
# Removes only what the installer created. Sessions, credentials, profiles and
# settings live under $MOARVEX_HOME and are kept unless --purge is given.
#
#   ./uninstall.sh             remove the launcher, install tree and PATH entry
#   ./uninstall.sh --purge     also delete the harness home ($MOARVEX_HOME)
#   ./uninstall.sh --dry-run   print every step, change nothing
#
# Exit codes: 0 success, 1 failure, 2 usage error.
set -euo pipefail

readonly TOOL=moarvex
readonly CLI=moa

PREFIX=${PREFIX:-$HOME/.local}
STATE_DIR=${XDG_DATA_HOME:-$HOME/.local/share}/moarvex
HOME_DIR=${MOARVEX_HOME:-$HOME/.moarvex}
PURGE=0
DRY_RUN=0
ASSUME_YES=0
STEP=0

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
usage() { sed -n '2,11p' "$0" | sed 's/^# \{0,1\}//'; }

while (($#)); do
  case $1 in
    --purge) PURGE=1; shift ;;
    --dry-run) DRY_RUN=1; shift ;;
    --yes|-y) ASSUME_YES=1; shift ;;
    -h|--help) usage; exit 0 ;;
    *) say "unknown option: $1"; usage; exit 2 ;;
  esac
done

BIN_DIR=$PREFIX/bin

say "${C_BOLD}Moarvex uninstaller${C_RESET}"
(( DRY_RUN )) && dim "dry run: nothing will be changed"

# Confirm destructive intent up front, when a terminal is attached.
if (( PURGE )) && (( ! ASSUME_YES )) && [[ -t 0 ]]; then
  warn "--purge deletes $HOME_DIR, including sessions and credentials"
  reply=''
  read -r -p "  Type the harness home path to confirm: " reply </dev/tty
  [[ $reply == "$HOME_DIR" ]] || die "confirmation did not match; nothing was removed"
fi

# Stop a running server so its files are not recreated mid-removal.
STEP=$((STEP + 1)); printf '\n%s[%d/4]%s Stopping running processes\n' "$C_MINT" "$STEP" "$C_RESET"
# Only node processes whose argv holds the launcher, never this shell or a
# parent whose command line merely mentions the path.
running_pids() {
  local pid
  for pid in $(pgrep -f -- "$BIN_DIR/$CLI" 2>/dev/null || true); do
    [[ $pid == "$$" || $pid == "$PPID" ]] && continue
    [[ $(ps -o comm= -p "$pid" 2>/dev/null) == node* ]] && printf '%s\n' "$pid"
  done
}
pids=$(running_pids)
if [[ -n $pids ]]; then
  if (( DRY_RUN )); then
    printf '  %s would stop: %s\n%s' "$C_DIM" "$(echo "$pids" | tr '\n' ' ')" "$C_RESET"
  else
    # shellcheck disable=SC2086
    kill -TERM $pids 2>/dev/null || true
    for _ in 1 2 3 4 5 6 7 8 9 10; do
      [[ -z $(running_pids) ]] && break
      sleep 0.5
    done
    pids=$(running_pids)
    # shellcheck disable=SC2086
    [[ -n $pids ]] && kill -KILL $pids 2>/dev/null || true
    ok "stopped the running server"
  fi
else
  ok "nothing running"
fi

STEP=$((STEP + 1)); printf '\n%s[%d/4]%s Removing the launcher\n' "$C_MINT" "$STEP" "$C_RESET"
if [[ -e $BIN_DIR/$CLI ]]; then
  run rm -f "$BIN_DIR/$CLI"
  ok "removed $BIN_DIR/$CLI"
else
  ok "no launcher at $BIN_DIR/$CLI"
fi

STEP=$((STEP + 1)); printf '\n%s[%d/4]%s Removing the PATH entry\n' "$C_MINT" "$STEP" "$C_RESET"
envconf=${XDG_CONFIG_HOME:-$HOME/.config}/environment.d/moarvex.conf
if [[ -f $envconf ]]; then run rm -f "$envconf"; ok "removed $envconf"; else ok "no environment.d entry"; fi
for rc in "$HOME/.bashrc" "$HOME/.zshrc"; do
  [[ -f $rc ]] || continue
  if grep -qF '# >>> moarvex >>>' "$rc"; then
    if (( DRY_RUN )); then
      printf '  %s would remove the PATH block from %s\n%s' "$C_DIM" "$rc" "$C_RESET"
    else
      sed -i.bak '/# >>> moarvex >>>/,/# <<< moarvex <<</d' "$rc"
      rm -f "$rc.bak"
    fi
    ok "removed the PATH block from $rc"
  fi
done

STEP=$((STEP + 1)); printf '\n%s[%d/4]%s Removing install data\n' "$C_MINT" "$STEP" "$C_RESET"
run rm -rf "$PREFIX/lib/moarvex"
ok "removed the package tree"
run rm -rf "$STATE_DIR"
ok "removed $STATE_DIR"

printf '\n'
if (( PURGE )); then
  if [[ -d $HOME_DIR ]]; then
    run rm -rf "$HOME_DIR"
    ok "deleted $HOME_DIR"
  else
    ok "no home at $HOME_DIR"
  fi
else
  printf '  %skept%s %s (sessions, credentials, profiles); remove it with --purge\n' \
    "$C_MINT" "$C_RESET" "$HOME_DIR"
fi

printf '\n  %sMoarvex removed.%s\n\n' "$C_BOLD" "$C_RESET"
