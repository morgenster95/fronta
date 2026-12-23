"""Import rolí z 23. 12. 2026: chůze (w2_*) a pohyby pro příměří (t2_*), start = schválený herní sprite zepředu / z boku.
  python tools/import-roles.py <adresář se staženými postavami: h/ a c/>
Barvy se převádějí na paletu STEJNÉHO herního spritu (všech 8 směrů), takže chůze a stání mají totožné odstíny. Pak make-atlas.py a npm test."""
import glob, json, os, sys
from PIL import Image

SRC = sys.argv[1]
S = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "web", "public", "assets", "soldiers")
F = {"h": "hegemony", "c": "concord"}
D8 = ["south", "south-east", "east", "north-east", "north", "north-west", "west", "south-west"]
A = list(range(9))
man = json.load(open(f"{S}/manifest.json"))
op = lambda p: Image.open(p).convert("RGBA")


def pal(key, extra=()):
    c = set(extra)
    for d in D8:
        p = f"{S}/{key}_{d}.png"
        if os.path.exists(p): im = op(p); c |= {im.getpixel((x, y))[:3] for x in range(im.width) for y in range(im.height) if im.getpixel((x, y))[3]}
    return list(c)


def load(k, name, d, sel, size, colors, clean=None):
    g = [p for p in glob.glob(f"{SRC}/{k}/**/{name}*/{d}", recursive=True) if os.path.basename(os.path.dirname(p)).split("-")[0] == name]
    assert len(g) == 1, (k, name, d, g)
    fr = [op(p) for p in sorted(glob.glob(g[0] + "/frame_*.png"))]
    bb = fr[0].getbbox(); off = (size - 32) // 2
    dx, dy = size // 2 - (bb[0] + bb[2]) // 2, 31 + off - bb[3]
    cache, out = {}, []
    for i in sel:
        im = Image.new("RGBA", (size, size)); px = im.load(); s = fr[i].load()
        for y in range(fr[i].height):
            for x in range(fr[i].width):
                r, gg, b, a = s[x, y]
                if a < 128 or not (0 <= x + dx < size and 0 <= y + dy < size): continue
                q = (r, gg, b)
                if name == "walk" and k == "c_sniper" and d != "east" and bb[1] + 11 <= y <= bb[1] + 22 and x > bb[0] + 8:  # originál má omylem kříž zdravotníka
                    if r > 100 and gg < 62: q = (0x5e, 0x54, 0x37) if y > bb[1] + 14 else (0x50, 0x46, 0x2e)
                    elif min(q) > 130: q = (0x82, 0x71, 0x4d)
                    if q != (r, gg, b): px[x + dx, y + dy] = q + (255,); continue
                if q not in cache: cache[q] = min(colors, key=lambda c: 2 * (c[0] - r) ** 2 + 4 * (c[1] - gg) ** 2 + 3 * (c[2] - b) ** 2)
                px[x + dx, y + dy] = cache[q] + (255,)
        # odlétlé pixely: ponechat jen největší souvislý kus
        seen, best = set(), set()
        for y in range(size):
            for x in range(size):
                if px[x, y][3] and (x, y) not in seen:
                    st, comp = [(x, y)], set()
                    while st:
                        u, v = st.pop()
                        if (u, v) in comp or not (0 <= u < size and 0 <= v < size) or not px[u, v][3]: continue
                        comp.add((u, v)); st += [(u + m, v + n) for m in (-1, 0, 1) for n in (-1, 0, 1)]
                    seen |= comp
                    if len(comp) > len(best): best = comp
        for (x, y) in seen - best: px[x, y] = (0, 0, 0, 0)
        if clean: clean(i, px, size)
        out.append(im)
    return out


def save(key, anim, d, ims):
    names = []
    for n, im in enumerate(ims):
        f = f"{key}@{anim}_{d}_{n}.png"; im.save(f"{S}/{f}"); names.append(f)
    man.setdefault(key, {}).setdefault("anims", {}).setdefault(anim, {})[d] = names


def drop_old(key, anim, dirs):
    for d in dirs:
        for f in man.get(key, {}).get("anims", {}).get(anim, {}).pop(d, []):
            if os.path.exists(f"{S}/{f}"): os.remove(f"{S}/{f}")


