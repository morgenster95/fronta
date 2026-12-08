# Pixelová mapa světa MUD & IRON podle PDF „Světová bible“ (správná mapa, 8. 12.), mřížka 480x270, paleta Trench-24, bez textu a bez ikon (ty jsou
# sprity z PixelLabu art/cine/hist_icon_*.png a kreslí je scénář). python marketing/make_hist_map.py -> art/world/hist_map.png, hist_map.json
import math, json, random
from PIL import Image, ImageDraw
W, H = 480, 270
def T(p):  # souřadnice z mapy světa (2000×1125) -> mřížka 480×270
    return (p[0] * 0.24, p[1] * 0.24)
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
def vn(x, y, s, f):
    X, Y = x / f, y / f; x0, y0 = math.floor(X), math.floor(Y); u, v = X - x0, Y - y0
    u, v = u*u*(3-2*u), v*v*(3-2*v)
    a, b, c, d = h(x0, y0, s), h(x0+1, y0, s), h(x0, y0+1, s), h(x0+1, y0+1, s)
    return a + (b-a)*u + (c-a)*v + (a-b-c+d)*u*v
def fbm(x, y, s): return .5*vn(x, y, s, 40) + .3*vn(x, y, s+1, 16) + .2*vn(x, y, s+2, 6)
im = Image.new('RGB', (W, H), P['navy']); px = im.load()
def put(x, y, c):
    if 0 <= x < W and 0 <= y < H: px[x, y] = P[c] if isinstance(c, str) else c
for y in range(H):
    for x in range(W):
        v = .35 + .5*fbm(x, y, 5)
        put(x, y, ['navy', 'water', 'navy', 'water'][min(3, int(v*4 + bay(x, y)*.9))])
        if (x*7 + y*13) % 53 == 0 and h(x, y, 9) > .5: put(x, y, 'steel')
random.seed(3)
def jag(pts, step=3, amp=1.1):
    out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        n = max(1, int(math.hypot(x1-x0, y1-y0)/step))
        for i in range(n):
            t = i/n; out.append((x0+(x1-x0)*t + random.uniform(-amp, amp), y0+(y1-y0)*t + random.uniform(-amp, amp)))
    return out
masks = {}
def region(name, upts, warp=3.5):
    pts = [T(p) for p in upts]
    m0 = Image.new('L', (W, H), 0); ImageDraw.Draw(m0).polygon(jag(pts), fill=255)
    m = Image.new('L', (W, H), 0); a, b = m0.load(), m.load()
    for y in range(H):
        for x in range(W):
            sx = int(x + (fbm(x, y, 101) - .5) * warp * 2); sy = int(y + (fbm(x, y, 131) - .5) * warp * 2)
            if 0 <= sx < W and 0 <= sy < H and a[sx, sy]: b[x, y] = 255
    masks[name] = m
MAIN = [(385,-60),(385,75),(385,110),(430,150),(520,185),(560,240),(520,270),(580,300),(640,325),(680,370),(730,420),(750,470),(770,505),(800,525),
        (700,580),(640,605),(610,640),(640,700),(690,740),(700,780),(760,820),(800,850),(860,870),(900,890),(960,905),(1010,890),(1100,890),(1180,910),(1240,875),(1285,855),
        (1340,805),(1400,785),(1445,755),(1420,730),(1370,705),(1420,720),(1520,730),(1600,722),(1700,732),(1780,748),(1860,762),(1930,782),(2060,790),(2060,-60)]
region('main', MAIN)
region('ember', [(470,445),(500,425),(540,435),(560,470),(545,505),(510,520),(475,500)], 1.2)
region('valen', [(-60,360),(65,370),(130,395),(150,440),(250,430),(300,480),(310,540),(325,570),(300,610),(250,640),(240,690),(240,740),(210,770),(180,740),(140,700),(100,690),(-60,670)])
region('kha', [(240,1170),(240,935),(300,920),(390,890),(440,840),(470,815),(520,830),(580,890),(620,925),(700,935),(800,950),(860,1000),(880,1170)])
region('zah', [(1250,1170),(1250,1070),(1300,1010),(1360,960),(1440,930),(1520,900),(1580,880),(1610,930),(1620,1000),(1640,1170)])
FRONT_U = [(665,600),(750,605),(790,640),(850,655),(930,660),(1000,690),(1040,680),(1100,690),(1160,670),(1230,650),(1290,625),(1335,622)]
FRONT = [T(p) for p in FRONT_U]
def front_y(x):
    for (x0, y0), (x1, y1) in zip(FRONT, FRONT[1:]):
        if x0 <= x <= x1: return y0 + (y1 - y0) * (x - x0) / max(1e-6, x1 - x0)
    return FRONT[0][1] if x < FRONT[0][0] else FRONT[-1][1]
