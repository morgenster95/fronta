"""YouTube kanál MUD AND IRON: profilovka 1024×1024, banner 2560×1440 (bezpečná oblast 1546×423 uprostřed), thumbnail videa Day 35 1280×720.
Kreslí se v pixelové mřížce a zvětší nejbližším sousedem; sprity ze hry 1:1; „AND“ místo „&“ (v pixelovém písmu vypadá jako €).
Použití: python marketing/make_youtube.py"""
import os, sys
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from make_posts import P, font, text_c, up, sprite, sky, mud, wire  # noqa: E402
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "marketing", "promo", "youtube"); os.makedirs(OUT, exist_ok=True)


def flare(d, x, y, s=1):
    for r, c in ((9, P["fire"]), (5, P["gold"]), (2, P["white"])):
        d.ellipse((x - r * s, y - r * s, x + r * s, y + r * s), fill=c)


def avatar():
    S = 64
    im = Image.new("RGBA", (S, S), P["dark"] + (255,)); sky(im, 44); d = ImageDraw.Draw(im)
    flare(d, 32, 36, 0.8); mud(im, 40, S); d = ImageDraw.Draw(im); d.line((0, 40, S, 40), fill=P["mud3"]); wire(d, 47, 22, 44)
    im.alpha_composite(sprite("hegemony_east.png"), (2, 23)); im.alpha_composite(sprite("concord_west.png"), (S - 34, 23))
    up(im, 16).convert("RGB").save(os.path.join(OUT, "avatar_1024.png"))


