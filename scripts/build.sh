#!/usr/bin/env bash
# Full production build: client bundle + SSR bundle + static prerender.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "→ Building client bundle"
npx vite build

echo "→ Building SSR bundle"
npx vite build --ssr src/entry-server.tsx --outDir dist-ssr --emptyOutDir

echo "→ Prerendering routes"
node scripts/prerender.mjs

echo "→ Generating service worker"
node scripts/build-sw.mjs

echo "✓ Build complete — output in dist/"
