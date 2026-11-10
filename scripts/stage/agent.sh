#!/bin/sh
# A stand-in agent for pictures and tests. It prints a scripted transcript and
# reports a real status to herdr-core (OSC 7501), so Herdr treats this terminal
# as an agent. Nothing here talks to a model.
#   agent.sh <transcript file> <working|blocked|done|idle> [app]
# A blocked one waits for a line of input, then works and finishes.
FILE="$1"; STATE="$2"; APP="${3:-claude-code}"
report() { printf '\033]7501;state=%s:app=%s\007' "$1" "$APP"; }
clear
report working
sleep "${WARM:-4}"
printf '%b\n' "$(cat "$FILE")"
case "$STATE" in
  blocked)
    printf '\033]7501;state=blocked:kind=question:app=%s\007' "$APP"
    read -r _answer
    report working
    printf '\n\033[32m●\033[0m Bash(pnpm e2e checkout --repeat-each 10)\n'
    sleep "${WORK:-5}"
    printf '  \033[2m⎿\033[0m  10 passed (41.2s)\n\n\033[32m●\033[0m Ten runs, ten passes. The flake is gone.\n'
    report done ;;
  *) report "$STATE" ;;
esac
exec sleep 3600
