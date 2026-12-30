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

# If a Cloudflare Vite-plugin build ever ran (auto-config, or a host framework
# preset that injects it), it drops its own wrangler.json and .assetsignore into the
# output directory. Those are build machinery, not site files, and must not be
# uploaded or served — the committed wrangler.jsonc is the only config that counts.
stripped=0
for stray in dist/wrangler.json dist/wrangler.jsonc dist/.assetsignore; do
  if [ -e "$stray" ]; then rm -f "$stray"; stripped=1; fi
done
if [ "$stripped" -eq 1 ]; then
  echo "  · removed Vite-plugin artefacts from dist (wrangler.json/.assetsignore)"
fi

echo "→ Verifying build output"
# The deploy step uploads ./dist as-is. If any of these are missing the site
# would still "deploy" — just broken — so fail the build here instead.
missing=0
for file in \
  dist/index.html \
  dist/404.html \
  dist/sitemap.xml \
  dist/robots.txt \
  dist/manifest.webmanifest \
  dist/sw.js \
  dist/_headers \
  dist/_redirects \
  dist/image-tools/index.html \
  dist/merge-pdf/index.html \
  dist/app/index.html \
  dist/offline/index.html; do
  if [ ! -s "$file" ]; then
    echo "  ✗ missing or empty: $file"
    missing=1
  fi
done
if [ "$missing" -ne 0 ]; then
  echo "✗ Build output incomplete — refusing to finish"
  exit 1
fi
for stray in dist/wrangler.json dist/.assetsignore; do
  if [ -e "$stray" ]; then
    echo "  ✗ build machinery left in the upload: $stray"
    missing=1
  fi
done
prerendered=$(find dist -name index.html | wc -l | tr -d ' ')
echo "  ✓ ${prerendered} HTML pages, manifest, service worker and redirects in place"

echo "✓ Build complete — output in dist/"
