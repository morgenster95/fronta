"""Patreon post: vůdci stran (maršál Vane a předseda Hale) a novinky ze světa v Gazette, 1920×1080. python marketing/make_patreon_leaders.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font, up  # noqa: E402
HERE = os.path.dirname(__file__)
W, H = 250, 150
im = Image.new("RGB", (W, H), P["dark"]); d = ImageDraw.Draw(im)
def text(x, y, s, f, fill):
    d.text((x + 1, y + 1), s, font=f, fill=P["ink"]); d.text((x, y), s, font=f, fill=fill)
text(8, 6, "NEW FOR PATRONS", font(8, True), P["gold"])
text(8, 18, "THE LEADERS", font(16, True), P["white"])
for i, fn in enumerate(["vane.png", "kerth_hale.png"]):
    p = Image.open(os.path.join(HERE, "..", "art", "leaders", "final", fn)).convert("RGBA")
    x = 8 + i * 52
    d.rectangle([x - 2, 40, x + 44 + 1, 40 + 62 + 1], fill=P["ink"], outline=P["mud"] if "mud" in P else P["pale"])
    im.paste(p, (x, 41), p)
text(8, 106, "MARSHAL", font(8, True), P["pale"]); text(8, 115, "VON", font(8, True), P["white"]); text(8, 124, "BRANDT", font(8, True), P["white"]); text(8, 134, "HEGEMONY", font(8), P["pale"])
text(60, 106, "CHAIRMAN", font(8, True), P["pale"]); text(60, 115, "HALE", font(8, True), P["white"]); text(60, 134, "CONCORD", font(8), P["gold"])
for i, s in enumerate(["The men who", "sign the orders", "", "News from the world", "in the Gazette"]):
    text(120, 44 + i * 10, s, font(8), P["white"] if i in (0, 1, 3, 4) else P["gold"])
for i, fn in enumerate(["hegemony_e.png", "concord_e.png"]):
    q = Image.open(os.path.join(HERE, "..", "docs", "mockups", "storm", fn)).convert("RGBA")
    im.paste(q, (120 + i * 32, 96), q)
text(120, 126, "STORM PLATOON", font(8, True), P["white"])
text(120, 135, "Earned in the night raids", font(8), P["pale"])

#, font(8, True), P["gold"])
big = up(im, 7)
canvas = Image.new("RGB", (1920, 1080), P["dark"])
canvas.paste(big, ((1920 - big.width) // 2, (1080 - big.height) // 2))
out = os.path.join(HERE, "promo", "patreon", "post_leaders_1920x1080.jpg")
canvas.save(out, quality=95); print(out)
