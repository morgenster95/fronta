"""Vánoční poděkování patronům: scéna u stromku + co dávají úrovně + rámečky, 1920×1080 (24. 12. 2026).
python marketing/make_xmas_patrons.py <snímek terénu ze hry>"""
import json, os, random, subprocess, sys
from PIL import Image, ImageDraw
from make_posts import P, font
from make_rifle_post import rifle
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = R + "/web/public/assets/"
W, H, K = 480, 270, 4
tmp = "/tmp/xmas_patron_scene.png"; subprocess.run([sys.executable, R + "/marketing/make_xmas_together.py", sys.argv[1], tmp, "patron"], check=True)
im = Image.new("RGB", (W, H), P["dark"]); im.paste(Image.open(tmp).convert("RGB").resize((192, 270), Image.NEAREST), (0, 0)); d = ImageDraw.Draw(im); d.fontmode = "1"
def Z(n): i = Image.open(A + n).convert("RGBA"); return i.crop(i.getbbox())
def paste(i, cx, cy): im.paste(i, (cx - i.width // 2, cy - i.height // 2), i)
def T(x, y, s, f, c, mid=False):
    w = d.textlength(s, font=f); x = round(x - w / 2) if mid else x; assert x + w <= W - 6, (s, x + w); d.text((x + 1, y + 1), s, font=f, fill=P["ink"]); d.text((x, y), s, font=f, fill=c)
def star(cx, cy, k=1):
    for y, r in enumerate(["....x....", "....x....", "...xxx...", "xxxxxxxxx", ".xxxxxxx.", "..xxxxx..", "..xxxxx..", ".xxx.xxx.", ".x.....x."]):
        for x, c in enumerate(r):
            if c == "x": d.rectangle((cx + (x - 4) * k, cy + (y - 4) * k, cx + (x - 4) * k + k - 1, cy + (y - 4) * k + k - 1), fill=P["gold"])
star(160, 78, 2)  # Officers' Mess: hvězda nad vojákem
d.rectangle((192, 0, 193, H), fill=P["gold"])
T(337, 6, "MERRY CHRISTMAS", font(16, True), P["gold"], True); T(337, 26, "TO THE PATRONS OF THE FRONT", font(8, True), P["white"], True)
F, B = font(8), font(8, True)
rows = [("WAR BONDS", ["A RIBBON AND A MEDAL,", "YOUR NAME IN THE GAZETTE"]),
        ("FIELD POST", ["A TRENCH DOG WITH ITS OWN STORIES,", "A CHANCE AT THE FAMILY RIFLE"]),
        ("OFFICERS' MESS", ["A GOLD STAR OVER YOUR SOLDIER,", "THE DOG, THE RIFLE CHANCE AND MORE"])]
for i, (n, l) in enumerate(rows):
    y = (38, 77, 154)[i]; d.rectangle((202, y, 472, y + (36, 74, 36)[i]), fill=P["ink"], outline=P["gold"] if i else P["mud3"])
    T(262, y + 3, n, B, P["white"]); T(262, y + 13, l[0], F, P["pale"]); T(262, y + 23, l[1], F, P["pale"])
    for m, x in [(("war-bonds", "field-post", "officers-mess")[i], 216)]: paste(Z(f"medals/{m}.png"), x, y + 18)
paste(Z("props/dog_jackrussell_sit.png"), 243, 95); star(242, 170, 2)
rf = rifle('con_walnut', 7); rf = rf.crop(rf.getbbox()); im.paste(rf, (262, 151 - rf.height), rf)  # rodová puška se zářezy, 1:1
rb = (232, 51); d.rectangle((rb[0], rb[1], rb[0] + 21, rb[1] + 9), fill=P["ink"])
for x, c in enumerate(["rust", "rust", "gold", "white", "olive", "olive", "white", "gold", "rust", "rust"]): d.rectangle((rb[0] + 1 + x * 2, rb[1] + 1, rb[0] + 2 + x * 2, rb[1] + 8), fill=P[c])
T(337, 194, "PORTRAIT FRAMES. THE LONGER YOU STAY:", B, P["gold"], True)
js = "import('%s/web/src/patron-frame.js').then(m=>{const o=[1,2,3,4].map(t=>{const a=[];const g={fillStyle:'',fillRect(x,y){a.push([x,y,this.fillStyle])}};m.drawTierFrame(g,t);return a});console.log(JSON.stringify(o))})" % R
fr = json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)  # přesně ta kresba, kterou má web
for i, px in enumerate(fr):
    x0, y0 = 211 + i * 69, 207; d.rectangle((x0 + 6, y0 + 6, x0 + 37, y0 + 37), fill=(43, 39, 34))
    s = Image.open(A + f"soldiers/{('hegemony', 'concord')[i % 2]}_south.png").convert("RGBA"); im.paste(s, (x0 + 6 + (32 - s.width) // 2, y0 + 6 + (32 - s.height) // 2), s)
    for x, y, c in px: im.putpixel((x0 + int(x), y0 + int(y)), tuple(int(c[k:k + 2], 16) for k in (1, 3, 5)))
    T(x0 + 22, 254, ["1 MONTH", "3 MONTHS", "6 MONTHS", "12 MONTHS"][i], F, P["white"], True)
T(96, 8, "MUD AND IRON", B, P["white"], True)
o = R + "/marketing/promo/patreon/post_xmas_patrons_1920x1080.png"; im.resize((W * K, H * K), Image.NEAREST).save(o); print(o)
