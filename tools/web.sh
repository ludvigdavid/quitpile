#!/usr/bin/env bash
# Web preview in dist/, with relative addresses so it runs in any folder.
set -e
npx expo export --platform web
cd dist
sed -i 's#\(src\|href\)="/#\1="./#g; s#width=device-width, initial-scale=1, shrink-to-fit=no#width=device-width, initial-scale=1, viewport-fit=cover#' index.html
# Assets in the bundle are written as "/assets/…"
sed -i 's#"/assets/#"./assets/#g' _expo/static/js/web/*.js
sed -i 's#</title>#</title><meta name="claude:search" content="Quitpile, a quit smoking app shown as a phone preview. Check in each smoke-free day and one coin per krona saved drops into a ceramic piggy bank. Has a setup wizard, calendar, savings goal and settings. Warm off-white, blush and berry, with gold coins.">#' index.html
# Short, steady file names, so a new preview replaces the old files
mv _expo/static/js/web/index-*.js app.js && rm -r _expo metadata.json && sed -i 's#\./_expo/static/js/web/index-[a-z0-9]*\.js#./app.js#' index.html
V=$(node -p "require('../package.json').version")
# The version is part of every address. Otherwise a phone can mix new code with an old picture it has kept (broken coins in 0.5.1 to 0.7.0)
mkdir files && while read -r f; do n=$(basename "$f" | sed -E 's/\.[0-9a-f]{32}\././'); mv "$f" "files/$n"; sed -i "s#\./$f#./files/$n?v=$V#g" app.js; done < <(find assets -type f) && rm -r assets
# WebP is a fifth of the size
python3 - <<'P'
import glob, os
from PIL import Image
js = open('app.js').read()
for f in glob.glob('files/*.png'):
    n = f[:-3] + 'webp'; Image.open(f).save(n, 'WEBP', quality=92, alpha_quality=100, method=6); assert f'./{f}?' in js; js = js.replace(f'./{f}?', f'./{n}?'); os.remove(f)
open('app.js', 'w').write(js)
P
# What the website needs: home screen icon, and a check for a newer version so an old one doesn't stick on the phone
python3 - <<'P'
from PIL import Image
i = Image.open('../assets/icon.png').convert('RGB')
for n, s in (('apple-touch-icon', 180), ('icon-512', 512)): i.resize((s, s), Image.LANCZOS).save(f'{n}.png')
P
cat > manifest.json <<'M'
{ "name": "Quitpile", "short_name": "Quitpile", "start_url": "./", "display": "standalone", "background_color": "#FBF6F1", "theme_color": "#FBF6F1", "icons": [{ "src": "icon-512.png", "sizes": "512x512", "type": "image/png" }] }
M
# iOS 26 and later blur the top of a web page or Home Screen app, unless a solid, fixed bar covers the full width there. Its height goes with EDGE in src/ui/inset.ts
sed -i 's#</head>#<style>html,body{background-color:\#FBF6F1}\#edge{position:fixed;top:0;left:0;right:0;z-index:10;height:calc(env(safe-area-inset-top, 0px) + 14px);background-color:\#FBF6F1}</style></head>#; s#<div id="root">#<div id="edge" aria-hidden="true"></div><div id="root">#' index.html
# A held finger must not select text or open a menu
sed -i 's#</head>#<style>*{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none!important;-webkit-tap-highlight-color:transparent!important}input,textarea{-webkit-user-select:text!important;user-select:text!important}</style></head>#' index.html
echo "{ \"version\": \"$V\" }" > version.json
# Loads the page again when a newer version is out: at start and when the app is opened again. Tries each version once.
# window.newest is done when this is the newest, and never if the page is about to be replaced. Part of the page, so nothing waits for it.
cat > /tmp/update.js <<'U'
(() => {
  if (!/\.github\.io$/.test(location.hostname)) return;
  const mine = document.currentScript.dataset.version;
  const look = async () => {
    try {
      const { version } = await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json();
      if (!/^\d+\.\d+\.\d+$/.test(version) || version === mine || sessionStorage.getItem('tried') === version) return;
      sessionStorage.setItem('tried', version);
      location.replace(location.pathname + '?v=' + version);
      return new Promise(() => {});
    } catch { /* offline */ }
  };
  window.newest = Promise.race([look(), new Promise(r => setTimeout(r, 2500))]);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); });
})();
U
sed -i "s#src=\"./app.js\"#src=\"./app.js?v=$V\"#; s#</head>#<link rel=\"apple-touch-icon\" href=\"./apple-touch-icon.png?v=$V\"><link rel=\"manifest\" href=\"./manifest.json\"><meta name=\"theme-color\" content=\"\#FBF6F1\"><meta name=\"apple-mobile-web-app-capable\" content=\"yes\"><meta name=\"apple-mobile-web-app-title\" content=\"Quitpile\"></head>#" index.html
python3 - "$V" <<'P'
import sys
h = open('index.html').read(); open('index.html', 'w').write(h.replace('</head>', f'<script data-version="{sys.argv[1]}">{open("/tmp/update.js").read()}</script></head>'))
P
python3 ../tools/load.py "$V"
# docs/ is what GitHub Pages serves
cd .. && rm -rf docs && cp -r dist docs && touch docs/.nojekyll
