"""Rodová puška (22. 12. 2026): post na IG 1080×1350 (mřížka 360×450 ×3) a obrázek na Patreon 1920×1080 (480×270 ×4).
Pušky, kříže, vojáci a psi jsou sprity ze hry; zářezy stejné jako na kartě (web/src/weapon-art.js). python marketing/make_rifle_post.py"""
import os, sys, random
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_posts import P, font, up, sprite, ROOT  # noqa: E402
from day_art import planks, light, shade, bayer  # noqa: E402
A = os.path.join(ROOT, "web", "public", "assets")
SNOW = [(196, 205, 214), (214, 221, 226), (172, 183, 196)]


def rifle(name, kills):
    im = Image.open(os.path.join(A, "weapons", name + ".png")).convert("RGBA"); a = im.load(); w, h = im.size
    op = lambda x, y: 0 <= x < w and 0 <= y < h and a[x, y][3] > 0
    xs, cs = [], []
    for x in range(14, 70):
        ys = [y for y in range(h) if op(x, y)]
        if ys and ys[-1] - ys[0] >= 10: xs.append(x); cs.append((ys[0] + ys[-1]) / 2)
    mx, my = sum(xs) / len(xs), sum(cs) / len(cs)
    k = sum((x - mx) * (c - my) for x, c in zip(xs, cs)) / sum((x - mx) ** 2 for x in xs); y0 = my - k * mx
    left = kills; out = im.copy()
    for v in (-10, -3, 4, 11):
        x = xs[0] + 2
        while x + 8 < min(xs[-1], 58):
            top = lambda u: int(y0 + k * (x + u) + v - 2.5 + 0.5)
            if left > 0 and all(op(x + u, top(u) + vv) for u in range(-2, 10) for vv in range(-1, 6)):
                n = min(5, left); r, g, b, _ = a[x + 1, top(0) + 2]
                col = (227, 217, 195, 255) if .3 * r + .59 * g + .11 * b < 110 else (14, 13, 12, 255)
                px = [(q * 2 + (vv < 2), vv) for q in range(min(n, 4)) for vv in range(5)] + ([(i, 4 - round(i * 4 / 7)) for i in range(8)] if n == 5 else [])
                for u, vv in px: out.putpixel((x + u, top(u) + vv), col)
                left -= n
            x += 10
    return out


def hang(im, r, x, y):
    """puška na dvou dřevěných kolících, stín na zdi"""
    sh = Image.new("RGBA", r.size, P["ink"] + (255,)); im.paste(sh, (x + 2, y + 4), r)
    im.alpha_composite(r, (x, y)); d = ImageDraw.Draw(im)
    for px in (x + int(r.width * .36), x + int(r.width * .72)):
        b = max(yy for yy in range(r.height) if r.getpixel((px - x + 2, yy))[3])
        d.rectangle((px, y + b, px + 5, y + b + 4), fill=P["mud3"], outline=P["ink"]); d.line((px + 1, y + b + 1, px + 4, y + b + 1), fill=P["sand"])


def snow(im, y0):
    W, H = im.size; px = im.load(); rnd = random.Random(7); bl = [(rnd.randrange(W), rnd.randrange(y0, H), rnd.randrange(14, 46), rnd.randrange(4, 11)) for _ in range(34)]
    for x in range(W):
        e = y0 + (x // 9 * 5 % 4)
        for y in range(e, H):
            s = max((1 - ((x - a) / c) ** 2 - ((y - b) / d) ** 2 for a, b, c, d in bl), default=0)
            px[x, y] = (SNOW[2] if s > bayer(x, y) * 1.0 and s > 0 else SNOW[0] if rnd.random() < .035 else SNOW[1]) + (255,)
        px[x, e] = P["white"] + (255,)


def put(im, m, cx, feet, k=2):
    m = m.crop(m.getbbox()); m = up(m, k)
    d = ImageDraw.Draw(im)
    for i in range(3): d.line((cx - m.width // 2 + i * 2, feet - 1 + i, cx + m.width // 2 - i * 2, feet - 1 + i), fill=(120, 130, 144))
    im.alpha_composite(m, (cx - m.width // 2, feet - m.height))


def text(d, x, y, s, f, col, center=True):
    if center: x = int(x - d.textlength(s, font=f) / 2)
    for a, b in ((2, 2), (2, 0), (0, 2), (-1, 0), (0, -1), (1, 1)): d.text((x + a, y + b), s, font=f, fill=P["ink"])
    d.text((x, y), s, font=f, fill=col)


def family(im, side, cx, step, feet, dog):  # jeden padlý → nástupce se psem (losuje se při každé smrti)
    s = "heg" if side == 0 else "con"
    put(im, Image.open(os.path.join(A, "graves", f"{s}_cross1.png")).convert("RGBA"), cx - step, feet)
    put(im, sprite("hegemony@idle_south_0.png" if side == 0 else "concord_south.png"), cx + step - 22, feet + 4)
    put(im, Image.open(os.path.join(A, "props", f"dog_{dog}_sit.png")).convert("RGBA"), cx + step + 20, feet + 5)


def ig():
    W, H = 360, 450; im = Image.new("RGBA", (W, H), P["dark"] + (255,))
    planks(im, (0, 0, W, 262), seed=11, vertical=True); light(im, 180, 170, 190, strength=1.0, steps=3)
    hang(im, rifle("heg_brown", 7), 57, 148); hang(im, rifle("con_walnut", 4), 84, 204)
    snow(im, 262); family(im, 0, 180, 62, 338, "shepherd")
    d = ImageDraw.Draw(im)
    text(d, 180, 62, "THE RIFLE", font(32), P["white"]); text(d, 180, 96, "REMEMBERS", font(32), P["gold"])
    d.rectangle((0, 352, W, 392), fill=P["ink"]); d.line((0, 352, W, 352), fill=P["gold"]); d.line((0, 392, W, 392), fill=P["gold"])
    text(d, 180, 354, "FAMILY RIFLES ARE HERE", font(16, True), P["white"]); text(d, 180, 373, "FOR PATRONS WITH A TRENCH DOG", font(8, True), P["gold"])
    p = os.path.join(ROOT, "marketing", "promo", "family_rifle.jpg"); up(im, 3).convert("RGB").save(p, quality=95, subsampling=0); print(p)


def patreon():
    W, H = 480, 270; im = Image.new("RGBA", (W, H), P["dark"] + (255,))
    planks(im, (0, 0, W, 166), seed=11, vertical=True); light(im, 330, 90, 180, strength=1.0, steps=3)
    hang(im, rifle("heg_brown", 7), 218, 28); hang(im, rifle("con_walnut", 4), 246, 88)
    snow(im, 166); family(im, 0, 240, 90, 238, "shepherd")
    d = ImageDraw.Draw(im)
    text(d, 16, 26, "THE RIFLE", font(24), P["white"], False); text(d, 16, 52, "REMEMBERS", font(24), P["gold"], False)
    text(d, 16, 92, "NEW FOR FIELD POST", font(8, True), P["white"], False); text(d, 16, 104, "AND OFFICERS' MESS", font(8, True), P["white"], False)
    text(d, 16, 124, "A STORY, NOT AN ADVANTAGE", font(8, True), P["gold"], False)
    p = os.path.join(ROOT, "marketing", "promo", "patreon", "post_family_rifle_1920x1080.jpg"); up(im, 4).convert("RGB").save(p, quality=95, subsampling=0); print(p)


if __name__ == "__main__":
    ig(); patreon()
