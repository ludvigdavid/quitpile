# Makes the app's own sounds (coin clinks, pop) as small wav files. Run: python3 tools/sounds.py
import math, random, struct, wave
R = 44100
def save(name, d, f):
    n = int(R * d); s = [f(i / R) * min(1, i / 40) * min(1, (n - i) / 400) for i in range(n)]; m = max(map(abs, s))
    w = wave.open(f'assets/sound/{name}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R)
    w.writeframes(b''.join(struct.pack('<h', int(v / m * 24000)) for v in s)); w.close()
def bell(f, parts, decay): return lambda t: sum(a * math.sin(2 * math.pi * f * k * t) * math.exp(-t * decay * q) for k, a, q in parts)
# The tones of a round metal plate that hangs free (its modes of vibration), like a coin in the air. Slightly detuned pairs shimmer.
PLATE = [(1, 1, 1), (1.006, .5, 1), (1.73, .55, 1.4), (2.33, .5, 1.8), (2.34, .3, 1.8), (3.91, .28, 2.8), (4.11, .22, 3)]
rnd = random.Random(1)
def coin(f, decay, tick, second=0):
    b = bell(f, PLATE, decay)
    def at(t): return b(t) + tick * rnd.uniform(-1, 1) * math.exp(-t * 900) + .5 * math.sin(2 * math.pi * f * .21 * t) * math.exp(-t * 90)
    return lambda t: at(t) + (.55 * at(t - second) if second and t > second else 0) # two coins that meet often touch twice
for i, (f, d, s) in enumerate([(2480, 24, 0), (2790, 30, .019), (3050, 22, 0), (3320, 32, .026), (2640, 34, .013), (3540, 26, 0)]): save(f'clink{i}', .24, coin(f, d, .8, s))
save('ring', 1.3, lambda t, a=coin(2637, 4.2, .8), b=coin(3951, 5.5, 0): a(t) + .45 * b(t))
save('pop', .09, lambda t: math.sin(2 * math.pi * (420 + 2600 * t) * t) * math.exp(-t * 45))
