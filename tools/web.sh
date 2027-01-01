#!/usr/bin/env bash
# Web preview in dist/, with relative addresses so it runs in any folder.
set -e
mkdir -p public && cp node_modules/canvaskit-wasm/bin/full/canvaskit.wasm public/canvaskit.wasm
npx expo export --platform web
cd dist
sed -i 's#\(src\|href\)="/#\1="./#g; s#width=device-width, initial-scale=1, shrink-to-fit=no#width=device-width, initial-scale=1, viewport-fit=cover#' index.html
# Assets in the bundle are written as "/assets/…"
sed -i 's#"/assets/#"./assets/#g' _expo/static/js/web/*.js
sed -i 's#</title>#</title><meta name="claude:search" content="Quitpile, a quit smoking app shown as a phone preview. Check in each smoke-free day and coins rain onto a money pile that grows into bills, bags and gold bars. Has a setup wizard, calendar, savings goal and settings. Warm off-white, blush and berry, with gold coins.">#' index.html
