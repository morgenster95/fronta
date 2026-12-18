"""Rozstříhá arch ikon podle souvislých ploch (ne podle pevné mřížky; PixelLab nedrží buňky přesně).
Použití: python tools/cut-icons.py arch.png vystupni_slozka jmeno1,jmeno2,... (pořadí zleva doprava, shora dolů, 2 řádky)"""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
src, out, names = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
im = Image.open(src).convert('RGBA'); a = np.array(im).astype(int)
bg = (a[..., 0] > 235) & (a[..., 1] > 235) & (a[..., 2] > 235)
a[bg, 3] = 0
fg = a[..., 3] > 0
def find(it):
    lab, n = ndi.label(ndi.binary_dilation(fg, iterations=it) if it else fg)
    bx = []
    for i, sl in enumerate(ndi.find_objects(lab)):
        ys, xs = sl
        if (ys.stop - ys.start) * (xs.stop - xs.start) >= 60: bx.append((ys.start, ys.stop, xs.start, xs.stop))
    return bx
for it in (2, 1, 0):
    boxes = find(it)
    if len(boxes) == len(names): break
if len(boxes) != len(names): sys.exit(f'nalezeno {len(boxes)} ploch, čekám {len(names)}')
h = im.height; rows = [[], []]
for b in boxes: rows[0 if (b[0] + b[1]) / 2 < h / 2 else 1].append(b)
ordered = sum([sorted(r, key=lambda b: b[2]) for r in rows], [])
import os; os.makedirs(out, exist_ok=True)
res = Image.fromarray(a.astype('uint8'))
for nm, (y0, y1, x0, x1) in zip(names, ordered):
    c = res.crop((x0, y0, x1, y1)); c = c.crop(c.getbbox()); c.save(f'{out}/{nm}.png'); print(nm, c.size)
