"""Pás snímků rekvizity z animace PixelLabu (10. 12. 2026): art/anim/<název>/frame_NN.png → web/public/assets/props/<název>.png
(snímky vedle sebe, stejná velikost, barvy převedené na paletu Trench-24, průhlednost jen 0/255).
  python tools/prop-anim.py <název> [<název> …] [--dust]   --dust: světlé jiskry (záblesk) přebarvit na prach (animace jízdy)
Hlásí snímky, které sahají na okraj plátna (pravidlo: animace nesmí nic useknout)."""
import glob, os, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAL = ['0e0d0c', '1c1a17', '2b2722', '3d3730', '524a3f', '6b6152', '857a68', 'a39782', 'c4b8a0', 'e3d9c3', '3a3b2c', '545639', '6f7148', '8c8a5c',
       '4a4f52', '666d70', '8a9295', '2a3138', '5c2a22', '7e3b2a', 'a85a36', '9fa640', 'c9c26a', 'd98f3f', 'fff6dc']  # + světlo záblesku
PAL = [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in PAL]


def near(c):
    return min(PAL, key=lambda p: (p[0] - c[0]) ** 2 * 3 + (p[1] - c[1]) ** 2 * 4 + (p[2] - c[2]) ** 2 * 2)


DUST = '--dust' in sys.argv
for name in [a for a in sys.argv[1:] if not a.startswith('--')]:
    fs = sorted(glob.glob(os.path.join(ROOT, 'art', 'anim', name, 'frame_*.png')))
    ims = [Image.open(f).convert('RGBA') for f in fs]
    w, h = ims[0].size
    strip = Image.new('RGBA', (w * len(ims), h), (0, 0, 0, 0))
    cache = {}
    for i, im in enumerate(ims):
        px = im.load()
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if a < 128:
                    px[x, y] = (0, 0, 0, 0)
                    continue
                k = (r, g, b)
                if k not in cache: cache[k] = near(k)
                c = cache[k]
                if DUST and c in (PAL[-1], PAL[9], PAL[23], PAL[22]): c = PAL[7]  # bílá, krémová, oranžová, žlutá → prach
                px[x, y] = c + (255,)
        bb = im.getbbox()
        if bb and (bb[0] == 0 or bb[1] == 0 or bb[2] == w or bb[3] == h): print(f'  {name} snímek {i}: sahá na okraj {bb}')
        strip.alpha_composite(im, (i * w, 0))
    out = os.path.join(ROOT, 'web', 'public', 'assets', 'props', f'{name}.png')
    strip.save(out)
    print(name, len(ims), 'snímků', f'{w}×{h}', '→', os.path.relpath(out, ROOT))
