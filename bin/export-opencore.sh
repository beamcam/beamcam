#!/bin/bash

# Export the open-core repository: the app, the signaling server and the docs,
# without the beamcam.live site, its settings or any secret.
#
#   bin/export-opencore.sh [TARGET_DIR] [REPO_NAME]
#   bin/export-opencore.sh --force ../opencore p2pcam   # re-export, keeps TARGET/.git
#
# Sources: src/ (minus pages/, site.css, sw.js), bin/build.sh, server/,
# config-samples/, .env.example, and opencore/ (README, HOWTO, LICENSE, docs/).

set -e

FORCE=
if [ "$1" = "--force" ]; then FORCE=1; shift; fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(dirname "$SCRIPT_DIR")"
TARGET="${1:-$ROOT/../opencore}"
REPO_NAME="${2:-p2pcam}"

[[ "$REPO_NAME" =~ ^[A-Za-z0-9._-]+$ ]] || { echo "❌ Invalid repo name: $REPO_NAME"; exit 1; }

mkdir -p "$TARGET"
TARGET="$(cd "$TARGET" && pwd)"
[ "$TARGET" = "$ROOT" ] && { echo "❌ Refusing to export onto the source tree"; exit 1; }

if [ -n "$(ls -A "$TARGET" | grep -v '^\.git$')" ]; then
    if [ -z "$FORCE" ]; then
        echo "❌ $TARGET is not empty. Use --force to replace its contents (.git is kept)."
        exit 1
    fi
    find "$TARGET" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
fi

echo "📦 Exporting open core to $TARGET (repo name: $REPO_NAME)"

mkdir -p "$TARGET/src/assets" "$TARGET/bin" "$TARGET/server" "$TARGET/config-samples" "$TARGET/docs"

cp "$ROOT/src/app.html" "$ROOT/src/script.js" "$ROOT/src/style.css" "$TARGET/src/"
cp "$ROOT/src/assets/"*.js "$ROOT/src/assets/LICENSES.md" "$TARGET/src/assets/"
mkdir -p "$TARGET/src/fonts"
cp "$ROOT/src/fonts/"*.woff2 "$ROOT/src/fonts/LICENSES.md" "$TARGET/src/fonts/"
cp "$ROOT/bin/build.sh" "$TARGET/bin/"
cp "$ROOT/server/server.js" "$ROOT/server/package.json" "$ROOT/server/package-lock.json" \
   "$ROOT/server/install.sh" "$ROOT/server/install-service.sh" "$ROOT/server/install-coturn.sh" \
   "$ROOT/server/README.md" "$TARGET/server/"
cp "$ROOT/config-samples/Caddyfile" "$ROOT/config-samples/nginx.conf" "$TARGET/config-samples/"
cp "$ROOT/.env.example" "$TARGET/"
cp "$ROOT/opencore/README.md" "$ROOT/opencore/HOWTO.md" "$ROOT/opencore/LICENSE" "$TARGET/"
cp "$ROOT/opencore/gitignore" "$TARGET/.gitignore"
cp "$ROOT/opencore/docs/"*.md "$TARGET/docs/"
chmod +x "$TARGET/bin/build.sh" "$TARGET/server/"*.sh

# {{REPO_NAME}} in the docs
grep -rl '{{REPO_NAME}}' "$TARGET" --include='*.md' | while read -r f; do
    sed -i "s/{{REPO_NAME}}/$REPO_NAME/g" "$f"
done

# ---------- safety checks: fail loudly rather than publish ----------
fail=0
if grep -rniI 'beamcam' "$TARGET" --exclude-dir=.git >/dev/null; then
    echo "❌ 'beamcam' found in the export:"; grep -rniI 'beamcam' "$TARGET" --exclude-dir=.git | head; fail=1
fi
# 64-hex strings look like TURN secrets (lockfile integrity hashes are base64, not hex)
if grep -rnIE '\b[0-9a-f]{64}\b' "$TARGET" --exclude-dir=.git --exclude='*.min.js' >/dev/null; then
    echo "❌ Something that looks like a secret (64 hex chars):"
    grep -rnIE '\b[0-9a-f]{64}\b' "$TARGET" --exclude-dir=.git --exclude='*.min.js' | cut -c1-120 | head; fail=1
fi
for f in .env server/.env server/.turn-secret; do
    [ -e "$TARGET/$f" ] && { echo "❌ $f must not be exported"; fail=1; }
done
if grep -rnI '{{REPO_NAME}}' "$TARGET" --exclude-dir=.git --include='*.md' >/dev/null; then
    echo "❌ Unreplaced {{REPO_NAME}}"; fail=1
fi
[ "$fail" = 0 ] || { echo "Export aborted: fix the above, nothing should be published."; exit 1; }

# A fresh .env from the example must build
TMP_ENV="$(mktemp)"
cp "$TARGET/.env.example" "$TMP_ENV"
(cd "$TARGET" && ENV_FILE="$TMP_ENV" bash bin/build.sh >/dev/null)
rm -f "$TMP_ENV"
rm -rf "$TARGET/dist"

if [ ! -d "$TARGET/.git" ]; then
    git -C "$TARGET" init -q -b main
    echo "   git repository initialised (nothing committed)"
fi

echo "✅ Done. Review, then:"
echo "   cd $TARGET && git add -A && git commit -m 'Initial import'"
echo "   git remote add origin git@github.com:l3dlp/$REPO_NAME.git && git push -u origin main"
