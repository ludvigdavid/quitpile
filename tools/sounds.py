# Makes the app's own sounds (coin clinks, chime, pop, bar thud) as small wav files. Run: python3 tools/sounds.py
import math, random, struct, wave
R = 44100
def save(name, d, f):
    n = int(R * d); s = [f(i / R) * min(1, i / 40) * min(1, (n - i) / 400) for i in range(n)]; m = max(map(abs, s))
    w = wave.open(f'assets/sound/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R)
    w.writeframes(b''.join(struct.pack('<h', int(v / m * 24000)) for v in s)); w.close()
def bell(f, parts, decay): return lambda t: sum(a * math.sin(2 * math.pi * f * k * t) * math.exp(-t * decay * q) for k, a, q in parts)
METAL = [(1, 1, 1), (1.51, .6, 1.3), (2.33, .5, 1.7), (3.18, .3, 2.4), (4.7, .18, 3.5)]
for i, f in enumerate([2350, 2640, 2960, 3320]): save(f'clink{i}', .22, bell(f, METAL, 26))
save('thud', .2, lambda t: math.sin(2 * math.pi * (150 - 200 * t) * t) * math.exp(-t * 28) + .12 * math.sin(2 * math.pi * 900 * t) * math.exp(-t * 60))
def chime(t):
    return sum(bell(f, [(1, 1, 1), (2, .35, 1.6), (3.01, .15, 2.4)], 5)(t - o) for f, o in [(784, 0), (988, .09), (1319, .18), (1568, .27)] if t >= o)
save('chime', 1.1, chime)
save('pop', .09, lambda t: math.sin(2 * math.pi * (420 + 2600 * t) * t) * math.exp(-t * 45))