# --- chůze
ROLES = ["rifleman", "medic", "officer", "pilot", "cook", "runner", "signaller", "sapper", "machinegunner", "tanker"]
SEL = {("h", "medic", "east"): [0, 1, 2, 3, 4, 5], ("c", "cook", "east"): [0, 1, 2, 3, 4, 5], ("c", "cook", "west"): [0, 1, 2, 3, 4]}
for k, f in F.items():
    for r in ROLES:
        key = f if r == "rifleman" else f"{f}_{r}"
        colors = pal(key)
        for p in sorted(glob.glob(f"{SRC}/{k}/**/w2_{r}*/*", recursive=True)):
            if not os.path.isdir(p): continue
            d = os.path.basename(p)
            cl = None
            if (k, r, d) == ("c", "cook", "north"):  # zástěra zezadu není vidět
                def cl(i, px, n):
                    for x in range(n):
                        for y in range(26, 40):
                            if px[x, y][3] and min(px[x, y][:3]) > 150 and 17 < x < 31: px[x, y] = (77, 68, 47, 255)
            ims = load(k, f"w2_{r}", d, SEL.get((k, r, d), A), 48, colors, cl)
            mirror = r in ("officer", "pilot")
            drop_old(key, "walk", [d] + (["west"] if mirror and d == "east" else []))
            save(key, "walk", d, ims)
            if mirror and d == "east": save(key, "walk", "west", [i.transpose(Image.FLIP_LEFT_RIGHT) for i in ims])

# --- příměří: (název, pohyb a/b) → snímky; strana gesta v originále (None = směr nerozhoduje, bez zrcadlení)
T = {"cook": ("pour", "laugh"), "medic": ("tend", "mug"), "chaplain": ("bow", "shake"), "pilot": ("fly", "laugh"), "tanker": ("wave", "mug"), "runner": ("kick", "cheer"), "officer": ("salute", "smoking"), "sniper": ("hat", "smoking")}
SIDE = {("h", "chaplain"): "west", ("c", "chaplain"): "west", ("h", "pilot"): "east", ("c", "pilot"): "west", ("h", "tanker"): "west", ("c", "tanker"): "east", ("h", "runner"): "east", ("c", "runner"): "east"}
TSEL = {("h", "runner", "b"): [0, 5, 6, 7, 8, 7, 6, 7, 8], ("c", "runner", "b"): [0, 2, 3, 4, 5, 6, 5, 4, 5], ("h", "runner", "a"): [0, 2, 3, 4, 5], ("c", "runner", "a"): [0, 2, 3, 4, 5],
        ("h", "officer", "b"): [0, 1, 2, 3], ("c", "officer", "b"): [0, 1, 2, 3], ("h", "sniper", "b"): [0, 1, 2, 3], ("c", "sniper", "b"): [0, 1, 2, 3],
        ("h", "medic", "b"): A[:8], ("c", "medic", "b"): A[:8], ("h", "tanker", "b"): A[:8], ("c", "tanker", "b"): A[:8],
        ("h", "chaplain", "a"): A[:5], ("c", "chaplain", "a"): A[:5], ("h", "officer", "a"): A[:5], ("c", "officer", "a"): A[:5], ("h", "chaplain", "b"): A[:7], ("c", "chaplain", "b"): A[:7]}
HAIR = [(0x3d, 0x2a, 0x1c), (0x5c, 0x3a, 0x24)]
for k, f in F.items():
    for r, two in T.items():
        key = f"{f}_{r}"
        colors = pal(key, pal(f) + HAIR if r == "sniper" else [(0x3d, 0x37, 0x30), (0x66, 0x6d, 0x70)])
        for ab, anim in zip("ab", two):
            ims = load(k, f"t2_{r}_{ab}", "south", TSEL.get((k, r, ab), A), 64, colors)
            side = SIDE.get((k, r))
            save(key, anim, side or "east", ims)
            other = "west" if (side or "east") == "east" else "east"
            if side: save(key, anim, other, [i.transpose(Image.FLIP_LEFT_RIGHT) for i in ims])
            else: man[key]["anims"][anim][other] = man[key]["anims"][anim]["east"]
# --- starší chůze a píšťalka (důstojník, odstřelovač, kaplan) znovu z originálů v barvách herního spritu: třetí argument = adresář h_officer/, c_sniper/ …
if len(sys.argv) > 2:
    base = SRC
    for k, f in F.items():
        for r in ("officer", "sniper", "chaplain"):
            SRC = f"{sys.argv[2]}"; key = f"{f}_{r}"; colors = pal(key)
            for d in ("south", "north") if r == "officer" else ("south", "north", "east"):
                ims = load(f"{k}_{r}", "walk", d, A, 48, colors)
                drop_old(key, "walk", [d] + (["west"] if d == "east" else []))
                save(key, "walk", d, ims)
                if d == "east": save(key, "walk", "west", [i.transpose(Image.FLIP_LEFT_RIGHT) for i in ims])
            if r == "officer":
                sel = [0, 1, 2, 3, 4, 7, 8] if k == "h" else A
                ims = load(f"{k}_{r}", "tr_whistle", "south", sel, 64, colors)
                save(key, "whistle", "east", ims); save(key, "whistle", "west", [i.transpose(Image.FLIP_LEFT_RIGHT) for i in ims])
json.dump(man, open(f"{S}/manifest.json", "w"), indent=1)
