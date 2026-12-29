"""Rozřeže archy postav pro video news50 (art/cine/n50_*.png) na jednotlivé sprity 64×64, chodidla na y=56 → art/cine/n50/<arch>_<n>.png"""
import sys
from PIL import Image
import numpy as np
from collections import deque
def parts(p, mn=60):
    a = np.array(Image.open(p).convert('RGBA')); m = a[..., 3] > 60; h, w = m.shape; lab = np.zeros((h, w), int); out = []; k = 0
    for y in range(h):
        for x in range(w):
            if m[y, x] and not lab[y, x]:
                k += 1; q = deque([(y, x)]); lab[y, x] = k; c = [(y, x)]
                while q:
                    b, d = q.popleft()
                    for i in range(-2, 3):
                        for j in range(-2, 3):
                            Y, X = b + i, d + j
                            if 0 <= Y < h and 0 <= X < w and m[Y, X] and not lab[Y, X]: lab[Y, X] = k; q.append((Y, X)); c.append((Y, X))
                if len(c) >= mn:
                    ys, xs = zip(*c); o = np.zeros_like(a); 
                    for t in c: o[t] = a[t]
                    out.append((min(xs), min(ys), max(xs) + 1, max(ys) + 1, Image.fromarray(o)))
    H = h / 2
    return sorted(out, key=lambda b: ((b[1] + b[3]) / 2 > H, b[0]))
for n in sys.argv[1:]:
    ps = parts(f'art/cine/n50_{n}.png'); print(n, len(ps), [(b[2] - b[0], b[3] - b[1]) for b in ps])
    for i, b in enumerate(ps):
        s = b[4].crop(b[:4]); W = max(64, s.width); o = Image.new('RGBA', (W, max(64, s.height + 8)))
        o.paste(s, ((W - s.width) // 2, 56 - s.height if s.height <= 56 else 0)); (o if W == 64 and s.height <= 56 else s).save(f'art/cine/n50/{n}_{i}.png')
