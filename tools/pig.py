# Makes assets/pig.png (the whole bank) and assets/pig-front.png (the patch in front of the slot, so coins can slip in
# between the two), plus src/bank/pig.json with their places, in parts of the picture's width (slotY: of its height). Run: python3 tools/pig.py [look]
import json, math, subprocess, sys
from PIL import Image
LOOK, W = (sys.argv + ['0'])[1], 960
H = W * 7 // 8
subprocess.run(['g++', '-O3', '-ffast-math', '-fopenmp', 'tools/pig.cpp', '-o', '/tmp/pig'], check=True)
subprocess.run(['/tmp/pig', LOOK, str(W), '4', '/tmp/pig.raw'], check=True)
pig = Image.frombytes('RGBA', (W, H), open('/tmp/pig.raw', 'rb').read())
YAW, LIFT, FAR, SPAN = -.42, .36, 9, 3.05 # as in pig.cpp
def seen(x, z):
    y = .82 * math.sqrt(1 - (x / 1.06) ** 2 - (z / .8) ** 2)
    c, s = math.cos(YAW), math.sin(YAW); x, z = c * x + s * z, -s * x + c * z
    c, s = math.cos(-LIFT), math.sin(-LIFT); y, z = c * y + s * z, -s * y + c * z
    k = FAR / (FAR - z); return (x * k / SPAN + .5) * W, (.5 - (y * k + .07) / (SPAN * H / W)) * H
a, b, back = seen(-.31, .068), seen(.19, .068), seen(-.06, -.06)
box = (int(a[0]) - 30, int(min(a[1], b[1])) - 20, int(b[0]) + 50, int(a[1]) + 170) # a patch of the body, large enough to hide a coin
front = pig.crop(box); px = front.load()
for i in range(front.width):
    edge = a[1] + (b[1] - a[1]) * (i + box[0] - a[0]) / (b[0] - a[0])
    for j in range(front.height):
        k = max(0, min(1, j + box[1] - edge + .5))
        if k < 1: r, g, l, al = px[i, j]; px[i, j] = (r, g, l, int(al * k))
pig.save('assets/pig.png', optimize=True); front.save('assets/pig-front.png', optimize=True)
json.dump({'ratio': H / W, 'slotX': round((a[0] + b[0]) / 2 / W + .009, 4), 'slotY': round((a[1] + b[1]) / 2 / H, 4), 'front': [round(v / W, 5) for v in (box[0], box[1], front.width, front.height)], 'slotWide': round((b[0] - a[0]) / W, 4), 'slope': round((b[1] - a[1]) / (b[0] - a[0]), 4)}, open('src/bank/pig.json', 'w'))
