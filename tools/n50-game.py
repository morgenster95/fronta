"""Video film50: lidé z Aldermere V HERNÍM DESIGNU (uživatel 29. 12.: „musíme dodržovat to, jak to máme ve hře“).
Základ = skutečné sprity hry (30 px, web/public/assets/soldiers, civ_farmer/civ_wray, leader_hale_32c), jen přebarvené na civilní šaty. Výstup: předlohy art/cine/n50g/<název>.png (64×64, chodidla y=56)."""
import os
import numpy as np
from PIL import Image
D = 'web/public/assets/soldiers/'; O = 'art/cine/n50g/'; os.makedirs(O, exist_ok=True)
hx = lambda s: [int(s[i:i + 2], 16) for i in (1, 3, 5)]
RAMP = {  # tmavá → světlá
    'black': ['#1c1a17', '#24262b', '#33373d', '#474c52', '#5e646a'], 'navy': ['#141a26', '#1e283a', '#2a374e', '#3b4a64', '#54647e'],
    'brown': ['#231a14', '#3a2b20', '#524030', '#6b5440', '#857058'], 'grey': ['#24262a', '#3d4146', '#565c62', '#737a80', '#949b9f'],
    'red': ['#261413', '#3f2220', '#58302b', '#70423a', '#875a4e'], 'olive': ['#1e2012', '#33371c', '#4b5128', '#656c38', '#82894c'],
    'green': ['#171e19', '#263128', '#364237', '#4a564a', '#626d60'], 'plum': ['#1f1a22', '#302a36', '#433b4a', '#584f5e', '#706876'],
    'white': ['#5e5a52', '#8f897c', '#b9b3a4', '#d8d2c2', '#ece7da'], 'sand': ['#3a3226', '#5a4e3a', '#7d6e52', '#9c8c6c', '#b8a988']}
def load(p): return np.array(Image.open(p).convert('RGBA')).astype(int)
def skin(a): R, G, B = a[..., 0], a[..., 1], a[..., 2]; return (R > 120) & (R - G > 28) & (R - B > 45) & (a[..., 3] > 60)
def norm(a):  # do 64×64, chodidla y=56, na střed
    m = a[..., 3] > 60; ys, xs = np.nonzero(m); c = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(); c[c[..., 3] <= 60] = 0; c[c[..., 3] > 0, 3] = 255
    o = np.zeros((64, 64, 4), int); h, w = c.shape[:2]; x = 32 - w // 2; o[56 - h:56, x:x + w] = c; return o
def dress(a, coat, hat=None, legs=None, hatrows=7, legrow=99, keep=None):
    m = a[..., 3] > 60; top = np.nonzero(m.any(1))[0].min(); bot = np.nonzero(m.any(1))[0].max() + 1; s = skin(a); L = (a[..., :3] * [0.3, 0.59, 0.11]).sum(-1); o = a.copy()
    cl = m & ~s & (L > 20); lo, hi = np.percentile(L[cl], [4, 96])
    for y in range(a.shape[0]):
        r = hat if hat and y < top + hatrows else legs if legs and y >= bot - legrow else coat
        if r is None: continue
        P = np.array([hx(c) for c in RAMP[r]])
        for x in np.nonzero(cl[y])[0]:
            if keep is not None and keep(y - top, x, a[y, x]): continue
            o[y, x, :3] = P[int(np.clip((L[y, x] - lo) / (hi - lo + 1), 0, 0.999) ** 1.15 * 4.35)]
    return o
def save(n, a): Image.fromarray(a.astype('uint8')).save(O + n + '.png')
px = lambda a, c, x, y, w=1, h=1: a.__setitem__((slice(y, y + h), slice(x, x + w)), hx(c) + [255])
def hair(a, d, c=('#3a2418', '#5e3a22')):  # žena: drdol pod kloboukem
    t = np.nonzero((a[..., 3] > 0).any(1))[0].min()
    if d == 'north': px(a, '#1c1a17', 29, t + 6, 7, 5); px(a, c[0], 30, t + 6, 5, 4); px(a, c[1], 31, t + 7, 3, 2)
    else:
        xs = np.nonzero(a[t + 7, :, 3])[0]; x = xs.min(); px(a, '#1c1a17', x - 1, t + 6, 4, 5); px(a, c[0], x, t + 6, 3, 4); px(a, c[1], x, t + 7, 2, 2)
    return a
