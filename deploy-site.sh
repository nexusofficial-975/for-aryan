#!/usr/bin/env bash
# Publishes the built site to the public GitHub Pages repo.
# The source repo stays private; only generated files are pushed.
set -euo pipefail

SITE_REPO="https://github.com/nexusofficial-975/for-aryan-site.git"
SITE_URL="https://nexusofficial-975.github.io/for-aryan-site/"

VITE_BASE_PATH=/for-aryan-site/ npm run build

cd dist
git init -q
git config user.name "Site Deploy"
git config user.email "deploy@users.noreply.github.com"
git remote remove origin 2>/dev/null || true
git remote add origin "$SITE_REPO"
git add -A
git commit -q -m "Publish site $(date -u +%Y-%m-%dT%H:%M:%SZ)" || true
git push -q -f origin HEAD:main

echo "Published: $SITE_URL"
