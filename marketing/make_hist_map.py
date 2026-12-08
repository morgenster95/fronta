# Pixelová mapa světa MUD & IRON podle PDF „Světová bible“ (správná mapa, 8. 12.), mřížka 480x270, paleta Trench-24, bez textu a bez ikon (ty jsou
# sprity z PixelLabu art/cine/hist_icon_*.png a kreslí je scénář). python marketing/make_hist_map.py -> art/world/hist_map.png, hist_map.json
import math, json, random
from PIL import Image, ImageDraw
W, H = 480, 270
def T(p):  # souřadnice z náhledu mapy (1,4× pohled) -> mřížka
    return ((p[0] / 1.4 - 25) * 0.498, (p[1] / 1.4 - 25) * 0.498 + 7)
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
MAIN = [(612,-80),(612,37),(596,68),(572,98),(548,128),(528,158),(508,190),(500,225),(520,262),(528,300),(520,335),(500,370),(480,405),(472,418),
        (480,440),(492,470),(486,520),(480,575),(500,608),(560,640),(640,650),(740,655),(840,655),(900,640),(970,600),(1010,570),(1040,552),
        (1080,520),(1120,500),(1160,470),(1210,460),(1240,450),(1280,440),(1330,430),(1420,425),(1420,-80)]
region('main', MAIN)
region('ember', [(300,365),(325,362),(350,378),(360,400),(352,420),(340,445),(322,468),(292,468),(276,448),(274,415),(280,385)], 1.5)
region('kha', [(150,672),(214,640),(260,630),(330,620),(410,630),(470,645),(480,665),(500,700),(520,740),(530,790),(530,950),(150,950)])
region('zah', [(960,950),(975,760),(1009,690),(1070,640),(1120,615),(1160,600),(1205,585),(1250,580),(1320,555),(1362,545),(1420,540),(1420,950)])
FRONT_U = [(472,413),(560,413),(610,425),(650,445),(700,455),(720,455),(830,462),(940,445),(1020,430),(1080,390),(1120,372),(1160,375),(1200,395),(1240,392),(1300,360),(1362,335),(1420,322)]
FRONT = [T(p) for p in FRONT_U]
def front_y(x):
    for (x0, y0), (x1, y1) in zip(FRONT, FRONT[1:]):
        if x0 <= x <= x1: return y0 + (y1 - y0) * (x - x0) / max(1e-6, x1 - x0)
    return FRONT[0][1] if x < FRONT[0][0] else FRONT[-1][1]
BASIN = [T(p) for p in [(575,300),(620,290),(700,285),(780,280),(860,290),(940,300),(1000,300),(1040,330),(1030,385),(980,410),(900,428),(820,440),(720,436),(640,425),(590,400),(570,350)]]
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
    if y > fy: # Concord: zelená pole
        v = fbm(x, y, 41); return mix(['olive', 'olive3', 'olive', 'olive2', 'olive3'], v, x, y)
    if x > 270 and fy - y < 20: return mix(['pale', 'bone', 'pale', 'sand'], fbm(x, y, 21), x, y)
    v = fbm(x, y, 11)  # hory Hegemonie: vrstevnice a stín
    c = mix(['dark', 'steel', 'mud3', 'grey', 'steel', 'mud2'], v, x, y)
    if abs(((v * 14) % 1) - .5) < .06: c = 'dark'
    return c
