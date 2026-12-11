"""Post „GAS ALERT“ pro jednostranný plyn (11. 12., uživatel): jeden post, dva rozkazy.
Hegemonie (oblak jde na ni) komentuje MASK, Concord (vítr je jeho) komentuje VALVE = ženisté u válců, širší oblak.
Nahoře snímek ze hry (zákop Hegemonie v plynu, ?gas=1, zoom 5 = 1 px hry na 1 px mřížky), uprostřed naše plynová maska
(art/cine/gas_mask_portrait.png, 1:1 v mřížce), po stranách dva sloupce.
Použití: python marketing/make_gas2.py <snímek 1080×700 ze hry> → marketing/promo/gas_2.jpg
"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_posts import P, W, H, K, canvas, font, text_c, up, frame, HEG, CON  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROMO = os.path.join(ROOT, "marketing", "promo")
SHOT_H = 98          # výška snímku v mřížce
TOP = 31              # pruh s titulkem


def col(d, cx, y, side, colr, lines, word, small):
    f8, fb, f16 = font(8), font(8, True), font(16, True)
    text_c(d, cx, y, side, fb, colr)
    yy = y + 14
    for s in lines:
        text_c(d, cx, yy, s, f8, P["pale"])
        yy += 10
    text_c(d, cx, yy + 4, "COMMENT", f8, P["bone"])
    text_c(d, cx, yy + 15, word, f16, P["white"])
    yy += 38
    for s in small:
        text_c(d, cx, yy, s, f8, P["gold"])
        yy += 10


def make(shot_path):
    im = canvas()
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, W, TOP), fill=P["ink"])
    text_c(d, W // 2, 3, "GAS ALERT", font(16, True), P["yellow"])
    text_c(d, W // 2, 20, "THE WIND TURNED NORTH", font(8), P["pale"])
    # spodní část: panel
    y0 = TOP + SHOT_H
    d.rectangle((0, y0, W, H), fill=P["dark"])
    d.line((0, y0, W, y0), fill=P["yellow"])
    text_c(d, W // 2, y0 + 5, "ONE POST. TWO ORDERS.", font(8, True), P["yellow"])
    mx, my = (W - 64) // 2, y0 + 18
    d.rectangle((mx - 2, my - 2, mx + 65, my + 89), fill=P["ink"], outline=P["mud3"])
    col(d, 39, y0 + 20, "HEGEMONY", HEG, ["GAS COMES", "YOUR WAY"], "MASK", ["MASK ON =", "YOU LIVE"])
    col(d, W - 39, y0 + 20, "CONCORD", CON, ["THE WIND", "IS YOURS"], "VALVE", ["EACH VALVE", "WIDENS IT"])
    text_c(d, W // 2, H - 27, "THE CLOUD MOVES IN THE NEXT", font(8), P["pale"])
    text_c(d, W // 2, H - 17, "GAZETTE, 1 PM UTC", font(8), P["pale"])
    frame(im)
    big = up(im, K)
    shot = Image.open(shot_path).convert("RGBA").crop((0, 60, W * K, 60 + SHOT_H * K))
    big.alpha_composite(shot, (0, TOP * K))
    mask = up(Image.open(os.path.join(ROOT, "art", "cine", "gas_mask_portrait.png")).convert("RGBA"), K)
    big.alpha_composite(mask, (mx * K, my * K))
    dd = ImageDraw.Draw(big)  # rám přes snímek
    dd.rectangle((2 * K, 2 * K, W * K - 3 * K - 1, H * K - 3 * K - 1), outline=P["mud2"], width=K)
    out = os.path.join(PROMO, "gas_2.jpg")
    big.convert("RGB").save(out, quality=95, subsampling=0)
    print(out)


if __name__ == "__main__":
    make(sys.argv[1])
