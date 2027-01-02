"""Használati nyomok képe: R karc és pattogzás, G repedés, B kosz. A karc és a kosz az ambientCG CC0 szkenjeiből való, a repedés rajzolt.
Használat: python tools/render/kopas.py <a kicsomagolt szkenek mappája>"""
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D, N = sys.argv[1], 1024
be = lambda n: np.asarray(Image.open(f'{D}/{n}/{n}_1K-JPG_Opacity.jpg').convert('L').resize((N, N)), float) / 255
norm = lambda a, p, q: np.clip((a - np.percentile(a, p)) / (np.percentile(a, q) - np.percentile(a, p)), 0, 1)
karc = np.maximum(norm(be('Scratches003'), 60, 99.6), 0.8 * norm(be('SurfaceImperfections013'), 88, 99.7))
kosz = norm(be('SurfaceImperfections003'), 5, 99)
random.seed(7); S = 2; im = Image.new('L', (N * S, N * S)); d = ImageDraw.Draw(im)
def ag(x, y, a, h, v):
    while h > 0:
        l = random.uniform(10, 44); a += random.gauss(0, 0.07); t = a + random.gauss(0, 0.42); u, w = x + math.cos(t) * l, y + math.sin(t) * l
        for i in (-N * S, 0, N * S):
            for j in (-N * S, 0, N * S): d.line((x + i, y + j, u + i, w + j), fill=255, width=max(1, round(v)))
        x, y, h, v = u % (N * S), w % (N * S), h - l, max(1, v * 0.985)
        if random.random() < 0.13 and h > 60: ag(x, y, a + random.choice((-1, 1)) * random.uniform(0.5, 1.2), h * random.uniform(0.3, 0.65), v * 0.7)
for _ in range(6): ag(random.uniform(0, N * S), random.uniform(0, N * S), random.uniform(0, 6.28), random.uniform(900, 1700), 6)
rep = np.asarray(im.resize((N, N), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.5)), float) / 255
Image.fromarray((np.dstack([karc, rep, kosz]) * 255).astype('uint8')).save('public/assets/kep/kopas.webp', quality=88)
print('kész')
