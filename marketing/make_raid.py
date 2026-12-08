"""Statický post „Night raid“ (1080×1350) v pohledu hry (shora zepředu): Hegemonie se v noci plazí zemí nikoho k nepřátelskému zákopu (sprity hry 1:1 krát stejné
měřítko), světlice nad polem, rozbitý drát, krátery, záblesky obránců a stopovky. Jedna strana, správný směr (Hegemonie dolů = jih).
python marketing/make_raid.py -> marketing/promo/raid_1.jpg
"""
import math, os, random, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_posts import P, W, H, K, canvas, font, text_c, up, frame, sprite  # noqa: E402
from day_art import grad, light, sandbag_wall  # noqa: E402
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROPS = os.path.join(ROOT, "web", "public", "assets", "props")
SEA = 186  # konec scény, pod ním text
S = 2      # měřítko spritů (jedno pro všechny)


def spr(name, tint=(1, 1, 1)):
    im = sprite(name); im = im.crop(im.split()[3].getbbox()); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a: px[x, y] = (int(r * tint[0]), int(g * tint[1]), int(b * tint[2]), a)
    return up(im, S)


def prop(n, k=1):
    im = Image.open(os.path.join(PROPS, n)).convert("RGBA"); im = im.crop(im.split()[3].getbbox()); return up(im, k) if k > 1 else im


def make():
    im = canvas()
    rnd = random.Random(11)
    grad(im, (0, 0, W, SEA), [P["mud0"], P["mud1"], P["mud2"], P["mud1"], P["mud0"]])
    d = ImageDraw.Draw(im)
    for y in range(0, SEA):  # hlína: tečky
        for x in range(0, W):
            if rnd.random() < 0.05: d.point((x, y), fill=P["mud3"] if rnd.random() < .4 else P["dark"])
    # krátery a drát v zemi nikoho
    for n, x, y in (("crater_m.png", 14, 20), ("crater_water.png", 150, 40), ("crater_m.png", 96, 96), ("crater_s.png", 32, 100), ("crater_s.png", 184, 96)):
        c = prop(n, S); im.alpha_composite(c, (x, y))
    for i in range(6):
        w = prop(f"wire_broken_{i % 4}.png", S); im.alpha_composite(w, (-10 + i * 40, 84 + (i % 3) * 2))
    for i in range(0, 6, 2):
        im.alpha_composite(prop("screw_picket_0.png", S), (10 + i * 40, 68))
    # nepřátelský zákop dole (Concord = JIH): val z pytlů je na SEVERNÍ straně (k nepříteli), vojáci Concordu stojí ZA ním (jižně), zády k divákovi, hledí na sever
    WALL = 128
    d.rectangle((0, WALL, W, SEA), fill=P["ink"]); grad(im, (0, WALL, W, SEA), [P["mud0"], P["ink"], P["ink"]]); d = ImageDraw.Draw(im)
    for x, f in ((10, 3), (64, 5), (118, 2), (168, 4)):
        s = spr(f"concord@fire_north_{f}.png", (0.8, 0.78, 0.8)); im.alpha_composite(s, (x, WALL + 12))
    sandbag_wall(im, (0, WALL, W, WALL + 14), 7)
    d = ImageDraw.Draw(im)
    for x in (30, 80, 134, 186):  # záblesky z hlavní nad valem
        d.polygon([(x, WALL - 2), (x - 5, WALL - 12), (x, WALL - 20), (x + 5, WALL - 12)], fill=P["gold"]); d.polygon([(x, WALL - 4), (x - 2, WALL - 11), (x, WALL - 16), (x + 2, WALL - 11)], fill=P["white"])
    for _ in range(12):  # stopovky na sever
        x = rnd.randrange(8, W - 8); y = rnd.randrange(50, 108); d.line((x, y, x - 3 + rnd.randrange(7), y - 24), fill=P["yellow"])
    # Hegemonie se plazí na jih (k nepříteli): 4 raideři, jeden vpředu zblízka
    for (x, y, f) in ((20, 30, 2), (80, 62, 5), (136, 38, 7), (168, 70, 3)):
        s = spr(f"hegemony@crawl_south_{f}.png", (0.82, 0.8, 0.86))
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).ellipse((x + 4, y + s.height - 8, x + s.width - 4, y + s.height + 3), fill=(14, 13, 12, 110)); im.alpha_composite(sh)
        im.alpha_composite(s, (x, y))
    # světlice nahoře: teplé světlo, které padá od shora a stíny pod nepřítelem
    light(im, 120, -6, 190, strength=1.2, box=(0, 0, W, SEA), steps=3)
    d = ImageDraw.Draw(im)
    for r, c in ((7, P["fire"]), (5, P["gold"]), (3, P["white"])): d.ellipse((120 - r, 4 - r, 120 + r, 4 + r), fill=c)
    # text
    d.rectangle((0, SEA, W, H), fill=P["ink"]); d.line((0, SEA, W, SEA), fill=P["rust"])
    text_c(d, W // 2, 196, "NIGHT RAID", font(18, True), P["white"])
    text_c(d, W // 2, 218, "NO ORDERS. ONLY VOLUNTEERS.", font(8, True), P["gold"])
    text_c(d, W // 2, 231, "COMMENT RAID. BOTH SIDES CAN GO.", font(8), P["pale"])
    text_c(d, W // 2, 243, "SHOVELS, KNIVES, THE DARK.", font(8), P["pale"])
    text_c(d, W // 2, 255, "RESULTS IN THE GAZETTE, 13:00 UTC", font(7), P["steel"])
    frame(im)
    out = os.path.join(ROOT, "marketing", "promo", "raid_1.jpg")
    up(im, K).convert("RGB").save(out, quality=95, subsampling=0); print(out)


if __name__ == "__main__":
    make()
