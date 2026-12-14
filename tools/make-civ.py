"""Civilní postavy do filmových scén (farmář, korespondent Wray): kreslené po pixelech v kódu ve stylu herních spritů
(tmavý 1px obrys, tři tóny, ~30 px výška, paleta Trench-24). Výstup art/cine/civ_<kdo>_<s|e|w|n>.png (32×32).
Spuštění: python tools/make-civ.py"""
import os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
H = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
MAT = {  # materiál: (světlý, základní, tmavý)
    'skin': (H('#e8aa80'), H('#db9b71'), H('#a85a36')),
    'cap':  (H('#8c7a56'), H('#6b5a3c'), H('#4a3d2a')),
    'jac':  (H('#857a68'), H('#6b6152'), H('#4a4235')),
    'shirt': (H('#e3d9c3'), H('#c4b8a0'), H('#a39782')),
    'trs':  (H('#6b6152'), H('#524a3f'), H('#3d3730')),
    'boot': (H('#3d3730'), H('#2b2722'), H('#1c1a17')),
    'hat':  (H('#524a3f'), H('#3d3730'), H('#2b2722')),
    'band': (H('#a85a36'), H('#7e3b2a'), H('#5c2a22')),
    'coat': (H('#4f5a63'), H('#3b444c'), H('#2a3138')),
    'bag':  (H('#a85a36'), H('#7e3b2a'), H('#5c2a22')),
    'paper': (H('#ffffff'), H('#e3d9c3'), H('#c4b8a0')),
    'eye':  (H('#0e0d0c'),) * 3,
}
OUT = H('#14110f')

def render(parts):
    g = {}
    for kind, mat, *a in parts:
        if kind == 'r':
            x0, y0, x1, y1 = a
            for y in range(y0, y1 + 1):
                for x in range(x0, x1 + 1):
                    t = 1
                    if y == y0 and y1 > y0: t = 0
                    elif x == x0 and x1 - x0 > 1: t = 0
                    elif y == y1 and y1 - y0 > 2: t = 2
                    elif x == x1 and x1 - x0 > 1: t = 2
                    g[(x, y)] = MAT[mat][t]
        elif kind == 'p':
            for (x, y) in a[0]:
                g[(x, y)] = MAT[mat][1]
    im = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    for (x, y), c in g.items():
        im.putpixel((x, y), (*c, 255))
    for (x, y) in list(g):
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q not in g and 0 <= q[0] < 32 and 0 <= q[1] < 32:
                im.putpixel(q, (*OUT, 255))
    return im

def line(x0, y0, x1, y1):
    n = max(abs(x1 - x0), abs(y1 - y0)); return [(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n)) for i in range(n + 1)]

def farmer(d):
    if d == 's':
        return [('r', 'boot', 11, 28, 14, 29), ('r', 'boot', 17, 28, 20, 29), ('r', 'trs', 12, 21, 14, 27), ('r', 'trs', 17, 21, 19, 27),
                ('r', 'jac', 10, 12, 21, 21), ('r', 'shirt', 15, 12, 16, 17), ('r', 'jac', 8, 13, 10, 20), ('r', 'jac', 21, 13, 23, 20),
                ('r', 'skin', 8, 21, 10, 23), ('r', 'skin', 21, 21, 23, 23), ('r', 'band', 12, 19, 19, 19),
                ('r', 'skin', 13, 6, 18, 11), ('p', 'eye', [(14, 8), (17, 8)]), ('r', 'cap', 12, 4, 19, 6), ('r', 'hat', 12, 6, 19, 6)]
    if d == 'n':
        return [('r', 'boot', 11, 28, 14, 29), ('r', 'boot', 17, 28, 20, 29), ('r', 'trs', 12, 21, 14, 27), ('r', 'trs', 17, 21, 19, 27),
                ('r', 'jac', 10, 12, 21, 21), ('r', 'jac', 8, 13, 10, 20), ('r', 'jac', 21, 13, 23, 20),
                ('r', 'skin', 8, 21, 10, 23), ('r', 'skin', 21, 21, 23, 23), ('r', 'band', 12, 19, 19, 19),
                ('r', 'skin', 13, 8, 18, 11), ('r', 'cap', 12, 4, 19, 8)]
    # východ (doprava); západ se zrcadlí
    return [('r', 'boot', 13, 28, 17, 29), ('r', 'trs', 14, 21, 16, 27), ('r', 'trs', 16, 21, 18, 26), ('r', 'boot', 16, 27, 19, 29),
            ('r', 'jac', 13, 12, 18, 21), ('r', 'shirt', 17, 12, 18, 14), ('r', 'jac', 14, 13, 17, 20), ('r', 'skin', 15, 20, 17, 22),
            ('r', 'band', 13, 19, 18, 19), ('r', 'skin', 14, 6, 18, 11), ('p', 'eye', [(17, 8)]), ('r', 'cap', 13, 4, 19, 6), ('r', 'hat', 18, 6, 21, 6)]

