# Pixelová mapa světa MUD & IRON (podle PDF „Světová bible“, 7. 12.). Mřížka 270x420, paleta Trench-24, bez textu (popisky dělá video).
# python marketing/make_world_px.py  -> art/world/world_px.png, art/world/world_px.json (pozice míst)
import math, json, random
from PIL import Image, ImageDraw
W, H = 270, 420
C = lambda h: tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
P = dict(ink=C('#0e0d0c'), dark=C('#1c1a17'), mud0=C('#2b2722'), mud1=C('#3d3730'), mud2=C('#524a3f'), mud3=C('#6b6152'), sand=C('#857a68'), bone=C('#a39782'),
         pale=C('#c4b8a0'), white=C('#e3d9c3'), steel=C('#666d70'), grey=C('#8a9295'), water=C('#2a3138'), navy=C('#141a2c'), dusk=C('#4b4560'), rust=C('#7e3b2a'),
         fire=C('#a85a36'), gold=C('#d98f3f'), yellow=C('#c9c26a'), olive=C('#6f7148'), olive2=C('#52543a'), olive3=C('#8c8a5c'), olive4=C('#3f4230'))
B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
bay = lambda x, y: (B[y & 3][x & 3] + .5) / 16
def h(x, y, s=0):
    n = (x * 374761393 + y * 668265263 + s * 2147483647) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffffff) / 4294967296
def vn(x, y, s, f):  # value noise
    X, Y = x / f, y / f; x0, y0 = math.floor(X), math.floor(Y); u, v = X - x0, Y - y0
    u, v = u*u*(3-2*u), v*v*(3-2*v)
    a, b, c, d = h(x0, y0, s), h(x0+1, y0, s), h(x0, y0+1, s), h(x0+1, y0+1, s)
    return a + (b-a)*u + (c-a)*v + (a-b-c+d)*u*v
def fbm(x, y, s): return .55*vn(x, y, s, 28) + .3*vn(x, y, s+1, 12) + .15*vn(x, y, s+2, 5)
im = Image.new('RGB', (W, H), P['navy']); px = im.load()
def put(x, y, c):
    if 0 <= x < W and 0 <= y < H: px[x, y] = P[c] if isinstance(c, str) else c
# --- moře: dithering z hluboké do mělké, vlnky
for y in range(H):
    for x in range(W):
        v = .35 + .5*fbm(x, y, 5)
        c = ['navy', 'water', 'navy', 'water'][min(3, int(v*4 + bay(x, y)*.9))]
        put(x, y, c)
        if (x*7 + y*13) % 41 == 0 and h(x, y, 9) > .5: put(x, y, 'steel')   # vlnky
# --- země: polygony s rozklepaným pobřežím
random.seed(3)
def jag(pts, step=4, amp=2.4):
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        n = max(1, int(math.hypot(x1-x0, y1-y0)/step))
        for i in range(n):
            t = i/n; out.append((x0+(x1-x0)*t + random.uniform(-amp, amp), y0+(y1-y0)*t + random.uniform(-amp, amp)))
    return out
masks = {}
def region(name, pts):
    m0 = Image.new('L', (W, H), 0); ImageDraw.Draw(m0).polygon(jag(pts, 5, 1.2), fill=255)
    m = Image.new('L', (W, H), 0); a, b = m0.load(), m.load()   # doménový warp: organické pobřeží
    for y in range(H):
        for x in range(W):
            sx = int(x + (fbm(x, y, 101) - .5) * 20); sy = int(y + (fbm(x, y, 131) - .5) * 20)
            if 0 <= sx < W and 0 <= sy < H and a[sx, sy]: b[x, y] = 255
    masks[name] = m