if __name__ == '__main__':
    X = {}
    for s in ('hegemony', 'concord'):
        for r in ('officer', 'runner', 'chaplain', 'medic', 'cook'):
            for d in ('south', 'south-east', 'east', 'north'): X[f'{s[0]}_{r}_{d}'] = norm(load(f'{D}{s}_{r}_{d}.png'))
        for a in ('hat_east_8', 'point_east_5', 'work_south_4', 'fall_south_6'): X[f'{s[0]}_{a}'] = norm(load(f'{D}{s}@{a}.png'))
        X[f'{s[0]}_south'] = norm(load(f'{D}{s}_south.png'))
    for c in ('farmer', 'wray'):
        for d in ('south', 'south-east', 'east', 'north'): X[f'{c}_{d}'] = norm(load(f'art/cine/civ_{c}_{d}.png'))
    X['hale'] = norm(load('art/cine/leader_hale_32c.png'))
    def head(body, src, cut_b, cut_s, dx=0, dy=0):  # hlava (řádky od temene po bradu) z jiného spritu
        b = body.copy(); mb = np.nonzero((b[..., 3] > 0).any(1))[0].min(); ms = np.nonzero((src[..., 3] > 0).any(1))[0].min()
        b[mb:mb + cut_b] = 0; h = src[ms:ms + cut_s]; y0 = mb + cut_b - cut_s + dy
        for y in range(cut_s):
            for x in range(64):
                if h[y, x, 3] and 0 <= x + dx < 64: b[y0 + y, x + dx] = h[y, x]
        return b
    def crop_rows(a, rows):  # menší postava (kluk): vynechá řádky, chodidla zůstanou dole
        r = [y for y in range(64) if y not in rows]; o = np.zeros_like(a); o[len(rows):] = a[r]; return o
    def papers(a, x=28, y=42):
        px(a, '#1c1a17', x - 1, y - 1, 9, 7); px(a, '#ece7da', x, y, 7, 5); px(a, '#a39782', x + 1, y + 1, 5, 1); px(a, '#a39782', x + 1, y + 3, 4, 1); px(a, '#db9b71', x - 1, y + 3, 1, 2); px(a, '#db9b71', x + 7, y + 3, 1, 2); return a
    def nobook(a, src, d):  # střelec nemá v ruce knížku kaplana
        t = np.nonzero(a[..., 3].any(1))[0].min()
        if d in ('east', 'south-east'):
            xs = np.nonzero(a[t + 20, :, 3])[0]; a[t + 8:t + 18, xs.max() + 1:] = 0; px(a, '#1c1a17', xs.max(), t + 9, 1, 9)
        if d == 'south':
            for y in range(t + 9, t + 18):
                for x in range(32, 37):
                    if src[y, x, 0] > 150: a[y, x, :3] = hx('#1c1a17')
        return a
    P = [('c_officer', 'brown', 'black', 'grey', 9), ('c_chaplain', 'red', 'plum', None, 0), ('h_chaplain', 'green', 'sand', None, 0), ('wray', 'grey', 'black', None, 0),
         ('c_chaplain', 'black', 'black', None, 0), ('h_chaplain', 'plum', 'red', None, 0), ('h_officer', 'navy', 'white', 'navy', 9), ('farmer', 'sand', 'brown', 'brown', 9)]
    HR = {3: 6, 7: 6}
    for k, (b, coat, hat, legs, lr) in enumerate(P):
        for d in ('east', 'north'):
            a = dress(X[f'{b}_{d}'], coat, hat, legs, HR.get(k, 10 if b == 'h_chaplain' else 7), lr)
            if k == 1: a = hair(a, d)
            save(f'{"side" if d == "east" else "back"}_{k}', a)
    for d in ('south', 'south-east', 'east', 'north'): save('guard_' + d, dress(X['h_runner_' + d], 'navy', 'navy'))
    g = dress(X['h_runner_south'], 'navy', 'navy'); r = X['h_south']; m = np.zeros((64, 64), bool); xs = np.nonzero(r[..., 3].any(0))[0]; x0 = xs.min()
    for y in range(64):
        for x in range(x0, x0 + 4):
            if r[y, x, 3] and not g[y, x - 1, 3]: g[y, x - 1] = r[y, x]
    save('guard_stand', g)
    run = norm(load(D + 'hegemony@run_east_0.png')); gh = dress(X['h_runner_east'], 'navy', 'navy'); b = dress(run, 'navy', 'navy'); t = np.nonzero(b[..., 3].any(1))[0].min()
    for y in range(t, t + 24):  # hnědá pažba a hlaveň zůstanou z původního snímku
        for x in range(64):
            R, G, B, A = run[y, x]
            if A and R - B > 22: b[y, x] = run[y, x]
    hr = [x for x in range(64) if b[t + 3, x, 3]]; b[t:t + 9, :min(max(hr) + 3, 64)] = 0; th = np.nonzero(gh[..., 3].any(1))[0].min(); hx0 = [x for x in range(64) if gh[th + 3, x, 3]]; dx = max(hr) - max(hx0)
    for y in range(9):
        for x in range(64):
            if gh[th + y, x, 3]: b[t + y, x + dx] = gh[th + y, x]
    save('guardrun', b)
    for d in ('south', 'south-east', 'east', 'north'): save('gunman_' + d, nobook(dress(X['c_chaplain_' + d], 'olive', 'black'), X['c_chaplain_' + d], d))
    old = X['c_hat_east_8'].copy(); t = np.nonzero(old[..., 3].any(1))[0].min()
    for y in range(t, t + 11):
        for x in range(64):
            R, G, B, A = old[y, x]
            if A and R - B > 25 and R < 150 and R > 45: old[y, x, :3] = hx('#b9b3a4') if (x + y) % 3 else hx('#949b9f')
    ho = head(dress(X['c_chaplain_south'], 'grey', None), old, 9, 9); t = np.nonzero(ho[..., 3].any(1))[0].min(); px(ho, '#b9b3a4', 30, t + 7, 5, 2); px(ho, '#d8d2c2', 31, t + 8, 3, 3); save('hollis', ho)
    cl = X['farmer_south'].copy(); L = cl[..., :3].sum(-1); t = np.nonzero(cl[..., 3].any(1))[0].min(); sk = skin(cl)
    for y in range(t + 10, t + 21):
        for x in range(64):
            if cl[y, x, 3] and not sk[y, x] and L[y, x] > 90: cl[y, x, :3] = hx('#24262b') if 28 <= x <= 35 and L[y, x] > 300 else hx('#ece7da') if L[y, x] > 190 else hx('#b9b3a4')
    save('clerk', papers(cl.copy())); save('clerk0', cl)
    save('hale', X['hale']); save('haleread', papers(X['hale'].copy(), 28, 43))
    bo = dress(X['c_runner_south'], 'brown', 'grey', 'grey', 7, 8); t = np.nonzero(bo[..., 3].any(1))[0].min(); save('boy', crop_rows(bo, [t + 15, t + 19, t + 24, t + 26]))
    import sys, glob
    if len(sys.argv) > 1:
        fs = sorted(glob.glob(O + '*.png')); o = Image.new('RGBA', (11 * 40, -(-len(fs) // 11) * 40), '#8a94a8')
        for i, f in enumerate(fs): im = Image.open(f).crop((12, 20, 52, 58)); o.paste(im, (i % 11 * 40, i // 11 * 40), im); print(i, os.path.basename(f)[:-4], end=' ')
        o.resize((o.width * 4, o.height * 4), 0).save(sys.argv[1])
