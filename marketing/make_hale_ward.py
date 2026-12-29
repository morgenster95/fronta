"""Fotka do mimořádného vydání Den 50: prezident Hale v nemocnici v Aldermere (pixel 1:1 jako hra, sprity a rekvizity ze hry).
Výstup web/public/assets/news/hale_ward.png (200×112, web ji zvětší s ostrými pixely)."""
import random
from PIL import Image, ImageDraw
A, C, W, H = 'web/public/assets/soldiers/', 'art/cine/', 200, 112
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (1, 3, 5))
INK, DARK, M0, M1, M2, M3, SAND, BONE, PALE, WHITE = map(hx, '#0e0d0c #1c1a17 #2b2722 #3d3730 #524a3f #6b6152 #857a68 #a39782 #c4b8a0 #e3d9c3'.split())
STEEL, GREY, WATER, RUST, RUST2, FIRE, GOLD, YEL, OL, OL2 = map(hx, '#666d70 #8a9295 #2a3138 #7e3b2a #5c2a22 #a85a36 #d98f3f #c9c26a #6f7148 #52543a'.split())
B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
im = Image.new('RGB', (W, H)); d = ImageDraw.Draw(im); rnd = random.Random(50)
def px(c, x, y, w=1, h=1): d.rectangle([x, y, x + w - 1, y + h - 1], fill=c)
def field(x0, y0, x1, y1, cols, f):
    for y in range(y0, y1):
        for x in range(x0, x1):
            u = max(0, min(.999, f(x, y))) * (len(cols) - 1); i = int(u)
            im.putpixel((x, y), cols[min(len(cols) - 1, i + (u - i > (B[y & 3][x & 3] + .5) / 16))])
