"""Atlas hrobů a hřbitovních rekvizit (12. 12.): jeden obrázek místo ~30 souborů, aby je Pixi vykreslil v jedné dávce.
Výstup web/public/assets/graves/atlas.png + atlas.json ({název: [x, y, w, h]}). Spustit po změně hrobů: python tools/make-grave-atlas.py"""
import json, os, glob
from PIL import Image
ROOT = os.path.join(os.path.dirname(__file__), '..', 'web', 'public', 'assets')
files = sorted(glob.glob(os.path.join(ROOT, 'graves', '*_*.png'))) + [os.path.join(ROOT, 'props', 'tree.png'), os.path.join(ROOT, 'props', 'map_church.png')]
files = [f for f in files if not f.endswith('atlas.png')]
ims = [(os.path.splitext(os.path.basename(f))[0], Image.open(f).convert('RGBA')) for f in files]
ims.sort(key=lambda t: -t[1].height)
W, x, y, rowh, pos = 256, 0, 0, 0, {}
for n, im in ims:
    if x + im.width + 1 > W: x, y, rowh = 0, y + rowh + 1, 0
    pos[n] = [x, y, im.width, im.height]; x += im.width + 1; rowh = max(rowh, im.height)
H = y + rowh
at = Image.new('RGBA', (W, H), (0, 0, 0, 0))
for n, im in ims: at.paste(im, tuple(pos[n][:2]))
at.save(os.path.join(ROOT, 'graves', 'atlas.png'))
json.dump(pos, open(os.path.join(ROOT, 'graves', 'atlas.json'), 'w'))
print(len(pos), 'kusů,', W, 'x', H)
