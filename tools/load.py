# Puts the loading page (tools/load.html) into dist/index.html with its font inside, so it is drawn at once, and asks for
# the app's files early. Run by tools/web.sh, in dist/.
import base64, os, sys
V = sys.argv[1]
page = open('../tools/load.html').read().replace('{{app}}', f'./app.js?v={V}').replace('{{name.woff2}}', 'data:font/woff2;base64,' + base64.b64encode(open('../assets/web/name.woff2', 'rb').read()).decode())
html, tag = open('index.html').read(), f'<script src="./app.js?v={V}" defer></script>'; assert html.count('<div id="root">') == 1 and html.count(tag) == 1 and '{{' not in page
early = f'<link rel="preload" as="script" href="./app.js?v={V}">' + ''.join(f'<link rel="preload" as="font" crossorigin href="./files/{f}?v={V}">' for f in sorted(os.listdir('files')) if f.startswith(('Outfit_500', 'Outfit_800'))) # the usual font; another choice is fetched when it is known
open('index.html', 'w').write(html.replace(tag, '').replace('</head>', early + '</head>').replace('<div id="root">', page + '<div id="root">'))