def put(s, x, foot):
    b = s.getbbox(); s = s.crop(b); im.paste(s, (x - s.width // 2, foot - s.height), s)
load = lambda p: Image.open(p).convert('RGBA')
def shadow(x, y, w):
    for i in range(w):
        for j in range(2):
            if (i + j) % 2 or 2 < i < w - 3:
                q = (x - w // 2 + i, y - 1 + j); im.putpixel(q, tuple(int(v * .55) for v in im.getpixel(q)))
TILE = (150, 138, 116)
FL = 62  # hrana podlahy
# stěna: omítka, dole kachle
field(0, 0, W, 40, [M3, SAND, BONE], lambda x, y: .75 - y / 160 - abs(x - 100) / 330)
for y in range(40, FL):
    for x in range(W):
        im.putpixel((x, y), GREY if (y - 40) % 6 == 5 or (x + (3 if ((y - 40) // 6) % 2 else 0)) % 8 == 7 else TILE)
px(OL2, 0, 38, W, 3); px(OL, 0, 38, W, 1); px(INK, 0, FL - 1, W, 1); px(M1, 0, FL - 3, W, 2)
for _ in range(30): px(M3, rnd.randrange(W), rnd.randrange(3, 36), rnd.choice([1, 1, 2]))
# podlaha: dlaždice v perspektivě
for y in range(FL, H):
    k = 1 + (y - FL) / 60; row = int((y - FL) ** .92 / 6)
    for x in range(W):
        cx = (x - 100) / k; tile = (int((cx + 400) // 10) + row) % 2
        im.putpixel((x, y), (SAND if tile else M3))
# okna: zimní přístav
def window(x, y, w, h, seed, crane=False):
    r = random.Random(seed); px(M1, x - 3, y - 3, w + 6, h + 6); px(WHITE, x - 2, y - 2, w + 4, h + 4); px(INK, x, y, w, h)
    field(x, y, x + w, y + h, [INK, WATER, STEEL], lambda a, b: (b - y) / h * 1.1)  # večer
    sea = y + h - 7; px(WATER, x, sea, w, 7)
    for _ in range(9): px(STEEL, x + r.randrange(w - 3), sea + r.randrange(1, 7), 3)
    bx = x
    while bx < x + w - 5:  # sklady na molu se sněhem na střechách a okny
        bw, bh = r.randrange(6, 10), r.randrange(6, 12); bw = min(bw, x + w - bx); px(r.choice([M1, RUST2, M0]), bx, sea - bh, bw, bh); px(WHITE, bx, sea - bh, bw)
        for q in range(bx + 1, bx + bw - 1, 3): px(GOLD if r.random() < .6 else INK, q, sea - bh + 3, 1, 2)
        if r.random() < .5: px(M0, bx + 2, sea - bh - 4, 2, 4)
        bx += bw + r.randrange(0, 4)
    if crane:  # jeřáb na molu
        cx = x + 7; px(INK, cx, y + 9, 2, sea - y - 9); px(INK, cx - 4, y + 9, 20, 2); px(INK, cx + 14, y + 11, 1, 9); px(RUST, cx + 12, y + 20, 5, 3); px(INK, cx - 4, y + 11, 3, 3); [px(INK, cx + 1 + k, y + 5 + k // 3) for k in range(12)]; px(INK, cx, y + 4, 1, 5)
    mx = x + w - 7
    if not crane: px(INK, mx, y + 7, 1, sea - y - 7); px(INK, mx - 4, y + 10, 9); px(INK, mx - 3, y + 15, 7)  # stěžeň
    for i in range(0 if crane else 6): px(M1, mx - 1 - i // 2, y + 9 + i * 2); px(M1, mx + 1 + i // 2, y + 9 + i * 2)
    if not crane: px(INK, mx - 9, sea - 1, 16, 4); px(RUST, mx - 9, sea + 2, 16, 1)
    px(WHITE, x + w // 2, y, 1, h); px(WHITE, x, y + h // 3, w); px(WHITE, x - 4, y + h + 2, w + 8, 2); px(M3, x - 4, y + h + 4, w + 8)
    for i in range(h + 4):  # závěsy
        cw = 5 - i // 12
        for j in range(cw):
            for q in (x - 3 + j, x + w + 2 - j): px(OL if (j + i // 7) % 3 else OL2, q, y - 3 + i)
    px(M0, x - 6, y - 5, w + 12, 2)
window(46, 7, 30, 38, 3); window(124, 7, 30, 38, 8, True)
# dveře vlevo
px(M0, 8, 12, 26, 50); px(M2, 10, 14, 22, 47); px(M1, 12, 17, 18, 17); px(M1, 12, 38, 18, 20); px(M3, 12, 17, 18, 1); px(M3, 12, 38, 18, 1); px(GOLD, 29, 37, 2, 2)
# hvězda Ligy v rámu mezi okny
px(INK, 90, 9, 20, 20); px(GOLD, 91, 10, 18, 18); px(OL2, 92, 11, 16, 16)
STAR = ['......#......', '......#......', '.....###.....', '.....###.....', '#############', '.###########.', '...#######...', '...#######...', '..####.####..', '..##.....##..', '.#.........#.']
for q, row in enumerate(STAR):
    for i, ch in enumerate(row):
        if ch == '#': px(YEL, 94 + i, 13 + q)
# závěsná lampa a světlo na lůžko
px(INK, 100, 0, 1, 2)
# věšák: Haleův kabát se šerpou
px(M0, 164, 24, 14, 2); px(GOLD, 171, 26)
for i in range(22):
    w = 7 + i // 5; px(DARK, 171 - w // 2, 27 + i, w)
    if i > 2: px(INK, 171, 27 + i)
    if 1 < i < 15: px(OL, 168 + i // 3, 27 + i, 2); px(YEL, 169 + i // 3, 27 + i)
px(WHITE, 170, 27, 3, 2)
# skříňka s léky vpravo
s = load(C + 'prop_shelf_con.png'); shadow(188, 70, 20); put(s, 188, 70)
def coat(src, hair, hair2):
    """Civilní postava Halea -> chirurg: jiné vlasy a vous, bílý plášť se stíny podle původního spritu."""
    o = load(src); p = o.load(); x0, y0, x1, _ = o.getbbox(); neck = y0 + 9
    for y in range(o.height):
        for x in range(o.width):
            r, g, b, a = p[x, y]
            if not a: continue
            lum = (r + g + b) / 3; skin = r > 150 and r > b + 50 and g < 190
            if y < neck:
                if y >= y0 + 6: p[x, y] = (*hair, a)  # vous v jednom kuse
                elif skin: p[x, y] = (217, 160, 110, a)
                elif lum < 95 or y == y0 + 4: p[x, y] = (*(hair if lum > 40 else hair2), a)
            elif y < neck + 14:
                if skin and y > neck + 5 and (x < x0 + 5 or x > x1 - 6): continue  # ruce
                edge = p[min(31, x + 1), y][3] == 0 or x == x1 - 1; left = x == 0 or p[x - 1, y][3] == 0
                p[x, y] = (*(M0 if edge or left else GREY if x > (x0 + x1) // 2 + 3 else BONE if y == neck else (232, 224, 206)), a)
            else: p[x, y] = (*(M0 if lum > 25 else INK), a)
    return o
docA = coat(C + 'leader_hale_32b.png', M3, M2); docB = coat(C + 'leader_hale_32.png', M2, M0)
# chirurgové ZA lůžkem; hlavy s obrysem jako herní sprity (A = čepice, brýle, šedý vous; B = tmavé vlasy, plnovous), oba hledí dolů na Halea
def head(o, rows, key):
    p = o.load(); x0, y0, x1, _ = o.getbbox(); cx = (x0 + x1) // 2 - len(rows[0]) // 2
    for y in range(y0 + 9):
        for x in range(o.width): p[x, y] = (0, 0, 0, 0)
    for a, row in enumerate(rows):
        for b, ch in enumerate(row):
            if ch in key: p[cx + b, y0 + a] = (*key[ch], 255)
    return o
K = {'k': INK, 'w': (240, 233, 216), 'v': BONE, 'l': (217, 160, 110), 's': (165, 106, 70), 'g': GREY, 'G': STEEL, 'h': M1, 'H': M0, 'e': INK}
docA = head(docA, ['..kkkkk..', '.kwwwwvk.', 'kwwwwwvvk', 'kvvvvvvvk', 'kllllllsk', 'keelleesk', 'klllsslsk', '.kggggGk.', '.kkgGGkk.'], K)
docB = head(docB, ['..kkkkk..', '.khhhhHk.', 'khhhhhhHk', 'khllllhHk', 'klllllsHk', 'kellelsHk', 'kllsllhHk', '.khhhhHk.', '..khhHk..'], K)
put(docA, 100, 88); put(docB, 114, 87)
# lůžko z boku, 40 px = 2,3 m (voják 30 px = 1,75 m)
x0, L, T = 77, 40, 87  # T = horní hrana matrace
shadow(97, 100, 44)
for x, up in ((x0 - 2, 15), (x0 + L, 9)):  # čela postele s příčkami
    px(INK, x, T - up, 2, 100 - T + up); px(GREY, x, T - up, 1, 99 - T + up); px(PALE, x, T - up - 1, 2)
px(INK, x0, T - 1, L, 9); px(BONE, x0, T, L, 5); px(M1, x0, T + 6, L, 1)
px((240, 233, 216), x0 + 1, T - 4, 12, 4); px(WHITE, x0, T - 3, 14, 3); px(BONE, x0 + 1, T - 1, 13)  # polštář
# hlava v profilu, tváří vzhůru, oko zavřené (stejně velká jako hlavy ostatních postav)
HEAD = ['.....kk....', '..kkkllkkk.', '.khhlellbbk', 'khhhlllsbbk', 'khhhhllsbkl', 'khhhhsllsll', '.khhhhsslls', '..kkhhhkkss']
KEY = {'k': INK, 'h': M1, 'l': (217, 160, 110), 's': (165, 106, 70), 'e': INK, 'b': (104, 62, 40)}
for a, row in enumerate(HEAD):
    for b, ch in enumerate(row):
        if ch in KEY: px(KEY[ch], x0 + 2 + b, T - 11 + a)
# hrudník v obvazu, deka od hrudi k nohám kopíruje tělo
def top(k): return T - (9 if k < 5 else 8 if k < 12 else 7 if k < 19 else 8 if k < 22 else 6)
for k in range(26):
    x, y1 = x0 + 13 + k, top(k)
    if k < 6: px((240, 233, 216) if k % 3 else BONE, x, y1, 1, T - y1)
    else: px(M2, x, y1, 1, T - y1 + 5); px(M3 if k < 21 else M2, x, y1, 1, 2)
    px(INK if k >= 6 else GREY, x, y1 - 1)
px(RUST, x0 + 15, T - 7, 3, 2); px(RUST, x0 + 16, T - 5, 2)
px(WHITE, x0 + 19, top(6), 2, T - top(6) + 5); px(YEL, x0 + 23, top(8), 2, T - top(8) + 5)
# noční stolek s lampou a brýlemi
px(INK, 52, 77, 15, 18); px(RUST2, 53, 78, 13, 4); px(RUST, 53, 78, 13, 1); px(M1, 53, 83, 13, 5); px(M1, 53, 89, 13, 5); px(GOLD, 59, 85); px(GOLD, 59, 91)
o = load(C + 'prop_oillamp.png'); put(o, 56, 80); px(WHITE, 61, 79, 2, 1); px(INK, 63, 79); px(WHITE, 64, 79, 2, 1)
# stráž u dveří, medik s brašnou v nohách lůžka
for f, x, y in (('concord_south', 26, 80), ('concord_medic_west', 142, 90)): shadow(x, y, 16); put(load(A + f + '.png'), x, y)
# stolička s listy jmen, bedna medika
st = load(C + 'prop_stool.png').resize((14, 16), 0); shadow(162, 98, 16); put(load(C + 'prop_stool.png'), 162, 98)
px(WHITE, 158, 87, 8, 4); px(PALE, 159, 86, 8, 1)
for i in range(2): px(M3, 159, 88 + i * 2, 5 - i)
# visací lampa nad lůžkem
px(INK, 98, 0, 1, 40); px(INK, 92, 40, 13, 1); px(M1, 90, 41, 17, 2); px((255, 250, 235), 94, 43, 9, 1)
# světlo po stupních (jako ve hře, bez rozmazání): kužel lampy na lůžko, zbytek místnosti ve tmě
src = im.copy(); STEP = 9
for y in range(H):
    for x in range(W):
        cone = max(0, 1 - (abs(x - 98) / (12 + max(0, y - 42) * .95)) ** 2.4) if y > 42 else 0
        pool = max(0, 1 - (((x - 98) / 46) ** 2 + ((y - 88) / 24) ** 2))
        cand = max(0, 1 - (((x - 56) ** 2 + (y - 74) ** 2) ** .5) / 17)
        face = max(0, 1 - (((x - 107) / 22) ** 2 + ((y - 64) / 13) ** 2))
        k = .46 + .42 * cone + .34 * pool + .40 * cand + .28 * face + .45 * max(0, 1 - (((x - 142) / 13) ** 2 + ((y - 75) / 20) ** 2))
        if y < 45 and any(a <= x < a + 30 for a in (46, 124)): k = max(k, .85)  # okna svítí sama
        k = round(min(1.12, k) * STEP) / STEP
        im.putpixel((x, y), tuple(min(255, int(v * k)) for v in src.getpixel((x, y))))
im.paste(src.crop((94, 43, 103, 44)), (94, 43))
def old_print(img, box, z=6):
    """Starý novinový tisk: inkoust na papíru, 14 odstínů, jemný bodový rastr pod 45°."""
    c = img.crop(box).convert('L'); w, h = c.size
    v = sorted(c.tobytes()); lo, hi = v[len(v) // 100], v[-len(v) // 100]
    A0, A1 = (30, 25, 20), (214, 200, 168); o = Image.new('RGB', (w * z, h * z)); q = o.load(); r = random.Random(7)
    for y in range(h):
        for x in range(w):
            t = max(0, min(1, (c.getpixel((x, y)) - lo) / (hi - lo))) ** .88; t = t * t * (3 - 2 * t) * .35 + t * .65; t = round(t * 13) / 13
            t = max(0, min(1, t + r.uniform(-.012, .012)))
            for j in range(z):
                for i in range(z):
                    X, Y = x * z + i, y * z + j; dot = ((X + Y) % 6 < 3) == ((X - Y) % 6 < 3)
                    u = max(0, min(1, t + (.045 if dot else -.045) * (1 - abs(2 * t - 1) * .7)))
                    q[X, Y] = tuple(int(a + (b - a) * u) for a, b in zip(A0, A1))
    return o
import os; os.makedirs('web/public/assets/news', exist_ok=True)
old_print(im, (40, 31, 158, 103)).quantize(64).save('web/public/assets/news/hale_ward.png', optimize=True)
if len(__import__('sys').argv) > 1: im.resize((1200, 672), 0).save(__import__('sys').argv[1])
