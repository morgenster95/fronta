# NÁVRH nového vzhledu zákopu (17. 12.): jen mockup mimo hru, kreslí se v mřížce hry (voják 19×30 px), paleta Trench-24, ×5.
import os, random, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
P = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) for k, v in {
    "ink": "0e0d0c", "dark": "1c1a17", "mud0": "2b2722", "mud1": "3d3730", "mud2": "524a3f", "mud3": "6b6152",
    "sand": "857a68", "bone": "a39782", "pale": "c4b8a0", "white": "e3d9c3", "grey": "8a9295", "steel": "666d70",
    "khaki": "8c8a5c", "olive": "6f7148", "rust": "7e3b2a", "blood": "5c2a22", "fire": "a85a36", "gold": "d98f3f",
    "yellow": "c9c26a", "water": "2a3138"}.items()}
BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
def bayer(x, y): return (BAY[((y & 3) << 2) | (x & 3)] + .5) / 16
atlas = Image.open(os.path.join(ROOT, 'web/public/assets/soldiers/atlas.png')).convert('RGBA')
import json
AF = json.load(open(os.path.join(ROOT, 'web/public/assets/soldiers/atlas.json')))['frames']
def sprite(key):
    x, y, w, h = AF[key + '.png']; return atlas.crop((x, y, x + w, y + h))

