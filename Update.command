#!/bin/bash
# Ask LLM updater. Double-click this file (macOS) or run `bash Update.command` (Linux).
# It downloads the latest version from GitHub into this folder. Your settings live in Chrome, not here,
# so nothing is lost. Afterwards, click "Update now" in Ask LLM's options (or the reload arrow on
# chrome://extensions) so Chrome picks up the new files.
set -euo pipefail
cd "$(dirname "$0")"
REPO="sitarampujyam/ask-llm"

if [ ! -f manifest.json ]; then
  echo "This file must stay inside the Ask LLM folder (next to manifest.json)."; read -r -p "Press Return to close."; exit 1
fi
old=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' manifest.json | head -1)
echo "Ask LLM updater. Installed version: $old"

if [ -d .git ] && command -v git >/dev/null 2>&1; then
  echo "Updating with git..."
  git pull --ff-only
else
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  echo "Downloading the latest version..."
  curl -fsSL "https://github.com/$REPO/archive/refs/heads/main.zip" -o "$tmp/latest.zip"
  unzip -q "$tmp/latest.zip" -d "$tmp"
  src=$(find "$tmp" -mindepth 1 -maxdepth 1 -type d | head -1)
  if [ ! -f "$src/manifest.json" ]; then echo "The download looks wrong. Nothing was changed."; read -r -p "Press Return to close."; exit 1; fi
  # Copy the new files over the old ones (files you added yourself are left alone).
  cp -R "$src"/. .
  chmod +x Update.command 2>/dev/null || true
fi

new=$(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' manifest.json | head -1)
echo
if [ "$old" = "$new" ]; then echo "Already up to date ($new)."; else echo "Updated $old -> $new."; fi
echo "Now click \"Update now\" in Ask LLM's options so Chrome loads the new version."
read -r -p "Press Return to close." || true