region('heg',  [(78,8),(150,4),(214,10),(226,40),(222,100),(196,124),(180,150),(124,150),(112,128),(84,118),(70,70)])
region('steppe', [(224,34),(262,28),(270,60),(270,200),(244,214),(228,178),(230,110)])
region('basin', [(112,128),(184,128),(190,160),(182,196),(188,226),(120,226),(116,196),(122,160)])
region('con',  [(66,222),(122,214),(188,218),(236,226),(246,262),(228,300),(180,316),(130,310),(86,314),(62,284)])
region('valen', [(0,96),(26,86),(34,130),(30,200),(22,250),(0,260)])
region('kha',  [(8,372),(46,346),(86,350),(118,372),(126,420),(8,420)])
region('zah',  [(156,380),(196,350),(238,352),(270,372),(270,420),(150,420)])
region('ember', [(52,148),(66,142),(74,152),(70,166),(56,170),(48,160)])
region('skerry', [(20,20),(34,16),(38,26),(26,32)])
def terrain(name, f):
    m = masks[name].load()
    for y in range(H):
        for x in range(W):
            if m[x, y]: put(x, y, f(x, y))
    # mělčina kolem pobřeží (světlejší voda) + tmavý okraj
    for y in range(H):
        for x in range(W):
            if not m[x, y]:
                d = min([abs(dx)+abs(dy) for dx in range(-3, 4) for dy in range(-3, 4) if 0 <= x+dx < W and 0 <= y+dy < H and m[x+dx, y+dy]] or [9])
                if d <= 3 and (d + bay(x, y)*2) < 3.4: put(x, y, 'water' if d > 1 else 'steel')
    for y in range(H):
        for x in range(W):
            if m[x, y] and any(not (0 <= x+dx < W and 0 <= y+dy < H) or not m[x+dx, y+dy] for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))): put(x, y, 'ink')
def mix(cols, v, x, y): return cols[min(len(cols)-1, int(v*len(cols) + bay(x, y)*.9 - .1))]
terrain('heg',   lambda x, y: mix(['steel', 'grey', 'steel', 'mud3', 'steel'], fbm(x, y, 11), x, y))
terrain('steppe', lambda x, y: mix(['sand', 'pale', 'bone', 'sand'], fbm(x, y, 21), x, y))
terrain('basin', lambda x, y: mix(['mud1', 'mud2', 'mud1', 'water', 'mud2'], fbm(x, y, 31), x, y))
terrain('con',   lambda x, y: mix(['olive2', 'olive', 'olive3', 'olive'], fbm(x, y, 41), x, y))
terrain('valen', lambda x, y: mix(['mud3', 'sand', 'mud2', 'mud3'], fbm(x, y, 51), x, y))
terrain('kha',   lambda x, y: mix(['gold', 'bone', 'gold', 'sand', 'yellow'], fbm(x, y, 61), x, y))
terrain('zah',   lambda x, y: mix(['bone', 'gold', 'pale', 'gold'], fbm(x, y, 71), x, y))
terrain('ember', lambda x, y: mix(['mud3', 'sand', 'bone'], fbm(x, y, 81), x, y))
terrain('skerry', lambda x, y: mix(['mud3', 'sand'], fbm(x, y, 91), x, y))
def inside(name, x, y): return masks[name].getpixel((x, y)) > 0 if 0 <= x < W and 0 <= y < H else False
# --- hory Hegemonie (trojúhelníky se sněhem a stínem), dým továren
for _ in range(120):
    x, y = random.randint(76, 220), random.randint(10, 80)
    if inside('heg', x, y) and inside('heg', x+4, y+4):
        for i in range(6):
            for j in range(-i, i+1): put(x+j, y+i, 'dark' if j > 0 else ('mud3' if i > 1 else 'white'))
        put(x, y, 'white'); put(x-1, y+1, 'white'); put(x+1, y+1, 'pale')
# --- pole Concordu: záplaty dvou zelených, sady
for _ in range(50):
    x, y = random.randint(70, 232), random.randint(222, 306)
    if inside('con', x, y) and inside('con', x+8, y+5):
        c1, c2 = random.choice([('olive3', 'olive'), ('yellow', 'olive3'), ('olive', 'olive2')])
        for j in range(5):
            for i in range(8):
                if inside('con', x+i, y+j): put(x+i, y+j, c1 if (j % 2) else c2)
