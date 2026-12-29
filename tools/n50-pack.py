"""Video film50: z animací art/anim/n50_* udělá čisté pásy art/cine/film50/<název>.png (snímky 64×64, chodidla y=56, jen hlavní kus bez smetí),
stojící sprity a rekvizity, budovy oříznuté na obsah a detaily bez okrajů (nit na knoflíku žlutá, ruka bez „krve“, listy pod sněhem)."""
import glob, os, sys
import numpy as np
from collections import deque
from PIL import Image
O = 'art/cine/film50/'; os.makedirs(O, exist_ok=True)
hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)])
def main_part(im, r=1):
    a = np.array(im.convert('RGBA')); m = a[..., 3] > 60; a[~m] = 0; a[m, 3] = 255; h, w = m.shape; lab = np.zeros((h, w), int); best = None; k = 0
    for y in range(h):
        for x in range(w):
            if m[y, x] and not lab[y, x]:
                k += 1; q = deque([(y, x)]); lab[y, x] = k; n = 0
                while q:
                    b, d = q.popleft(); n += 1
                    for i in range(-r, r + 1):
                        for j in range(-r, r + 1):
                            Y, X = b + i, d + j
                            if 0 <= Y < h and 0 <= X < w and m[Y, X] and not lab[Y, X]: lab[Y, X] = k; q.append((Y, X))
                if best is None or n > best[0]: best = (n, k)
    a[lab != best[1]] = 0; return Image.fromarray(a)
KEEP = {'back_0': [0, 6, 7, 8], 'back_3': [0, 6, 7, 8], 'clerkread': [0, 1, 2, 1], 'newsboy': [0, 1, 2, 3, 4, 5]}
for d in sorted(glob.glob('art/anim/n50_*')):
    n = os.path.basename(d)[4:]; fs = sorted(glob.glob(d + '/*.png')); fs = [fs[i] for i in KEEP[n]] if n in KEEP else fs[1:] if n.startswith(('walk', 'run', 'gunrun', 'guardrun')) else fs
    o = Image.new('RGBA', (64 * len(fs), 64))
    top0 = Image.open(sorted(glob.glob(d + '/*.png'))[0]).convert('RGBA').getbbox()[1]
    for i, f in enumerate(fs):
        a = np.array(Image.open(f).convert('RGBA'))
        if n.startswith(('back', 'run')):  # světlé obláčky, které animace přidala nad hlavu
            z = (a[..., :3].astype(int).sum(-1) > 540); z[top0 + 9:] = False; z[:max(0, top0 - 2)] = True; a[z] = 0
        o.paste(main_part(Image.fromarray(a)), (64 * i, 0))
    o.save(O + n + '.png')
for f in glob.glob('art/cine/n50/*.png'):
    n = os.path.basename(f)
    im = main_part(Image.open(f), 2)
    if n.startswith('props'): im = im.crop(im.getbbox())
    im.save(O + 's_' + n)
for n in ('hall', 'houses', 'shops', 'shops2', 'ship'):
    im = Image.open(f'art/cine/n50_{n}.png').convert('RGBA'); a = np.array(im); m = a[..., 3] > 60; a[~m] = 0; a[m, 3] = 255; im = Image.fromarray(a); im.crop(im.getbbox()).save(O + 'b_' + n + '.png')
CR = {'gun': (12, 6, 230, 129), 'pages': (4, 4, 235, 132), 'coat': (6, 5, 233, 131), 'phone': (4, 4, 235, 133), 'city': (0, 0, 240, 136), 'dorn': (0, 0, 240, 136), 'hale': (0, 0, 240, 136)}
for n, c in CR.items():
    a = np.array(Image.open(f'art/cine/n50_cu_{n}.png').convert('RGB').crop(c)).astype(int); h, w, _ = a.shape; R, G, B = a[..., 0], a[..., 1], a[..., 2]
    red = (R > 95) & (R - G > 38); Y, X = np.mgrid[0:h, 0:w]
    if n == 'gun':
        z = red & (X > 70) & (X < 125) & (Y > 38) & (Y < 85); v = a.sum(-1); a[z & (v > 330)] = hx('#c98e66'); a[z & (v <= 330)] = hx('#9a6a4c')
        z = red & (X > 160) & (Y < 25); a[z] = hx('#c9c26a')  # knoflík přišitý žlutou nití
    if n == 'pages':
        z = (R - G > 24) & (R > 70) & (((X < 45) & (Y > 90)) | ((X > 185) & (Y > 55) & (Y < 95)) | ((X > 165) & (X < 186) & (Y > 62) & (Y < 78)))
        for _ in range(2): z = z | np.roll(z, 1, 0) | np.roll(z, -1, 0) | np.roll(z, 1, 1) | np.roll(z, -1, 1)
        rn = np.random.default_rng(5).random((h, w)); pal = [hx('#a39782'), hx('#c4b8a0'), hx('#e3d9c3')]
        for i, (lo, hi) in enumerate(((0, .12), (.12, .5), (.5, 1))): a[z & (rn >= lo) & (rn < hi)] = pal[i]
    if n == 'coat':
        z = red & (X > 85) & (X < 125) & (Y > 40) & (Y < 62) & (np.hypot(X - 104, Y - 53) < 6); a[z] = hx('#e0d86a')
    Image.fromarray(a.astype('uint8')).save(O + 'c_' + n + '.png')
print(len(os.listdir(O)), 'souborů')
