"""Chůze pro film Dry Socks (28. 12.): zezadu bez pušky s oběma rukama. Pravá půlka trupu s puškou se nahradí zrcadlem levé
z opačné fáze kroku (ruce se střídají); nohy zůstanou. Výstup: pásy snímků art/cine/socks_*.png.  python marketing/make_socks_walk.py <složka spritů pro hegemony walk_east>"""
import os, sys
from PIL import Image
R = os.path.join(os.path.dirname(__file__), ".."); D = os.path.join(R, "web/public/assets/soldiers")
load = lambda d, k: [Image.open(f"{d}/{k}_{i}.png").convert("RGBA") for i in range(12) if os.path.exists(f"{d}/{k}_{i}.png")]
def strip(fr, name):
    w = max(f.width for f in fr); o = Image.new("RGBA", (w * len(fr), fr[0].height))
    for i, f in enumerate(fr): o.paste(f, (i * w, 0))
    o.save(f"{R}/art/cine/{name}.png"); print(name, len(fr), w, fr[0].height)
def top_of(f): return f.getbbox()[1]
def axis(f, t, a=0, b=3):  # osa těla = střed helmy
    xs = [x for y in range(t + a, t + b) for x in range(f.width) if f.getpixel((x, y))[3]]
    return min(xs) + max(xs)
def islands(o, small=7):  # osamocené kousky pryč
    seen = set()
    for y in range(o.height):
        for x in range(o.width):
            if (x, y) in seen or not o.getpixel((x, y))[3]: continue
            st, c = [(x, y)], []; seen.add((x, y))
            while st:
                a, b = st.pop(); c.append((a, b))
                for i in (-1, 0, 1):
                    for j in (-1, 0, 1):
                        q = (a + i, b + j)
                        if q not in seen and 0 <= q[0] < o.width and 0 <= q[1] < o.height and o.getpixel(q)[3]: seen.add(q); st.append(q)
            if len(c) < small:
                for q in c: o.putpixel(q, (0, 0, 0, 0))
    return o
def unarmed(key, name, neck, hip, half, leg, helm=None, rows=(0, 3)):
    fr = load(D, key); n = len(fr); out = []
    for i, f in enumerate(fr):
        o = f.copy(); t = top_of(f); ax = axis(f, t, *rows); s = fr[(i + n // 2) % n]; ts = top_of(s); axs = axis(s, ts, *rows)
        for y in range(f.height):
            r = y - t
            for x in range(ax // 2 + 1, f.width):
                if r < neck:
                    if x > ax // 2 + leg: o.putpixel((x, y), (0, 0, 0, 0))  # konec hlavně u helmy
                elif r < hip:  # trup a ruka: zrcadlo levé půlky z opačné fáze
                    m = axs - (x - ax // 2) + 0 - axs // 2; ys = ts + r
                    p = s.getpixel((m, ys)) if 0 <= m < s.width and 0 <= ys < s.height else (0, 0, 0, 0)
                    o.putpixel((x, y), p)
                elif x > ax // 2 + half: o.putpixel((x, y), (0, 0, 0, 0))  # pažba vedle nohou
        if helm:  # helma bez hlavně: z jiného spritu téže postavy
            hf, hr = helm; th, axh = top_of(hf), axis(hf, top_of(hf))
            for r in range(hr):
                for dx in range(-14, 15):
                    p = hf.getpixel((axh // 2 + dx, th + r)) if abs(dx) <= 6 else (0, 0, 0, 0)
                    x = ax // 2 + dx
                    if p[3] or (r < hr - 2): o.putpixel((x, t + r), p)
        for y in range(t + hip, f.height):  # zbytky pažby a osamocené body u nohou
            for x in range(f.width):
                q = o.getpixel((x, y))
                if q[3] and q[0] > q[1] * 1.45 and q[0] > 50: o.putpixel((x, y), (0, 0, 0, 0))
        out.append(islands(o))
    strip(out, name)
unarmed("concord@walk_north", "socks_cwalk", 4, 23, 5, 9, rows=(1, 5))
unarmed("hegemony@run_north", "socks_hwalk", 8, 26, 5, 9, (load(D, "hegemony@walk_north")[0], 9))
strip(load(sys.argv[1], "hegemony@walk_east"), "socks_heir")