BASIN = [T(p) for p in [(780,520),(850,420),(960,400),(1060,420),(1180,400),(1260,450),(1300,540),(1300,610),(1200,640),(1100,660),(1000,660),(900,640),(800,610)]]
bm = Image.new('L', (W, H), 0); ImageDraw.Draw(bm).polygon(jag(BASIN, 3, 1.5), fill=255); basin = bm.load()
def terrain(name, f):
    m = masks[name].load()
    for y in range(H):
        for x in range(W):
            if m[x, y]: put(x, y, f(x, y))
    for y in range(H):
        for x in range(W):
            if not m[x, y]:
                d = min([abs(dx)+abs(dy) for dx in range(-3, 4) for dy in range(-3, 4) if 0 <= x+dx < W and 0 <= y+dy < H and m[x+dx, y+dy]] or [9])
                if d <= 3 and (d + bay(x, y)*2) < 3.4: put(x, y, 'water' if d > 1 else 'steel')
    for y in range(H):
        for x in range(W):
            if m[x, y] and any(not (0 <= x+dx < W and 0 <= y+dy < H) or not m[x+dx, y+dy] for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))) and 0 < x < W-1 and 0 < y < H-1: put(x, y, 'ink')
def mix(cols, v, x, y): return cols[max(0, min(len(cols)-1, int(v*len(cols) + bay(x, y)*.9 - .1)))]
def mainland(x, y):
    if basin[x, y]:
        return mix(['olive2', 'olive4', 'olive2', 'olive', 'olive4'], fbm(x, y, 31), x, y)
    fy = front_y(x)
    if x > 318 + (fbm(x, y, 7) - .5) * 14 and y < 172 and not basin[x, y]: # východní step
        return mix(['bone', 'sand', 'pale', 'bone'], fbm(x, y, 21), x, y)
    if y > fy: # Concord: zelená pole
        v = fbm(x, y, 41); return mix(['olive', 'olive3', 'olive', 'olive2', 'olive3'], v, x, y)
    if False: return mix(['pale', 'bone', 'pale', 'sand'], fbm(x, y, 21), x, y)
    v = fbm(x, y, 11)  # hory Hegemonie: vrstevnice a stín
    c = mix(['dark', 'steel', 'mud3', 'grey', 'steel', 'mud2'], v, x, y)
    if abs(((v * 14) % 1) - .5) < .06: c = 'dark'
    return c
terrain('main', mainland)
terrain('valen', lambda x, y: mix(['olive3', 'bone', 'olive', 'sand'], fbm(x, y, 91), x, y))
terrain('ember', lambda x, y: mix(['mud3', 'sand', 'bone', 'pale'], fbm(x, y, 81), x, y))
terrain('kha', lambda x, y: mix(['gold', 'bone', 'gold', 'sand', 'pale'], fbm(x, y, 61), x, y))
terrain('zah', lambda x, y: mix(['bone', 'gold', 'pale', 'gold', 'sand'], fbm(x, y, 71), x, y))
def inside(name, x, y): return 0 <= x < W and 0 <= y < H and masks[name].getpixel((x, y)) > 0
# hřebeny: trojúhelníky se sněhem v horách (jen mimo basin a Concord)
for _ in range(260):
    x, y = random.randint(100, 310), random.randint(15, 95)
    if inside('main', x, y) and inside('main', x+5, y+5) and not basin[x, y] and y < 95 and x < 312 and fbm(x, y, 11) < .62:
        for i in range(5):
            for j in range(-i, i+1): put(x+j, y+i, 'dark' if j > 0 else ('mud3' if i > 1 else 'white'))
        put(x, y, 'white'); put(x-1, y+1, 'pale')
