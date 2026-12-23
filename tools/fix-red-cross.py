"""Odstřelovač a spojka Concordu nejsou zdravotníci: červený kříž na pásce a brašně → odstíny uniformy (23. 12. 2026).
Jednorázové, ale bezpečné pustit znovu (podruhé nic nenajde)."""
import glob, os
from PIL import Image
S = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "web", "public", "assets", "soldiers")
H = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
MID, LIGHT = H("5e5437"), H("82714d")
n = 0
for p in sorted(glob.glob(f"{S}/concord_sniper*.png") + glob.glob(f"{S}/concord_runner*.png")):
    im = Image.open(p).convert("RGBA"); px = im.load(); bb = im.getbbox()
    name = os.path.basename(p); side = "fire-side" in name or "east" in name or "walk_west" in name  # tam je u ruky hledí pušky, šedou nesahat
    rows = [(x, y) for y in range(bb[1] + 11, bb[1] + 24) for x in range(im.width) if 0 <= y < im.height and px[x, y][3]]
    red = {(x, y) for x, y in rows if px[x, y][0] > 140 and px[x, y][1] < 70}
    white = {(x, y) for x, y in rows if min(px[x, y][:3]) > 165 or (not side and min(px[x, y][:3]) > 95 and max(px[x, y][:3]) - min(px[x, y][:3]) < 30
             and any(abs(x - a) <= 1 and abs(y - b) <= 1 for a, b in red))}
    for x, y in red: px[x, y] = MID + (255,)
    for x, y in white: px[x, y] = LIGHT + (255,)
    if red or white: im.save(p); n += 1
print("opraveno", n)
# zbytky: červené a hnědé tečky na pásce a brašně (převedené paletou ve snímcích chůze), podle polohy vůči tělu
DARK = H("50462e")
REM = {H(x) for x in ("842a1b", "752216", "7e3b2a", "935a3f")}
BAG = {H(x) for x in ("c4b8a0", "a85a36", "935a3f", "8d573f", "5e5437")}
for p in glob.glob(f"{S}/concord_sniper_south.png") + glob.glob(f"{S}/concord_sniper@walk_south_*.png") + glob.glob(f"{S}/concord_runner_south*.png"):
    im = Image.open(p).convert("RGBA"); px = im.load(); bb = im.getbbox(); ch = False
    for y in range(bb[1] + 11, bb[1] + 21):
        for x in range(bb[2] - 6, bb[2]):
            r = y - bb[1]
            if px[x, y][3] and px[x, y][:3] in REM and r <= 14: px[x, y] = DARK + (255,); ch = True
        if "sniper" in p:
            for x in (bb[0] + 11, bb[0] + 12):
                if bb[1] + 17 <= y <= bb[1] + 19 and px[x, y][:3] in BAG: px[x, y] = LIGHT + (255,); ch = True
    if ch: im.save(p)
