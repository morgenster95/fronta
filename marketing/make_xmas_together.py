# Vánoční obrázek pro Discord / Patreon (24. 12. 2026): vojáci obou stran spolu u stromku v zemi nikoho. Terén = snímek hry, sprity ze hry 1:1, mřížka 240×135 ×8 = 1920×1080.
#   python marketing/make_xmas_together.py <snímek terénu ze hry (zoom 6)> <výstup.png>
import json, math, random, sys
from PIL import Image, ImageDraw
R = __file__.rsplit('/marketing', 1)[0]; A = R + '/web/public/assets/'
PAT = len(sys.argv) > 3 and sys.argv[3] == 'patron'  # užší výřez pro obrázek patronů (make_xmas_patrons.py)
W, H, K = (96 if PAT else 240), 135, 8
at = Image.open(A + 'soldiers/atlas.png').convert('RGBA'); fr = json.load(open(A + 'soldiers/atlas.json')); fr = fr.get('frames', fr)
def frame(k):
    f = fr[k + '.png']; f = f.get('frame', f) if isinstance(f, dict) else f
    x, y, w, h = (f['x'], f['y'], f['w'], f['h']) if isinstance(f, dict) else f[:4]
    im = at.crop((x, y, x + w, y + h)); return im.crop(im.getbbox())