def banner():
    GW, GH, K = 256, 144, 10
    im = Image.new("RGBA", (GW, GH), P["ink"] + (255,)); sky(im, 100); d = ImageDraw.Draw(im)
    flare(d, 128, 78, 1.6); d.line((128, 52, 128, 62), fill=P["pale"])
    mud(im, 96, GH, seed=5); d = ImageDraw.Draw(im); d.line((0, 96, GW, 96), fill=P["mud3"])
    for cx, cy, rr in ((70, 118, 16), (190, 124, 18), (128, 134, 12)):
        d.ellipse((cx - rr, cy - rr // 3, cx + rr, cy + rr // 3), fill=P["mud0"], outline=P["ink"])
    wire(d, 112, 0, GW)
    for name, xs in (("hegemony_east.png", (4, 24, 44)), ("concord_west.png", (GW - 36, GW - 56, GW - 76))):
        sp = sprite(name); bb = sp.getbbox()
        for i, x in enumerate(xs):
            im.alpha_composite(sp, (x, 132 - bb[3] + (i % 2) * 3 - 6))
    # název a heslo v bezpečné oblasti (grid x 50–205, y 51–93)
    d.rectangle((40, 52, 216, 92), fill=P["ink"] + (210,), outline=P["gold"])
    text_c(d, 128, 58, "MUD AND IRON", font(16, True), P["gold"])
    text_c(d, 128, 78, "A WAR FOUGHT IN COMMENTS", font(8, True), P["white"])
    up(im, K).convert("RGB").save(os.path.join(OUT, "banner_2560x1440.png"))


def thumb():
    GW, GH, K = 256, 144, 5
    im = Image.new("RGBA", (GW, GH), P["ink"] + (255,)); sky(im, 80, glow=False)
    d = ImageDraw.Draw(im)
    for y in range(80):  # svítání nad polem
        for x in range(GW):
            if (x + y) % 2 == 0 and y > 52: d.point((x, y), fill=P["rust"])
    mud(im, 78, GH, seed=9); d = ImageDraw.Draw(im); d.line((0, 78, GW, 78), fill=P["mud3"])
    plane = Image.open(os.path.join(ROOT, "web", "public", "assets", "props", "plane_con_1.png")).convert("RGBA")
    im.alpha_composite(plane, (146, 36))
    for r in range(8):  # kouř z motoru
        d.ellipse((186 + r * 2, 60 - r * 6, 196 + r * 5, 70 - r * 6), fill=(50 + r * 14,) * 3 + (230,))
    for who, dr, x in (("farmer", "west", 232), ("wray", "east", 122)):
        sp = Image.open(os.path.join(ROOT, "art", "cine", f"civ_{who}_{dr}.png")).convert("RGBA")
        bb = sp.getbbox(); im.alpha_composite(sp, (x, 136 - bb[3]))
    for x in range(120):  # tmavý pruh pod textem
        d.line((x, 0, x, GH), fill=(14, 13, 12, int(max(0, 235 - x * 1.4))))
    d.rectangle((8, 10, 108, 28), fill=P["rust"], outline=P["ink"]); text_c(d, 58, 14, "DAY REEL", font(8, True), P["white"])
    text_c(d, 58, 36, "DAY", font(16, True), P["pale"]); text_c(d, 58, 54, "35", font(32, True), P["gold"])
    d.rectangle((8, 96, 108, 128), fill=P["ink"], outline=P["gold"])
    text_c(d, 58, 100, "PLANE DOWN", font(8, True), P["white"]); text_c(d, 58, 112, "IN A FIELD", font(8, True), P["gold"])
    up(im, K).convert("RGB").save(os.path.join(OUT, "thumb_day35_1280x720.png"))


if __name__ == "__main__":
    avatar(); banner(); thumb(); print("hotovo", OUT)


def thumb_why(frame_png, out, big=("WHY", "THIS WAR", "STARTED"), tag="THE STORY SO FAR", l1="ONE CANAL. ONE NIGHT.", l2="TWO ARMIES IN THE MUD.", crop=True, peek=(("hegemony_south.png", 1150, 0.8), ("concord_south.png", 1540, 0.8))):
    """Thumbnail celého videa „Why This War Started“ (newshist) 1920×1080: snímek z videa + panel s názvem + silueta vojáka, který vykukuje zespodu.
    crop=True: spodních 18 % snímku (vypálené titulky) se ořízne a zbytek se zvětší na celý formát."""
    GW, GH, K = 384, 216, 5
    fr = Image.open(frame_png).convert("RGBA")
    if crop:
        fr = fr.crop((1920 - 1565, 0, 1920, 880)).resize((1920, 1080), Image.LANCZOS)
    else:
        fr = fr.resize((1920, 1080), Image.NEAREST)
    base = fr
    lay = Image.new("RGBA", (GW, GH), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for x in range(190):
        d.line((x, 0, x, GH), fill=(14, 13, 12, int(max(0, 238 - x * 1.25))))
    d.rectangle((14, 20, 150, 38), fill=P["rust"], outline=P["ink"]); text_c(d, 82, 25, tag, font(8, True), P["white"])
    for i, (txt, c) in enumerate(zip(big, (P["gold"], P["white"], P["gold"]))):
        text_c(d, 100, 56 + i * 26, txt, font(16, True), c)
    d.rectangle((14, 142, 186, 190), fill=P["ink"], outline=P["gold"])
    text_c(d, 100, 150, l1, font(8, True), P["pale"]); text_c(d, 100, 164, l2, font(8, True), P["gold"])
    base.alpha_composite(up(lay, K))
    # skutečné sprity ze hry (celé barvy, celočíselné zvětšení), vykukují zespodu vpravo
    for (name, x0, vis) in peek:
        sp = sprite(name); sp = sp.crop(sp.getbbox())
        big_s = sp.resize((sp.width * 20, sp.height * 20), Image.NEAREST)
        y0 = 1080 - int(big_s.height * vis)
        base.alpha_composite(big_s.crop((0, 0, big_s.width, 1080 - y0)), (x0, y0))
    base.convert("RGB").save(out, quality=95, subsampling=0); print(out)


def short_cover(frame_png, out, lines, tag, peek, cta="HEGEMONY, OR CONCORD?"):
    """Obálka YouTube Shorts 1080×1920 (mřížka 216×384 ×5): čisté pozadí ze hry, text uprostřed (mimo okraje), sprity zespodu, bez „&“."""
    GW, GH, K = 216, 384, 5
    base = Image.open(frame_png).convert("RGBA").resize((1080, 1920), Image.NEAREST)
    lay = Image.new("RGBA", (GW, GH), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.rectangle((12, 196, 203, 318), fill=(14, 13, 12, 225), outline=P["gold"])
    d.rectangle((40, 203, 175, 217), fill=P["rust"], outline=P["ink"]); text_c(d, 108, 207, tag, font(8, True), P["white"])
    for i, (txt, c) in enumerate(lines):
        text_c(d, 108, 226 + i * 24, txt, font(16, True), c)
    d.rectangle((24, 298, 191, 312), fill=P["ink"], outline=P["gold"]); text_c(d, 108, 301, cta, font(8, True), P["gold"])
    base.alpha_composite(up(lay, K))
    for name, x0 in peek:
        sp = sprite(name); sp = sp.crop(sp.getbbox())
        b = sp.resize((sp.width * 14, sp.height * 14), Image.NEAREST)
        y0 = 1920 - int(b.height * 0.8)
        base.alpha_composite(b.crop((0, 0, b.width, 1920 - y0)), (x0, y0))
    base.convert("RGB").save(out, quality=95, subsampling=0); print(out)
