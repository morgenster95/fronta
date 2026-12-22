"""Nůž s rukou pro detail pažby (reel familyrifle): varianta vpravo nahoře z archu PixelLab art/cine/knife_hand_a.png → art/cine/knife_hand.png.
Pleť na tón vojáků (#db9b71), rukáv na šedou Hegemonie, rukáv prodloužený šikmo mimo obraz. Velikost se nemění (1:1)."""
import os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "art", "cine")
s = Image.open(os.path.join(R, "knife_hand_a.png")).convert("RGBA").crop((64, 0, 128, 64)); s = s.crop(s.getbbox()); w, h = s.size; p = s.load()
hx = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
SKIN = {"#d98f3f": "#db9b71", "#a85a36": "#b0704c", "#7e3b2a": "#7e4a38", "#c4b8a0": "#f0c09a", "#e3d9c3": "#f0c09a", "#c9c26a": "#f0c09a", "#a39782": "#f0c09a"}
COAT = {"#857a68": "#8a9295", "#6b6152": "#666d70", "#524a3f": "#4b5357", "#3d3730": "#363d42", "#2b2722": "#22282c", "#8c8a5c": "#8a9295", "#6f7148": "#666d70"}
SK, CO = {hx(a): hx(b) for a, b in SKIN.items()}, {hx(a): hx(b) for a, b in COAT.items()}
for y in range(h):
    for x in range(w):
        if p[x, y][3] < 128: p[x, y] = (0, 0, 0, 0); continue
        c = p[x, y][:3] + (255,)
        sleeve = x - 0.62 * (h - y) > 13.5 and x > 34 and y > 28   # manžeta a rukáv
        guard = x < 32 and x + y < 51 and y < 30
        if sleeve and c not in SK or sleeve and c == hx("#857a68"): p[x, y] = CO.get(c, c)
        elif not guard and x > 20 and y > 20: p[x, y] = SK.get(c, c)
o = Image.new("RGBA", (w + 60, h + 60)); q = o.load()
for y in range(h + 60):
    for x in range(w + 60):
        a, b = x, y
        while a > w - 2 or b > h - 2: a -= 5; b -= 5
        if a >= 0 and b >= 0: q[x, y] = p[a, b]
o.save(os.path.join(R, "knife_hand.png")); print(w, h)
