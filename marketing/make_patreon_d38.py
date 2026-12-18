"""Obrázky k Patreon postu Day 38 (nové funkce: jizvy, bojové medaile, sdílecí karta, nemesis), 1920×1080.
Mřížka 240×135 ×8 pro text a grafiku; snímky karet ze hry (dev server + tools/_cardshot2.mjs) se vloží v plném rozlišení.
  python marketing/make_patreon_d38.py <složka se snímky karet>
Výstup: marketing/promo/patreon/post_front38_{scars,medals,share,nemesis}_1920x1080.jpg"""
import os
import sys
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font, up  # noqa: E402

HERE = os.path.dirname(__file__)
ROOT = os.path.dirname(HERE)
SHOTS = sys.argv[1]
OUT = os.path.join(HERE, "promo", "patreon")
W, H, K = 240, 135, 8


def base():
    im = Image.new("RGB", (W, H), P["dark"])
    d = ImageDraw.Draw(im)
    # prkna (tmavé pruhy) pro dřevěný dojem
    for y in range(0, H, 9):
        d.line((0, y, W, y), fill=P["ink"])
    for y in range(4, H, 18):
        for x in range((y * 7) % 23, W, 23):
            d.point((x, y), fill=P["mud0"])
    return im, d


def txt(d, x, y, s, f, fill, center=False):
    if center:
        x = int(x - d.textlength(s, font=f) / 2)
    d.text((x + 1, y + 1), s, font=f, fill=P["ink"])
    d.text((x, y), s, font=f, fill=fill)


def head(d, title, sub):
    txt(d, W / 2, 5, title, font(16, True), P["white"], True)
    txt(d, W / 2, 24, sub, font(8), P["gold"], True)
    d.line((14, 36, W - 14, 36), fill=P["gold"])


def foot(d, lines):
    for i, s in enumerate(lines):
        txt(d, W / 2, 106 + i * 9, s, font(8), P["pale"], True)
    txt(d, W / 2, 125, "MUD AND IRON", font(8, True), P["gold"], True)


def finish(im, name, pastes=()):
    big = up(im, K)
    for img, xy in pastes:
        big.paste(img, xy)
    p = os.path.join(OUT, f"post_front38_{name}_1920x1080.jpg")
    big.save(p, quality=95)
    print(p)


def frame(big_img, xy_size):
    # zlatý rámeček kolem vloženého snímku
    return big_img


def paste_with_frame(im_big_pastes, img, x, y):
    fr = Image.new("RGB", (img.width + 12, img.height + 12), P["gold"])
    fr.paste(img, (6, 6))
    im_big_pastes.append((fr, (x - 6, y - 6)))


