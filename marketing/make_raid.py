"""Statický post „Night raid“ (1080×1350): SKUTEČNÝ snímek hry (Concord: val z pytlů na severu, vojáci za ním; před valem se plazí raideři v zemi nikoho)
v nočním tónu + světlice; dole text. Snímek: tools/shoot-game.mjs (varianta wire pro Concord, zoom 3, 360×335) -> marketing/art/raid_shot.png
python marketing/make_raid.py -> marketing/promo/raid_1.jpg
"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_posts import P, canvas, font, text_c, up  # noqa: E402
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOT = os.path.join(ROOT, "marketing", "art", "raid_shot.png")


def make():
    a = np.asarray(Image.open(SHOT).convert("RGB"))[:333].astype(np.float32) / 255      # 360x335 (zoom 3): tón a světlo na hrubém rastru, ať zůstane pixelart
    h, w = a.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    lum = a.mean(-1, keepdims=True)
    a = a * np.array([0.52, 0.58, 0.80])                                       # noc
    fl = np.clip(1 - np.hypot((xx - w * 0.7) / (w * 0.9), (yy + 60) / (h * 0.9)), 0, 1) ** 1.4   # teplé světlo světlice shora
    a = a + fl[..., None] * np.array([0.36, 0.22, 0.07]) * (0.5 + lum)
    vig = np.clip(1 - 0.5 * (np.hypot((xx - w / 2) / (w * .75), (yy - h / 2) / (h * .75))) ** 2, 0.35, 1)
    a = np.clip(a * vig[..., None], 0, 1)
    shot = Image.fromarray((a * 255).astype(np.uint8)).resize((1080, 999), Image.NEAREST)
    im = Image.new("RGB", (1080, 1350), P["ink"]); im.paste(shot, (0, 0))
    g = canvas().crop((0, 0, 216, 70)); d = ImageDraw.Draw(g); g.paste(P["ink"], (0, 0, 216, 70))
    d.line((0, 0, 216, 0), fill=P["rust"])
    text_c(d, 108, 4, "NIGHT RAID", font(18, True), P["white"])
    text_c(d, 108, 24, "NO ORDERS. ONLY VOLUNTEERS.", font(8, True), P["gold"])
    text_c(d, 108, 36, "COMMENT RAID. BOTH SIDES CAN GO.", font(8), P["pale"])
    text_c(d, 108, 47, "SHOVELS, KNIVES, THE DARK.", font(8), P["pale"])
    text_c(d, 108, 58, "RESULTS IN THE GAZETTE, 13:00 UTC", font(7), P["steel"])
    im.paste(up(g.convert("RGB"), 5), (0, 1000))
    dd = ImageDraw.Draw(im); dd.rectangle((10, 10, 1069, 1339), outline=P["mud2"], width=3)
    out_p = os.path.join(ROOT, "marketing", "promo", "raid_1.jpg")
    im.save(out_p, quality=95, subsampling=0); print(out_p)


if __name__ == "__main__":
    make()
