"""Plakát „Night raid“ (1080×1350) z našich spritů ve STEJNÉM pohledu a měřítku jako hra (shora zepředu, 1 herní px = 1 px mřížky 216×270, ×5):
nahoře zákop Hegemonie (sever; val z pytlů na jih od vojáků, vojáci NAD valem), raideři Hegemonie běží zemí nikoho na JIH k nepříteli (sprity run_south),
rozbitý drát a krátery, dole zákop Concordu (jih; val na SEVERU, vojáci POD valem, zády k divákovi, střílí na sever). Noc, jedna světlice. Jedna strana útočí.
python marketing/make_raid.py -> marketing/promo/raid_1.jpg
"""
import os, random, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_posts import P, W, H, K, canvas, font, text_c, up, frame, sprite  # noqa: E402
from day_art import grad, sandbag_wall  # noqa: E402
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROPS = os.path.join(ROOT, "web", "public", "assets", "props")
TOP, SEA = 30, 196          # scéna mezi nadpisem a textem
HW, CW = 52, 148            # val Hegemonie (jižní hrana zákopu) a val Concordu (severní hrana zákopu)


def spr(name, tint=(1, 1, 1)):
    im = sprite(name); im = im.crop(im.split()[3].getbbox())
    if tint != (1, 1, 1):
        a = np.asarray(im).astype(np.float32); a[..., :3] *= np.array(tint); im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    return im


def prop(n):
    im = Image.open(os.path.join(PROPS, n)).convert("RGBA"); return im.crop(im.split()[3].getbbox())


def make():
    rnd = random.Random(4)
    im = canvas()
    # země nikoho: hlína (mud) se skvrnami, světlejší uprostřed (světlo světlice)
    grad(im, (0, TOP, W, SEA), [P["mud1"], P["mud2"], P["mud3"], P["mud2"], P["mud1"]])
    d = ImageDraw.Draw(im)
    for _ in range(900):
        x, y = rnd.randrange(W), rnd.randrange(TOP, SEA); d.point((x, y), fill=P["mud3"] if rnd.random() < .5 else P["mud0"])
    # krátery a drát
    for n, x, y in (("crater_m.png", 20, 100), ("crater_water.png", 150, 92), ("crater_s.png", 96, 120), ("crater_s.png", 190, 124)):
        c = prop(n); im.alpha_composite(c, (x, y))
    for i in range(7):
        w = prop(f"wire_broken_{i % 4}.png"); im.alpha_composite(w, (-6 + i * 33, 106 + (i % 3) * 2))
    # zákop Hegemonie nahoře: tmavé dno s prkny, vojáci (idle south) nad valem; val na jižní hraně
    d.rectangle((0, TOP, W, HW), fill=P["dark"])
    for x in range(0, W, 4): d.line((x, TOP + 6, x, HW - 14), fill=P["mud0"])
    d.line((0, TOP + 5, W, TOP + 5), fill=P["mud2"])
    for x in (6, 36, 66, 96, 126, 156, 186):
        s = spr("hegemony@idle_south_0.png", (0.8, 0.8, 0.9)); im.alpha_composite(s, (x, HW - s.height + 3))
    sandbag_wall(im, (0, HW - 2, W, HW + 12), 5)
    # zákop Concordu dole: val na severu (CW), vojáci POD valem, zády k divákovi, hledí na sever (fire_north)
    d = ImageDraw.Draw(im)
    d.rectangle((0, CW, W, SEA), fill=P["dark"]); d.line((0, SEA - 1, W, SEA - 1), fill=P["ink"])
    for x in range(0, W, 4): d.line((x, CW + 14, x, SEA), fill=P["mud0"])
    for x, f in ((10, 3), (46, 5), (84, 2), (122, 6), (160, 4), (196, 1)):
        s = spr(f"concord@fire_north_{f}.png", (1.25, 1.25, 1.2)); im.alpha_composite(s, (x, CW + 13))
    sandbag_wall(im, (0, CW, W, CW + 14), 9)
    # raideři Hegemonie běží na jih (run_south, 8 snímků), z valu k drátu: různé fáze kroku
    for (x, y, f) in ((10, 60, 1), (44, 74, 4), (78, 62, 6), (112, 80, 0), (146, 66, 2), (180, 78, 5), (60, 92, 3), (130, 96, 7)):
        s = spr(f"hegemony@run_south_{f}.png", (0.82, 0.84, 0.95)); im.alpha_composite(s, (x, y))
    # noc a světlo: modrý tón, teplá záře od jedné světlice nahoře
    orig = np.asarray(im.convert('RGB')).astype(np.float32) / 255
    a = orig.copy()
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    a[TOP:SEA] *= np.array([0.62, 0.68, 0.86])
    fl = np.clip(1 - np.hypot((xx - 108) / 150.0, (yy - 110) / 110.0), 0, 1) ** 1.5
    a = a + (fl[..., None] * np.array([0.30, 0.18, 0.05]) * (0.4 + a.mean(-1, keepdims=True)))[:, :, :]
    a[:TOP] = orig[:TOP]; a[SEA:] = orig[SEA:]
    im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).convert("RGBA")
    d = ImageDraw.Draw(im)
    # nadpis a výzva
    d.rectangle((0, 0, W, TOP - 1), fill=P["ink"]); d.line((0, TOP - 1, W, TOP - 1), fill=P["rust"])
    text_c(d, W // 2, 5, "NIGHT RAID", font(20, True), P["white"])
    d.rectangle((0, SEA, W, H), fill=P["ink"]); d.line((0, SEA, W, SEA), fill=P["rust"])
    text_c(d, W // 2, 204, "NO ORDERS. ONLY VOLUNTEERS.", font(8, True), P["gold"])
    text_c(d, W // 2, 218, "COMMENT RAID. BOTH SIDES CAN GO.", font(8), P["pale"])
    text_c(d, W // 2, 231, "SHOVELS, KNIVES, THE DARK.", font(8), P["pale"])
    text_c(d, W // 2, 246, "RESULTS IN THE GAZETTE, 13:00 UTC", font(7), P["steel"])
    frame(im)
    out = os.path.join(ROOT, "marketing", "promo", "raid_1.jpg")
    up(im, K).convert("RGB").save(out, quality=95, subsampling=0); print(out)


if __name__ == "__main__":
    make()
