#!/bin/bash

# Regenerate the PNG / ICO icons in src/icons/ from the SVG sources there.
# Run it after editing an SVG; the outputs are committed, the build only copies them.
#
#   icon.svg        master (rounded square), also served as-is to modern browsers
#   icon-small.svg  simplified drawing for 16 and 32 px (favicon.ico)
#   icon-full.svg   full-bleed square, content inside the maskable safe zone
#                   (Android maskable, iOS home screen)
#
# Needs chromium (SVG rendering) and ImageMagick (resizing, .ico).

set -e

ICONS="$(cd "$(dirname "${BASH_SOURCE[0]}")/../src/icons" && pwd)"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# render NAME -> $TMP/NAME.png at 1024 px (chromium honours an explicit width/height)
render() {
    sed -E '0,/<svg /s//<svg width="1024" height="1024" /' "$ICONS/$1.svg" > "$TMP/$1.svg"
    timeout 120 chromium --headless --no-sandbox --disable-gpu --hide-scrollbars \
        --default-background-color=00000000 --window-size=1024,1024 \
        --screenshot="$TMP/$1.png" "file://$TMP/$1.svg" >/dev/null 2>&1
    [ -s "$TMP/$1.png" ] || { echo "❌ Rendering $1.svg failed"; exit 1; }
}
shrink() { convert "$TMP/$1.png" -filter Lanczos -resize "$2x$2" -strip "$3"; }

echo "🎨 Rendering SVG sources..."
render icon; render icon-small; render icon-full

shrink icon       512 "$ICONS/icon-512.png"
shrink icon       192 "$ICONS/icon-192.png"
shrink icon-full  512 "$ICONS/icon-maskable-512.png"
shrink icon-full  180 "$ICONS/apple-touch-icon.png"
shrink icon-small  32 "$TMP/32.png"
shrink icon-small  16 "$TMP/16.png"
shrink icon        48 "$TMP/48.png"
convert "$TMP/16.png" "$TMP/32.png" "$TMP/48.png" "$ICONS/favicon.ico"

echo "✅ Icons written to $ICONS"
