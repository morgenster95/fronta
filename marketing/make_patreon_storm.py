"""Patreon „sneak peek“: nášivka Storm Platoon pro obě strany (návrh), 1920×1080. Spuštění: python marketing/make_patreon_storm.py"""
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font, up  # noqa: E402
HERE = os.path.dirname(__file__)
W, H = 250, 150
im = Image.new("RGB", (W, H), P["dark"])
from PIL import ImageDraw
d = ImageDraw.Draw(im)
def text(x, y, s, f, fill):
    d.text((x + 1, y + 1), s, font=f, fill=P["ink"]); d.text((x, y), s, font=f, fill=fill)
text(10, 8, "SNEAK PEEK", font(8, True), P["gold"])
text(10, 20, "STORM PLATOON", font(16, True), P["white"])
text(10, 42, "Three night raids. One badge.", font(8), P["pale"])
hp = Image.open(os.path.join(HERE, "..", "docs", "mockups", "storm_patch_hegemony.png")).convert("RGBA")
cp = Image.open(os.path.join(HERE, "..", "docs", "mockups", "storm_patch_concord.png")).convert("RGBA")
hp = hp.resize((48, 56), Image.NEAREST); cp = cp.resize((48, 56), Image.NEAREST)
im.paste(hp, (14, 60), hp); im.paste(cp, (76, 60), cp)
text(10, 120, "HEGEMONY", font(8, True), P["pale"]); text(76, 120, "CONCORD", font(8, True), P["pale"])
for i, s in enumerate(["Grenades, bayonets", "Shock raids", "Earned, not given", "One man at a time"]):
    text(136, 66 + i * 12, s, font(8), P["white"])
text(10, 138, "MUD AND IRON", font(8, True), P["gold"])
big = up(im, 7)
canvas = Image.new("RGB", (1920, 1080), P["dark"])
canvas.paste(big, ((1920 - big.width) // 2, (1080 - big.height) // 2))
out = os.path.join(HERE, "promo", "patreon", "post_storm_1920x1080.jpg")
canvas.save(out, quality=95)
print(out)