bg = Image.open(sys.argv[1]).convert('RGB'); ox, oy = 0, 72
g = Image.new('RGB', (W, H)); [g.putpixel((x, y), bg.getpixel((ox + x * 6 + 3, oy + y * 6 + 3))) for x in range(W) for y in range(H)]
B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; bay = lambda x, y: (B[(y % 4) * 4 + x % 4] + .5) / 16
items = []  # (y chodidel, obrázek, x, y)
def put(im, cx, foot): items.append((foot, im, cx - im.width // 2, foot - im.height))
P = {'o': (28, 26, 23), 'd': (44, 58, 40), 'm': (62, 80, 50), 'l': (90, 107, 62), 's': (226, 232, 236), 'c': (227, 217, 195), 'f': (242, 193, 78), 'h': (255, 236, 170), 't': (74, 52, 36), 'r': (160, 56, 44)}
def spruce():  # smrk ~2,6 m (45 px), patra větví se sněhem a pravými svíčkami
    im = Image.new('RGBA', (37, 52)); q = im.putpixel; cx = 18; rnd = random.Random(4)
    for y in range(44, 51):
        for x in range(cx - 2, cx + 3): q((x, y), (P['o'] if abs(x - cx) == 2 else P['t']) + (255,))
    for top, bot, half in [(26, 45, 16), (17, 34, 13), (9, 24, 10), (2, 14, 6)]:
        for y in range(top, bot + 1):
            w = max(0, round(half * (y - top) / (bot - top))) - ((bot - y) % 3 == 1)
            for x in range(cx - w, cx + w + 1):
                if y == bot and (x + bot) % 3 == 0: continue
                e = abs(x - cx) >= w or y == bot
                c = 'o' if e else 'l' if x < cx - w * .35 and bay(x, y) > .35 else 'd' if (y > bot - 3 or x > cx + w * .3) and bay(x, y) > .25 else 'm'
                if y < bot - 2 and abs(x - cx) >= w - 2 and w > 2 and rnd.random() < .6: c = 's'
                q((x, y), P[c] + (255,))
    return im
CAND = [(18, 0), (13, 12), (22, 13), (17, 19), (9, 23), (26, 23), (20, 28), (12, 32), (28, 33), (5, 42), (17, 40), (31, 42), (24, 43)]
tx, tf = (48, 72) if PAT else (120, 82); tree = spruce()
for i, (x, y) in enumerate(CAND):
    if i: 
        for yy, c in ((y, 'c'), (y + 1, 'c'), (y - 1, 'f'), (y - 2, 'h')): tree.putpixel((x, yy), P[c] + (255,))
for dx, dy in ((0, 0), (-1, 1), (1, 1), (0, 1), (0, 2), (-2, 1), (2, 1), (-1, 3), (1, 3)): tree.putpixel((18 + dx, 1 + dy), P['f' if (dx or dy != 1) else 'h'] + (255,))
put(tree, tx, tf)
Z = lambda n: (lambda i: i.crop(i.getbbox()))(Image.open(A + n).convert('RGBA'))
S = [('hegemony@mug_east_4', 70, 78), ('concord@laugh_west_4', 92, 73), ('hegemony@sing_south_5', 148, 73), ('concord@mug_west_4', 171, 78),
     ('hegemony@music_east_4', 76, 102), ('concord@talk_west_4', 100, 107), ('hegemony@laugh_west_4', 141, 107), ('concord@sing_south_5', 165, 102),
     ('concord@talk_east_4', 43, 92), ('hegemony@talk_west_4', 198, 92)]
if PAT: S = [('hegemony@mug_east_4', 16, 78), ('concord@laugh_west_4', 80, 78), ('concord@talk_east_4', 20, 116), ('hegemony@laugh_west_4', 76, 116)]
for k, x, f in S: put(frame(k), x, f)
if PAT: [put(Z(n), x, f) for n, x, f in (('props/dog_shepherd_sit.png', 41, 121), ('props/dog_collie_sit.png', 57, 104), ('xmas/candle_tin.png', 88, 126), ('xmas/lantern_crate.png', 8, 126))]
else: [put(Z(n), x, f) for n, x, f in (('props/dog_shepherd_sit.png', 121, 119), ('props/dog_jackrussell_sit.png', 185, 108), ('xmas/lantern_crate.png', 54, 110), ('xmas/candle_tin.png', 153, 118), ('xmas/candle_tin.png', 88, 118))]
# noc: modrý tón, potom teplé světlo stromku a svíček po stupních s ditheringem
L = [(tx, tf - 24, 92, 1.0), (54, 102, 34, .7), (153, 110, 20, .5), (88, 110, 20, .5)]
if PAT: L = [(tx, tf - 24, 84, 1.0), (8, 116, 32, .7), (88, 116, 24, .6), (48, 108, 40, .45)]
def lit(x, y): return max([0] + [a * max(0, 1 - math.hypot(x - lx, (y - ly) * 1.25) / r) for lx, ly, r, a in L])
def tone(c, x, y, boost=0):
    v = min(1, lit(x, y) * 1.25 + boost); v = math.floor(v * 7 + bay(x, y)) / 7; n = (c[0] * .27, c[1] * .33, c[2] * .52); w = (c[0] * 1.08 + 14, c[1] * .88 + 6, c[2] * .62)
    return tuple(max(0, min(255, round(n[i] + (w[i] - n[i]) * v))) for i in range(3))
def fig(c, x, y):  # postavy si drží barvy uniforem: jen ztmavení do modra dál od světla a mírné zahřátí u něj
    v = min(1, .5 + lit(x, y) * .75); return tuple(max(0, min(255, round(c[i] * ((.62, .68, .9)[i] * (1 - v) + (1.1, 1.0, .88)[i] * v)))) for i in range(3))
o = Image.new('RGB', (W, H)); [o.putpixel((x, y), tone(g.getpixel((x, y)), x, y)) for x in range(W) for y in range(H)]
for f, im, x0, y0 in items:  # stín a potom postava
    for x in range(-im.width // 2, im.width // 2 + 1):
        for y in range(-2, 3):
            X, Y = x0 + im.width // 2 + x, f + y - 1
            if (x / (im.width / 2 + .1)) ** 2 + (y / 2.5) ** 2 <= 1 and 0 <= X < W and 0 <= Y < H: o.putpixel((X, Y), tuple(int(v * .55) for v in o.getpixel((X, Y))))
full = set()
for f, im, x0, y0 in sorted(items, key=lambda i: i[0]):
    for x in range(im.width):
        for y in range(im.height):
            r, gg, b, a = im.getpixel((x, y)); X, Y = x0 + x, y0 + y
            if a > 127: full.add((X, Y))
            if a > 127 and 0 <= X < W and 0 <= Y < H: o.putpixel((X, Y), (r, gg, b) if max(r, gg) > 235 and b < 190 else fig((r, gg, b), X, Y))
rnd = random.Random(9)
for _ in range(60 if PAT else 150):  # sníh, nikdy přes postavy
    q = (rnd.randrange(W), rnd.randrange(H))
    if q not in full: o.putpixel(q, (206, 216, 228))
o.resize((W * K, H * K), Image.NEAREST).save(sys.argv[2])
