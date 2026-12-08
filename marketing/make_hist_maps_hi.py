# Ostré mapy pro video newshist: správné mapy uživatele (docs/canon/*.jpeg) v původním rozlišení, bez nápisů/ikon (inpaint jen v maskách),
# jemné zvýraznění barev a ostrosti. Výstup art/world/hist_map_hi.jpg, hist_basin_hi.jpg (souřadnice v reelu zůstávají 480 px širokého prostoru).
import cv2, numpy as np, sys
sys.path.insert(0, 'marketing')
import importlib.util
src = open('marketing/make_hist_maps_from_jpeg.py').read().split('def build')[0]
ns = {}; exec(src, ns)
S, CUT = ns['S'], ns['CUT']
def build(name, srcf, dst):
    im = cv2.imread(srcf); cfg = CUT[name]; x0, y0, x1, y1 = [int(v * S) for v in cfg['crop']]
    im = im[y0:y1, x0:x1]
    def box(bx):
        a, b, c, d = [int(v * S) for v in bx]
        return max(0, b - y0), max(0, d - y0), max(0, a - x0), max(0, c - x0)
    mask = np.zeros(im.shape[:2], np.uint8)
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY); hsv0 = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    red = ((hsv0[..., 0] < 12) | (hsv0[..., 0] > 170)) & (hsv0[..., 1] > 90)
    dark = cv2.dilate(((g < 125) & ~red).astype(np.uint8) * 255, np.ones((9, 9), np.uint8))
    m = np.zeros(im.shape[:2], np.uint8)
    for bx in cfg['whole']:
        t, bt, l, r = box(bx); m[t:bt, l:r] = 255
    clean = cv2.inpaint(im, m, 9, cv2.INPAINT_TELEA)
    soft = cv2.GaussianBlur(clean, (0, 0), 3)
    mm = cv2.GaussianBlur(m, (0, 0), 4)[..., None] / 255.0
    clean = (clean * (1 - mm) + soft * mm).astype(np.uint8)
    hsv = cv2.cvtColor(clean, cv2.COLOR_BGR2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.22, 0, 255); hsv[..., 2] = np.clip(hsv[..., 2] * .9, 0, 255)
    out = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2BGR)
    bl = cv2.GaussianBlur(out, (0, 0), 2.0); out = cv2.addWeighted(out, 1.5, bl, -0.5, 0)
    cv2.imwrite(dst, out, [cv2.IMWRITE_JPEG_QUALITY, 90]); print(dst, out.shape)
build('global', 'docs/canon/global.jpeg', 'art/world/hist_map_hi.jpg')
build('basin', 'docs/canon/basin.jpeg', 'art/world/hist_basin_hi.jpg')
