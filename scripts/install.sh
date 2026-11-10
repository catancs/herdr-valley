#!/bin/sh
# Copies Herdr Valley into the Herdr app's folder. Never overwrites another
# layout or mod: it only touches files named herdr-valley.
set -e
HOME_DIR="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"
HERE="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$HOME_DIR/layouts" "$HOME_DIR/themes" "$HOME_DIR/mods/herdr-valley"
rsync -a --delete --exclude art "$HERE/mods/herdr-valley/" "$HOME_DIR/mods/herdr-valley/"
cp "$HERE/themes/herdr-valley.json" "$HERE/themes/herdr-valley-night.json" "$HOME_DIR/themes/"
cp "$HERE/layouts/herdr-valley.json" "$HERE/layouts/herdr-valley.svg" "$HOME_DIR/layouts/"
echo "installed into $HOME_DIR"
