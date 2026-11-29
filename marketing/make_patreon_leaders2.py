"""Patreon: sada obrázků k příspěvku o vůdcích (raid scéna, vysvětlení nášivky, představení dvou vůdců), 1920×1080.
python marketing/make_patreon_leaders2.py  (výstup marketing/promo/patreon/post_leaders_{2_raid,3_patch,4_intro}_1920x1080.jpg)"""
import os, sys, random
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font, up  # noqa: E402
HERE = os.path.dirname(__file__); ROOT = os.path.join(HERE, "..")
SOL = os.path.join(ROOT, "web/public/assets/soldiers/"); PR = os.path.join(ROOT, "web/public/assets/props/")
OUT = os.path.join(HERE, "promo", "patreon")
W, H = 240, 135
def hx(s): return tuple(int(s[i:i+2], 16) for i in (0, 2, 4))
def load(p): return Image.open(p).convert("RGBA")
def text(d, x, y, s, f, fill):
    d.text((x + 1, y + 1), s, font=f, fill=P["ink"]); d.text((x, y), s, font=f, fill=fill)
def save(im, name):
    big = up(im.convert("RGB"), 8)
    c = Image.new("RGB", (1920, 1080), P["dark"]); c.paste(big, ((1920 - big.width) // 2, (1080 - big.height) // 2))
    p = os.path.join(OUT, name); c.save(p, quality=95); print(p)

# ---------- 2: noční raid ----------
def raid():
    rnd = random.Random(7)
    im = Image.new("RGBA", (W, H), hx("1c1a17") + (255,)); px = im.load()
    for y in range(H):
        for x in range(W):
            if rnd.random() < 0.18: px[x, y] = hx("2b2722") + (255,)
            if rnd.random() < 0.03: px[x, y] = hx("3d3730") + (255,)
    # zákop Concordu nahoře (pytle)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 10, W, 26], fill=hx("0e0d0c"))
    for k in range(0, W, 9):
        for row, yy in enumerate((26, 31)):
            xo = k + (4 if row else 0)
            d.rectangle([xo, yy, xo + 7, yy + 3], fill=hx("524a3f"), outline=hx("0e0d0c"))
            d.line([xo + 1, yy + 1, xo + 5, yy + 1], fill=hx("6b6152"))
    # noc
    night = Image.new("RGBA", (W, H), hx("2a3138") + (70,)); im.alpha_composite(night)
    # drát
    wires = ["wire_intact_0", "wire_broken_1", "wire_intact_1", "wire_broken_2", "wire_intact_2", "wire_broken_3"]
    for i, n in enumerate(wires):
        w = load(PR + n + ".png"); im.alpha_composite(w, (i * 40 - 6, 44 - w.height // 2))
    for x, y, n in [(20, 82, "crater_m"), (190, 96, "crater_s"), (110, 70, "crater_s")]:
        c = load(PR + n + ".png"); im.alpha_composite(c, (x, y))
    # světlice: dithering kruhy
    fx, fy = 150, 58
    for r, a in ((70, 14), (52, 20), (34, 28)):
        for y in range(H):
            for x in range(W):
                if (x - fx) ** 2 + (y - fy) ** 2 < r * r and (x + y) % 2 == 0:
                    px[x, y] = tuple(min(255, int(px[x, y][i] * (1 - a / 100) + hx("c9c26a")[i] * a / 100)) for i in range(3)) + (255,)
    d = ImageDraw.Draw(im)
        # postavy Concordu v zákopu (střílí / hází)
    for x, n in [(32, "concord@idle_south_0"), (92, "concord@grenade_south_3"), (188, "concord@idle_south_0")]:
        s = load(SOL + n + ".png"); im.alpha_composite(s, (x - 32, 4 - 4))
    # raideři Hegemonie
    raiders = [(40, 66, "hegemony@crawl_north_0"), (74, 88, "hegemony@crawl_north_4"), (118, 100, "hegemony@run_north_3"), (160, 78, "hegemony@run_north_0"), (205, 104, "hegemony@crawl_north_0")]
    for x, y, n in raiders:
        s = load(SOL + n + ".png"); im.alpha_composite(s, (x - 32, y - 40))
    d = ImageDraw.Draw(im)
    text(d, 6, 108, "NIGHT RAID", font(16, True), P["white"])
    save(im, "post_leaders_2_raid_1920x1080.jpg")

# ---------- 3: vysvětlení ----------
def patch():
    im = Image.new("RGB", (W, H), P["dark"]); d = ImageDraw.Draw(im)
    text(d, 10, 5, "STORM PLATOON", font(16, True), P["white"])
    text(d, 10, 24, "THE ELITE PATCH. EARNED, NEVER GIVEN.", font(8), P["gold"])
    for i in range(3):
        x = 12 + i * 44
        d.rectangle([x, 38, x + 36, 76], fill=P["ink"], outline=P["pale"])
        s = load(SOL + ("concord@walk_north_0.png" if i == 1 else "hegemony@run_north_3.png")); s = s.crop(s.getbbox())
        im.paste(s, (x + 18 - s.width // 2, 57 - s.height // 2), s)
        text(d, x + 1, 80, "RAID", font(8, True), P["pale"]); text(d, x + 29, 80, str(i + 1), font(8, True), P["gold"])
    text(d, 148, 52, "=", font(16, True), P["white"])
    for i, fn in enumerate(["hegemony_e.png", "concord_e.png"]):
        q = load(os.path.join(ROOT, "docs", "mockups", "storm", fn)); im.paste(q, (164 + i * 36, 40), q)
    lines = ["1  JOIN A NIGHT RAID", "2  SURVIVE 3 OF THEM", "3  THE PATCH IS YOURS"]
    for i, t in enumerate(lines): text(d, 10, 98 + i * 10, t, font(8, True), P["white"] if i < 2 else P["gold"])
    for i, t in enumerate(["Only the soldier", "who went out.", "Not passed on."]): text(d, 150, 98 + i * 10, t, font(8), P["pale"])
    save(im, "post_leaders_3_patch_1920x1080.jpg")

# ---------- 4: představení dvou ----------
def intro():
    im = Image.new("RGB", (W, H), P["dark"]); d = ImageDraw.Draw(im)
    text(d, 8, 3, "THE MEN WHO SIGN THE ORDERS", font(8, True), P["gold"])
    people = [("vane.png", "LUDWIG VON BRANDT", "MARSHAL|HEGEMONY", P["pale"], ["Soldier of three wars.", "Never seen smiling."]),
              ("kerth_hale.png", "ELIAS HALE", "PRESIDENT|CONCORD", P["gold"], ["Once a teacher.", "Never fired a rifle."])]
    for i, (fn, t1, t2, col, bio) in enumerate(people):
        cx = 6 + i * 122; x0 = cx + 36
        p = load(os.path.join(ROOT, "art/leaders/final/" + fn))
        d.rectangle([x0 - 2, 14, x0 + 44 + 1, 14 + 62 + 1], fill=P["ink"], outline=P["pale"]); im.paste(p, (x0, 15), p)
        text(d, cx + 0, 81, t1.replace("LUDWIG VON BRANDT", "LUDWIG V. BRANDT"), font(8, True), P["white"]); text(d, cx, 90, t2.split("|")[0], font(8, True), col); text(d, cx, 99, t2.split("|")[1], font(8), P["pale"])
        for j, b2 in enumerate(bio): text(d, cx, 110 + j * 9, b2, font(8), P["pale"])
    save(im, "post_leaders_4_intro_1920x1080.jpg")
raid(); patch(); intro()
