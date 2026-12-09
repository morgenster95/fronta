# Post na IG: denní rozkazy na kartě vojáka (9. 12.). 216×270 ×5 = 1080×1350.
#   python marketing/make_orders_post.py  -> marketing/promo/post_orders.jpg
import math, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font, up, text_c, sprite, W, H, K, ROOT  # noqa: E402

UI = os.path.join(ROOT, "web", "public", "assets", "ui")
OY = 12  # celý blok obsahu svisle na střed (nahoře i dole stejné okraje)
B4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
im = Image.open(os.path.join(UI, "planks.png")).convert("RGBA").resize((W, H), Image.NEAREST)
im = Image.alpha_composite(im, Image.new("RGBA", (W, H), (16, 13, 10, 190)))
px = im.load()


def glow(cx, cy, rx, ry, col, steps=(0.18, 0.36, 0.55)):
    """Teplá záře po pixelech: 3 stupně míchání s barvou, přechody ditherem (Bayer 4×4)."""
    for y in range(max(0, cy - ry), min(H, cy + ry)):
        for x in range(max(0, cx - rx), min(W, cx + rx)):
            t = 1 - math.hypot((x - cx) / rx, (y - cy) / ry)
            if t <= 0:
                continue
            lv = t * len(steps) + B4[y % 4][x % 4] / 16 - 0.5
            i = min(len(steps) - 1, int(lv))
            if lv < 0:
                continue
            a = steps[i]
            r, g, b, _ = px[x, y]
            px[x, y] = (int(r + (col[0] - r) * a), int(g + (col[1] - g) * a), int(b + (col[2] - b) * a), 255)


cx, cy = W // 2, 118 + OY
glow(cx, cy - 10, 56, 62, P["fire"])           # lucerna za vojáky
glow(cx, cy - 10, 28, 34, P["gold"], (0.12, 0.25))
d = ImageDraw.Draw(im)
d.rectangle((2, 2, W - 3, H - 3), outline=P["mud2"])
glow(W // 2, 20 + OY, 90, 12, P["gold"], (0.08, 0.16))
d = ImageDraw.Draw(im)
text_c(d, W // 2, 12 + OY, "NEW: DAILY ORDERS", font(14, True), P["gold"])
text_c(d, W // 2, 31 + OY, "YOUR SOLDIER. YOUR CALL.", font(8), P["white"])

# stín pod vojáky a vojáci (2×)
d.ellipse((cx - 48, cy + 18, cx + 48, cy + 26), fill=P["ink"])
for name, dx in (("hegemony_south.png", -26), ("concord_south.png", 26)):
    s = sprite(name)
    s = s.crop(s.getbbox())
    s2 = up(s, 3)
    im.alpha_composite(s2, (cx + dx - s2.width // 2, cy + 22 - s2.height))

items = [("aim", "AIM"), ("digin", "DIG IN"), ("help", "HELP"), ("mend", "MEND"), ("drill", "DRILL"), ("letter", "LETTER")]
# dva sloupce po třech vedle vojáků (spodek zůstane volný pro text výš)
pos = [(36, 58 + OY + i * 42) for i in range(3)] + [(W - 37, 58 + OY + i * 42) for i in range(3)]
for (x, y), (ic, _) in zip(pos, items):
    glow(x, y, 20, 20, P["gold"] if ic != "letter" else P["pale"], (0.10, 0.22, 0.34))
d = ImageDraw.Draw(im)
for (x, y), (ic, lab) in zip(pos, items):
    edge = P["gold"] if ic != "letter" else P["pale"]
    d.rectangle((x - 13, y - 13, x + 12, y + 12), fill=P["ink"])
    d.rectangle((x - 12, y - 12, x + 11, y + 11), fill=P["mud0"], outline=edge)
    d.line((x - 11, y - 11, x + 10, y - 11), fill=P["mud2"])  # světlo shora uvnitř rámu
    for cxp, cyp in ((x - 12, y - 12), (x + 11, y - 12), (x - 12, y + 11), (x + 11, y + 11)):
        d.point((cxp, cyp), fill=P["white"])  # nýty v rozích
    im.alpha_composite(Image.open(os.path.join(UI, f"stance_{ic}.png")).convert("RGBA"), (x - 8, y - 8))
    text_c(d, x, y + 15, lab, font(8, True), P["white"])

lines = ["PICK ONE ON YOUR SOLDIER CARD.", "IT STAYS UNTIL YOU CHANGE IT.", "LETTER: SEND ONE EVERY DAY."]
for i, s in enumerate(lines):
    text_c(d, W // 2, 183 + OY + i * 11, s, font(8), P["pale"])
glow(W // 2, 223 + OY, 50, 8, P["gold"], (0.1, 0.2))
d = ImageDraw.Draw(im)
text_c(d, W // 2, 219 + OY, "MUDANDIRON.APP", font(8, True), P["gold"])
out = os.path.join(ROOT, "marketing", "promo", "post_orders.jpg")
up(im, K).convert("RGB").save(out, quality=95, subsampling=0)
print(out)
