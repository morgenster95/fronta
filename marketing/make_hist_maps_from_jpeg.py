# Převod správných map uživatele (docs/canon/global.jpeg, basin.jpeg, 2720x1530) na pixelart (paleta Trench-24, Bayer dithering), bez nápisů a ikon.
# python marketing/make_hist_maps_from_jpeg.py -> art/world/hist_map.png (480x270 svět), hist_basin.png (480x270 přiblížená Basin)
import cv2, numpy as np, json
from PIL import Image
S = 2720 / 2000.0   # souřadnice v mřížkách ze snímků (šířka 2000) -> pixely originálu
C = lambda h: tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
PAL = [C(x) for x in '#0e0d0c #1c1a17 #2b2722 #3d3730 #524a3f #6b6152 #857a68 #a39782 #c4b8a0 #e3d9c3 #666d70 #8a9295 #2a3138 #141a2c #4b4560 #7e3b2a #a85a36 #d98f3f #c9c26a #6f7148 #52543a #8c8a5c #3f4230'.split()]
PAL = np.array(PAL, np.float32)
B = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], np.float32)
# okénka (x0,y0,x1,y1 v 2000-mřížce) k vymazání: titulek, rámeček, kompas, legenda, nápisy
CUT = {
 'global': dict(crop=(65, 135, 1935, 1062), whole=[(110,135,310,340),(1650,800,1945,1070),(480,20,1520,140)],
   boxes=[(810,200,1210,262),(990,270,1110,310),(685,335,785,390),(1335,340,1435,380),(1500,415,1885,500),(845,485,1050,535),(1110,485,1210,535),
          (75,495,305,615),(445,505,575,550),(350,565,565,645),(660,625,770,675),(1090,650,1165,690),(840,655,1025,710),(1345,625,1445,665),(1155,700,1290,740),
          (695,725,795,770),(840,750,1195,805),(1010,820,1095,860),(1275,840,1365,880),(615,905,725,940),(425,970,595,1035),(880,950,1125,1000),(1355,940,1450,975),(1375,975,1490,1040)]),
 'basin': dict(crop=(65, 135, 1940, 1065), whole=[(1740,860,1945,1070),(1560,990,1715,1060)],
   boxes=[(915,195,1145,232),(915,985,1115,1025),(740,455,925,495),(1065,455,1160,495),(70,535,225,598),(205,755,315,790),(235,455,350,500),(405,480,520,510),
          (300,520,435,560),(630,535,780,575),(790,570,900,630),(1150,570,1280,610),(1180,620,1330,660),(1260,640,1330,690),(1060,640,1160,690),(585,660,785,700),(1255,505,1335,545),
          (470,290,560,330),(1165,350,1285,385),(1420,450,1560,480),(1660,430,1830,480),(1650,630,1790,690),(1170,760,1360,800),(1030,625,1185,655),(960,655,1055,690),(870,590,960,620),
          (335,655,430,710),(530,670,630,700),(465,735,600,770),(690,945,860,975),(880,935,1030,975),(1010,1010,1100,1045),(930,1050,1040,1075),(1175,885,1290,935),(200,845,320,880),(540,860,700,885),(730,1030,880,1060)]),
}
def build(name, src, dst, W=480):
    im = cv2.imread(src)
    cfg = CUT[name]; x0, y0, x1, y1 = [int(v * S) for v in cfg['crop']]
    im = im[y0:y1, x0:x1]
    def box(bx):
        a, b, c, d = [int(v * S) for v in bx]
        return max(0, b - y0), max(0, d - y0), max(0, a - x0), max(0, c - x0)
    mask = np.zeros(im.shape[:2], np.uint8)
    for bx in cfg['boxes']:
        t, bt, l, r = box(bx); mask[t:bt, l:r] = 255
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    hsv0 = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    red = ((hsv0[..., 0] < 12) | (hsv0[..., 0] > 170)) & (hsv0[..., 1] > 90)
    dark = ((g < 125) & ~red).astype(np.uint8) * 255
    dark = cv2.dilate(dark, np.ones((9, 9), np.uint8))
    m = cv2.bitwise_and(mask, dark)
    for bx in cfg['whole']:
        t, bt, l, r = box(bx); m[t:bt, l:r] = 255
    clean = cv2.inpaint(im, m, 7, cv2.INPAINT_TELEA)
    clean = cv2.medianBlur(clean, 5)
    H = round(W * clean.shape[0] / clean.shape[1]); sm = cv2.resize(clean, (W, H), interpolation=cv2.INTER_AREA)
    sm = cv2.bilateralFilter(sm, 5, 28, 3)
    rgb = cv2.cvtColor(sm, cv2.COLOR_BGR2RGB).astype(np.float32)
    # posílit sytost (stará mapa je bledá) a stáhnout světlo na paletu hry
    hsv = cv2.cvtColor(rgb.astype(np.uint8), cv2.COLOR_RGB2HSV).astype(np.float32)
    hsv[..., 1] = np.clip(hsv[..., 1] * 1.25, 0, 255); hsv[..., 2] = np.clip(hsv[..., 2] * .86, 0, 255)
    rgb = cv2.cvtColor(hsv.astype(np.uint8), cv2.COLOR_HSV2RGB).astype(np.float32)
    thr = ((np.tile(B, (H // 4 + 1, W // 4 + 1))[:H, :W] + .5) / 16 - .5) * 22
    q = rgb + thr[..., None]
    d = ((q[:, :, None, :] - PAL[None, None, :, :]) ** 2).sum(-1)
    out = PAL[d.argmin(-1)].astype(np.uint8)
    Image.fromarray(out).save(dst); json.dump({'size': [W, H], 'crop': cfg['crop']}, open(dst.replace('.png', '.size.json'), 'w'))
    Image.fromarray(out).resize((W * 3, H * 3), Image.NEAREST).save(dst.replace('.png', '_x3.png'))
build('global', 'docs/canon/global.jpeg', 'art/world/hist_map.png')
build('basin', 'docs/canon/basin.jpeg', 'art/world/hist_basin.png')
