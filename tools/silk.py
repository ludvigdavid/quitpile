# Makes assets/silk.jpg: cloth with soft folds in the app's own colours. Run: python3 tools/silk.py
import numpy as np
from PIL import Image, ImageFilter
W, H = 900, 1950
y, x = np.mgrid[0:H, 0:W].astype(np.float64); x = x / W; y = y / W
def cloth(x, y):
    a = x * .80 + y * .62 # the folds run diagonally and bend
    a = a + .16 * np.sin(1.7 * y + .6) + .07 * np.sin(3.1 * x - 1.9 * y + 1.2) + .03 * np.sin(5.3 * y + 2.2 * x)
    b = x * .5 - y * .35 + .10 * np.sin(2.3 * y + 1.5 * x)
    return .55 * np.sin(6.0 * a) + .28 * np.sin(10.5 * a + 1.8 * np.sin(2.4 * b)) + .14 * np.sin(17 * a + 2.4 * np.sin(3.1 * b + 1))
h = cloth(x, y); gy, gx = np.gradient(h, 1 / W)
n = np.stack([-gx * .09, -gy * .09, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
L = np.array([.45, -.62, .64]); L /= np.linalg.norm(L); d = np.clip((n * L).sum(-1), 0, 1); s = np.clip((n * ((L + [0, 0, 1]) / np.linalg.norm(L + [0, 0, 1]))).sum(-1), 0, 1) ** 38
t = (d - d.min()) / (d.max() - d.min())
stops = np.array([[232, 190, 186], [244, 215, 209], [250, 234, 228], [254, 247, 243]], float); k = np.clip(t, 0, 1) * 3; i = np.minimum(k.astype(int), 2); f = (k - i)[..., None]; f = f * f * (3 - 2 * f)
c = stops[i] * (1 - f) + stops[i + 1] * f; c = c + (255 - c) * (s * .45)[..., None]
calm = np.clip(1 - y / .62, 0, 1)[..., None] ** 1.2 * .72; c = c * (1 - calm) + np.array([251, 246, 241]) * calm # quieter behind the numbers at the top
Image.fromarray(np.clip(c + np.random.default_rng(1).normal(0, .8, c.shape), 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)).save('assets/silk.jpg', quality=86)
