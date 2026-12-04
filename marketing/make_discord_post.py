"""Post „Discord“ (4. 12. 2026), 1080×1350 (mřížka 216×270 ×5). Spuštění: python marketing/make_discord_post.py"""
import os, sys, random
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font, up  # noqa: E402
HERE = os.path.dirname(__file__)
S = os.path.join(HERE, "..", "web", "public", "assets", "soldiers")
W, H = 216, 270
im = Image.new("RGB", (W, H), P["dark"]); d = ImageDraw.Draw(im); random.seed(7)
d.polygon([(0, 0), (W, 0), (0, H)], fill="#2a2f31"); d.polygon([(W, H), (W, 0), (0, H)], fill="#33351f")
for y in range(H):
    for x in range(W):
        if (x + y) % 2 == 0 and random.random() < 0.3: d.point((x, y), P["dark"] if (x * y) % 3 else "#3d3730")
for i in range(W): d.point((i, H - 1 - int(i * H / W)), "#d98f3f")
def text(x, y, s, f, fill, anchor="l"):
    w = d.textlength(s, font=f); x = x if anchor == "l" else (W - w) / 2
    d.text((x + 1, y + 1), s, font=f, fill=P["ink"]); d.text((x, y), s, font=f, fill=fill)
text(0, 12, "THE MESS HALL", font(8, True), P["gold"], "c")
text(0, 26, "IS OPEN", font(26, True), P["white"], "c")
text(0, 62, "Official Mud and Iron Discord", font(8), P["pale"], "c")
def paste(name, cx):
    s = Image.open(os.path.join(S, name)).convert("RGBA"); s = s.crop(s.getbbox()); s = s.resize((s.width * 3, s.height * 3), Image.NEAREST)
    im.paste(s, (cx - s.width // 2, 170 - s.height + 0), s)
paste("hegemony_south.png", 62); paste("concord_south.png", 154)
for x in range(0, W, 12):
    for r in range(2):
        xx = x + (r % 2) * 6; yy = 170 + r * 8
        d.rectangle([xx, yy, xx + 11, yy + 7], fill=P["ink"]); d.rectangle([xx + 1, yy + 1, xx + 10, yy + 6], fill=["#524a3f", "#6b6152", "#3d3730"][(xx // 12 + r) % 3])
lines = ["Stories, plans and rumours", "Pick your side, get your trench", "Raid reports and fan art", "Ask Command anything"]
for i, s in enumerate(lines): text(0, 196 + i * 11, s, font(8), P["white"], "c")
text(0, 240, "LINK IN BIO", font(10, True), P["gold"], "c")
text(0, 256, "THE WAR IS STILL PLAYED IN COMMENTS", font(8), P["pale"], "c")
out = os.path.join(HERE, "promo", "discord_post_1080x1350.jpg")
up(im, 5).save(out, quality=95); print(out)
