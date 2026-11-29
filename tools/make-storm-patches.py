from PIL import Image, ImageDraw
import math, os
C=dict(ink='#0e0d0c',dark='#1c1a17',mud='#3d3730',brown='#6b6152',pale='#c4b8a0',white='#e3d9c3',steel='#666d70',steel2='#8a9295',steel3='#2a3138',rust='#7e3b2a',rust2='#5c2a22',fire='#a85a36',gold='#d98f3f',yellow='#c9c26a',olive='#6f7148',olive2='#52543a',olive3='#8c8a5c',olive4='#3f4230')
W,H=25,27; CX=12
def new(): return Image.new('RGBA',(W,H),(0,0,0,0))
def rgb(c): return tuple(int(c[i:i+2],16) for i in (1,3,5))+(255,)
def px(im,x,y,c):
    if 0<=x<W and 0<=y<H: im.putpixel((x,y),rgb(c))
def mirror(im):
    for y in range(H):
        for x in range(CX): im.putpixel((W-1-x,y),im.getpixel((x,y)))
def poly_rows(im,rows,c):
    for y,hw in rows.items():
        for x in range(CX-hw,CX+hw+1): px(im,x,y,c)
def shield_rows(top,bot,hw):
    rows={}
    for y in range(top,bot+1):
        n=bot-top; k=top+n*0.5
        rows[y]=hw if y<k else max(0,int(round(hw-(y-k)*hw/(n*0.5))))
    return rows
def shield(im,co,cb,cf):
    poly_rows(im,shield_rows(0,25,11),co); poly_rows(im,shield_rows(1,24,10),cb); poly_rows(im,shield_rows(3,22,8),cf)
def circle(im,cy,r,co,cb,cf):
    for dy in range(-r-1,r+2):
        for dx in range(-r-1,r+2):
            d=math.hypot(dx,dy)
            if d<=r+0.8: px(im,CX+dx,cy+dy,co)
            if d<=r-0.2: px(im,CX+dx,cy+dy,cb)
            if d<=r-2.2: px(im,CX+dx,cy+dy,cf)
def diamond(im,cy,r,co,cb,cf):
    for dy in range(-r-1,r+2):
        for dx in range(-r-1,r+2):
            d=abs(dx)+abs(dy)
            if d<=r+1: px(im,CX+dx,cy+dy,co)
            if d<=r: px(im,CX+dx,cy+dy,cb)
            if d<=r-2: px(im,CX+dx,cy+dy,cf)