def wray(d):
    if d == 's':
        return [('r', 'boot', 11, 29, 14, 29), ('r', 'boot', 17, 29, 20, 29), ('r', 'coat', 11, 12, 20, 28), ('r', 'trs', 15, 22, 16, 28),
                ('r', 'shirt', 15, 12, 16, 15), ('r', 'coat', 9, 13, 11, 22), ('r', 'coat', 20, 13, 22, 22), ('r', 'band', 11, 19, 20, 19),
                ('r', 'skin', 9, 23, 11, 24), ('r', 'skin', 20, 23, 22, 24), ('r', 'paper', 8, 22, 10, 25),
                ('p', 'bag', line(12, 12, 19, 21)), ('r', 'bag', 19, 21, 23, 25),
                ('r', 'skin', 13, 7, 18, 11), ('p', 'eye', [(14, 9), (17, 9)]), ('r', 'hat', 13, 3, 18, 6), ('r', 'band', 13, 5, 18, 5), ('r', 'hat', 10, 6, 21, 6)]
    if d == 'n':
        return [('r', 'boot', 11, 29, 14, 29), ('r', 'boot', 17, 29, 20, 29), ('r', 'coat', 11, 12, 20, 28),
                ('r', 'coat', 9, 13, 11, 22), ('r', 'coat', 20, 13, 22, 22), ('r', 'band', 11, 19, 20, 19),
                ('r', 'skin', 9, 23, 11, 24), ('r', 'skin', 20, 23, 22, 24),
                ('p', 'bag', line(19, 12, 12, 21)), ('r', 'bag', 8, 21, 12, 25),
                ('r', 'skin', 13, 9, 18, 11), ('r', 'hat', 13, 3, 18, 8), ('r', 'band', 13, 5, 18, 5), ('r', 'hat', 10, 6, 21, 6)]
    return [('r', 'boot', 13, 29, 18, 29), ('r', 'coat', 12, 12, 19, 28), ('r', 'coat', 13, 13, 18, 22), ('r', 'skin', 15, 22, 17, 24),
            ('r', 'paper', 17, 22, 19, 24), ('r', 'bag', 10, 20, 13, 25), ('p', 'bag', line(12, 12, 15, 20)), ('r', 'band', 12, 19, 19, 19),
            ('r', 'skin', 14, 7, 18, 11), ('p', 'eye', [(17, 9)]), ('r', 'hat', 13, 3, 18, 6), ('r', 'band', 13, 5, 18, 5), ('r', 'hat', 11, 6, 21, 6)]

if __name__ == '__main__':
    for who, f in (('farmer', farmer), ('wray', wray)):
        for d in 'sen':
            im = render(f(d)); im.save(os.path.join(ROOT, 'art', 'cine', f'civ_{who}_{d}.png'))
            if d == 'e': im.transpose(Image.FLIP_LEFT_RIGHT).save(os.path.join(ROOT, 'art', 'cine', f'civ_{who}_w.png'))
