# Přiblížená mapa Blackwater Basin (štábní mapa Day 30, pokyn uživatele 8. 12.), 2000×1125 -> výřez 480×270, paleta Trench-24, bez textu a ikon.
# python marketing/make_hist_basin.py -> art/world/hist_basin.png, hist_basin.json
import math, json, random
from PIL import Image, ImageDraw
exec(open('marketing/make_hist_map.py').read().split("im = Image.new")[0].split("W, H = 480, 270")[1].split("def T(p)")[0]) if False else None
W, H = 480, 270
S = 0.2888
def T(p): return ((p[0] - 170) * S, (p[1] - 135) * S)
C = lambda h: tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
P = dict(ink=C('#0e0d0c'), dark=C('#1c1a17'), mud0=C('#2b2722'), mud1=C('#3d3730'), mud2=C('#524a3f'), mud3=C('#6b6152'), sand=C('#857a68'), bone=C('#a39782'),
         pale=C('#c4b8a0'), white=C('#e3d9c3'), steel=C('#666d70'), grey=C('#8a9295'), water=C('#2a3138'), navy=C('#141a2c'), rust=C('#7e3b2a'), fire=C('#a85a36'),
         gold=C('#d98f3f'), yellow=C('#c9c26a'), olive=C('#6f7148'), olive2=C('#52543a'), olive3=C('#8c8a5c'), olive4=C('#3f4230'), blue=C('#4b6a80'), blue2=C('#3a5368'))
B = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
bay = lambda x, y: (B[y & 3][x & 3] + .5) / 16
def h(x, y, s=0):
    n = (x * 374761393 + y * 668265263 + s * 2147483647) & 0xffffffff
    n = ((n ^ (n >> 13)) * 1274126177) & 0xffffffff
    return ((n ^ (n >> 16)) & 0xffffffff) / 4294967296
def vn(x, y, s, f):
    X, Y = x / f, y / f; x0, y0 = math.floor(X), math.floor(Y); u, v = X - x0, Y - y0
    u, v = u*u*(3-2*u), v*v*(3-2*v)
    a, b, c, d = h(x0, y0, s), h(x0+1, y0, s), h(x0, y0+1, s), h(x0+1, y0+1, s)
    return a + (b-a)*u + (c-a)*v + (a-b-c+d)*u*v
def fbm(x, y, s): return .5*vn(x, y, s, 40) + .3*vn(x, y, s+1, 16) + .2*vn(x, y, s+2, 6)
im = Image.new('RGB', (W, H), P['pale']); px = im.load()
def put(x, y, c):
    if 0 <= x < W and 0 <= y < H: px[x, y] = P[c] if isinstance(c, str) else c
def mix(cols, v, x, y): return cols[max(0, min(len(cols)-1, int(v*len(cols) + bay(x, y)*.9 - .1)))]
random.seed(5)
def poly(pts):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([T(p) for p in pts], fill=255); return m
def fill(m, f):
    mm = m.load()
    for y in range(H):
        for x in range(W):
            if mm[x, y]: put(x, y, f(x, y))
# základ: půda (světlá zelenohnědá), severní kopce, nížina, jih
for y in range(H):
    for x in range(W):
        v = fbm(x, y, 3); gy = y / H
        put(x, y, mix(['olive3', 'pale', 'olive3', 'bone', 'olive3', 'olive'], v * .6 + gy * .35, x, y) if gy > 0.28 else mix(['mud3', 'sand', 'bone', 'mud2', 'sand', 'mud3'], v, x, y))
        if gy <= 0.28 and abs(((fbm(x, y, 11) * 16) % 1) - .5) < .06: put(x, y, 'mud2')    # vrstevnice kopců
