"""Patreon obrázky k tankům (14. 12. 2026), 1920×1080: pro každý tank 2 záběry (zepředu a z boku s tankisty) a technický výkres (blueprint).
Mřížka 192×108 ×10 (sprity 1:1 ve stejném měřítku) pro scény, 384×216 ×5 pro výkres. Údaje jen z docs/canon/WORLD_BIBLE_day30_upload.md (kap. 6).
  python marketing/make_tanks_patreon.py"""
import os, random, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font, up, text_c  # noqa: E402

HERE = os.path.dirname(__file__); ROOT = os.path.dirname(HERE)
PROPS = os.path.join(ROOT, 'web', 'public', 'assets', 'props'); CINE = os.path.join(ROOT, 'art', 'cine'); SOLD = os.path.join(ROOT, 'web', 'public', 'assets', 'soldiers')
OUT = os.path.join(HERE, 'promo', 'patreon', 'tanks'); os.makedirs(OUT, exist_ok=True)


def load(path): return Image.open(path).convert('RGBA')
def tk(k, d):
    p = os.path.join(CINE, f'tankist_{k}e_{d}.png')
    return load(p if os.path.exists(p) else os.path.join(CINE, f'tankist_{k}_{d}.png'))
def trim(im): return im.crop(im.getbbox())
def shadow(im, x, y, w, h):
    d = ImageDraw.Draw(im, 'RGBA'); d.ellipse((x - w // 2, y - h // 2, x + w // 2, y + h // 2), fill=(14, 13, 12, 120))
def put(im, spr, cx, foot):
    s = trim(spr); im.alpha_composite(s, (cx - s.width // 2, foot - s.height))
    return s


def scene_bg(w, h, seed, tone):
    """večerní obloha s ditheringem, tmavá linie lesa, bahno a sníh, koleje."""
    rnd = random.Random(seed); im = Image.new('RGBA', (w, h)); px = im.load()
    sky = {'con': [P['dark'], P['mud0'], P['steel'], P['pale']], 'heg': [P['ink'], P['dark'], P['mud0'], P['rust']]}[tone]
    hor = int(h * 0.42)
    for y in range(hor):
        i = y / hor * (len(sky) - 1); a = int(i); b = min(len(sky) - 1, a + 1); fr = i - a
        for x in range(w): px[x, y] = (sky[b] if fr > 0.85 or (fr > 0.55 and (x + y) % 2 == 0) else sky[a]) + (255,)
    # dálka: siluety stromů a ruin
    for x in range(w):
        hh = 3 + int(2 * abs(((x * 7) % 13) - 6) / 6) + (6 if (x // 14) % 5 == 2 else 0)
        for y in range(hor - hh, hor): px[x, y] = P['ink'] + (255,)
    for y in range(hor, h):
        for x in range(w):
            v = rnd.random() * 0.45 + ((x // 5 + y // 3 + (x * 7 + y * 3) % 5) % 4) * 0.14 + (y - hor) / h * 0.15
            px[x, y] = (P['mud0'], P['mud1'], P['mud1'], P['mud2'], P['mud3'])[min(4, int(v * 5))] + (255,)
    for _ in range(int(w * h * 0.006)):  # sníh
        x, y = rnd.randrange(w), rnd.randrange(hor + 1, h); px[x, y] = (P['pale'] if rnd.random() < 0.5 else P['bone']) + (255,)
        if x + 1 < w: px[x + 1, y] = P['pale'] + (255,)
    d = ImageDraw.Draw(im)
    for xs in (w * 0.36, w * 0.64):  # koleje
        for y in range(hor + 4, h):
            d.point((int(xs + (y - hor) * (xs - w / 2) / (h - hor) * 0.5), y), fill=P['mud3'])
    return im


def finish(im, K, big, sub, tag, name):
    """výsledek 1920×1080; text kreslený v mřížce ×5 nahoře uprostřed (nezakrývá tank ani nohy), tmavý pás s rámečkem."""
    base = up(im, K)
    g = Image.new('RGBA', (384, 216), (0, 0, 0, 0)); d = ImageDraw.Draw(g)
    d.rectangle((90, 8, 294, 44), fill=(14, 13, 12, 225), outline=P['gold'])
    text_c(d, 192, 12, big, font(16, True), P['gold']); text_c(d, 192, 30, sub, font(8, True), P['pale'])
    tf = font(8, True); tw_ = int(d.textlength(tag, font=tf)); bx1 = 6 + tw_ + 6
    d.rectangle((6, 8, bx1, 22), fill=P['rust'], outline=P['ink']); text_c(d, (6 + bx1) // 2, 10, tag, tf, P['white'])
    base.alpha_composite(up(g, 5))
    base.convert('RGB').save(os.path.join(OUT, name), quality=95); print(name)


def scenes():
    W, H, K = 160, 90, 12
    heg_f, heg_s = load(os.path.join(PROPS, 'tank_heg_front.png')), load(os.path.join(PROPS, 'tank_heg_side.png'))
    con_f, con_s = load(os.path.join(PROPS, 'tank_con_front.png')), load(os.path.join(PROPS, 'tank_con_side.png'))
    fy = 82
    for tone, key, front, side, nm, sub, tag in (
        ('con', 'con', con_f, con_s, 'ALDER-L', 'CONCORD LIGHT ASSAULT TANK', 'NEW ARSENAL'),
        ('heg', 'heg', heg_f, heg_s, 'EISENWURM', 'HEGEMONY BREAKTHROUGH LANDSHIP', 'NEW ARSENAL')):
        im = scene_bg(W, H, 3 if key == 'con' else 4, tone)
        shadow(im, 80, fy - 1, trim(front).width + 8, 8); put(im, front, 80, fy)
        for cx, d_ in ((36, 'south'), (124, 'south-west')):
            shadow(im, cx, fy + 2, 20, 5); put(im, tk(key, d_), cx, fy + 3)
        finish(im, K, nm, sub, tag, f'tank_{key}_front_scene_1920x1080.jpg')
        im = scene_bg(W, H, 5 if key == 'con' else 6, tone)
        s = trim(side); shadow(im, 80, fy - 1, s.width + 8, 8); put(im, side, 80, fy)
        lx, rx = (24, 138) if key == 'con' else (11, 150)
        shadow(im, lx, fy + 2, 20, 5); put(im, tk(key, 'east'), lx, fy + 3)
        shadow(im, rx, fy + 2, 20, 5); put(im, tk(key, 'west'), rx, fy + 3)
        finish(im, K, nm, sub, tag, f'tank_{key}_side_scene_1920x1080.jpg')


SPEC = {
    'con': dict(name='ALDER-L', typ='TYPE V-2 · CONCORD', sub='LIGHT ASSAULT TANK', side='tank_con_side.png',
                dims='LENGTH 5.0 M · HEIGHT 2.15 M', rows=[('WEIGHT', '6.7 T'), ('ARMOR', '8-22 MM'), ('CREW', '2'), ('SPEED', '4-7.5 KM/H'), ('GUN', '37 MM'), ('TURRET', '360 DEG')],
                legend=['1 YELLOW STAR', '2 RADIATOR LOUVRES', '3 TAIL SKID', '4 37 MM GUN OR MG'], marks=[(0.53, 0.30), (0.37, 0.43), (0.05, 0.60), (0.80, 0.20)], extra=True,
                built=['VALEN: ENGINE', 'PORT EMBER: ARMOR', 'ALDERMERE: HULL', 'COPPERWICK: BRASS']),
    'heg': dict(name='EISENWURM', typ='TYPE H-IV · HEGEMONY', sub='LANDSHIP', side='tank_heg_side.png',
                dims='LENGTH 8.1 M · HEIGHT 2.65 M', rows=[('WEIGHT', '29 T'), ('ARMOR', '8-14 MM'), ('CREW', '8'), ('SPEED', '2-6 KM/H'), ('GUNS', '2X 57 MM'), ('MG', 'M08')],
                legend=['1 RED STRIPE', '2 57 MM SPONSON', '3 BOW MG'], marks=[(0.32, 0.25), (0.62, 0.42), (0.97, 0.50)],
                built=['CINDERFELL: STEEL', 'STAHLBERG: GUNS', 'HOLLENWERK: FINAL', 'KALTMARK: BASE'])}


def blueprint(key):
    s = SPEC[key]; GW, GH = 384, 216
    im = Image.new('RGBA', (GW, GH), (34, 44, 58, 255)); d = ImageDraw.Draw(im)
    for x in range(0, GW, 12): d.line((x, 0, x, GH), fill=(44, 56, 72, 255))
    for y in range(0, GH, 12): d.line((0, y, GW, y), fill=(44, 56, 72, 255))
    d.rectangle((5, 5, GW - 6, GH - 6), outline=(120, 150, 175, 255)); d.rectangle((8, 8, GW - 9, GH - 9), outline=(80, 104, 128, 255))
    LN = (170, 196, 214, 255); TX = (206, 224, 236, 255); DM = (120, 150, 175, 255); BG = (34, 44, 58)
    d.text((16, 13), s['name'], font=font(16, True), fill=P['gold']); d.text((16, 33), s['typ'], font=font(8, True), fill=TX); d.text((16, 45), s['sub'], font=font(8, True), fill=DM)
    d.text((16, 59), 'TECH DRAWING', font=font(8), fill=DM)
    # sloupec B: specifikace
    d.text((160, 13), 'SPECIFICATION', font=font(8, True), fill=P['gold'])
    for i, (a, b) in enumerate(s['rows']): d.text((160, 25 + i * 9), a, font=font(8), fill=DM); d.text((206, 25 + i * 9), b, font=font(8, True), fill=TX)
    # sloupec C: legenda a výroba
    for i, t in enumerate(s['legend']): d.text((276, 13 + i * 9), t, font=font(8), fill=P['gold'])
    for i, t in enumerate(s['built']): d.text((276, 44 + (1 if len(s['legend']) > 3 else 0) * 9 + i * 9), t, font=font(8), fill=TX)
    side = trim(load(os.path.join(PROPS, s['side']))); k = 2
    big = side.resize((side.width * k, side.height * k), Image.NEAREST)
    x0 = 18; y0 = 98; im.alpha_composite(big, (x0, y0))
    sold = trim(load(os.path.join(SOLD, 'hegemony_west.png'))); sb = sold.resize((sold.width * k, sold.height * k), Image.NEAREST)
    sx = x0 + big.width + 12; im.alpha_composite(sb, (sx, y0 + big.height - sb.height)); d.text((sx - 2, y0 + big.height - sb.height - 10), '1.75 M', font=font(8), fill=DM)
    yl = y0 - 7; d.line((x0, yl, x0 + big.width, yl), fill=LN); d.line((x0, yl - 3, x0, yl + 3), fill=LN); d.line((x0 + big.width, yl - 3, x0 + big.width, yl + 3), fill=LN)
    d.text((x0, yl - 12), s['dims'], font=font(8, True), fill=TX)
    if s.get('extra'):
        for j, (fn, lb) in enumerate((('tank_con_front.png', 'FRONT VIEW'), ('tank_con_back.png', 'REAR VIEW'))):
            v = trim(load(os.path.join(PROPS, fn))); vb = v.resize((v.width * 2, v.height * 2), Image.NEAREST); vx = 186 + j * 92
            im.alpha_composite(vb, (vx, y0 + 96 - vb.height)); d.text((vx - 2, y0 + 100), lb, font=font(8), fill=DM)
    for i, (fx, fy) in enumerate(s['marks']):
        px_, py_ = x0 + int(big.width * fx), y0 + int(big.height * fy)
        d.ellipse((px_ - 5, py_ - 5, px_ + 5, py_ + 5), fill=(34, 44, 58, 255), outline=P['gold']); d.text((px_ - 2, py_ - 4), str(i + 1), font=font(8, True), fill=P['gold'])
    up(im, 5).convert('RGB').save(os.path.join(OUT, f'tank_{key}_blueprint_1920x1080.jpg'), quality=95); print('blueprint', key)


if __name__ == '__main__':
    scenes(); blueprint('con'); blueprint('heg')