class C:
    def __init__(s, w, h): s.im = Image.new('RGB', (w, h), P['mud1']); s.d = ImageDraw.Draw(s.im); s.w, s.h = w, h
    def px(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.im.putpixel((x, y), P[c] if isinstance(c, str) else c)
    def rect(s, x0, y0, x1, y1, c):
        for y in range(y0, y1):
            for x in range(x0, x1): s.px(x, y, c)
    def dith(s, x0, y0, x1, y1, a, b, t0=0., t1=1., vert=True):  # přechod a→b ditheringem
        for y in range(y0, y1):
            for x in range(x0, x1):
                t = t0 + (t1 - t0) * ((y - y0) / max(1, y1 - y0 - 1) if vert else (x - x0) / max(1, x1 - x0 - 1))
                s.px(x, y, b if bayer(x, y) < t else a)
    def paste(s, im, x, y):
        s.im.paste(im, (x, y), im)

def ground(c, y0, y1, snow=True, seed=1):
    r = random.Random(seed)
    c.rect(0, y0, c.w, y1, 'sand' if snow else 'mud2')
    for y in range(y0, y1):
        for x in range(c.w):
            v = r.random()
            if snow:
                c.px(x, y, 'white' if v < .45 else 'pale' if v < .8 else 'bone')
            else:
                c.px(x, y, 'mud2' if v < .5 else 'mud1' if v < .8 else 'mud3')
    for _ in range((y1 - y0) * 3):
        x, y = r.randrange(c.w), r.randrange(y0, y1); c.px(x, y, 'grey' if snow else 'mud0')

def bags(c, x0, x1, y, rows=2, tone=('sand', 'bone', 'pale'), seed=3):
    """Pytle: nestejné, kulaté, světlo shora, tmavé spáry; vrací výšku."""
    r = random.Random(seed)
    for row in range(rows):
        x = x0 - (row % 2) * 5
        yy = y - (rows - 1 - row) * 5
        while x < x1:
            w = r.choice((9, 10, 11)); col = r.choice(tone)
            for dy in range(5):
                for dx in range(w):
                    xx = x + dx
                    if not (x0 <= xx < x1): continue
                    edge = dx in (0, w - 1) and dy in (0, 4)
                    if edge: continue
                    shade = 'pale' if dy == 0 and col != 'pale' else col
                    if dy == 4 or dx == w - 1: shade = 'mud3' if col in ('sand', 'bone') else 'sand'
                    c.px(xx, yy + dy, shade)
            x += w
    return rows * 5

def planks(c, x0, x1, y0, y1, seed=5, wet=False):
    """Bednění: svislá prkna s kresbou dřeva, vodorovný nosník a kůly po 24 px."""
    r = random.Random(seed)
    x = x0
    while x < x1:
        w = r.choice((3, 4)); base = r.choice(('mud2', 'mud3', 'mud2', 'sand'))
        for xx in range(x, min(x + w, x1)):
            for y in range(y0, y1):
                col = base
                if xx == x: col = 'mud1'
                if (y + xx * 3) % 11 == 0: col = 'mud1'
                c.px(xx, y, col)
        x += w
    c.rect(x0, y0 + (y1 - y0) // 3, x1, y0 + (y1 - y0) // 3 + 2, 'mud1')
    c.rect(x0, y0 + (y1 - y0) // 3, x1, y0 + (y1 - y0) // 3 + 1, 'mud3')
    for px_ in range(x0 + 6, x1, 24):
        c.rect(px_, y0, px_ + 3, y1, 'mud1'); c.rect(px_, y0, px_ + 1, y1, 'mud3')
        c.px(px_ + 1, y0 + 5, 'steel'); c.px(px_ + 1, y1 - 6, 'steel')
    if wet:
        for xx in range(x0, x1): c.px(xx, y1 - 1, 'water'); c.px(xx, y1 - 2, 'mud0') if (xx % 3) else None

def duckboards(c, x0, x1, y0, y1, seed=7, puddle=True):
    r = random.Random(seed)
    c.rect(x0, y0, x1, y1, 'mud0')
    x = x0
    while x < x1:
        w = r.choice((6, 7, 8))
        for yy in range(y0, y1):
            for xx in range(x, min(x + w, x1)):
                c.px(xx, yy, 'mud3' if yy == y0 else 'mud2' if (xx - x) % 4 else 'mud1')
        c.rect(x, y0, x + 1, y1, 'dark')
        x += w
    c.rect(x0, y0, x1, y0 + 1, 'sand')
    if puddle:
        for xx in range(x0 + 20, x0 + 34):
            if (xx * 7) % 5: c.px(xx, y1 - 1, 'water'); c.px(xx, y1 - 2, 'steel') if xx % 4 == 0 else None

def post_lantern(c, x, y, lit=True):
    c.rect(x, y, x + 2, y + 24, 'mud1'); c.rect(x, y, x + 1, y + 24, 'mud3')
    c.rect(x + 2, y + 3, x + 7, y + 4, 'mud2')
    c.rect(x + 5, y + 4, x + 8, y + 10, 'dark'); c.rect(x + 6, y + 5, x + 7, y + 9, 'gold' if lit else 'steel')
    c.px(x + 6, y + 4, 'steel'); c.px(x + 6, y + 10, 'steel')

def ladder(c, x, y, h):
    for yy in range(y, y + h):
        c.px(x, yy, 'mud3'); c.px(x + 7, yy, 'mud3'); c.px(x + 1, yy, 'mud1'); c.px(x + 8, yy, 'mud1')
    for yy in range(y + 3, y + h, 6): c.rect(x, yy, x + 9, yy + 2, 'sand'); c.rect(x, yy + 2, x + 9, yy + 3, 'mud1')

def periscope(c, x, y):
    c.rect(x, y, x + 3, y + 16, 'steel'); c.rect(x, y, x + 1, y + 16, 'grey'); c.rect(x - 1, y, x + 4, y + 3, 'dark'); c.rect(x, y + 1, x + 3, y + 2, 'khaki')

def wire(c, x0, x1, y, seed=9):
    r = random.Random(seed)
    for x in range(x0, x1):
        yy = y + int(2.2 * __import__('math').sin(x / 3.1))
        c.px(x, yy, 'steel')
        if x % 7 == 0: c.px(x, yy - 1, 'grey'); c.px(x + 1, yy + 1, 'grey')
    for px_ in range(x0 + 3, x1, 20): c.rect(px_, y - 6, px_ + 2, y + 8, 'mud1'); c.px(px_, y - 6, 'mud3')

def dugout_door(c, x, y):
    c.rect(x, y, x + 26, y + 26, 'ink')
    c.rect(x + 2, y + 3, x + 24, y + 26, 'dark')
    for dx in (0, 24): c.rect(x + dx, y, x + dx + 2, y + 26, 'mud2'); c.rect(x + dx, y, x + dx + 1, y + 26, 'mud3')
    c.rect(x - 1, y - 2, x + 27, y + 3, 'mud2'); c.rect(x - 1, y - 2, x + 27, y - 1, 'mud3'); c.rect(x - 1, y + 2, x + 27, y + 3, 'mud1')
    c.rect(x + 9, y + 9, x + 17, y + 26, 'mud0'); c.rect(x + 12, y + 14, x + 14, y + 16, 'gold')  # lampa uvnitř
    c.rect(x + 4, y + 6, x + 6, y + 8, 'rust')  # cedulka

def station(c, ox, oy, faction=0, lantern=True, ladder_on=False, peri=False, dugout=False, snow=True):
    """Jeden úsek zákopu 112 px široký. Hegemonie (sever) stojí nad pytli a hledí na jih; Concord je zrcadlově."""
    W = 112
    pass

def trench_back(c, W, y=12, seed=1, snow=True, lantern_at=(6,)):
    """Zadní část: parados, zadní stěna, tmavá jáma a palubky (voják stojí na nich)."""
    c.dith(0, y - 4, W, y + 2, 'bone' if snow else 'mud2', 'mud2', .0, 1.)
    bags(c, 0, W, y + 2, rows=1, seed=11 + seed)
    c.rect(0, y + 7, W, y + 34, 'mud0')                       # hluboká jáma
    planks(c, 0, W, y + 7, y + 22, seed=12 + seed)            # zadní stěna kryje jen horní část, pod ní tma
    c.dith(0, y + 22, W, y + 30, 'mud0', 'ink', 0., .9)       # stín pod stěnou
    duckboards(c, 0, W, y + 30, y + 35, seed=7 + seed)
    for lx in lantern_at: post_lantern(c, lx, y + 4)

def trench_front(c, W, y=12, seed=1, snow=True):
    """Přední část (kreslí se PŘES nohy vojáků): bednění k nepříteli, 2 řady pytlů s rovným okrajem, střílny."""
    c.rect(0, y + 32, W, y + 33, 'dark')
    planks(c, 0, W, y + 32, y + 44, seed=13 + seed, wet=True)
    c.rect(0, y + 32, W, y + 33, 'sand')
    bags(c, 0, W, y + 44, rows=2, seed=14 + seed)
    for lx in range(14, W, 56): c.rect(lx, y + 44, lx + 6, y + 47, 'ink'); c.rect(lx + 1, y + 44, lx + 5, y + 45, 'steel')
    c.dith(0, y + 54, W, y + 58, 'sand' if not snow else 'bone', 'mud1', 0., .6)  # stín valu na zem

def scene_section(W=224, H=76, seed=1, snow=True, men=()):
    c = C(W, H); ground(c, 0, H, snow, seed)
    trench_back(c, W, seed=0, snow=snow)
    ladder(c, 160, 24, 22)
    for x in men: c.paste(SOLDIER, x - 22, 12 + 36 - 31)
    trench_front(c, W, seed=0, snow=snow)
    wire(c, 0, W, 70)
    return c

def traverse(c, x, y=12, w=14):
    """Příčná hráz (traverse): blok hlíny s pytli, dělí zákop na úseky; kreslí se až po vojácích."""
    c.rect(x, y + 5, x + w, y + 46, 'mud2')
    c.dith(x, y + 5, x + w, y + 46, 'mud2', 'mud1', .0, .8)
    bags(c, x - 1, x + w + 1, y + 6, rows=1, seed=21 + x)
    bags(c, x - 1, x + w + 1, y + 41, rows=1, seed=22 + x)
    c.rect(x, y + 5, x + 1, y + 46, 'mud3'); c.rect(x + w - 1, y + 5, x + w, y + 46, 'mud0')

def comm_trench(c, x, y=12, w=26):
    """Spojovací zákop z týlu: tmavá jáma, svislé palubky, bednění po stranách."""
    c.rect(x, 0, x + w, y + 34, 'mud0')
    for yy in range(0, y + 34, 6):
        c.rect(x + 2, yy, x + w - 2, yy + 5, 'mud2'); c.rect(x + 2, yy, x + w - 2, yy + 1, 'mud3'); c.rect(x + 2, yy + 5, x + w - 2, yy + 6, 'dark')
    planks(c, x - 4, x, 0, y + 34, seed=31); planks(c, x + w, x + w + 4, 0, y + 34, seed=32)
    c.rect(x + w + 6, y + 2, x + w + 17, y + 7, 'bone'); c.rect(x + w + 8, y + 4, x + w + 15, y + 5, 'dark'); c.rect(x + w + 11, y + 7, x + w + 12, y + 12, 'mud1')

def scene_junction(W=224, H=76, snow=True, men=()):
    c = C(W, H); ground(c, 0, H, snow, 5)
    trench_back(c, W, seed=2, snow=snow, lantern_at=(120,))
    dugout_door(c, 20, 17)
    comm_trench(c, 150)
    for x in men: c.paste(SOLDIER, x - 22, 12 + 36 - 31)
    trench_front(c, W, seed=2, snow=snow)
    traverse(c, 66); traverse(c, 196)
    wire(c, 0, W, 70, seed=4)
    return c

def night(im, amt=.55):
    from PIL import ImageEnhance
    r = ImageEnhance.Brightness(im).enhance(.5)
    return Image.blend(r, Image.new('RGB', im.size, (16, 26, 48)), .25)

def sheet(out):
    global SOLDIER
    SOLDIER = sprite('hegemony@idle_south_0')
    a = scene_section(men=(40, 92, 128))
    b = scene_junction(men=(46, 104, 178))
    n = scene_junction(snow=False, men=(46, 104, 178))
    K = 5; pad = 16
    imgs = [a.im, b.im, n.im]
    labels = ['A  STRAIGHT BAY: plank revetment with posts, duckboards, fire step, 2 rows of bags, loopholes, ladder',
              'B  CONNECTING PIECES: dugout door, traverses, communication trench from the rear, sign',
              'C  SAME WITHOUT SNOW (mud season)']
    f = ImageFont.truetype(os.path.join(ROOT, 'marketing/fonts/Silkscreen-Regular.ttf'), 14) if os.path.exists(os.path.join(ROOT, 'marketing/fonts/Silkscreen-Regular.ttf')) else ImageFont.load_default()
    W = a.w * K + 2 * pad; H = sum(i.height * K + 40 for i in imgs) + pad
    S = Image.new('RGB', (W, H), P['dark']); d = ImageDraw.Draw(S); y = pad
    for lab, im in zip(labels, imgs):
        d.text((pad, y), lab, fill=P['pale'], font=f); y += 24
        S.paste(im.resize((im.width * K, im.height * K), Image.NEAREST), (pad, y)); y += im.height * K + 16
    S.save(out)



# ===== v3: více variant (uživatel 17. 12.: nohy vojákovi mají krýt PYTLE, ne dřevo) ===========================================
def wall(c, x0, x1, y0, y1, style, seed=5):
    r = random.Random(seed)
    if style == 'planks': return planks(c, x0, x1, y0, y1, seed)
    if style == 'wicker':      # proutěné koše (fascines): pletivo ve šikmých pruzích + kůly
        for y in range(y0, y1):
            for x in range(x0, x1):
                k = ((x + (y // 2) * 3) // 3) % 2; c.px(x, y, 'sand' if k and y % 4 < 2 else 'mud3' if k else 'mud2' if y % 4 < 2 else 'mud1')
        for px_ in range(x0 + 5, x1, 18): c.rect(px_, y0, px_ + 2, y1, 'mud1'); c.rect(px_, y0, px_ + 1, y1, 'mud3')
    elif style == 'iron':      # vlnitý plech: svislé žlábky, rez, šrouby
        for y in range(y0, y1):
            for x in range(x0, x1):
                g = x % 6; col = 'steel' if g in (1, 2) else 'grey' if g == 3 else 'mud1'
                if (x * 13 + y * 7) % 23 == 0: col = 'rust'
                c.px(x, y, col)
        for px_ in range(x0, x1, 36): c.rect(px_, y0, px_ + 2, y1, 'mud1')
        for yy in (y0 + 2, y1 - 3):
            for xx in range(x0 + 1, x1, 6): c.px(xx, yy, 'dark')
    elif style == 'brick':     # cihlová zeď s maltou (zbořené domy, opevněná farma)
        for y in range(y0, y1):
            row = (y - y0) // 4
            for x in range(x0, x1):
                off = 5 if row % 2 else 0
                col = ('rust' if ((x + off) // 10 + row * 3) % 5 == 0 else 'fire' if ((x + off) // 10 + row) % 3 == 0 else 'blood') if ((y - y0) % 4) and ((x + off) % 10) else 'mud3'
                c.px(x, y, col)

def back_v3(c, W, y, style, snow, seed):
    c.dith(0, y - 4, W, y + 2, 'bone' if snow else 'mud2', 'mud2', 0., 1.)
    bags(c, 0, W, y + 2, rows=1, seed=11 + seed)
    c.rect(0, y + 7, W, y + 34, 'mud0')
    wall(c, 0, W, y + 7, y + 22, style, seed)
    c.dith(0, y + 22, W, y + 30, 'mud0', 'ink', 0., .9)
    duckboards(c, 0, W, y + 30, y + 35, seed=7 + seed)
    post_lantern(c, 6, y + 4)

def front_v3(c, W, y, snow, rows=3, seed=14):
    """Přední val = POUZE pytly (3 řady), začíná u kolen vojáka a nahoře má rovný okraj; za pytli stín na zem."""
    top = y + 44 - rows * 5 + 5
    bags(c, 0, W, top + (rows - 1) * 5, rows=rows, seed=seed)
    for lx in range(14, W, 56): c.rect(lx, top + 6, lx + 6, top + 9, 'ink'); c.rect(lx + 1, top + 6, lx + 5, top + 7, 'steel')
    c.dith(0, top + rows * 5, W, top + rows * 5 + 4, 'bone' if snow else 'sand', 'mud1', 0., .6)
    return top

def variant(style, snow, seed, W=224, H=74, men=(40, 92, 128), rows=3, sol=None):
    c = C(W, H); ground(c, 0, H, snow, seed)
    y = 12
    back_v3(c, W, y, style, snow, seed)
    for x in men: c.paste(sol, x - 22, y + 36 - 31)
    top = front_v3(c, W, y, snow, rows, 14 + seed)
    wire(c, 0, W, top + rows * 5 + 14, seed=4 + seed)
    return c

def sheet3(out):
    sol = sprite('hegemony@idle_south_0'); K = 5; pad = 16
    f = ImageFont.truetype(os.path.join(ROOT, 'marketing/fonts/Silkscreen-Regular.ttf'), 14)
    V = [('1  PLANKS BEHIND, 3 ROWS OF SANDBAGS IN FRONT', 'planks', True), ('2  WICKER FASCINES (woven baskets) + SANDBAGS', 'wicker', True),
         ('3  CORRUGATED IRON + SANDBAGS', 'iron', True), ('4  BRICK WALL (ruined town sectors) + SANDBAGS', 'brick', False)]
    ims = [variant(st, sn, i, sol=sol).im for i, (_, st, sn) in enumerate(V)]
    W = ims[0].width * K + 2 * pad; H = sum(i.height * K + 40 for i in ims) + pad
    S = Image.new('RGB', (W, H), P['dark']); d = ImageDraw.Draw(S); y = pad
    for (lab, _, _), im in zip(V, ims):
        d.text((pad, y), lab, fill=P['pale'], font=f); y += 24
        S.paste(im.resize((im.width * K, im.height * K), Image.NEAREST), (pad, y)); y += im.height * K + 16
    S.save(out)

if __name__ == '__main__':
    sheet3(sys.argv[1] if len(sys.argv) > 1 else '/tmp/trench_v3.png')
