# Sada vánočních obrázků (24. 12. 2026): voják a pes, psi u stromku, čaj spolu, kryt. Terén = snímky hry, sprity a rekvizity ze hry 1:1, mřížka 160×90 ×12 = 1920×1080.
#   python marketing/make_xmas_set.py <složka se snímky terénu bg<N>.png (zoom 6)> <výstupní složka>
import json, math, random, sys
from PIL import Image
R = __file__.rsplit('/marketing', 1)[0]; A = R + '/web/public/assets/'
W, H, K = 160, 90, 12
at = Image.open(A + 'soldiers/atlas.png').convert('RGBA'); fr = json.load(open(A + 'soldiers/atlas.json')); fr = fr.get('frames', fr)
crop = lambda i: i.crop(i.getbbox())
def man(k):
    f = fr[k + '.png']; f = f.get('frame', f) if isinstance(f, dict) else f
    x, y, w, h = (f['x'], f['y'], f['w'], f['h']) if isinstance(f, dict) else f[:4]
    return crop(at.crop((x, y, x + w, y + h)))
Z = lambda n: crop(Image.open(A + n + '.png').convert('RGBA')); C = lambda n: crop(Image.open(R + '/art/cine/prop_' + n + '.png').convert('RGBA'))
dog = lambda b, p='sit', flip=False: (lambda i: i.transpose(Image.FLIP_LEFT_RIGHT) if flip else i)(Z(f'props/dog_{b}_{p}'))
B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; bay = lambda x, y: (B[(y % 4) * 4 + x % 4] + .5) / 16
P = {'o': (28, 26, 23), 'd': (44, 58, 40), 'm': (62, 80, 50), 'l': (90, 107, 62), 's': (226, 232, 236), 'c': (227, 217, 195), 'f': (242, 193, 78), 'h': (255, 236, 170), 't': (74, 52, 36)}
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
def tree():
    im = spruce()
    for x, y in CAND[1:]:
        for yy, c in ((y, 'c'), (y + 1, 'c'), (y - 1, 'f'), (y - 2, 'h')): im.putpixel((x, yy), P[c] + (255,))
    for dx, dy in ((0, 0), (-1, 1), (1, 1), (0, 1), (0, 2), (-2, 1), (2, 1), (-1, 3), (1, 3)): im.putpixel((18 + dx, 1 + dy), P['f' if (dx or dy != 1) else 'h'] + (255,))
    return im
def field(n):  # skutečný zasněžený terén ze hry
    bg = Image.open(f'{sys.argv[1]}/bg{n}.png').convert('RGB'); g = Image.new('RGB', (W, H))
    for x in range(W):
        for y in range(H): g.putpixel((x, y), bg.getpixel((240 + x * 6 + 3, 200 + y * 6 + 3)))
    return g
def dugout():  # kryt: prkenná stěna s kresbou dřeva, trámy, podlaha
    g = Image.new('RGB', (W, H)); rnd = random.Random(7); wood = [(118, 92, 66), (104, 80, 58), (126, 100, 72), (96, 74, 54)]
    for x in range(W):
        b = x // 11; c = wood[(b * 7 + 3) % 4]
        for y in range(62):
            v = .62 if x % 11 == 0 else 1.1 if x % 11 == 1 else 1
            if (math.sin(y * .21 + b * 2.3) * 2.2 + x % 11) % 4 < .8: v *= .86
            g.putpixel((x, y), tuple(int(q * v) for q in c))
    for y in range(62, H):
        r = (y - 62) // 7; c = wood[(r * 5 + 1) % 4]
        for x in range(W):
            v = .55 if (y - 62) % 7 == 0 else 1.08 if (y - 62) % 7 == 1 else .95
            if (x + r * 37) % 53 == 0: v = .6
            if (math.sin(x * .13 + r * 1.9) * 1.6 + (y - 62)) % 3 < .7: v *= .88
            g.putpixel((x, y), tuple(int(q * v) for q in c))
    for x0, y0, x1, y1 in ((0, 0, W, 7), (0, 0, 6, 62), (W - 6, 0, W, 62)):  # nosné trámy
        for x in range(x0, x1):
            for y in range(y0, y1): g.putpixel((x, y), (70, 53, 39) if (x + y * 3) % 7 else (58, 43, 32))
    for x in range(W): g.putpixel((x, 7), (34, 26, 20)); g.putpixel((x, 61), (40, 30, 23)); g.putpixel((x, 62), (52, 40, 30))
    return g
