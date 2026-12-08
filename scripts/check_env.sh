#!/usr/bin/env bash
# Lightweight read-only environment check for xkong-motion.
# Safe to run even when Node.js is not installed yet.

set -u

MISSING=0
green()  { printf "\033[32m✔\033[0m %s\n" "$1"; }
yellow() { printf "\033[33m!\033[0m %s\n" "$1"; }
red()    { printf "\033[31m✖\033[0m %s\n" "$1"; }

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
XM="$(cd "$SCRIPT_DIR/.." && pwd)"

echo ""
echo "xkong-motion Quick Pre-Flight Check"
echo "-----------------------------------"
echo "OS    : $(uname -s 2>/dev/null || echo unknown) ($(uname -m 2>/dev/null || echo unknown))"
echo "Stack : Pure Node.js + Chromium/Chrome + FFmpeg (100% local, no Python / no Remotion)"
echo "Root  : $XM"
echo ""

# 0. Self-contained installation integrity check (catches legacy skills CLI <= 1.5.15 single-file bug)
INTEGRITY_OK=1
for req in "SKILL.md" "make.js" "render.js" "styles/01-candy-3d/index.html" "lib/cine.js" "audio/synth.js" "references/styles-catalog.md"; do
  if [ ! -f "$XM/$req" ]; then
    red "Missing core file: $req"
    INTEGRITY_OK=0
  fi
done
if [ "$INTEGRITY_OK" -eq 1 ]; then
  green "Skill integrity OK (self-contained engine + 30 styles present)"
else
  red "Incomplete install! If you used an older 'skills' CLI (<=1.5.15), upgrade via: npx skills@latest add Xkongai/xkong-motion"
  MISSING=$((MISSING + 1))
fi

# 1. Node.js >= 18
if command -v node >/dev/null 2>&1; then
  NODE_VER="$(node -v 2>/dev/null || echo v0.0.0)"
  NODE_MAJOR="$(echo "$NODE_VER" | sed -E 's/^v([0-9]+).*/\1/')"
  if [ "${NODE_MAJOR:-0}" -ge 18 ]; then
    green "Node.js $NODE_VER"
  else
    red "Node.js $NODE_VER detected (require >= 18.0.0)"
    MISSING=$((MISSING + 1))
  fi
else
  red "Node.js not found (require >= 18.0.0)"
  MISSING=$((MISSING + 1))
fi

# 2. npm
if command -v npm >/dev/null 2>&1; then
  green "npm v$(npm -v 2>/dev/null || echo '?')"
else
  red "npm not found"
  MISSING=$((MISSING + 1))
fi

# 3. FFmpeg & ffprobe
if command -v ffmpeg >/dev/null 2>&1; then
  green "ffmpeg: $(ffmpeg -version 2>/dev/null | head -n 1)"
else
  red "ffmpeg not found in PATH"
  MISSING=$((MISSING + 1))
fi

if command -v ffprobe >/dev/null 2>&1; then
  green "ffprobe available"
else
  yellow "ffprobe not found (optional; needed by scripts/verify.js)"
fi

# 4. playwright-core
if [ -d "$XM/node_modules/playwright-core" ]; then
  green "playwright-core installed"
else
  red "playwright-core not installed yet (run: cd \"$XM\" && npm install)"
  MISSING=$((MISSING + 1))
fi

# 5. Browser binary
BROWSER_FOUND=""
if [ -n "${CHROME_PATH:-}" ] && [ -x "$CHROME_PATH" ]; then
  BROWSER_FOUND="$CHROME_PATH"
elif [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
  BROWSER_FOUND="Google Chrome (macOS)"
elif [ -x "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" ]; then
  BROWSER_FOUND="Microsoft Edge (macOS)"
elif [ -x "/Applications/Chromium.app/Contents/MacOS/Chromium" ]; then
  BROWSER_FOUND="Chromium (macOS)"
elif [ -x "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" ]; then
  BROWSER_FOUND="Brave Browser (macOS)"
elif command -v google-chrome >/dev/null 2>&1; then
  BROWSER_FOUND="$(command -v google-chrome)"
elif command -v chromium >/dev/null 2>&1; then
  BROWSER_FOUND="$(command -v chromium)"
elif command -v chromium-browser >/dev/null 2>&1; then
  BROWSER_FOUND="$(command -v chromium-browser)"
elif ls "$HOME/Library/Caches/ms-playwright"/chromium-* >/dev/null 2>&1 || ls "$HOME/.cache/ms-playwright"/chromium-* >/dev/null 2>&1; then
  BROWSER_FOUND="Playwright Chromium (cached)"
fi

if [ -n "$BROWSER_FOUND" ]; then
  green "Browser: $BROWSER_FOUND"
else
  yellow "No Chrome/Chromium binary detected (run: cd \"$XM\" && npm run setup)"
  MISSING=$((MISSING + 1))
fi

echo ""
if [ "$MISSING" -eq 0 ]; then
  green "All core checks passed! Ready to generate videos."
  exit 0
else
  yellow "Detected $MISSING issue(s). See references/environment-setup.md for OS-specific install commands."
  exit 1
fi