# --- step: stébla; poušť: duny
for _ in range(300):
    x, y = random.randint(226, 268), random.randint(34, 210)
    if inside('steppe', x, y): put(x, y, 'olive3'); put(x, y-1, 'olive3')
for nm, xs, ys in (('kha', (10, 124), (350, 418)), ('zah', (152, 268), (354, 418))):
    for _ in range(40):
        x, y = random.randint(*xs), random.randint(*ys)
        if inside(nm, x, y) and inside(nm, x+6, y):
            for i in range(7): put(x+i, y - (1 if 1 < i < 5 else 0), 'sand')
# --- Basin: vody a bahno kráteky
for _ in range(60):
    x, y = random.randint(118, 188), random.randint(130, 224)
    if inside('basin', x, y) and inside('basin', x+3, y): put(x, y, 'water'); put(x+1, y, 'water'); put(x+2, y, 'steel')
# --- Blackwater Canal: pevný svislý kanál z Cinderfell přes Basin k jižní zdymadlové hrázi (Concord) a k moři
canal = [(152,60),(152,100),(150,128),(154,150),(150,176),(153,200),(152,226),(150,262),(152,300),(150,316)]
def line(pts, c, w=1, dash=0):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(max(abs(x1-x0), abs(y1-y0))) or 1
        for i in range(n+1):
            if dash and (i // dash) % 2: continue
            x, y = round(x0+(x1-x0)*i/n), round(y0+(y1-y0)*i/n)
            for k in range(w): put(x+k, y, c)
line(canal, 'ink', 4); line(canal, 'steel', 2); line([(a+1, b) for a, b in canal], 'water', 1)
for y in (92, 150, 188, 226, 270):  # zdymadla
    for dx in range(-3, 5): put(152+dx, y, 'ink')
    put(150, y-1, 'bone'); put(155, y-1, 'bone')
# --- železnice (čárkovaně) k městům a k stepi (Korsk -> Brenhold) a obchodní trasy po moři
line([(226,70),(190,56),(152,48),(120,36)], 'ink', 1, 3)           # Korsk – Brenhold
line([(106,230),(88,252),(70,262)], 'ink', 1, 3)
line([(40,280),(60,200),(60,156)], 'pale', 1, 3)                    # Valen – Port Ember (moře)
line([(60,170),(80,300),(100,330),(70,360),(60,372)], 'mud3', 1, 2) # Port Ember – Kharsun
line([(100,330),(150,350),(180,362)], 'mud3', 1, 2)                 # Concord – Zahran
# --- města (čtverečky) a hlavní města (větší, zlatý prapor)
cities = dict(brenhold=(116,34), hollenwerk=(96,66), cinderfell=(152,52), rothmund=(196,28), aldermere=(116,262), fenwick=(86,272), saltmarsh=(196,288), korsk=(244,120),
              valen=(14,160), portember=(60,156), dharkesh=(84,360), zahran=(200,362), skerry=(28,24))
for k, (x, y) in cities.items():
    r = 2 if k in ('brenhold', 'aldermere') else 1
    for j in range(-r-1, r+2):
        for i in range(-r-1, r+2): put(x+i, y+j, 'ink')
    for j in range(-r, r+1):
        for i in range(-r, r+1): put(x+i, y+j, 'gold' if k in ('brenhold', 'aldermere') else 'white')
# --- front: čárkovaná rudá linie přes Basin
line([(110,172),(124,170),(140,173),(152,171),(166,174),(180,171),(194,173)], 'rust', 1, 2)
im.save('art/world/world_px.png')
json.dump(dict(size=[W, H], places={k: list(v) for k, v in cities.items()}, canal=canal, front=[110, 172, 194, 173]), open('art/world/world_px.json', 'w'), indent=1)
im.resize((W*4, H*4), Image.NEAREST).save('/tmp/claude-0/-home-user-fronta/8e2ad1ee-c25a-564a-9f32-77b64390a1b6/scratchpad/world_px_x4.png')
print('ok')