terrain('main', mainland)
terrain('ember', lambda x, y: mix(['mud3', 'sand', 'bone', 'pale'], fbm(x, y, 81), x, y))
terrain('kha', lambda x, y: mix(['gold', 'bone', 'gold', 'sand', 'pale'], fbm(x, y, 61), x, y))
terrain('zah', lambda x, y: mix(['bone', 'gold', 'pale', 'gold', 'sand'], fbm(x, y, 71), x, y))
def inside(name, x, y): return 0 <= x < W and 0 <= y < H and masks[name].getpixel((x, y)) > 0
# hřebeny: trojúhelníky se sněhem v horách (jen mimo basin a Concord)
for _ in range(260):
    x, y = random.randint(190, 479), random.randint(0, 150)
    if inside('main', x, y) and inside('main', x+5, y+5) and not basin[x, y] and y < front_y(x) - 24 and fbm(x, y, 11) < .62:
        for i in range(5):
            for j in range(-i, i+1): put(x+j, y+i, 'dark' if j > 0 else ('mud3' if i > 1 else 'white'))
        put(x, y, 'white'); put(x-1, y+1, 'pale')
# pole Concordu: záplaty
for _ in range(220):
    x, y = random.randint(150, 400), random.randint(150, 230)
    if inside('main', x, y) and inside('main', x+10, y+6) and y > front_y(x) + 6 and not basin[x, y]:
        c1, c2 = random.choice([('olive3', 'olive'), ('yellow', 'olive3'), ('olive', 'olive2'), ('gold', 'olive3')])
        for j in range(6):
            for i in range(10):
                if inside('main', x+i, y+j) and y + j > front_y(x + i) + 4: put(x+i, y+j, c1 if (j % 2) else c2)
# duny
for nm, xs, ys in (('kha', (40, 190), (190, 270)), ('zah', (260, 480), (205, 270))):
    for _ in range(90):
        x, y = random.randint(*xs), random.randint(*ys)
        if inside(nm, x, y) and inside(nm, x+8, y):
            for i in range(9): put(x+i, y - (1 if 1 < i < 7 else 0), 'sand')
# bažiny a jezírka v Basinu
for _ in range(500):
    x, y = random.randint(150, 330), random.randint(95, 150)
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
canal = [T(p) for p in [(783,-80),(783,100),(785,300),(783,450),(783,560),(783,650)]]
line(canal, 'ink', 6); line(canal, 'steel', 4); line([(a+1, b) for a, b in canal], 'water', 2)
for y in (T((0, 140))[1], T((0, 300))[1], T((0, 560))[1]):
    for dx in range(-4, 6): put(round(canal[0][0])+dx, round(y), 'ink')
    put(round(canal[0][0])-3, round(y)-1, 'bone'); put(round(canal[0][0])+3, round(y)-1, 'bone')
im.save('art/world/hist_map.png')
J = lambda p: [round(v, 1) for v in T(p)]
json.dump(dict(size=[W, H], front=[J(p) for p in FRONT_U], canal=[J(p) for p in [(783,40),(783,100),(785,300),(783,450),(783,560),(783,645)]],
  places=dict(brenhold=J((690,80)), cinderfell=J((740,135)), hollenwerk=J((820,135)), portember=J((316,418)), eagser=J((472,418)), fenwick=J((783,640)), saltmarsh=J((1040,552)),
              dharkesh=J((330,628)), kharsun=J((350,720)), zahran=J((1190,650)), verdel=J((590,432)), hill=J((660,448)), quarry=J((730,470)), mill=J((1020,442))),
  routes=dict(rail=[J(p) for p in [(1420,300),(1300,290),(1200,270),(1100,250),(1000,230),(900,190),(830,150),(740,135),(690,82)]],
              sea=[J(p) for p in [(-20,395),(110,380),(190,335),(300,325),(420,330),(470,385),(472,414)]],
              khar=[J(p) for p in [(330,628),(250,560),(200,470),(195,380),(235,300),(340,215),(470,140),(570,95),(690,82)]],
              zah=[J(p) for p in [(1190,650),(1130,606),(1080,568),(1042,554)]]),
  subs=[J((430,298)), J((222,523)), J((100,372))]), open('art/world/hist_map.json', 'w'), indent=1)
im.resize((W*3, H*3), Image.NEAREST).save('/tmp/claude-0/-home-user-fronta/8e2ad1ee-c25a-564a-9f32-77b64390a1b6/scratchpad/hist_map_x3.png')
print('ok')
