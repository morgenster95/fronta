"""Mockup rámečků pro patrony (NENASAZENO): Field Post (železo/stříbro) a Officers' Mess (olivová/zlatá), 4 stupně podle délky členství.
python marketing/make_frames_mock.py -> docs/mockups/patron_frames.png"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
from make_posts import P, font  # noqa: E402
ROOT = os.path.join(os.path.dirname(__file__), "..")
H = lambda s: tuple(int(s[i:i+2], 16) for i in (0, 2, 4)) + (255,)
C = dict(ink=H("0e0d0c"), iron=H("4a4f52"), iron2=H("666d70"), silver=H("8a9295"), hi=H("c4b8a0"), cream=H("e3d9c3"), rust=H("7e3b2a"), rust2=H("a85a36"),
         olive=H("545639"), olive2=H("6f7148"), gold=H("d98f3f"), yellow=H("c9c26a"), red=H("a85a36"), dark=H("1c1a17"))
PW, PH = 44, 62; FW, FH = 56, 74; M = 6
def new(): return Image.new("RGBA", (FW, FH), (0, 0, 0, 0))
def px(im, x, y, c):
    if 0 <= x < FW and 0 <= y < FH: im.putpixel((x, y), c)
def box(im, x0, y0, x1, y1, c):
    for x in range(x0, x1 + 1): px(im, x, y0, c); px(im, x, y1, c)
    for y in range(y0, y1 + 1): px(im, x0, y, c); px(im, x1, y, c)
def fill_band(im, w, c):
    for i in range(w): box(im, i, i, FW - 1 - i, FH - 1 - i, c)
def studs(im, pts, c, hi=None):
    for x, y in pts:
        for dx in (0, 1):
            for dy in (0, 1): px(im, x + dx, y + dy, c)
        if hi: px(im, x, y, hi)
def corners(im, f):
    for (cx, cy, sx, sy) in ((0, 0, 1, 1), (FW - 1, 0, -1, 1), (0, FH - 1, 1, -1), (FW - 1, FH - 1, -1, -1)): f(cx, cy, sx, sy)
def star(im, cx, cy, c):
    for dx, dy in [(0, -2), (0, -1), (-2, 0), (-1, 0), (0, 0), (1, 0), (2, 0), (-1, 1), (0, 1), (1, 1), (-1, 2), (1, 2)]: px(im, cx + dx, cy + dy, c)
def frame(kind, tier):
    im = new()
    if kind == "field":
        base, lite, trim, acc = C["iron"], C["iron2"], C["silver"], C["rust2"]
        fill_band(im, M - 1, base); box(im, 0, 0, FW - 1, FH - 1, C["ink"]); box(im, M - 1, M - 1, FW - M, FH - M, C["ink"])
        for i in range(1, M - 2): box(im, i, i, FW - 1 - i, FH - 1 - i, base if i % 2 else lite)
        if tier >= 1: studs(im, [(1, 1), (FW - 3, 1), (1, FH - 3), (FW - 3, FH - 3)], trim, C["cream"])
        if tier >= 2:
            box(im, 2, 2, FW - 3, FH - 3, acc)
            studs(im, [(FW // 2 - 1, 1), (FW // 2 - 1, FH - 3), (1, FH // 2 - 1), (FW - 3, FH // 2 - 1)], trim)
        if tier >= 3:
            for k in range(6, FW - 6, 5): studs(im, [(k, 1), (k, FH - 3)], C["cream"] if (k // 5) % 2 else trim)
            for k in range(8, FH - 8, 5): studs(im, [(1, k), (FW - 3, k)], C["cream"] if (k // 5) % 2 else trim)
            for k in range(1, 11): px(im, k, 3, trim); px(im, FW - 1 - k, 3, trim); px(im, k, FH - 4, trim); px(im, FW - 1 - k, FH - 4, trim)
        if tier >= 4:
            for k in range(M + 1, FW - M - 1, 2):  # ostnatý drát po obvodu
                px(im, k, 3 + (k // 2) % 2, C["cream"]); px(im, k, FH - 4 - (k // 2) % 2, C["cream"])
            for k in range(M + 1, FH - M - 1, 2):
                px(im, 3 + (k // 2) % 2, k, C["cream"]); px(im, FW - 4 - (k // 2) % 2, k, C["cream"])
            for (cx, cy) in ((4, 4), (FW - 5, 4), (4, FH - 5), (FW - 5, FH - 5)): star(im, cx, cy, C["rust2"])
    else:
        base, lite, trim, acc = C["olive"], C["olive2"], C["gold"], C["yellow"]
        fill_band(im, M - 1, base); box(im, 0, 0, FW - 1, FH - 1, C["ink"]); box(im, M - 1, M - 1, FW - M, FH - M, C["ink"])
        for i in range(1, M - 2): box(im, i, i, FW - 1 - i, FH - 1 - i, base if i % 2 else lite)
        if tier >= 1: box(im, 2, 2, FW - 3, FH - 3, trim)
        if tier >= 2:
            fill_band(im, 0, base)
            for i in range(1, M - 1): box(im, i, i, FW - 1 - i, FH - 1 - i, trim if i % 2 else acc)
            for (cx, cy) in ((4, 4), (FW - 5, 4), (4, FH - 5), (FW - 5, FH - 5)): star(im, cx, cy, C["cream"])
        if tier >= 3:
            for k in range(M, FW - M, 2): px(im, k, 1, C["gold"]); px(im, k, FH - 2, C["gold"]); px(im, k + 1, 2, C["yellow"]); px(im, k + 1, FH - 3, C["yellow"])
            for k in range(M, FH - M, 2): px(im, 1, k, C["gold"]); px(im, FW - 2, k, C["gold"]); px(im, 2, k + 1, C["yellow"]); px(im, FW - 3, k + 1, C["yellow"])
            for dx in range(-6, 7): px(im, FW // 2 + dx, 0, C["ink"]); px(im, FW // 2 + dx, 1, C["gold"]); px(im, FW // 2 + dx, 2, C["yellow"])
            star(im, FW // 2, 3, C["cream"])
        if tier >= 4:
            for k in range(M + 2, FH - M - 2, 4):  # vavřín po stranách
                for s in (1, -1):
                    x = 3 if s == 1 else FW - 4
                    px(im, x + s, k, C["yellow"]); px(im, x + 2 * s, k - 1, C["gold"]); px(im, x + 2 * s, k + 1, C["gold"])
            for x in range(FW // 2 - 9, FW // 2 + 10): px(im, x, FH - 2, C["red"]); px(im, x, FH - 3, C["rust2"])  # stuha dole
            star(im, FW // 2, FH - 4, C["cream"])
            for (cx, cy) in ((2, 2), (FW - 3, 2), (2, FH - 3), (FW - 3, FH - 3)): px(im, cx, cy, C["cream"])
    # vnitřek pro portrét
    for y in range(M, M + PH):
        for x in range(M, M + PW): im.putpixel((x, y), (0, 0, 0, 0))
    return im
OUT = os.path.join(ROOT, "docs/mockups/patron_frames.png")
port = [Image.open(os.path.join(ROOT, f"art/leaders/final/{n}.png")).convert("RGBA") for n in ("vane", "kerth_hale")]
RANKS = {"field": ["DISPATCH RUNNER", "SIGNAL SERGEANT", "STAFF COURIER", "KEEPER OF THE WIRE"], "mess": ["LIEUTENANT", "CAPTAIN", "MAJOR", "COLONEL"]}
MONTHS = ["1 month", "3 months", "6 months", "12 months"]
S = 4; GAP = 38; LH = 22
Wd = (FW * 4 + GAP * 5); Hd = 22 + (FH + LH + 22) * 2 + 10
sheet = Image.new("RGBA", (Wd, Hd), P["dark"] + (255,)) if isinstance(P["dark"], tuple) and len(P["dark"]) == 3 else Image.new("RGBA", (Wd, Hd), P["dark"])
d = ImageDraw.Draw(sheet)
def tx(x, y, s, f, c): d.text((x + 1, y + 1), s, font=f, fill=P["ink"]); d.text((x, y), s, font=f, fill=c)
f8 = font(8); f8b = font(8, True)
for r, kind in enumerate(("field", "mess")):
    y0 = 16 + r * (FH + LH + 22)
    tx(GAP, y0 - 12, "FIELD POST (iron and silver)" if kind == "field" else "OFFICERS' MESS (olive and gold)", f8b, P["gold"])
    for t in range(4):
        x0 = GAP + t * (FW + GAP)
        fr = frame(kind, t + 1)
        sheet.alpha_composite(port[r], (x0 + M, y0 + M)); sheet.alpha_composite(fr, (x0, y0))
        if t == 3:  # nejvyšší stupeň má i stuhu pod rámečkem a hvězdu nahoře
            for dx in range(-13, 14):
                for dy in range(0, 6): sheet.putpixel((x0 + FW // 2 + dx, y0 + FH - 3 + dy), C["red"] if dy < 5 else C["ink"])
            for dx in range(-9, 10, 2): sheet.putpixel((x0 + FW // 2 + dx, y0 + FH - 1), C["cream"])
        tx(x0 - 6, y0 + FH + 7, RANKS[kind][t], f8, P["white"]); tx(x0 - 6, y0 + FH + 17, MONTHS[t], f8, P["pale"])
big = sheet.resize((Wd * S, Hd * S), Image.NEAREST); big.convert("RGB").save(OUT); print(OUT, big.size)