def bayonets(im,y0,span,c1,c2):
    for k in range(span):
        for (x,y) in [(CX-span//2+k,y0+k),(CX+span//2-k,y0+k)]:
            px(im,x,y,c1); px(im,x+1,y,c2) if x<CX else px(im,x-1,y,c2)
def pineapple(im,cy,c,cl,ci):
    for dy in range(-4,5):
        w=int(round(math.sqrt(max(0,16.5-dy*dy))))
        for dx in range(-w,w+1): px(im,CX+dx,cy+dy,ci if abs(dx)==w or abs(dy)==4 else c)
    for dy in (-2,0,2):
        for dx in range(-3,4):
            if (dx+dy)%2==0: px(im,CX+dx,cy+dy,cl)
    for dx in (-1,0,1): px(im,CX+dx,cy-5,ci)
def stick(im,top,c,ci,ch):
    for y in range(top,top+6):
        for x in range(CX-3,CX+4): px(im,x,y,ci if x in(CX-3,CX+3) or y in(top,top+5) else c)
    for y in range(top+6,top+16):
        for x in range(CX-1,CX+2): px(im,x,y,ci if x in(CX-1,CX+1) else ch)
def star(im,cy,c):
    pat=["....X....","....X....","...XXX...","XXXXXXXXX",".XXXXXXX.","..XXXXX..","..XX.XX..",".XX...XX."]
    for j,row in enumerate(pat):
        for i,ch in enumerate(row):
            if ch=='X': px(im,CX-4+i,cy-3+j,c)
def mstar(im,cx,cy,c):  # malá hvězda 5×5
    for dx,dy in [(0,-2),(0,-1),(-2,0),(-1,0),(0,0),(1,0),(2,0),(-1,1),(0,1),(1,1),(-1,2),(1,2)]: px(im,cx+dx,cy+dy,c)
def cog(im,cy,r,c,ci):
    for a in range(0,360,30):
        x=int(round(CX+(r+1)*math.cos(math.radians(a)))); y=int(round(cy+(r+1)*math.sin(math.radians(a))))
        for dx in(-1,0,1):
            for dy in(-1,0,1): px(im,x+dx,y+dy,ci)
    for dy in range(-r,r+1):
        for dx in range(-r,r+1):
            if dx*dx+dy*dy<=r*r+1: px(im,CX+dx,cy+dy,c if dx*dx+dy*dy>(r-2)**2 else ci)
def helmet(im,top,c,hl,ci,band):
    for j,hw in enumerate([2,3,4,5,6,6]):
        for x in range(CX-hw,CX+hw+1): px(im,x,top+j,ci if (abs(x-CX)==hw or j==0) else c)
    for x in range(CX-8,CX+9): px(im,x,top+6,ci)
    for x in range(CX-7,CX+8): px(im,x,top+7,band)
    for x in range(CX-8,CX+9): px(im,x,top+8,ci)
    for j in range(1,4): px(im,CX-3,top+j,hl)
def wheat(im,top,c,ci):
    for y in range(top,top+15): px(im,CX,y,ci)
    for k in range(5):
        y=top+1+k*2
        for dx,dy in [(-1,0),(-2,-1),(-2,0)]: px(im,CX+dx,y+dy,c)
    mirror(im)
    for y in range(top,top+15): px(im,CX,y,ci)
    px(im,CX,top-1,c); px(im,CX,top-2,c)
def laurel(im,cy,r,c,ci):
    for a in range(110,256,14):
        x=int(round(CX+r*math.cos(math.radians(a)))); y=int(round(cy+r*math.sin(math.radians(a))))
        for dx,dy in [(0,0),(-1,0),(0,-1),(-1,-1)]: px(im,x+dx,y+dy,c)
        px(im,x+1,y+1,ci); px(im,x,y+1,ci)
    mirror(im)
def flame(im,cy,c1,c2,c3):
    for j,hw in enumerate([0,1,1,2,2,2,1]):
        for x in range(CX-hw,CX+hw+1): px(im,x,cy-6+j,c1 if abs(x-CX)==hw and hw>0 else c2)
    px(im,CX,cy-3,c3); px(im,CX,cy-2,c3)
def stem(im,y0,y1,ci,cb):
    for y in range(y0,y1):
        for x in range(CX-1,CX+2): px(im,x,y,ci if x!=CX else cb)
def h_a():
    im=new(); shield(im,C['ink'],C['fire'],C['steel'])
    bayonets(im,5,14,C['steel2'],C['white']); stick(im,5,C['pale'],C['ink'],C['brown']); poly_rows(im,{22:4,23:2},C['rust'])
    return im
def h_b():
    im=new(); circle(im,13,11,C['ink'],C['rust'],C['steel']); cog(im,13,7,C['steel2'],C['steel3']); pineapple(im,13,C['pale'],C['steel2'],C['ink'])
    return im
def bolt(im,cy,c,ci):
    t=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(t)
    pts=[(14,cy-8),(7,cy+1),(12,cy+1),(10,cy+9),(18,cy-2),(13,cy-2)]
    d.polygon(pts,fill=rgb(ci)); d.polygon([(14,cy-7),(8,cy+0),(13,cy+0),(11,cy+7),(17,cy-1),(12,cy-1)],fill=rgb(c))
    bb=t.getbbox(); dx=CX-(bb[0]+bb[2]-1)//2
    im.alpha_composite(t,(dx,0))
def h_c():
    im=new(); circle(im,13,11,C['ink'],C['fire'],C['steel3']); bayonets(im,5,15,C['steel'],C['steel2']); bolt(im,13,C['white'],C['ink'])
    return im
def h_d():
    im=new(); diamond(im,13,12,C['ink'],C['rust'],C['steel']); stick(im,6,C['pale'],C['ink'],C['brown'])
    for k in range(5): px(im,CX-8+k,14+k,C['white']); px(im,CX+8-k,14+k,C['white'])
    return im
def c_a():
    im=new(); shield(im,C['ink'],C['gold'],C['olive2']); star(im,7,C['yellow']); pineapple(im,16,C['pale'],C['olive3'],C['ink'])
    return im
def c_b():
    im=new(); circle(im,13,11,C['ink'],C['gold'],C['olive2']); laurel(im,13,8,C['yellow'],C['olive4']); pineapple(im,13,C['pale'],C['olive3'],C['ink'])
    return im
def c_c():
    im=new(); diamond(im,13,12,C['ink'],C['gold'],C['olive2']); stem(im,13,22,C['ink'],C['brown']); flame(im,13,C['fire'],C['gold'],C['yellow'])
    mstar(im,6,13,C['yellow']); mstar(im,18,13,C['yellow'])
    return im
def c_d():
    im=new(); circle(im,13,11,C['ink'],C['yellow'],C['olive']); laurel(im,13,8,C['gold'],C['olive4']); star(im,13,C['white'])
    return im
def h_cd():
    im=new(); diamond(im,13,12,C['ink'],C['fire'],C['steel3']); bolt(im,13,C['white'],C['ink'])
    return im
def c_dd():
    im=new(); diamond(im,13,12,C['ink'],C['yellow'],C['olive']); star(im,13,C['white'])
    for x,y in [(CX-6,13),(CX+6,13),(CX,7),(CX,20)]: px(im,x,y,C['gold'])
    for x,y in [(CX-5,10),(CX+5,10),(CX-5,16),(CX+5,16)]: px(im,x,y,C['olive4'])
    return im
variants={'hegemony':[h_a,h_b,h_c,h_d,h_cd],'concord':[c_a,c_b,c_c,c_d,c_dd]}
os.makedirs('docs/mockups/storm',exist_ok=True)
sc=10; pad=24
sheet=Image.new('RGB',(pad+5*(W*sc+pad),2*(H*sc+60)+pad),C['dark']); d=ImageDraw.Draw(sheet)
for r,(side,fs) in enumerate(variants.items()):
    for i,f in enumerate(fs):
        im=f(); flip=im.transpose(Image.FLIP_LEFT_RIGHT)
        if im.tobytes()!=flip.tobytes(): print('NESYMETRICKÉ',side,i)
        im.save(f'docs/mockups/storm/{side}_{"abcde"[i]}.png')
        big=im.resize((W*sc,H*sc),Image.NEAREST); sheet.paste(big,(pad+i*(W*sc+pad),pad+r*(H*sc+60)),big)
        d.text((pad+i*(W*sc+pad),pad+r*(H*sc+60)+H*sc+8),f'{side.upper()} {"ABCDE"[i]}',fill=C['white'])
sheet.save('docs/mockups/storm_patch_variants.png'); print('ok')
