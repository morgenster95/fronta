# Post na IG: denní rozkazy na kartě vojáka (9. 12.). 216×270 ×5 = 1080×1350.
#   python marketing/make_orders_post.py  -> marketing/promo/post_orders.jpg
import math, os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font, up, text_c, sprite, W, H, K, ROOT  # noqa: E402

UI = os.path.join(ROOT, "web", "public", "assets", "ui")
im = Image.open(os.path.join(UI, "planks.png")).convert("RGBA").resize((W, H), Image.NEAREST)
im = Image.alpha_composite(im, Image.new("RGBA", (W, H), (20, 17, 13, 175)))
d = ImageDraw.Draw(im)
d.rectangle((2, 2, W - 3, H - 3), outline=P["mud2"])
text_c(d, W // 2, 12, "NEW: DAILY ORDERS", font(14, True), P["gold"])
text_c(d, W // 2, 32, "YOUR SOLDIER. YOUR CALL.", font(8), P["white"])

cx, cy = W // 2, 120
# dva vojáci uprostřed (obě strany), 2× jako hrdinové postu
for name, dx in (("hegemony_south.png", -19), ("concord_south.png", 19)):
    s = sprite(name)
    s = s.crop(s.getbbox())
    s2 = up(s, 2)
    im.alpha_composite(s2, (cx + dx - s2.width // 2, cy + 22 - s2.height))
# kruh rozkazů
items = [("aim", "AIM"), ("digin", "DIG IN"), ("help", "HELP"), ("mend", "MEND"), ("drill", "DRILL"), ("letter", "LETTER")]
R = 74
for i, (ic, lab) in enumerate(items):
    a = -math.pi / 2 + i * 2 * math.pi / len(items)
    x, y = int(cx + R * math.cos(a)), int(cy + R * math.sin(a) * 0.8)
    d.rectangle((x - 12, y - 12, x + 11, y + 11), fill=P["mud0"], outline=P["gold"] if ic != "letter" else P["pale"])
    im.alpha_composite(Image.open(os.path.join(UI, f"stance_{ic}.png")).convert("RGBA"), (x - 8, y - 8))
    text_c(d, x, y + 14, lab, font(8, True), P["white"])
lines = ["PICK ONE ON YOUR SOLDIER CARD.", "IT STAYS UNTIL YOU CHANGE IT.", "LETTER: SEND ONE EVERY DAY."]
for i, s in enumerate(lines):
    text_c(d, W // 2, 226 + i * 10, s, font(8), P["pale"])
text_c(d, W // 2, H - 16, "MUDANDIRON.APP", font(8, True), P["gold"])
out = os.path.join(ROOT, "marketing", "promo", "post_orders.jpg")
up(im, K).convert("RGB").save(out, quality=95, subsampling=0)
print(out)
