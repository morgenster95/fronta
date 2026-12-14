"""Lehký tank Concordu (14. 12. 2026): statické pohledy a animace z PixelLabu → web/public/assets/props/tank_con_{back,front,side}[_drive|_fire].png.
Výstřel není z PixelLabu (tank se při něm měnil): statický snímek + zpětný ráz + záblesk a kouř kreslené po pixelech (paleta Trench-24).
  python tools/light-tank.py            (z art/cine/tank_con_light_*.png a art/anim/tank_con_light_*; plátna 64×64, bok 96×64)"""
import os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.argv = [sys.argv[0]]
P = os.path.join(ROOT, 'web', 'public', 'assets', 'props')
exec(open(os.path.join(ROOT, 'tools', 'prop-anim.py')).read().split('DUST =')[0])  # PAL, near()

def pal(im):
    im = im.convert('RGBA'); px = im.load(); cache = {}
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a < 128: px[x, y] = (0, 0, 0, 0); continue
            k = (r, g, b)
            if k not in cache: cache[k] = near(k)
            px[x, y] = cache[k] + (255,)
    return im

# static + jízda
VIEWS = {'back': ('tank_con_light_a', 'tank_con_light_drive_b', (64, 64), (12, 8)),
         'front': ('tank_con_light_front_a', 'tank_con_light_front_drive_a', (64, 64), (12, 8)),
         'side': ('tank_con_light_side_a', 'tank_con_light_side_drive_a', (96, 64), (16, 8))}
FL = [(255, 246, 220), (217, 143, 63), (201, 194, 106)]; SM = [(166, 166, 160), (138, 146, 149), (102, 109, 112)]

def blob(c, cx, cy, r, col):
    for y in range(-r, r + 1):
        for x in range(-r, r + 1):
            if x * x + y * y <= r * r + 1 and 0 <= cx + x < c.width and 0 <= cy + y < c.height: c.putpixel((cx + x, cy + y), col + (255,))

def fire_frames(base, view):
    """9 snímků: 0 klid, 1–2 záblesk + ráz, 3–7 kouř stoupá a řídne, 8 klid."""
    w, h = base.size
    # ústí: (x, y) na plátně a směr kouře
    mz, d = {'back': ((32, 7), (0, -1)), 'front': ((32, 21), (0, 1)), 'side': ((16 + 49, 8 + 9), (1, 0))}[view]
    kick = {'back': (0, 1), 'front': (0, -1), 'side': (-1, 0)}[view]  # ráz proti směru střelby
    frames = []
    for i in range(9):
        c = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        k = {1: 2, 2: 1, 3: 1}.get(i, 0)
        c.paste(base, (kick[0] * k, kick[1] * k), base)
        if i in (1, 2):
            r = 3 if i == 1 else 4
            blob(c, mz[0] + d[0] * 2, mz[1] + d[1] * 2, r + 1, FL[1]); blob(c, mz[0] + d[0] * 2, mz[1] + d[1] * 2, r, FL[2]); blob(c, mz[0] + d[0] * 2, mz[1] + d[1] * 2, max(1, r - 2), FL[0])
        if 2 <= i <= 7:
            t = i - 2; a = [0, 1, 2, 2, 1, 0][min(t, 5)]
            ox, oy = mz[0] + d[0] * (3 + t), mz[1] + d[1] * (3 + t)
            if view == 'side': oy -= t // 2
            else: ox += (t % 2) * 2 - 1
            if t < 5: blob(c, ox, oy, 2 + (t < 3), SM[min(2, t // 2)])
        frames.append(c)
    return frames

for v, (stat, drv, size, off) in VIEWS.items():
    t = Image.open(os.path.join(ROOT, 'art', 'cine', stat + '.png')).convert('RGBA')
    t.save(os.path.join(P, f'tank_con_{v}.png')) if False else pal(t).save(os.path.join(P, f'tank_con_{v}.png'))
    canvas = Image.new('RGBA', size, (0, 0, 0, 0)); canvas.paste(pal(t), off, pal(t))
    strip = Image.open(os.path.join(P, drv + '.png')).convert('RGBA'); n = strip.width // size[0]
    fr = [strip.crop((i * size[0], 0, (i + 1) * size[0], size[1])) for i in range(n)]
    if v == 'side': fr[3] = fr[2].copy()  # snímek 4 s úlomky prachu před přídí
    out = Image.new('RGBA', (size[0] * n, size[1]))
    for i, f in enumerate(fr): out.paste(f, (i * size[0], 0))
    out.save(os.path.join(P, f'tank_con_{v}_drive.png'))
    ff = fire_frames(canvas, v); out = Image.new('RGBA', (size[0] * 9, size[1]))
    for i, f in enumerate(ff): out.paste(f, (i * size[0], 0))
    out.save(os.path.join(P, f'tank_con_{v}_fire.png'))
    print(v, 'ok', size, n)
