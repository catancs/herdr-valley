#!/bin/sh
# Builds a made-up workspace for pictures and tests: two spaces, four tabs and
# five stand-in agents with real statuses, then shows only those (stage mode).
# Run from anywhere; undo with scripts/unstage.sh.
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
ST="$HERE/stage"
A="$HOME/bakery-site"; B="$HOME/recipe-api"
for d in "$A" "$B"; do [ -e "$d" ] && { echo "$d already exists; not touching it"; exit 1; }; done
mkdir "$A" "$B"
touch "$A/.herdr-valley-stage" "$B/.herdr-valley-stage"
# A small made-up project, so the Files and Changes panels have something to show.
(
  cd "$A"
  mkdir -p src/hours src/middleware src/pages e2e
  printf '# Bakery site\n\nThe shop site: menu, opening hours and the order basket.\n' > README.md
  printf '{ "name": "bakery-site", "scripts": { "dev": "astro dev", "e2e": "playwright test" } }\n' > package.json
  printf 'export const hours = { mon: "7:00-17:00", sun: "8:00-16:00" };\n' > src/hours/schedule.ts
  printf 'export const holidays = ["2026-04-06"];\n' > src/hours/holidays.ts
  printf 'export function requireSession(req) { return Boolean(req.session); }\n' > src/middleware/auth.ts
  printf '<h1>Visit us</h1>\n' > src/pages/visit.astro
  printf 'await page.click(addToBasket);\nawait page.waitForTimeout(500);\n' > e2e/checkout.spec.ts
  git init -q && git add -A && git -c user.name=stage -c user.email=stage@example.com commit -q -m "bakery site"
  printf 'await page.click(addToBasket);\nawait page.waitForResponse((r) => r.url().includes("/api/cart") && r.ok());\n' > e2e/checkout.spec.ts
  printf 'export const hours = { mon: "7:00-17:00", sun: "8:00-17:00" };\n' > src/hours/schedule.ts
  printf 'export function easterMonday(year) { return year; }\n' > src/hours/easter.ts
)
id() { python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
agent() { printf '["sh","%s/agent.sh","%s/%s.txt","%s","%s"]' "$ST" "$ST" "$1" "$2" "${3:-claude-code}"; }

OUT=$(herdr-app do space.new --name bakery-site --folder "$A" --tab fix-flaky-tests --argv "$(agent flaky blocked)")
SPACE_A=$(echo "$OUT" | id space); TAB=$(echo "$OUT" | id tab)
RIGHT=$(herdr-app do pane.split --direction right --argv "$(agent review working)" | id pane)
herdr-app do tab.new --name auth-refactor --space "$SPACE_A" --folder "$A" --argv "$(agent auth working)" >/dev/null
herdr-app do tab.new --name docs-pass --space "$SPACE_A" --folder "$A" --argv "$(agent docs done codex)" >/dev/null
CART=$(herdr-app do tab.new --name cart-timeouts --space "$SPACE_A" --folder "$A" --argv "$(agent cart idle)" | id tab)
herdr-app do space.select --id "$SPACE_A" >/dev/null
herdr-app do herdr-valley.stage >/dev/null
SPACE_B=$(herdr-app do space.new --name recipe-api --folder "$B" | id space)
herdr-app do herdr-valley.stage >/dev/null
herdr-app do space.select --id "$SPACE_A" >/dev/null
# Look at the idle agent once it has settled: Herdr calls an agent that stopped
# unseen "done", and "idle" once someone has looked.
sleep 7
herdr-app do tab.select --id "$CART" >/dev/null
sleep 2
herdr-app do tab.select --id "$TAB" >/dev/null
herdr-app do pane.focus --pane "$RIGHT" >/dev/null
herdr-app do herdr-valley.seed >/dev/null
printf '%s\n%s\n' "$SPACE_A" "$SPACE_B" > "${TMPDIR:-/tmp}/herdr-valley-stage"
echo "staged: $SPACE_A $SPACE_B"
