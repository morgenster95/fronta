# Rozstříhá archy pušek z PixelLabu (4 kusy na stranu) do art/weapons/ podle souvislých útvarů (pušky přesahují do sousedních řádků), bez úprav.
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
SETS = {'heg': ('art/cine/rifle_heg_e.png', ['brown', 'grey', 'rust', 'black']),
        'con': ('art/cine/rifle_con_g.png', ['beech', 'ash', 'olive', 'walnut'])}
for k, (src, names) in SETS.items():
    a = np.array(Image.open(src).convert('RGBA')); al = a[..., 3] > 0
    lab, n = ndi.label(ndi.binary_dilation(al, iterations=2)); lab = lab * al
    sizes = ndi.sum(al, lab, range(1, n + 1)); big = [i + 1 for i, s in enumerate(sizes) if s > 400]
    big.sort(key=lambda i: np.nonzero(lab == i)[0].mean())
    assert len(big) == 4, (k, len(big), sizes)
    for i, nm in zip(big, names):
        m = lab == i; ys, xs = np.nonzero(m); c = a[ys.min():ys.max()+1, xs.min():xs.max()+1].copy()
        c[~m[ys.min():ys.max()+1, xs.min():xs.max()+1]] = 0
        Image.fromarray(c).save(f'art/weapons/{k}_{nm}.png'); print(k, nm, c.shape[1], c.shape[0])
