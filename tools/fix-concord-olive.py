"""Sada příměří Concordu (22. 12.): PixelLab dal šedou uniformu, tohle ji převede na olivové odstíny schváleného spritu concord_south.png.
Spouští se JEDNOU na nově importované snímky: python tools/fix-concord-olive.py <animace> […] (druhé spuštění by barvy posunulo znovu, proto kontrola)."""
import glob, sys
from PIL import Image
D = 'web/public/assets/soldiers/'
h = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))
M = {h(a): h(b) for a, b in {'524a3f': '5e5437', '6b6152': '82714d', '3d3730': '4d442f', '2b2722': '383225', '5e5437': '9c8962', '4d442f': '6d6040'}.items()}
for a in sys.argv[1:]:
    for f in sorted(glob.glob(f'{D}concord@{a}_*.png')):
        im = Image.open(f).convert('RGBA'); px = im.load()
        P = [(x, y) for y in range(im.height) for x in range(im.width) if px[x, y][3]]
        if not any(px[q][:3] == h('524a3f') for q in P): print('už převedeno:', f); continue
        for q in P: px[q] = M.get(px[q][:3], px[q][:3]) + (255,)
        im.save(f)