# pole Concordu: záplaty
for _ in range(220):
    x, y = random.randint(170, 330), random.randint(160, 210)
    if inside('main', x, y) and inside('main', x+10, y+6) and y > front_y(x) + 6 and not basin[x, y]:
        c1, c2 = random.choice([('olive3', 'olive'), ('yellow', 'olive3'), ('olive', 'olive2'), ('gold', 'olive3')])
        for j in range(6):
            for i in range(10):
                if inside('main', x+i, y+j) and y + j > front_y(x + i) + 4: put(x+i, y+j, c1 if (j % 2) else c2)
# duny
for nm, xs, ys in (('kha', (60, 210), (215, 270)), ('zah', (300, 390), (230, 270))):
    for _ in range(90):
        x, y = random.randint(*xs), random.randint(*ys)
        if inside(nm, x, y) and inside(nm, x+8, y):
            for i in range(9): put(x+i, y - (1 if 1 < i < 7 else 0), 'sand')
# bažiny a jezírka v Basinu
for _ in range(500):
    x, y = random.randint(190, 310), random.randint(100, 150)
    if basin[x, y] and basin[x+3, y]: put(x, y, 'olive4'); put(x+1, y, 'olive4'); put(x+1, y-1, 'olive2')
for (cx, cy, rx, ry) in [(T((1000, 345))[0], T((1000, 345))[1], 8, 4)]:
    for y in range(int(cy-ry), int(cy+ry)+1):
        for x in range(int(cx-rx), int(cx+rx)+1):
            if ((x-cx)/rx)**2 + ((y-cy)/ry)**2 < 1: put(x, y, 'water' if (x+y) % 3 else 'steel')
def line(pts, c, w=1, dash=0):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(max(abs(x1-x0), abs(y1-y0))) or 1
        for i in range(n+1):
            if dash and (i // dash) % 2: continue
            x, y = round(x0+(x1-x0)*i/n), round(y0+(y1-y0)*i/n)
            for k in range(w): put(x+k, y, c)
# Blackwater Canal: rovný svislý kanál přes celou mapu až k jižnímu moři
CANU = [(1185,100),(1150,200),(1120,300),(1110,360),(1100,440),(1080,520),(1060,600),(1045,650),(1030,720),(1020,800),(1015,842)]
canal = [T(p) for p in CANU]
line(canal, 'ink', 4); line(canal, 'steel', 2); line([(a+1, b) for a, b in canal], 'water', 1)
im.save('art/world/hist_map.png')
J = lambda p: [round(v, 1) for v in T(p)]
json.dump(dict(size=[W, H], front=[J(p) for p in FRONT_U], canal=[J(p) for p in CANU],
  places=dict(brenhold=J((668,340)), cinderfell=J((1115,315)), hollenwerk=J((1332,362)), portember=J((508,470)), eagser=J((683,752)), fenwick=J((1015,842)), saltmarsh=J((1278,850)),
              dharkesh=J((600,925)), kharsun=J((520,990)), zahran=J((1450,985)), valen=J((222,655)), mill=J((1335,652)), steppe=J((1700,430))),
  routes=dict(rail=[J(p) for p in [(2010,580),(1850,575),(1700,590),(1540,560),(1420,500),(1332,362),(1200,340),(1115,318),(900,330),(760,350),(668,342)]],
              sea=[J(p) for p in [(-20,650),(222,655),(380,690),(520,735),(650,760),(683,752)]],
              khar=[J(p) for p in [(600,925),(560,820),(590,730),(640,600),(600,480),(560,400),(620,350),(668,342)]],
              zah=[J(p) for p in [(1368,958),(1330,900),(1290,860),(1278,852)]]),
  subs=[J((420,348)), J((680,500)), J((290,688))]), open('art/world/hist_map.json', 'w'), indent=1)
im.resize((W*3, H*3), Image.NEAREST).save('/tmp/claude-0/-home-user-fronta/8e2ad1ee-c25a-564a-9f32-77b64390a1b6/scratchpad/hist_map_x3.png')
print('ok')
