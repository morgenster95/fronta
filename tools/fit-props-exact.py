"""Rekvizity z přesných archů PixelLabu (art/cine/exact/prop_*.png) zmenšené na skutečnou velikost (1 px = 5,8 cm) BEZ rozmazání:
pro každý cílový pixel se vezme nejčastější barva ze zdrojových pixelů, které pokrývá (režim „mode“), nepřehlédne se obrys; poměr stran zůstává jak je nakreslený.
Klíčový rozměr (w/h) je ten, který musí sedět ke skutečnému předmětu. Výstup art/cine/prop_<název>.png (přepíše starší rozmazané verze)."""
import os, sys
from collections import Counter
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# název: (strana, cílová velikost v px)
KEY = {'desk_heg': ('w', 29), 'desk_con': ('w', 29), 'wallmap': ('w', 19), 'stove': ('h', 24), 'flag_heg': ('h', 41), 'flag_con': ('h', 41), 'shelf_heg': ('h', 34), 'shelf_con': ('h', 34),  # shelf_con se kreslí v kódu (marketing/props_mock.py), ne z PixelLabu
       'oillamp': ('h', 8), 'portrait_gen': ('h', 12), 'armchair_heg': ('w', 15), 'armchair_con': ('w', 15), 'globe': ('h', 17), 'ballotbox': ('w', 9), 'fern': ('h', 17), 'desklamp': ('h', 8)}
# stoly: dolní řady (nohy) se ořežou, ať stůl nevychází 1,45 m vysoký (skutečně ~0,75–1,0 m vč. desky při pohledu shora)
CROP = {'desk_heg': 5, 'desk_con': 8}
def down(im, tw, th):
    sw, sh = im.size; out = Image.new('RGBA', (tw, th), (0, 0, 0, 0)); po = out.load(); ps = im.load()
    for y in range(th):
        for x in range(tw):
            x0, x1 = x * sw / tw, (x + 1) * sw / tw; y0, y1 = y * sh / th, (y + 1) * sh / th
            c = Counter(); op = 0; n = 0
            for sy in range(int(y0), min(sh, int(y1 + 0.999))):
                for sx in range(int(x0), min(sw, int(x1 + 0.999))):
                    p = ps[sx, sy]; n += 1
                    if p[3] > 128: c[p[:3]] += 1; op += 1
            if n and op * 2 >= n:
                # tmavý obrys má přednost, když ho je aspoň třetina krycích pixelů (drží siluetu)
                dark = [k for k in c if sum(k) < 90]
                dk = sum(c[k] for k in dark)
                col = max(dark, key=lambda k: c[k]) if dark and dk * 3 >= op else c.most_common(1)[0][0]
                po[x, y] = col + (255,)
    return out
if __name__ == '__main__':
    for n, (side, size) in KEY.items():
        if n == 'shelf_con': continue
        im = Image.open(os.path.join(ROOT, 'art', 'cine', 'exact', f'prop_{n}.png')).convert('RGBA')
        if n in CROP: im = im.crop((0, 0, im.width, im.height - CROP[n]))
        k = size / (im.width if side == 'w' else im.height)
        tw, th = max(1, round(im.width * k)), max(1, round(im.height * k))
        out = down(im, tw, th) if k < 0.97 else im
        out = out.crop(out.getbbox()); out.save(os.path.join(ROOT, 'art', 'cine', f'prop_{n}.png')); print(n, im.size, '->', out.size)
