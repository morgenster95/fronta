"""Rodové pušky: vysvětlující obrázky k postu na Patreon, 1920×1080 (22. 12. 2026). python marketing/make_rifle_patreon.py"""
import os
from PIL import Image, ImageDraw
from make_rifle_post import P, A, ROOT, font, up, sprite, planks, light, bayer, rifle, hang, snow, put, text
OUT = os.path.join(ROOT, "marketing", "promo", "patreon")


def save(im, name, k):
    p = os.path.join(OUT, f"post_family_rifle_{name}_1920x1080.jpg"); b = up(im, k).convert("RGB"); assert b.size == (1920, 1080), b.size
    b.save(p, quality=95, subsampling=0); print(p)


def wall(W, H, y1, cx, cy, r):
    im = Image.new("RGBA", (W, H), P["dark"] + (255,)); planks(im, (0, 0, W, y1), seed=11, vertical=True); light(im, cx, cy, r, strength=1.0, steps=3); return im


def glow(im, cx, cy, r):
    px = im.load()
    for y in range(max(0, cy - r), min(im.height, cy + r)):
        for x in range(max(0, cx - r), min(im.width, cx + r)):
            q = 1 - (((x - cx) ** 2 + (y - cy) ** 2) ** .5) / r
            if q > 0 and bayer(x, y) < q * .9: px[x, y] = tuple(int(a * .55 + b * .45) for a, b in zip(px[x, y][:3], P["gold"])) + (255,)


def candle(im, x, y, lit):
    d = ImageDraw.Draw(im)
    if lit: glow(im, x + 4, y - 6, 26); d = ImageDraw.Draw(im)
    d.rectangle((x - 1, y - 1, x + 9, y + 27), fill=P["ink"]); d.rectangle((x, y, x + 8, y + 26), fill=P["pale"] if lit else P["sand"]); d.rectangle((x, y, x + 2, y + 26), fill=P["white"] if lit else P["bone"])
    d.rectangle((x + 1, y, x + 2, y + (9 if lit else 4)), fill=P["white"]); d.line((x + 4, y - 4, x + 4, y - 1), fill=P["ink"])
    d.rectangle((x - 5, y + 27, x + 13, y + 30), fill=P["steel"], outline=P["ink"])
    if lit:
        for a, b, c in ((3, 11, "fire"), (2, 9, "gold"), (1, 6, "yellow")): d.ellipse((x + 4 - a, y - 4 - b, x + 4 + a, y - 3), fill=P[c])


def how():
    W, H = 480, 270; im = wall(W, H, 172, 370, 90, 150); snow(im, 172); d = ImageDraw.Draw(im)
    text(d, 240, 12, "HOW A RIFLE STAYS IN THE FAMILY", font(16), P["gold"])
    X = [(8, 146), (152, 270), (276, 472)]
    for i, (a, b) in enumerate(X):
        d.rectangle((a, 38, b, 58), fill=P["ink"], outline=P["gold"])
        text(d, (a + b) // 2, 43, ["1. FIVE HAVE FALLEN", "2. ONE IN FIVE", "3. THE NEXT ONE CARRIES IT"][i], font(8, True), P["white"])
    for i, (x, y) in enumerate(((30, 206), (77, 206), (124, 206), (53, 240), (100, 240))): put(im, Image.open(os.path.join(A, "graves", f"con_cross{i % 4}.png")).convert("RGBA"), x, y)
    # police se svíčkami: pět smrtí, jedna puška
    d = ImageDraw.Draw(im); d.rectangle((158, 134, 264, 139), fill=P["mud3"], outline=P["ink"]); d.line((159, 135, 263, 135), fill=P["sand"])
    for x in (168, 250): d.rectangle((x, 140, x + 4, 148), fill=P["mud2"], outline=P["ink"])
    for i in range(5): candle(im, 166 + i * 20, 103, False)
    candle(im, 166 + 3 * 20, 103, True)
    hang(im, rifle("con_walnut", 7), 278, 84)
    put(im, sprite("concord_south.png"), 350, 238); put(im, Image.open(os.path.join(A, "props", "dog_collie_sit.png")).convert("RGBA"), 398, 239)
    d = ImageDraw.Draw(im)
    d.rectangle((158, 194, 264, 224), fill=P["ink"], outline=P["gold"])
    for cx, s in ((211, ("EVERY TIME", "A SOLDIER FALLS")),):
        for k, t in enumerate(s): text(d, cx, 199 + k * 12, t, font(8, True), P["white"])
    d.rectangle((0, 250, W, 269), fill=P["ink"]); text(d, 240, 255, "FIELD POST AND OFFICERS' MESS. A STORY, NOT AN ADVANTAGE.", font(8, True), P["gold"])
    save(im, "how", 4)


def marks():
    W, H = 320, 180; im = wall(W, H, H, 190, 95, 170); d = ImageDraw.Draw(im)
    text(d, 160, 6, "EVERY MARK STAYS", font(16, True), P["gold"])
    for i, (sp, n, t) in enumerate((("hegemony@idle_south_0.png", 3, "THE FIRST"), ("hegemony_sniper_south.png", 7, "THE SECOND"), ("hegemony_machinegunner_south.png", 12, "THE THIRD"))):
        y = 28 + i * 51
        d.rectangle((6, y, 313, y + 47), fill=P["mud0"], outline=P["mud3"]); d.rectangle((7, y + 1, 312, y + 46), outline=P["ink"])
        m = sprite(sp); m = m.crop(m.getbbox()); im.alpha_composite(m, (26 - m.width // 2, y + 43 - m.height))
        d = ImageDraw.Draw(im); im.alpha_composite(rifle("heg_brown", n).crop((0, 0, 150, 42)), (48, y + 3)); d = ImageDraw.Draw(im)
        text(d, 206, y + 9, t, font(8, True), P["white"], False); text(d, 206, y + 24, f"{n} MARKS", font(8, True), P["gold"], False)
    save(im, "marks", 6)


def stocks():
    W, H = 640, 360; im = wall(W, H, H, 320, 190, 330); d = ImageDraw.Draw(im)
    text(d, 320, 14, "EIGHT STOCKS. ONE IS YOURS.", font(24, True), P["gold"])
    text(d, 165, 54, "HEGEMONY", font(16, True), P["white"]); text(d, 485, 54, "CONCORD", font(16, True), P["white"])
    for i, (a, b) in enumerate(zip(("brown", "grey", "rust", "black"), ("beech", "ash", "olive", "walnut"))):
        y = 84 + i * 60; hang(im, rifle("heg_" + a, (4, 9, 2, 6)[i]), 42, y); hang(im, rifle("con_" + b, (3, 5, 8, 1)[i]), 389, y)
    d = ImageDraw.Draw(im); d.rectangle((0, 328, W, 359), fill=P["ink"]); text(d, 320, 334, "THE FRONT PICKS ONE. IT STAYS FOR GOOD.", font(16, True), P["white"])
    save(im, "stocks", 3)


if __name__ == "__main__":
    how(); marks(); stocks()
