"""Varianty postu „Discord“ (13. 12. 2026), 1080×1350 (mřížka 216×270 ×5), jen návrhy. python marketing/make_discord_variants.py"""
import os, sys, random
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font, up  # noqa: E402
HERE = os.path.dirname(__file__)
S = os.path.join(HERE, "..", "web", "public", "assets", "soldiers")
W, H = 216, 270
BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
BLURPLE, BLURPLE_D, BLURPLE_L = (88, 101, 242), (62, 72, 190), (140, 150, 250)
LOGO = ["....#######....#######....", "..######################..", ".########################.", "##########################", "##########################",
        "######...########...######", "######...########...######", "######...########...######", "######...########...######", "#######.##########.#######",
        "##########################", ".########################.", "..######################..", "....####..........####...."]

class Canvas:
    def __init__(s):
        s.im = Image.new("RGB", (W, H), P["dark"]); s.d = ImageDraw.Draw(s.im)
    def text(s, y, t, f, fill, x=None):
        w = s.d.textlength(t, font=f); x = (W - w) / 2 if x is None else x
        s.d.text((x + 1, y + 1), t, font=f, fill=P["ink"]); s.d.text((x, y), t, font=f, fill=fill)
    def spr(s, name, cx, feet, scale=2):
        m = Image.open(os.path.join(S, name)).convert("RGBA"); m = m.crop(m.getbbox()); m = m.resize((m.width * scale, m.height * scale), Image.NEAREST)
        s.im.paste(m, (cx - m.width // 2, feet - m.height), m); return m
    def glow(s, cx, cy, r, col, a=0.45):
        for y in range(max(0, cy - r), min(H, cy + r)):
            for x in range(max(0, cx - r), min(W, cx + r)):
                dd = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 / r
                if dd < 1 and BAY[y % 4][x % 4] / 16 < (1 - dd) * a * 2:
                    s.im.putpixel((x, y), tuple(int(c * 0.55 + g * 0.45) for c, g in zip(s.im.getpixel((x, y)), col)))
    def logo(s, cx, y, K=2):
        lw = len(LOGO[0]); x0 = cx - lw * K // 2
        for r, row in enumerate(LOGO):
            for c, ch in enumerate(row):
                box = [x0 + c * K, y + r * K, x0 + c * K + K - 1, y + r * K + K - 1]
                if ch == "#": s.d.rectangle(box, fill=BLURPLE_L if r < 2 else BLURPLE_D if r > 10 else BLURPLE)
                elif 5 <= r <= 9 and (5 <= c <= 8 or 17 <= c <= 20): s.d.rectangle(box, fill=P["ink"])
        m = Image.new("1", (W, H), 0); md = ImageDraw.Draw(m)
        for r, row in enumerate(LOGO):
            for c, ch in enumerate(row):
                if ch == "#": md.rectangle([x0 + c * K, y + r * K, x0 + c * K + K - 1, y + r * K + K - 1], fill=1)
        px = m.load()
        for yy in range(H):
            for xx in range(W):
                if not px[xx, yy] and any(0 <= xx + a < W and 0 <= yy + b < H and px[xx + a, yy + b] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): s.im.putpixel((xx, yy), P["ink"])
    def table(s, cx, top, w=64):
        d = s.d; x0 = cx - w // 2
        d.rectangle([x0, top, x0 + w, top + 5], fill=P["bone"]); d.rectangle([x0, top, x0 + w, top], fill=P["pale"])
        d.rectangle([x0, top + 6, x0 + w, top + 8], fill=P["mud3"]); d.rectangle([x0, top + 9, x0 + w, top + 9], fill=P["ink"])
        for lx in (x0 + 3, x0 + w - 6): d.rectangle([lx, top + 10, lx + 2, top + 26], fill=P["mud2"]); d.rectangle([lx, top + 10, lx, top + 26], fill=P["mud3"])
        d.rectangle([x0, top + 6, x0, top + 9], fill=P["ink"]); d.rectangle([x0 + w, top + 6, x0 + w, top + 9], fill=P["ink"])
    def lantern(s, x, y):
        d = s.d; d.rectangle([x, y, x + 6, y + 9], fill=P["ink"]); d.rectangle([x + 1, y + 2, x + 5, y + 8], fill=P["yellow"]); d.rectangle([x + 2, y + 3, x + 4, y + 6], fill=P["white"]); d.rectangle([x + 1, y - 2, x + 5, y - 1], fill=P["steel"])
    def mug(s, x, y):
        d = s.d; d.rectangle([x, y, x + 4, y + 5], fill=P["ink"]); d.rectangle([x + 1, y + 1, x + 3, y + 4], fill=P["steel"]); d.rectangle([x + 5, y + 1, x + 6, y + 3], outline=P["ink"])
    def floor_planks(s, y0, tone0="mud1", tone1="mud0"):
        for y in range(y0, H):
            for x in range(W): s.im.putpixel((x, y), P[tone0] if ((y - y0) // 14 + x // 36) % 2 else P[tone1])
        for x in range(0, W, 36): s.d.line([(x, y0), (x, H)], fill=P["ink"])
        for y in range(y0, H, 14): s.d.line([(0, y), (W, y)], fill=P["ink"])
    def wall(s, y1):
        for y in range(y1):
            for x in range(W): s.im.putpixel((x, y), P["mud0"] if (y // 6) % 2 else P["dark"])
        for y in range(0, y1, 12):
            for x in range((y // 12 % 2) * 9, W, 18): s.d.rectangle([x, y, x + 17, y + 11], outline=P["ink"])
    def save(s, name):
        out = os.path.join(HERE, "promo", name); up(s.im, 5).save(out, quality=95); print(out)

# A: u stolu v krytu (schváleno 13. 12.: texty UPROSTŘED, ne u okrajů; víc dekorací, hezčí podlaha)
ART = os.path.join(HERE, "..", "art", "cine")
def prop(c, name, cx, feet, scale=2):
    m = Image.open(os.path.join(ART, name)).convert("RGBA"); m = m.crop(m.getbbox()); m = m.resize((m.width * scale, m.height * scale), Image.NEAREST)
    c.im.paste(m, (cx - m.width // 2, feet - m.height), m); return m
def plank_floor(c, y0):
    rnd = random.Random(3); tones = [P["mud1"], P["mud2"], P["mud0"]]
    row = 0
    for y in range(y0, H, 12):
        x = -rnd.randrange(30)
        while x < W:
            w = rnd.choice([34, 44, 52]); base = tones[rnd.randrange(3)]
            for yy in range(y, min(H, y + 12)):
                for xx in range(max(0, x), min(W, x + w)):
                    t = BAY[yy % 4][xx % 4] / 16
                    col = base
                    if (yy - y) in (1, 6) and (xx * 7 + yy) % 5 < 2: col = P["mud3"] if base != P["mud2"] else P["sand"]  # žilky dřeva
                    if (yy - y) == 11: col = P["ink"]
                    if xx == x: col = P["ink"]
                    c.im.putpixel((xx, yy), col)
            for nx in (x + 3, x + w - 4):
                if 0 <= nx < W and y + 8 < H: c.im.putpixel((nx, y + 3), P["ink"]); c.im.putpixel((nx, y + 8), P["ink"])
            if rnd.random() < 0.25 and x + 10 < W: kx = x + rnd.randrange(8, w - 8); c.d.ellipse([kx, y + 4, kx + 3, y + 6], fill=P["dark"])
            x += w
def vignette(c, y0=0):
    for y in range(y0, H):
        for x in range(W):
            e = max(abs(x - 108) / 108, abs(y - 150) / 150)
            if e > 0.8 and BAY[y % 4][x % 4] / 16 < (e - 0.8) * 2.4: c.im.putpixel((x, y), P["ink"] if (x + y) % 2 else P["dark"])
c = Canvas(); c.wall(132); plank_floor(c, 132)
for bx in (5, 205):  # dřevěné nosníky
    c.d.rectangle([bx, 0, bx + 5, 132], fill=P["mud2"]); c.d.rectangle([bx, 0, bx, 132], fill=P["ink"]); c.d.rectangle([bx + 5, 0, bx + 5, 132], fill=P["ink"]); c.d.rectangle([bx + 1, 0, bx + 1, 132], fill=P["mud3"])
c.d.rectangle([5, 0, 210, 6], fill=P["mud2"]); c.d.rectangle([5, 6, 210, 6], fill=P["ink"])
prop(c, "prop_shelf_heg.png", 34, 134, 2)
prop(c, "prop_wallmap.png", 180, 104, 2)
c.glow(108, 140, 64, P["gold"], 0.5)
prop(c, "prop_stove.png", 186, 160, 2)
prop(c, "prop_ammo_crates.png", 28, 214, 2); prop(c, "prop_stool.png", 186, 214, 2)
c.logo(108, 82, 2)
c.d.line([(96, 76), (96, 82)], fill=P["steel"]); c.d.line([(120, 76), (120, 82)], fill=P["steel"])
c.spr("hegemony@smoke_south_7.png", 80, 162, 2)
c.table(104, 152, 70); c.lantern(100, 144); c.mug(86, 147)
c.spr("concord@eat_north_3.png", 142, 196, 2)
vignette(c)
c.text(38, "ONE TABLE.", font(14, True), P["white"]); c.text(55, "TWO SIDES.", font(14, True), P["gold"])
c.text(206, "JOIN THE DISCORD", font(10, True), P["gold"]); c.text(222, "LINK IN BIO", font(8), P["white"])
c.save("discord_v_a.jpg")

# B: diagonála jako ikona serveru: Hegemonie vlevo nahoře, Concord vpravo dole, ikona uprostřed na čáře
c = Canvas(); d = c.d
d.polygon([(0, 0), (W, 0), (0, H)], fill="#2a2f31"); d.polygon([(W, H), (W, 0), (0, H)], fill="#33351f")
random.seed(5)
for y in range(H):
    for x in range(W):
        if (x + y) % 2 == 0 and random.random() < 0.25: d.point((x, y), P["dark"])
for i in range(W): d.point((i, H - 1 - int(i * H / W)), P["gold"])
c.text(10, "SAME WAR.", font(14, True), P["white"]); c.text(28, "ONE CHAT.", font(14, True), P["gold"])
c.spr("hegemony@smoke_south_7.png", 58, 150, 3)
c.spr("concord@eat_north_3.png", 160, 214, 3)
c.logo(108, 118, 3)
c.text(238, "JOIN THE DISCORD", font(10, True), P["gold"]) if False else None
c.text(246, "JOIN THE DISCORD  LINK IN BIO", font(8, True), P["white"])
c.save("discord_v_b.jpg")

# D: tmavý poster: velká ikona jako okno/obrazovka a dole dva vojáci zády k sobě na lavici u ohně
c = Canvas(); c.wall(150); c.floor_planks(150, "mud0", "dark")
c.glow(108, 190, 70, P["fire"], 0.5)
c.logo(108, 46, 3)
c.spr("hegemony@idle_south_0.png", 62, 196, 3)
c.spr("concord@smoke_north_7.png", 154, 200, 3)
d = c.d; d.rectangle([98, 190, 118, 196], fill=P["rust"]); d.rectangle([101, 184, 115, 190], fill=P["fire"]); d.rectangle([104, 178, 112, 184], fill=P["gold"]); d.rectangle([107, 172, 109, 178], fill=P["yellow"])
c.text(80, "THE FIRE IS WARM.", font(8, True), P["white"]); c.text(92, "THE ENEMY IS WELCOME.", font(8, True), P["gold"])
c.text(236, "JOIN THE DISCORD", font(10, True), P["gold"]); c.text(254, "LINK IN BIO", font(8), P["white"])
c.save("discord_v_d.jpg")
