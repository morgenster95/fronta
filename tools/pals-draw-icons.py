"""Ikony družstev kreslené v kódu (PixelLab slunce/hvězdu/drát nakreslil vadně): sun, star, wire, 21×21, paleta Trench-24, obrys ink."""
import math, os
from PIL import Image, ImageDraw, ImageFilter
EM = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'cine', 'emblems_map')
C = lambda s: tuple(int(s[i:i+2], 16) for i in (0, 2, 4)) + (255,)
INK, YEL, GOLD, GREY, STEEL, DARK = C('0e0d0c'), C('c9c26a'), C('d98f3f'), C('c4b8a0'), C('8a9295'), C('3d3730')
N = 25
def outline(im):
    a = im.split()[3].point(lambda v: 255 if v > 0 else 0); big = a.filter(ImageFilter.MaxFilter(3))
    o = Image.new('RGBA', im.size, (0, 0, 0, 0)); o.paste(Image.new('RGBA', im.size, INK), (0, 0), big); o.alpha_composite(im); return o
def sun():
    im = Image.new('RGBA', (N, N), (0, 0, 0, 0)); p = im.load(); c = N // 2
    for y in range(N):
        for x in range(N):
            dx, dy = x - c, y - c; r = math.hypot(dx, dy); ang = math.atan2(dy, dx)
            if r <= 5.6: p[x, y] = GOLD if (dx + dy > 3 and r > 3.2) else YEL
            elif 7.2 <= r <= 11.6:
                k = round(ang / (math.pi / 4)) * (math.pi / 4); d = abs(ang - k)
                if r * math.sin(d) < 1.35: p[x, y] = YEL
    return outline(im)
def star():
    S = 8; big = Image.new('L', (N * S, N * S), 0); d = ImageDraw.Draw(big); c = N * S / 2; R, r = 11.4 * S, 4.8 * S
    d.polygon([(c + (R if i % 2 == 0 else r) * math.sin(i * math.pi / 5), c - (R if i % 2 == 0 else r) * math.cos(i * math.pi / 5)) for i in range(10)], fill=255)
    m = big.resize((N, N), Image.BOX).point(lambda v: 255 if v > 127 else 0)
    im = Image.new('RGBA', (N, N), (0, 0, 0, 0)); im.paste(Image.new('RGBA', (N, N), YEL), (0, 0), m)
    p = im.load()
    for y in range(N):
        for x in range(N):
            if p[x, y][3] and x + y > N + 3: p[x, y] = GOLD
    return outline(im)
def wire():
    im = Image.new('RGBA', (N, N), (0, 0, 0, 0)); c = N // 2
    for y in range(N):
        for x in range(N):
            r = math.hypot(x - c, y - c)
            if 5.6 <= r <= 8.6: im.putpixel((x, y), GREY if r < 7.4 else STEEL)
    im = outline(im)
    for i in range(6):   # ostny: tmavé křížky přes drát
        a = i * math.pi / 3 + 0.3; x = c + round(7.1 * math.cos(a)); y = c + round(7.1 * math.sin(a))
        for dx, dy in ((0, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            if 0 <= x + dx < N and 0 <= y + dy < N: im.putpixel((x + dx, y + dy), INK)
        for dx, dy in ((2, 2), (-2, -2), (2, -2), (-2, 2)):
            if 0 <= x + dx < N and 0 <= y + dy < N: im.putpixel((x + dx, y + dy), INK)
    return im
for n, f in (('sun', sun), ('star', star), ('wire', wire)): f().save(os.path.join(EM, n + '.png'))
