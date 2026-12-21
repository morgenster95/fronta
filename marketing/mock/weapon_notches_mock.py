# Náhled zářezů kills na pažbě rodové pušky (tally po pěti), kresleno v kódu přes sprity z PixelLabu
from PIL import Image, ImageDraw
import numpy as np
INK=(14,13,12,255); BONE=(227,217,195,255); GOLD=(217,143,63,255)
def lum(c): return 0.3*c[0]+0.59*c[1]+0.11*c[2]
def notch(im, kills):
    im=im.copy(); a=np.array(im); d=ImageDraw.Draw(im); h,w=a.shape[:2]
    # oblast pažby: prvních ~34 % délky; svisle střed nepoškozené části (bez popruhu a spouště)
    x0,x1=16,46
    ys=[y for y in range(h) if sum(a[y,x,3]>0 for x in range(x0,x1))>=0.7*(x1-x0)]
    if not ys: print('bez pazby',w,h); return im
    top=ys[0]+2; 
    groups=[5]*(kills//5)+([kills%5] if kills%5 else [])
    per_row=(x1-x0)//9
    for gi,g in enumerate(groups):
        r,cg=divmod(gi,per_row); ox=x0+2+cg*9; oy=top+r*7
        if oy+5>ys[-1]-2: break
        col=BONE if lum(a[oy+2,ox+1])<110 else INK
        for k in range(min(g,4)): d.line([(ox+k*2,oy),(ox+k*2,oy+4)],fill=col)
        if g==5: d.line([(ox-1,oy+4),(ox+7,oy)],fill=col)
    return im
def build(fac,names,levels,out):
    base=[Image.open(f'art/weapons/{fac}_{n}.png') for n in names]
    W=max(b.width for b in base)+20; H=max(b.height for b in base)+14
    sheet=Image.new('RGBA',(W*len(levels),H*len(names)),(48,45,40,255))
    for j,n in enumerate(names):
        for i,k in enumerate(levels):
            sheet.alpha_composite(notch(base[j],k),(i*W+10,j*H+7))
    return sheet.resize((sheet.width*3,sheet.height*3),Image.NEAREST)
lv=[0,7,23,48]
a=build('heg',['brown','grey','rust','black'],lv,''); b=build('con',['beech','ash','olive','walnut'],lv,'')
s=Image.new('RGBA',(a.width,a.height+b.height+40),(30,28,24,255)); s.alpha_composite(a,(0,0)); s.alpha_composite(b,(0,a.height+40))
s.convert('RGB').save('marketing/mock/weapon_notches_mock.png'); print(s.size)
