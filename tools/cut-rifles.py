# Rozstříhá archy pušek (art/cine/rifle_heg_c.png, rifle_con_d.png) na 4 kusy na stranu,
# Concord zkrátí (odřízne úsek předpažbí a hlavně), Hegemonii prodlouží a dokreslí bodák (podle bible: Brenhold M14 má masivní bodák).
from PIL import Image, ImageDraw
import numpy as np
P = lambda h: tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (255,)
INK, STEEL, GREY, DARK = P('0e0d0c'), P('666d70'), P('8a9295'), P('3d3730')
def cut(a, i):
    c = a[i*64:(i+1)*64]; al = c[..., 3] > 0
    xs = al.any(0).nonzero()[0]; ys = al.any(1).nonzero()[0]
    return Image.fromarray(c[ys[0]:ys[-1]+1, xs[0]:xs[-1]+1].copy())
def drop(im, x0, x1):
    w, h = im.size; out = Image.new('RGBA', (w-(x1-x0), h), (0,0,0,0))
    out.paste(im.crop((0,0,x0,h)), (0,0)); out.paste(im.crop((x1,0,w,h)), (x0,0)); return out
def dup(im, x0, x1):
    w, h = im.size; out = Image.new('RGBA', (w+(x1-x0), h), (0,0,0,0))
    out.paste(im.crop((0,0,x1,h)), (0,0)); out.paste(im.crop((x0,0,w,h)), (x1-x0+x0, 0)); return out
def bayonet(im):
    w, h = im.size; a = np.array(im); col = a[:, w-1]; rows = (col[:, 3] > 0).nonzero()[0]
    y = int(rows.mean()); out = Image.new('RGBA', (w+58, max(h, y+4)), (0,0,0,0)); out.paste(im, (0,0)); d = ImageDraw.Draw(out)
    x = w+1
    d.rectangle((x, y-3, x+5, y+2), fill=STEEL, outline=INK)             # objímka
    for k in range(48):                                                   # čepel, zužuje se
        t = 2 if k < 30 else 1
        d.line([(x+6+k, y-1), (x+6+k, y-1+t)], fill=GREY)
        d.point((x+6+k, y-2), fill=INK); d.point((x+6+k, y+t), fill=INK)
    d.point((x+6+48, y), fill=INK); return out
H = np.array(Image.open('art/cine/rifle_heg_c.png').convert('RGBA'))
C = np.array(Image.open('art/cine/rifle_con_d.png').convert('RGBA'))
HN = ['brown', 'grey', 'rust', 'black']; CN = ['beech', 'ash', 'olive', 'walnut']
for i in range(4):
    h = cut(H, i); h = dup(h, 178, 208); h = bayonet(h); h.save(f'art/weapons/heg_{HN[i]}.png')
    c = cut(C, i); c = drop(c, 122, 157); c = drop(c, c.size[0]-45, c.size[0]-31); c.save(f'art/weapons/con_{CN[i]}.png')
print([Image.open(f'art/weapons/{p}.png').size for p in ('heg_brown','con_beech')])
