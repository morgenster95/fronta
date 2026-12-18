"""Odznaky a vlajky družstev (Pals): ikona z art/cine/emblems_map + barva pole a barevná rampa, vše v paletě Trench-24.
Použití: python tools/pals-emblem.py demo vystup.png   (kontaktní list)"""
import sys, os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); EM = os.path.join(HERE, '..', 'art', 'cine', 'emblems_map')
H = lambda s: tuple(int(s[i:i+2], 16) for i in (0, 2, 4)) + (255,)
PAL = [H(x) for x in '0e0d0c 1c1a17 2b2722 3d3730 524a3f 6b6152 857a68 a39782 c4b8a0 e3d9c3 8a9295 666d70 8c8a5c 6f7148 52543a 3f4230 7e3b2a 5c2a22 a85a36 d98f3f c9c26a 2a3138 141a2c 4b4560'.split()]
INK = PAL[0]
# pole odznaku: (světlá, tmavá) pro lem a pozadí; rampy ikony: od tmavé po světlou
FIELDS = {'bone': (PAL[8], PAL[7]), 'steel': (PAL[10], PAL[11]), 'olive': (PAL[13], PAL[14]), 'rust': (PAL[18], PAL[16]),
          'blood': (PAL[16], PAL[17]), 'dusk': (PAL[23], PAL[22]), 'sand': (PAL[7], PAL[6]), 'khaki': (PAL[12], PAL[13])}
RAMPS = {'ink': [PAL[0], PAL[2], PAL[4], PAL[5]], 'bone': [PAL[3], PAL[6], PAL[8], PAL[9]], 'gold': [PAL[17], PAL[16], PAL[19], PAL[20]],
         'olive': [PAL[15], PAL[14], PAL[13], PAL[12]], 'steel': [PAL[21], PAL[11], PAL[10], PAL[9]], 'rust': [PAL[17], PAL[16], PAL[18], PAL[19]]}
def quant(im):
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a < 128: px[x, y] = (0, 0, 0, 0); continue
            px[x, y] = min(PAL, key=lambda p: (p[0]-r)**2 + (p[1]-g)**2 + (p[2]-b)**2)
    return im
def icon(name, box, ramp=None):
    im = Image.open(os.path.join(EM, name + '.png')).convert('RGBA')
    s = min(box[0] / im.width, box[1] / im.height, 1.0)
    if s < 1: im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
    if ramp:
        r = RAMPS[ramp]; px = im.load()
        for y in range(im.height):
            for x in range(im.width):
                R, G, B, A = px[x, y]
                if A < 128: px[x, y] = (0, 0, 0, 0); continue
                l = (0.3 * R + 0.59 * G + 0.11 * B) / 255
                px[x, y] = r[min(3, int(l * 4.2))]
    return quant(im)
def shield(w, h):
    m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m); d.rectangle((0, 0, w-1, h-5), fill=255)
    for i in range(5): d.line((i, h-5+i, w-1-i, h-5+i), fill=255)
    return m
def inset(m, k):
    w, h = m.size; o = Image.new('L', (w, h), 0); o.paste(shield(w-2*k, h-2*k), (k, k)); return o
def lum(c): return (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255
def combo_ok(name, field, ramp):
    """Platná kombinace: ikona se od pole výrazně liší jasem (průměr) a jen málo její plochy splývá s polem; rampa musí zachovat aspoň 3 odstíny."""
    fl = lum(FIELDS[field][0]); px = [p for p in icon(name, (40, 40), ramp).getdata() if p[3]]
    if ramp and len({p[:3] for p in px}) < 3: return False
    m = sum(lum(p) for p in px) / max(1, len(px))
    blend = sum(1 for p in px if abs(lum(p) - fl) < 0.1) / max(1, len(px))
    return abs(m - fl) >= (0.2 if fl > 0.3 else 0.32) and blend < 0.22
def combos(name):
    """Všechny platné (pole, rampa) pro motiv; rampa None = původní barvy ikony."""
    return [(f, r) for f in FIELDS for r in [None] + list(RAMPS) if combo_ok(name, f, r)]
def contrast_ramp(name, field, ramp):
    if combo_ok(name, field, ramp): return ramp
    for r in [None] + list(RAMPS):
        if combo_ok(name, field, r): return r
    return 'ink' if lum(FIELDS[field][0]) > 0.3 else 'bone'
def badge(name, field='bone', ramp=None, w=29, h=33):
    ramp = contrast_ramp(name, field, ramp)
    light, dark = FIELDS[field]
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0)); m = shield(w, h)
    im.paste(Image.new('RGBA', (w, h), INK), (0, 0), m)
    im.paste(Image.new('RGBA', (w, h), dark), (0, 0), inset(m, 1))
    im.paste(Image.new('RGBA', (w, h), light), (0, 0), inset(m, 3))
    ic = icon(name, (w - 10, h - 13), ramp)
    im.alpha_composite(ic, ((w - ic.width) // 2, 5 + (h - 13 - ic.height) // 2))   # vždy na střed plochy
    return im
def flag(name, field='bone', ramp=None, fw=30, fh=22, pole=58):
    ramp = contrast_ramp(name, field, ramp)
    light, dark = FIELDS[field]
    im = Image.new('RGBA', (fw + 3, pole), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 1, pole-1), fill=PAL[3]); d.rectangle((2, 0, fw+2, fh-1), fill=INK)
    d.rectangle((3, 1, fw+1, fh-2), fill=dark); d.rectangle((4, 2, fw, fh-3), fill=light)
    ic = icon(name, (fw - 8, fh - 8), ramp); im.alpha_composite(ic, (2 + (fw - ic.width) // 2 + 1, 2 + (fh - 4 - ic.height) // 2))
    return im
def names(): return sorted(f[:-4] for f in os.listdir(EM) if f.endswith('.png'))
if __name__ == '__main__' and sys.argv[1:2] == ['demo']:
    ns = names(); K = 3; W = 31; maxc = 14
    sheet = Image.new('RGBA', (maxc * W, len(ns) * 36), (0x3d, 0x37, 0x30, 255))
    for i, n in enumerate(ns):
        cs = combos(n); step = max(1, len(cs) // maxc)
        for j, (f, r) in enumerate(cs[::step][:maxc]): sheet.alpha_composite(badge(n, f, r), (j * W + 1, i * 36 + 1))
    sheet.save(sys.argv[2].replace('.png', '_full.png'))
    print({n: len(combos(n)) for n in ns})
