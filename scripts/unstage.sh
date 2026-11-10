#!/bin/sh
# Leaves stage mode and removes what scripts/stage.sh made.
F="${TMPDIR:-/tmp}/herdr-valley-stage"
herdr-app do herdr-valley.unstage >/dev/null
[ -f "$F" ] && while read -r s; do herdr-app do space.close --id "$s" --confirmed true >/dev/null; done < "$F"
rm -f "$F"
# Only folders this script's partner made carry the marker file.
for d in "$HOME/bakery-site" "$HOME/recipe-api"; do [ -f "$d/.herdr-valley-stage" ] && rm -rf "$d"; done
echo "unstaged"