def render(name, g, items, L, snow=90, cold=(.27, .33, .52), shadow=True, wall=()):
    lit = lambda x, y: max([0] + [a * max(0, 1 - math.hypot(x - lx, (y - ly) * 1.2) / r) for lx, ly, r, a in L])
    def ground(c, x, y):
        v = min(1, lit(x, y) * 1.25); v = math.floor(v * 7 + bay(x, y)) / 7
        return tuple(max(0, min(255, round(c[i] * cold[i] + (c[i] * (1.08, .88, .62)[i] + (14, 6, 0)[i] - c[i] * cold[i]) * v))) for i in range(3))
    def fig(c, x, y):
        v = min(1, .5 + lit(x, y) * .75); return tuple(max(0, min(255, round(c[i] * ((.62, .68, .9)[i] * (1 - v) + (1.1, 1.0, .88)[i] * v)))) for i in range(3))
    o = Image.new('RGB', (W, H)); full = set()
    for x in range(W):
        for y in range(H): o.putpixel((x, y), ground(g.getpixel((x, y)), x, y))
    its = [(im, cx - im.width // 2, f - im.height, f) for im, cx, f in items]; hung = [(im, x, y, -1) for im, x, y in wall]
    for im, x0, y0, f in its:
        for x in range(-im.width // 2, im.width // 2 + 1):
            for y in range(-2, 3):
                X, Y = x0 + im.width // 2 + x, f + y - 1
                if (x / (im.width / 2 + .1)) ** 2 + (y / 2.5) ** 2 <= 1 and 0 <= X < W and 0 <= Y < H: o.putpixel((X, Y), tuple(int(v * .55) for v in o.getpixel((X, Y))))
    for im, x0, y0, f in hung + sorted(its, key=lambda i: i[3]):
        for x in range(im.width):
            for y in range(im.height):
                r, gg, b, a = im.getpixel((x, y)); X, Y = x0 + x, y0 + y
                if a > 127 and 0 <= X < W and 0 <= Y < H: full.add((X, Y)); o.putpixel((X, Y), (r, gg, b) if max(r, gg) > 235 and b < 190 else fig((r, gg, b), X, Y))
    rnd = random.Random(len(name))
    for _ in range(snow):
        q = (rnd.randrange(W), rnd.randrange(H))
        if q not in full: o.putpixel(q, (206, 216, 228))
    p = f'{sys.argv[2]}/xmas_{name}_1920x1080.png'; o.resize((W * K, H * K), Image.NEAREST).save(p); print(p)
lan, can = Z('xmas/lantern_crate'), Z('xmas/candle_tin')
def size(w, h, k):
    global W, H, K; W, H, K = w, h, k
# 1) voják a jeho pes u lucerny (blízký záběr 128×72 ×15)
size(128, 72, 15)
render('soldier_dog', field(1), [(man('hegemony@sit-wounded_east_3'), 53, 51), (dog('shepherd', flip=True), 72, 53), (Z('xmas/tree_box'), 31, 44), (lan, 96, 48), (can, 40, 62), (can, 87, 63)], [(62, 34, 58, 1), (96, 38, 36, .8), (31, 34, 28, .6), (40, 54, 20, .5), (87, 55, 20, .5)], snow=70)
size(160, 90, 12)
# 2) všech pět psů kolem stromku
render('dogs_tree', field(3), [(tree(), 80, 62), (dog('airedale'), 40, 62), (dog('shepherd', flip=True), 120, 62), (dog('collie'), 58, 76), (dog('jackrussell', flip=True), 102, 76), (dog('dachshund', flip=True), 81, 80), (can, 28, 74), (can, 133, 74)], [(80, 38, 82, 1), (28, 66, 24, .6), (133, 66, 24, .6)])
# 3) dva z opačných stran, helmy dole, pes mezi nimi
size(128, 72, 15)
render('both_sides', field(7), [(man('hegemony@hat_east_6'), 46, 54), (man('concord@hat_west_6'), 82, 54), (dog('jackrussell'), 64, 58), (Z('xmas/tree2'), 22, 46), (Z('xmas/tree1'), 106, 46), (lan, 64, 37), (can, 31, 63), (can, 97, 63)], [(64, 28, 62, 1), (22, 36, 26, .6), (106, 36, 26, .6), (31, 55, 20, .5), (97, 55, 20, .5)], snow=70)
size(160, 90, 12)
# 4) teplo v krytu
stove = C('stove'); stove = crop(stove.crop((6, 0, stove.width, stove.height)))  # bez pohrabáče vlevo
for x, y, c in ((4, 18, 'f'), (5, 18, 'f'), (6, 18, 'f'), (4, 19, 'f'), (5, 19, 'h'), (6, 19, 'f'), (5, 17, 'f')): stove.putpixel((x, y), P[c] + (255,))  # oheň
gar, wr = Z('xmas/garland'), Z('xmas/wreath')
render('dugout', dugout(), [(stove, 26, 66), (man('concord@sit-wounded_east_3'), 74, 77), (dog('collie', 'lie', True), 94, 80), (tree(), 128, 74), (man('concord@laugh_east_4'), 50, 70), (can, 146, 80)], [(24, 52, 60, .9), (128, 48, 70, 1), (146, 72, 24, .5), (80, 60, 60, .55)], snow=0, cold=(.36, .34, .42), wall=[(wr, 76, 22)] + [(gar, x, 9) for x in range(8, 150, 18)])
