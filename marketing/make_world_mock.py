"""Náhledy rubriky News from the world: Gazette (krátká verze) a Patreon (dlouhá). python marketing/make_world_mock.py"""
import os, sys, textwrap
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font, up  # noqa: E402
HERE = os.path.dirname(__file__); ROOT = os.path.join(HERE, "..")
W, H = 480, 270
def tx(d, x, y, s, f, c): d.text((x + 1, y + 1), s, font=f, fill=P["ink"]); d.text((x, y), s, font=f, fill=c)
def para(d, x, y, s, f, c, cols, step=10):
    for ln in textwrap.wrap(s, cols):
        tx(d, x, y, ln, f, c); y += step
    return y
def port(im, fn, x, y):
    p = Image.open(os.path.join(ROOT, "art/leaders/final/" + fn)).convert("RGBA")
    d = ImageDraw.Draw(im); d.rectangle([x - 2, y - 2, x + 45, y + 63], fill=P["ink"], outline=P["pale"]); im.paste(p, (x, y), p)
def save(im, name):
    big = up(im, 4); big.save(os.path.join(ROOT, "docs/mockups", name)); print(name)
f8, f8b = font(8), font(8, True)
# Gazette
im = Image.new("RGB", (W, H), P["dark"]); d = ImageDraw.Draw(im)
d.rectangle([0, 0, W, 14], fill=P["gold"]); tx(d, 8, 3, "TRENCH GAZETTE   DAY 21", f8b, P["ink"])
tx(d, 8, 22, "Casualties of the day", f8b, P["white"]); tx(d, 8, 33, "12 fell. 31 wounded. The aid posts held.", f8, P["pale"])
d.line([8, 50, W - 8, 50], fill=P["pale"])
tx(d, 8, 58, "NEWS FROM THE WORLD", f8b, P["gold"])
port(im, "vane.png", 10, 74)
tx(d, 64, 74, "The marshal took the ridge", f8b, P["white"])
y = para(d, 64, 85, "Marshal von Brandt received the news of Hill 304 standing up. Then he sat down. That is how the staff knew he was pleased.", f8, P["pale"], 62)
tx(d, 64, y + 2, "Nobody asked the soldiers. Nobody ever does.", f8, P["gold"])
tx(d, 64, 138, "Tomas Wray, from the Hegemony capital", f8, P["pale"])
tx(d, 8, 160, "Hospitals and aid posts", f8b, P["white"]); tx(d, 8, 171, "Both hospitals held. The medics worked through the night.", f8, P["pale"])
save(im, "world_news_gazette.png")
# Patreon
im = Image.new("RGB", (W, H), P["dark"]); d = ImageDraw.Draw(im)
tx(d, 10, 8, "PATRON DISPATCH", f8b, P["gold"]); tx(d, 10, 20, "The ridge and the pin", font(16, True), P["white"])
port(im, "vane.png", 12, 54)
tx(d, 66, 54, "From the Hegemony capital, by train.", f8, P["gold"])
y = para(d, 66, 65, "Marshal von Brandt received the news of Hill 304 standing up. Then he sat down. That is how the staff knew he was pleased.", f8, P["white"], 66)
y = para(d, 66, y + 4, "Our correspondent was in the room. The marshal marked the hill with a small black pin, then asked for another. There was no other pin. A major was sent to find one. He has not returned.", f8, P["pale"], 66)
y = para(d, 66, y + 4, "In the Concord capital the news came at lunch. President Hale put down his spoon. \"We will need a longer speech.\"", f8, P["pale"], 66)
tx(d, 66, y + 6, "Nobody asked the soldiers. Nobody ever does.", f8, P["gold"])
tx(d, 66, y + 20, "Tomas Wray", f8b, P["white"])
save(im, "world_news_patron.png")
