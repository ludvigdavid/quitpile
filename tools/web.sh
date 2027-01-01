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
# Short, steady file names, so a new preview replaces the old files
mv _expo/static/js/web/index-*.js app.js && rm -r _expo metadata.json && sed -i 's#\./_expo/static/js/web/index-[a-z0-9]*\.js#./app.js#' index.html
mkdir files && while read -r f; do n=$(basename "$f" | sed -E 's/\.[0-9a-f]{32}\././'); mv "$f" "files/$n"; sed -i "s#\./$f#./files/$n#g" app.js; done < <(find assets -type f) && rm -r assets
