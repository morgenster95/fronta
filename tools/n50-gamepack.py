"""film50: pásy postav v herním designu (po tools/n50-game.py a PixelLabu g50_*) → přepíše postavy v art/cine/film50/ (64×64, chodidla y=56, hlava na středu)."""
import glob, importlib.util, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, 'tools')
def mod(n, f): s = importlib.util.spec_from_file_location(n, f); m = importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
G = mod('g', 'tools/n50-game.py')
src = open('tools/n50-pack.py').read(); ns = {}; exec(src[src.index('import glob'):src.index('KEEP =')], ns); main_part = ns['main_part']
O = 'art/cine/film50/'; D = G.D
def fix(a, feet=False, cx=True):  # největší kus, chodidla y=56, hlava x=32
    a = np.array(main_part(Image.fromarray(a.astype('uint8')))).astype(int); ys, xs = np.nonzero(a[..., 3]); t, b = ys.min(), ys.max() + 1
    hs = xs[ys >= b - 4] if feet else xs[ys < t + 6]; c = int(round((hs.min() + hs.max() + 1) / 2)) if cx else 32; o = np.zeros((64, 64, 4), int)
    for y, x in zip(ys, xs):
        X, Y = x - c + 32, y + 56 - b
        if 0 <= X < 64 and 0 <= Y < 64: o[Y, X] = a[y, x]
    return o
def strip(n, fr): o = Image.new('RGBA', (64 * len(fr), 64)); [o.paste(Image.fromarray(f.astype('uint8')), (i * 64, 0)) for i, f in enumerate(fr)]; o.save(O + n + '.png')
def one(n, f): Image.fromarray(f.astype('uint8')).save(O + 's_' + n + '.png')
def mute(a, n):  # předlohy pro PixelLab byly o něco sytější než konečné tóny
    q = {'run_1': (0.72, 0.62), 'run_5': (0.85, 0.55), 'run_6': (0.88, 0.7), 'guardrun': (0.9, 0.72), 'guardkneel': (0.9, 0.72)}.get(n)
    if not q: return a
    a = a.copy(); s = G.skin(a) & (a[..., 0] > 185); L = (a[..., :3] * [0.3, 0.59, 0.11]).sum(-1, keepdims=True); b = (L + (a[..., :3] - L) * q[1]) * q[0]; b = np.where(s[..., None], a[..., :3], b); a[..., :3] = b.astype(int); return a
an = lambda n, ids, **k: [fix(mute(G.load(f'art/anim/g50_{n}/frame_{i:02d}.png'), n), **k) for i in ids]
base = lambda n: fix(G.load(f'art/cine/n50g/{n}.png'))
def bob(a):  # dech: horní část o 1 px níž
    b = a.copy(); t = np.nonzero(a[..., 3].any(1))[0].min(); b[t + 1:t + 19] = a[t:t + 18]; b[t] = 0; return b
def face(a, who):  # Hollis: šedé obočí místo tmavého pruhu; Hale: vlasy a vous hnědé jako na portrétu
    a = a.copy(); t = np.nonzero(a[..., 3].any(1))[0].min(); R, Gr, B = a[..., 0], a[..., 1], a[..., 2]
    if who == 'hale':
        z = (a[..., 3] > 0) & (R - Gr > 38) & (R < 165) & (R > 60); z[t + 13:] = False; L = R[z]; a[z, :3] = np.where((L > 115)[:, None], [104, 66, 42], [74, 46, 32])
    elif a[t:, :, 3].any(1).sum() > 20:
        for y in range(t + 2, t + 5):
            xs = np.nonzero(a[y, :, 3])[0]
            for x in range(xs.min() + 1, xs.max()):
                if a[y, x, :3].sum() < 170: a[y, x, :3] = [148, 143, 132] if y < t + 4 else [96, 72, 58]
    return a
WALK = [('concord_officer', 'brown', 'black', 'grey', 9), ('concord_chaplain', 'red', 'plum', None, 0), ('hegemony_chaplain', 'green', 'sand', None, 0), None, ('concord_chaplain', 'black', 'black', None, 0), ('hegemony_chaplain', 'plum', 'red', None, 0), ('concord_officer', 'navy', 'white', 'navy', 9), None]
for k, w in enumerate(WALK):
    if w:
        fr = []
        for f in sorted(glob.glob(f'{D}{w[0]}@walk_east_*.png'))[1:]:
            a = G.norm(G.load(f)); a = G.dress(a, w[1], w[2], w[3], 10 if w[0] == 'hegemony_chaplain' else 7, w[4])
            if k == 1: a = G.hair(a, 'east')
            fr.append(fix(a))
        strip(f'walk_{k}', fr)
    else: strip(f'walk_{k}', an(f'walk_{k}', range(1, 9)))
    b = base(f'back_{k}'); strip(f'back_{k}', [b, bob(b)]); one(f'back_{k}', b); one(f'side_{k}', base(f'side_{k}'))
for k, ids in {0: range(1, 8), 1: range(3, 7), 3: range(3, 9), 5: range(1, 8), 6: range(2, 6), 7: (3, 4, 5)}.items(): strip(f'run_{k}', an(f'run_{k}', ids))
strip('gunrun', an('gunrun', range(2, 8))); strip('gunfall', an('gunfall', (0, 4, 5, 6, 7, 8), cx=False)); aim = an('gunaim', range(9)); strip('gunaim', aim)
one('gunman_0', base('gunman_east')); one('gunman_1', aim[8]); one('gunman_5', base('gunman_north'))
strip('guardrun', an('guardrun', range(3, 9))); g = base('guard_stand'); one('guard_4', g); one('guard_7', g); one('guard_6', an('guardkneel', (6,))[0])
H = lambda f: [face(x, 'hale') for x in f]; strip('haleread', H(an('haleread', range(9)))); strip('halefall', H(an('halefall', (0, 3, 5, 6, 7, 8)))); one('hale_7', face(base('hale'), 'hale'))
strip('hollis', [face(x, 'hollis') for x in an('hollis', (0, 1, 1))]); strip('hollisfall', [face(x, 'hollis') for x in an('hollisfall', range(9), cx=False)])
strip('clerkpick', an('clerkpick', range(9))); strip('clerkread', an('clerkread', range(9))); strip('newsboy', an('newsboy', (3, 3, 6, 6), feet=True))
# stráž míří: herní odstřelovač míří bokem, barvy a čepice stráže
fs = sorted(glob.glob(D + 'hegemony_sniper@fire-side_east_*.png')); hd = base('guard_east'); th = np.nonzero(hd[..., 3].any(1))[0].min()
for i, f in ((2, fs[4]), (3, fs[5])):
    r = fix(G.load(f)); a = G.dress(r, 'navy'); t = np.nonzero(a[..., 3].any(1))[0].min()
    for y in range(t, 64):
        for x in range(64):
            R, Gr, B, A = r[y, x]
            if A and R - B > 22: a[y, x] = r[y, x]  # pažba a ruce
    a[t:t + 9, :41] = 0; a[t:t + 9][hd[th:th + 9, :, 3] > 0] = hd[th:th + 9][hd[th:th + 9, :, 3] > 0]; one(f'guard_{i}', a)