# 1) JIZVY NA KARTĚ ---------------------------------------------------------------------------------------
def scars():
    im, d = base()
    head(d, "SCARS", "WHERE YOU WERE HIT. WHEN. BY WHOM.")
    foot(d, ["EVERY SHOT THAT HITS LEAVES A MARK.", "TAP THE SHOOTER TO OPEN HIS CARD."])
    card = Image.open(os.path.join(SHOTS, "_sebs.c__card.png")).convert("RGB").crop((40, 815, 960, 1415))
    card = card.resize((int(card.width * 0.82), int(card.height * 0.82)), Image.LANCZOS)
    pastes = []
    paste_with_frame(pastes, card, (1920 - card.width) // 2, 316)
    finish(im, "scars", pastes)


# 2) BOJOVÉ MEDAILE ---------------------------------------------------------------------------------------
def medals():
    im, d = base()
    head(d, "BATTLE MEDALS", "BRONZE, SILVER, GOLD")
    cols = ["wound-2", "wound-5", "wound-10", "kill-3", "kill-6", "kill-10"]
    nums = ["2", "5", "10", "3", "6", "10"]
    cw = 34
    x0 = 34
    txt(d, x0 + cw * 1.5, 39, "WOUNDS", font(8, True), P["gold"], True)
    txt(d, x0 + cw * 4.5, 39, "KILLS", font(8, True), P["gold"], True)
    for side, y0, lab, col in (("heg", 50, "HEG", P["grey"]), ("con", 86, "CON", P["yellow"])):
        txt(d, 4, y0 + 8, lab, font(8, True), col)
        for i, mid in enumerate(cols):
            med = Image.open(os.path.join(ROOT, "web/public/assets/medals/combat", f"{mid}-{side}.png")).convert("RGBA")
            im.paste(med, (x0 + i * cw + (cw - med.width) // 2, y0), med)
            txt(d, x0 + i * cw + cw / 2, y0 + 23, nums[i], font(8, True), P["white"], True)
    txt(d, W / 2, 126, "MUD AND IRON", font(8, True), P["gold"], True)
    finish(im, "medals")


# 3) SDÍLECÍ KARTA ----------------------------------------------------------------------------------------
def share():
    im, d = base()
    txt(d, 128, 6, "SHARE", font(16, True), P["white"])
    txt(d, 128, 25, "FOR YOUR STORY", font(8), P["gold"])
    d.line((128, 36, W - 10, 36), fill=P["gold"])
    lines = ["PRESS SHARE ON", "YOUR CARD.", "", "MEDALS ON THE", "LEFT, UP TO 4.", "",
             "STATS: DAYS,", "KILLS, WOUNDS,", "LEVEL, RAIDS,", "GENERATION."]
    for i, s in enumerate(lines):
        txt(d, 128, 44 + i * 8, s, font(8), P["pale"])
    txt(d, 128, 125, "MUD AND IRON", font(8, True), P["gold"])
    card = Image.open(os.path.join(SHOTS, "_sebs.c__share.png")).convert("RGB").crop((0, 170, 1080, 1650))
    sc = 1000 / card.height
    card = card.resize((int(card.width * sc), 1000), Image.LANCZOS)
    pastes = []
    paste_with_frame(pastes, card, 60, 40)
    finish(im, "share", pastes)


# 4) NEMESIS ----------------------------------------------------------------------------------------------
def nemesis():
    im, d = base()
    head(d, "NEMESIS", "ONE SHOOTER BECOMES YOUR RIVAL")
    # země
    d.rectangle((0, 84, W, 100), fill=P["mud1"])
    for x in range(0, W, 5):
        d.point((x, 86 + (x * 3) % 7), fill=P["mud2"])
    sd = os.path.join(ROOT, "web/public/assets/soldiers")
    a = Image.open(os.path.join(sd, "hegemony_east.png")).convert("RGBA")
    b = Image.open(os.path.join(sd, "concord_west.png")).convert("RGBA")
    # chodidla na řádku 30 spritu → y země 96
    im.paste(a, (28, 96 - 30), a)
    im.paste(b, (W - 28 - 32, 96 - 30), b)
    # dráha střely (tečky) a zaměřovač
    for x in range(66, 170, 6):
        d.rectangle((x, 82, x + 1, 82), fill=P["fire"])
    cx, cy = W - 28 - 16, 80
    d.ellipse((cx - 6, cy - 6, cx + 6, cy + 6), outline=P["blood"])
    d.line((cx - 9, cy, cx + 9, cy), fill=P["blood"])
    d.line((cx, cy - 9, cx, cy + 9), fill=P["blood"])
    txt(d, 44, 40, "WOUNDED", font(8, True), P["pale"], True)
    txt(d, 44, 49, "BADLY", font(8, True), P["pale"], True)
    txt(d, W - 44, 40, "YOUR", font(8, True), P["yellow"], True)
    txt(d, W - 44, 49, "NEMESIS", font(8, True), P["yellow"], True)
    foot(d, ["IN RANGE, YOUR SHOTS GO FOR HIM FIRST.", "HIT HIM AND THE SCORE IS SETTLED."])
    finish(im, "nemesis")


if __name__ == "__main__":
    scars()
    medals()
    share()
    nemesis()