# nížina Basinu (zelená)
lowland = poly([(480,360),(700,340),(900,360),(1100,350),(1300,380),(1500,420),(1600,520),(1650,700),(1500,820),(1300,880),(1100,800),(900,740),(700,680),(520,600),(450,470)])
fill(lowland, lambda x, y: mix(['olive3', 'olive', 'olive3', 'olive2', 'olive'], fbm(x, y, 21), x, y))
# močály a rybníky na jihovýchodě
marsh = poly([(1250,720),(1380,680),(1520,720),(1590,810),(1500,900),(1350,920),(1250,860)])
fill(marsh, lambda x, y: ('blue' if (h(x // 2, y, 4) > .62 and (x + y) % 2) else mix(['olive4', 'olive2', 'olive4'], fbm(x, y, 41), x, y)))
for (cx, cy, rx, ry) in [(760, 840, 55, 40), (1040, 880, 40, 30), (1280, 800, 55, 40)]:
    m = poly([(cx + rx*math.cos(a/10), cy + ry*math.sin(a/10)) for a in range(63)]); fill(m, lambda x, y: 'blue' if (x + y) % 3 else 'blue2')
# hřebeny / kopce s vrstevnicemi: Hill 304, Fort Verran, Bone Quarry hlína, Crow's Ridge
for (cx, cy, rx, ry, nm) in [(690, 575, 130, 70, 'hill'), (330, 520, 90, 120, 'fort'), (1535, 660, 110, 90, 'crow'), (1350, 600, 80, 50, 'mill')]:
    m = poly([(cx + rx*math.cos(a/10), cy + ry*math.sin(a/10)) for a in range(63)])
    mm = m.load(); X0, Y0 = T((cx, cy))
    for y in range(H):
        for x in range(W):
            if mm[x, y]:
                d = math.hypot((x - X0) / (rx * S), (y - Y0) / (ry * S))
                put(x, y, 'mud3' if int(d * 6) % 2 == 0 else 'sand') if d > .25 else put(x, y, 'bone')
for (cx, cy, rx, ry) in [(1190, 595, 55, 35), (1250, 690, 45, 30)]:  # hliněné jámy
    m = poly([(cx + rx*math.cos(a/10), cy + ry*math.sin(a/10)) for a in range(63)]); fill(m, lambda x, y: 'mud2' if (x + y) % 3 else 'mud3')
# lesy (Dead Man's Woods, High Copse)
for (cx, cy, r) in [(470, 690, 70), (560, 735, 40), (700, 725, 38), (780, 700, 18), (630, 790, 14)]:
    m = poly([(cx + r*math.cos(a/6)*(1+.25*math.sin(a*1.7)), cy + r*math.sin(a/6)*(1+.25*math.sin(a*1.7))) for a in range(38)])
    fill(m, lambda x, y: mix(['olive2', 'olive4', 'olive2', 'olive'], fbm(x, y, 51), x, y))
# moře vlevo (Nordhaven Sound) a ostrov Port Ember, přístav
sea = poly([(-200,0),(400,0),(412,300),(400,330),(350,360),(310,400),(300,430),(280,470),(300,520),(310,560),(280,600),(255,650),(300,700),(380,760),(370,800),(300,840),(240,880),(200,920),(130,960),(-200,1200)])
sea = sea.copy(); 
for y in range(H):
    for x in range(W):
        if sea.getpixel((x, y)) and x < 150:
            v = .35 + .5*fbm(x, y, 5); put(x, y, ['navy', 'blue2', 'navy', 'blue2'][min(3, int(v*4 + bay(x, y)*.9))])
        elif sea.getpixel((x, y)): put(x, y, 'blue2' if bay(x, y) < .5 else 'blue')
for y in range(H):
    for x in range(W):
        if sea.getpixel((x, y)) == 0 and any(sea.getpixel((min(W-1, max(0, x+dx)), min(H-1, max(0, y+dy)))) for dx, dy in ((2,0),(-2,0),(0,2),(0,-2),(2,2),(-2,-2))): put(x, y, 'steel')
for nm, pts in (('ember', [(95,730),(150,700),(195,730),(210,790),(160,840),(105,820)]), ('port', [(215,860),(260,845),(320,880),(330,930),(280,960),(220,930)])):
    m = poly(pts); fill(m, lambda x, y: mix(['bone', 'sand', 'pale'], fbm(x, y, 81), x, y))
    mm = m.load()
    for y in range(H):
        for x in range(W):
            if mm[x, y] and any(not (0 <= x+dx < W and 0 <= y+dy < H) or not mm[x+dx, y+dy] for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))): put(x, y, 'ink')
# řeky (modré)
def line(pts, c, w=1, dash=0):
    pts = [T(p) for p in pts]
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(max(abs(x1-x0), abs(y1-y0))) or 1
        for i in range(n+1):
            if dash and (i // dash) % 2: continue
            x, y = round(x0+(x1-x0)*i/n), round(y0+(y1-y0)*i/n)
            for k in range(w): put(x+k, y, c)
for rv in ([(420,330),(520,430),(620,450),(760,430),(860,460),(1000,540)], [(1100,500),(1220,520),(1300,570),(1330,700),(1250,800),(1270,860)], [(1500,300),(1560,420),(1620,520),(1660,640),(1700,780)]):
    line(rv, 'blue2', 2); line(rv, 'blue', 1)
# cesty a železnice (čárkovaně)
for rd in ([(160,130),(400,210),(700,250),(1000,260),(1300,330),(1550,430),(1900,400)], [(620,420),(600,620),(620,880)], [(1380,300),(1400,560),(1480,800),(1560,980)]):
    line(rd, 'mud1', 1, 3)
# kanál Blackwater: úhlopříčně shora (Hegemonie) dolů doleva (Concord)
CANU = [(1085,135),(1070,260),(1048,357),(1020,450),(1003,540),(980,620),(962,690),(945,760),(935,820),(910,900),(880,990),(860,1070)]
line(CANU, 'ink', 6); line(CANU, 'blue2', 4); line([(x + 40, y) for x, y in CANU], 'ink', 0)
canal = [T(p) for p in CANU]
for (lx, ly) in [(1048,357),(1003,540),(980,620),(960,722),(938,775),(935,820)]:  # zdymadla
    x, y = T((lx, ly))
    for dx in range(-5, 6): put(round(x)+dx, round(y), 'ink')
    put(round(x)-4, round(y)-1, 'bone'); put(round(x)+4, round(y)-1, 'bone')
im.save('art/world/hist_basin.png')
FRONTU = [(255,660),(330,610),(400,590),(430,575),(500,575),(600,590),(700,600),(780,605),(870,625),(960,640),(985,655),(1050,665),(1110,650),(1170,640),(1230,625),(1290,630),(1360,605),(1420,595),(1480,590),(1560,570),(1640,545),(1700,520)]
J = lambda p: [round(v, 1) for v in T(p)]
json.dump(dict(size=[W, H], front=[J(p) for p in FRONTU], canal=[J(p) for p in CANU], locks=[J(p) for p in [(1048,357),(1003,540),(980,620),(960,722),(938,775),(935,820)]],
  places=dict(verdel=J((330,545)), hill=J((690,570)), quarry=J((1200,590)), mill=J((1400,555)), brick=J((930,590)), ember=J((150,780)), port=J((270,900))),
  routes=dict(canal=[J(p) for p in CANU])), open('art/world/hist_basin.json', 'w'), indent=1)
im.resize((W*3, H*3), Image.NEAREST).save('/tmp/claude-0/-home-user-fronta/8e2ad1ee-c25a-564a-9f32-77b64390a1b6/scratchpad/hist_basin_x3.png')
print('ok')
