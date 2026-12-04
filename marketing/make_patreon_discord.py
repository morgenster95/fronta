"""Patreon thumbnail Discord (4. 12. 2026), 1920×1080 (mřížka 240×135 ×8). Spuštění: python marketing/make_patreon_discord.py"""
import os, sys, random
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font, up  # noqa: E402
HERE = os.path.dirname(__file__); S = os.path.join(HERE, "..", "web", "public", "assets", "soldiers")
W, H = 250, 150
im = Image.new("RGB", (W, H), P["dark"]); d = ImageDraw.Draw(im); random.seed(9)
# levý panel 125×150 jako u ostatních Patreon náhledů
d.rectangle([0, 0, 124, H], fill="#2a2f31"); d.polygon([(124, H), (124, 40), (0, H)], fill="#33351f")
for y in range(H):
    for x in range(125):
        if (x + y) % 2 == 0 and random.random() < 0.3: d.point((x, y), P["dark"] if (x * y) % 3 else "#3d3730")
def paste(name, cx):
    s = Image.open(os.path.join(S, name)).convert("RGBA"); s = s.crop(s.getbbox()); s = s.resize((s.width * 3, s.height * 3), Image.NEAREST)
    im.paste(s, (cx - s.width // 2, 128 - s.height), s)
paste("hegemony_south.png", 34); paste("concord_south.png", 90)
for x in range(0, 125, 12):
    for r in range(2):
        xx = x + (r % 2) * 6 - 6; yy = 128 + r * 8
        if yy < H:
            x0 = max(0, xx); x1 = min(124, xx + 11)
            if x1 > x0: d.rectangle([x0, yy, x1, min(H - 1, yy + 7)], fill=P["ink"]); d.rectangle([x0, yy + 1, x1, min(H - 1, yy + 6)], fill=["#524a3f", "#6b6152", "#3d3730"][(xx // 12 + r) % 3])
d.line((125, 0, 125, H), fill=P["gold"])
def text(x, y, s, f, fill):
    d.text((x + 1, y + 1), s, font=f, fill=P["ink"]); d.text((x, y), s, font=f, fill=fill)
X = 133
text(X, 12, "NEW", font(8, True), P["gold"])
text(X, 24, "THE MESS", font(16, True), P["white"]); text(X, 42, "HALL", font(16, True), P["white"])
text(X, 66, "OFFICIAL DISCORD", font(8, True), P["pale"])
for i, t in enumerate(["STORIES AND PLANS", "RAID REPORTS", "FAN ART", "OWN TRENCHES"]): text(X, 82 + i * 10, t, font(8), P["white"])
text(X, 130, "MUD AND IRON", font(8, True), P["gold"])
big = up(im, 7); canvas = Image.new("RGB", (1920, 1080), P["dark"]); canvas.paste(big, ((1920 - big.width) // 2, (1080 - big.height) // 2))
out = os.path.join(HERE, "promo", "patreon", "post_discord_1920x1080.jpg")
canvas.save(out, quality=95); print(out)
