# Puts the loading page (tools/load.html) into dist/index.html with its pictures inside, so it is drawn at once, and asks for
# the app's files early. Run by tools/web.sh, in dist/.
import base64, io, json, os, sys
from PIL import Image
V = sys.argv[1]; pig = json.load(open('../src/bank/pig.json'))
def data(path, width):
    i = Image.open(path).convert('RGBA'); b = io.BytesIO(); i.resize((width, round(i.height * width / i.width)), Image.LANCZOS).save(b, 'WEBP', quality=86, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
x, y, w, h = [v * 200 for v in pig['front']]
page = open('../tools/load.html').read()
for k, v in {'pig': data('../assets/pig.png', 600), 'front': data('../assets/pig-front.png', 143), 'coin': data('../assets/money/coin.png', 96), 'place': f'left:{x:.2f}px;top:{y:.2f}px;width:{w:.2f}px;height:{h:.2f}px',
             'app': f'./app.js?v={V}', 'name.woff2': 'data:font/woff2;base64,' + base64.b64encode(open('../assets/web/name.woff2', 'rb').read()).decode()}.items(): page = page.replace('{{' + k + '}}', v)
html = open('index.html').read(); assert html.count('<div id="root">') == 1 and '{{' not in page
early = f'<link rel="preload" as="script" href="./app.js?v={V}">' + ''.join(f'<link rel="preload" as="{"font" if f.endswith("ttf") else "image"}"{" crossorigin" if f.endswith("ttf") else ""} href="./files/{f}?v={V}">' for f in sorted(os.listdir('files')) if f.endswith(('ttf', 'webp')))
tag = f'<script src="./app.js?v={V}" defer></script>'; assert html.count(tag) == 1; html = html.replace(tag, '')
open('index.html', 'w').write(html.replace('</head>', early + '</head>').replace('<div id="root">', page + '<div id="root">'))
