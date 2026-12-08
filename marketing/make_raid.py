"""Statický post „Night raid“ (1080×1350): pohled ZE ZÁDI raiderů, kteří vyběhli přes val do tmy; proti nim nepřátelský zákop se záblesky,
světlice na obloze, siluety ze spritů hry. Výzva: komentář RAID. python marketing/make_raid.py -> marketing/promo/raid_1.jpg
"""
import math, os, random, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_posts import P, W, H, K, canvas, font, text_c, up, frame  # noqa: E402
from make_wiring import silhouette, concertina  # noqa: E402
from day_art import grad, light  # noqa: E402
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOR = 118  # horizont: nepřátelský zákop


def make():
    im = canvas()
    grad(im, (0, 0, W, HOR + 6), [P["ink"], P["ink"], P["dark"], P["mud0"], P["rust"], P["fire"]])
    light(im, 150, 40, 130, strength=1.5, steps=3)
    d = ImageDraw.Draw(im)
    d.ellipse((147, 37, 153, 43), fill=P["pale"]); d.ellipse((149, 39, 151, 41), fill=P["white"])      # světlice
    for i in range(22): d.point((147 - i // 3, 43 + i), fill=P["grey"] if i % 3 else P["steel"])
    rnd = random.Random(5)
    # nepřátelský val s pytli a záblesky výstřelů
    grad(im, (0, HOR, W, 186), [P["mud3"], P["mud2"], P["mud1"], P["mud0"]]); d = ImageDraw.Draw(im)
    for x in range(0, W, 5):
        h = 3 + rnd.randrange(3); d.rectangle((x, HOR - h, x + 4, HOR), fill=P["dark"]); d.line((x, HOR - h, x + 3, HOR - h), fill=P["mud1"])
    for x in (16, 52, 88, 128, 170, 200):
        d.polygon([(x, HOR - 4), (x + 5, HOR - 9), (x + 10, HOR - 4)], fill=P["gold"]); d.polygon([(x + 2, HOR - 4), (x + 5, HOR - 7), (x + 8, HOR - 4)], fill=P["white"])
    for x in range(0, W, 3):  # tracery
        if rnd.random() < 0.05: d.line((x, HOR - 3, x - 30 - rnd.randrange(20), HOR + 40 + rnd.randrange(40)), fill=P["yellow"])
    # drát před valem, rozbitý
    for x in range(6, W, 22): d.line((x, HOR + 6, x + 2, HOR - 6), fill=P["dark"])
    concertina(d, 0, W, HOR + 8, 5, P["ink"], P["gold"], 3)
    # zem země nikoho: kráter a světlo
    for y in range(HOR + 10, H):
        for x in range(0, W):
            if (x * 7 + y * 13) % 11 == 0 and rnd.random() < 0.3: d.point((x, y), fill=P["mud0"])
    light(im, 150, 100, 150, strength=0.8, box=(0, HOR, W, 186), steps=2)
    d = ImageDraw.Draw(im)
    # raideři: velký v popředí zády (běží k nepříteli), dva menší dál; lopatka v ruce
    def put(name, k, cx, feet, col, rim, dx):
        sp = silhouette(name, k, P["ink"], rim=rim, rim_dx=dx); sp = sp.crop(sp.split()[3].getbbox())
        im.alpha_composite(sp, (cx - sp.width // 2, feet - sp.height)); return sp
    put("hegemony@run_north_1.png", 1, 196, 146, None, P["fire"], 1)
    put("concord@run_north_5.png", 1, 160, 152, None, P["gold"], 1)
    put("hegemony@run_north_3.png", 2, 112, 168, None, P["fire"], 1)
    put("concord@run_north_2.png", 3, 50, 186, None, P["gold"], -1)
    d = ImageDraw.Draw(im)
    d.line((70, 124, 92, 92), fill=P["ink"], width=2); d.polygon([(88, 94), (98, 90), (96, 100)], fill=P["ink"]); d.point((98, 90), fill=P["gold"])  # lopatka
    # nápis
    d.rectangle((0, 186, W, 270), fill=P["ink"])
    d.line((0, 186, W, 186), fill=P["rust"])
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
