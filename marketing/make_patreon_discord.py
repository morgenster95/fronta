"""Patreon thumbnail Discord (4. 12. 2026), 1920×1080 (mřížka 240×135 ×8). Spuštění: python marketing/make_patreon_discord.py"""
import os, sys, random
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font, up  # noqa: E402
HERE = os.path.dirname(__file__); S = os.path.join(HERE, "..", "web", "public", "assets", "soldiers")
W, H = 240, 135
im = Image.new("RGB", (W, H), P["dark"]); d = ImageDraw.Draw(im); random.seed(9)
d.polygon([(0, 0), (W, 0), (0, H)], fill="#2a2f31"); d.polygon([(W, H), (W, 0), (0, H)], fill="#33351f")
for y in range(H):
    for x in range(W):
        if (x + y) % 2 == 0 and random.random() < 0.3: d.point((x, y), P["dark"] if (x * y) % 3 else "#3d3730")
def text(x, y, s, f, fill):
    d.text((x + 1, y + 1), s, font=f, fill=P["ink"]); d.text((x, y), s, font=f, fill=fill)
text(110, 14, "NEW", font(8, True), P["gold"]); text(110, 26, "THE MESS HALL", font(16, True), P["white"])
text(110, 48, "OFFICIAL DISCORD", font(10, True), P["pale"])
for i, s in enumerate(["Stories and plans", "Raid reports, fan art", "Both sides, own trenches", "Behind the scenes soon"]): text(110, 68 + i * 11, s, font(8), P["white"])
text(110, 118, "MUD AND IRON", font(8, True), P["gold"])
def paste(name, cx):
    s = Image.open(os.path.join(S, name)).convert("RGBA"); s = s.crop(s.getbbox()); s = s.resize((s.width * 3, s.height * 3), Image.NEAREST)
    im.paste(s, (cx - s.width // 2, 120 - s.height), s)
paste("hegemony_south.png", 30); paste("concord_south.png", 84)
for x in range(0, 110, 12):
    for r in range(2):
        xx = x + (r % 2) * 6; yy = 120 + r * 8
        if yy < H: d.rectangle([xx, yy, xx + 11, min(H - 1, yy + 7)], fill=P["ink"]); d.rectangle([xx + 1, yy + 1, xx + 10, min(H - 1, yy + 6)], fill=["#524a3f", "#6b6152", "#3d3730"][(xx // 12 + r) % 3])
out = os.path.join(HERE, "promo", "patreon", "post_discord_1920x1080.jpg")
up(im, 8).save(out, quality=95); print(out)
