# Rozstříhá archy pušek z PixelLabu (4 kusy na stranu, bez jakýchkoli úprav) do art/weapons/.
from PIL import Image
import numpy as np
SETS = {'heg': ('art/cine/rifle_heg_e.png', ['brown', 'grey', 'rust', 'black']),
        'con': ('art/cine/rifle_con_f.png', ['beech', 'ash', 'olive', 'walnut'])}
for k, (src, names) in SETS.items():
    a = np.array(Image.open(src).convert('RGBA'))
    for i, n in enumerate(names):
        c = a[i*64:(i+1)*64]; al = c[..., 3] > 0
        xs = al.any(0).nonzero()[0]; ys = al.any(1).nonzero()[0]
        Image.fromarray(c[ys[0]:ys[-1]+1, xs[0]:xs[-1]+1].copy()).save(f'art/weapons/{k}_{n}.png')
