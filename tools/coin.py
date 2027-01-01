# Renders the coin in 16 turns of half a lap (both sides read 1), and one large picture, into the folder given. Used by tools/sprites.mjs.
import math, subprocess, sys
from PIL import Image
to = sys.argv[1]
subprocess.run(['g++', '-O3', '-ffast-math', '-fopenmp', 'tools/coin.cpp', '-o', '/tmp/coin'], check=True)
for name, turn, size in [(str(k), k * math.pi / 16, 144) for k in range(16)] + [('large', 14 * math.pi / 16, 720)]:
    subprocess.run(['/tmp/coin', str(turn), str(size), '4', '/tmp/coin.raw'], check=True)
    Image.frombytes('RGBA', (size, size), open('/tmp/coin.raw', 'rb').read()).save(f'{to}/{name}.png')
