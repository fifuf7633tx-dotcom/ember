#!/usr/bin/env bash
# Keep the shared New Tab page + design tokens identical across desktop, site and Android.
set -e
cd "$(dirname "$0")/.."
cp desktop/renderer/ember.css desktop/renderer/newtab.html site/
cp desktop/renderer/ember.css desktop/renderer/newtab.html android/app/src/main/assets/
echo "synced"
