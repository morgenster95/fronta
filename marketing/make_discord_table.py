"""Post „Jeden stůl, dvě strany“ (13. 12. 2026): vojáci obou stran u stolu, nad ním ikona Discordu. 1080×1350 (mřížka 216×270 ×5).
Spuštění: python marketing/make_discord_table.py   (výstup marketing/promo/discord_table_1080x1350.jpg)"""
import os, sys, random
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font, up  # noqa: E402
HERE = os.path.dirname(__file__)
S = os.path.join(HERE, "..", "web", "public", "assets", "soldiers")
ART = os.path.join(HERE, "..", "art", "cine")
W, H = 216, 270
random.seed(11)
im = Image.new("RGB", (W, H), P["dark"]); d = ImageDraw.Draw(im)
BAY = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
# pozadí: tmavý kryt, nahoře kamenná zeď, dole prkna; přechody ditheringem
for y in range(H):
    for x in range(W):
        if y < 118: base = P["mud0"] if (y // 6) % 2 else P["dark"]
        else: base = P["mud1"] if ((y - 118) // 14 + x // 36) % 2 else P["mud0"]
        t = BAY[y % 4][x % 4] / 16
        if y < 118 and t < 0.12: base = P["mud1"]
        im.putpixel((x, y), base)
for x in range(0, W, 36):  # spáry prken
    d.line([(x, 118), (x, H)], fill=P["ink"])
for y in range(118, H, 14): d.line([(0, y), (W, y)], fill=P["ink"])
for y in range(0, 118, 12):
    for x in range((y // 12 % 2) * 9, W, 18): d.rectangle([x, y, x + 17, y + 11], outline=P["ink"])
d.line([(0, 118), (W, 118)], fill=P["ink"]); d.line([(0, 119), (W, 119)], fill=P["mud2"])
def text(x, y, s, f, fill, center=True):
    w = d.textlength(s, font=f); x = (W - w) / 2 if center else x
    d.text((x + 1, y + 1), s, font=f, fill=P["ink"]); d.text((x, y), s, font=f, fill=fill)
def spr(path, scale=3):
    s = Image.open(path).convert("RGBA"); s = s.crop(s.getbbox()); return s.resize((s.width * scale, s.height * scale), Image.NEAREST)
def glow(cx, cy, r, col, a=0.5):
    for y in range(max(0, cy - r), min(H, cy + r)):
        for x in range(max(0, cx - r), min(W, cx + r)):
            dd = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 / r
            if dd < 1 and BAY[y % 4][x % 4] / 16 < (1 - dd) * a * 2:
                im.putpixel((x, y), tuple(int(c * 0.55 + g * 0.45) for c, g in zip(im.getpixel((x, y)), col)))
# stůl a lucerna (světlo od lucerny, jeden zdroj)
TX, TY = 108, 168  # střed stolu (horní hrana TY)
glow(TX, TY - 16, 56, P["gold"], 0.4)
desk = Image.open(os.path.join(ART, "prop_desk_heg.png")).convert("RGBA"); desk = desk.crop(desk.getbbox()); desk = desk.resize((desk.width * 3, desk.height * 3), Image.NEAREST)
# Hegemonie: stojí za stolem (sever), čelem k divákovi, kouří (animace smoke_south, snímek s kouřem)
heg = spr(os.path.join(S, "hegemony@smoke_south_7.png"))
hx, hy = 66 - heg.width // 2, TY + 24 - heg.height  # chodidla za stolem
im.paste(heg, (hx, hy), heg)
im.paste(desk, (TX - desk.width // 2, TY), desk)
# Concord: sedí/stojí před stolem (jih), zády k divákovi, jí z plechovky (eat_north)
con = spr(os.path.join(S, "concord@eat_north_3.png"))
cx, cy = 156 - con.width // 2, TY + desk.height - con.height
im.paste(con, (cx, cy), con)
# ikona Discordu nad stolem (pixel-art Clyde, 5865F2 → nejbližší bílá/šedomodrá z palety, obrys inkoust)
LOGO = [
"....#######....#######....",
"..######################..",
".########################.",
"##########################",
"##########################",
"######...########...######",
"######...########...######",
"######...########...######",
"######...########...######",
"#######.##########.#######",
"##########################",
".########################.",
"..######################..",
"....####..........####....",
]
lw, lh = len(LOGO[0]), len(LOGO)
K = 2
LX, LY = TX - lw * K // 2, 70
for pass_ in (0, 1):
    for r, row in enumerate(LOGO):
        for c, ch in enumerate(row):
            if ch == "#":
                if pass_ == 0:
                    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)): d.point((LX + c * K + dx, LY + r * K + dy), fill=P["ink"]) if False else None
                else:
                    d.rectangle([LX + c * K, LY + r * K, LX + c * K + K - 1, LY + r * K + K - 1], fill=(88, 101, 242))
# obrys loga
mask = Image.new("1", (W, H), 0); md = ImageDraw.Draw(mask)
for r, row in enumerate(LOGO):
    for c, ch in enumerate(row):
        if ch == "#": md.rectangle([LX + c * K, LY + r * K, LX + c * K + K - 1, LY + r * K + K - 1], fill=1)
px = mask.load()
for y in range(H):
    for x in range(W):
        if px[x, y]: continue
        if any(0 <= x + a < W and 0 <= y + b < H and px[x + a, y + b] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): im.putpixel((x, y), P["ink"])
for r, row in enumerate(LOGO):
    for c, ch in enumerate(row):
        if ch == '.' and 5 <= r <= 9 and 5 <= c <= 20 and (c < 9 or c > 16): d.rectangle([LX + c * K, LY + r * K, LX + c * K + K - 1, LY + r * K + K - 1], fill=P['ink'])
# text
text(0, 8, "ONE TABLE.", font(14, True), P["white"])
text(0, 26, "TWO SIDES.", font(14, True), P["gold"])
text(0, 48, "Smoke, chat, argue. The war can wait.", font(8), P["pale"])
text(0, 240, "JOIN THE DISCORD", font(10, True), P["gold"])
text(0, 256, "LINK IN BIO", font(8), P["white"])
out = os.path.join(HERE, "promo", "discord_table_1080x1350.jpg")
up(im, 5).save(out, quality=95); print(out)
