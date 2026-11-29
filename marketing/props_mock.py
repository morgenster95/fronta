"""Náhled: rekvizity kreslené v kódu pixel-perfect ve správném měřítku (1 px = 5,8 cm) vedle vojáka (NENASAZENO, jen mockup)."""
import os, random
from PIL import Image, ImageDraw
ROOT=os.path.join(os.path.dirname(__file__),'..')
H=lambda s:tuple(int(s[i:i+2],16) for i in (0,2,4))+(255,)
K=dict(ink=H('0e0d0c'),d=H('1c1a17'),m0=H('2b2722'),m1=H('3d3730'),m2=H('524a3f'),m3=H('6b6152'),sand=H('857a68'),bone=H('a39782'),pale=H('c4b8a0'),white=H('e3d9c3'),
       steel=H('666d70'),grey=H('8a9295'),water=H('2a3138'),rust=H('7e3b2a'),rust2=H('5c2a22'),fire=H('a85a36'),gold=H('d98f3f'),yellow=H('c9c26a'),olive=H('6f7148'),olive2=H('545639'),olive3=H('8c8a5c'),olive4=H('3f4230'))
def new(w,h): return Image.new('RGBA',(w,h),(0,0,0,0))
def rect(im,x0,y0,x1,y1,c):
    for y in range(y0,y1+1):
        for x in range(x0,x1+1):
            if 0<=x<im.width and 0<=y<im.height: im.putpixel((x,y),K[c] if isinstance(c,str) else c)
def outline(im):
    src=im.copy()
    for y in range(im.height):
        for x in range(im.width):
            if src.getpixel((x,y))[3]==0:
                for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
                    X,Y=x+dx,y+dy
                    if 0<=X<im.width and 0<=Y<im.height and src.getpixel((X,Y))[3]>0: im.putpixel((x,y),K['ink']); break
    return im
def desk(w=29,h=17,top='m2',body='rust2',pad='olive2'):
    im=new(w+2,h+2); ox=1
    rect(im,ox,1,ox+w-1,5,top)                          # deska stolu (pohled shora-zepředu)
    rect(im,ox,1,ox+w-1,1,'m3')
    rect(im,ox+3,2,ox+w-4,4,pad)                         # podložka
    rect(im,ox+7,2,ox+11,3,'white'); rect(im,ox+14,3,ox+17,3,'pale'); rect(im,ox+w-8,2,ox+w-7,4,'ink') # papíry, kalamář
    rect(im,ox,6,ox+w-1,h-1,body)                        # čelo se zásuvkami
    rect(im,ox,6,ox+w-1,6,'m1')
    for sx in (ox+1,ox+w-8):
        rect(im,sx,8,sx+5,h-3,'m1'); rect(im,sx,8,sx+5,8,'rust'); px=sx+2; rect(im,px,10,px+1,10,'gold')
    rect(im,ox+9,8,ox+w-10,h-3,'m0')                     # místo pro nohy
    rect(im,ox,h-1,ox+2,h,'m0'); rect(im,ox+w-3,h-1,ox+w-1,h,'m0')
    return outline(im)
def shelf(w=17,h=34,frame='rust2',book=('rust','olive2','gold','steel','pale','fire')):
    im=new(w+2,h+2); ox=1
    rect(im,ox,1,ox+w-1,h,frame); rect(im,ox+1,2,ox+w-2,h-1,'m0')
    random.seed(7)
    for sy in (2,10,18,26):
        rect(im,ox+1,sy+7,ox+w-2,sy+7,'m3')
        x=ox+1
        while x<ox+w-2:
            bw=random.choice((1,2,2,3)); bh=random.choice((4,5,6)); c=random.choice(book)
            rect(im,x,sy+7-bh,min(x+bw-1,ox+w-2),sy+6,c); x+=bw
    rect(im,ox,1,ox+w-1,1,'m3')
    return outline(im)
def flag(c1,c2,star=False,w=24,h=41):
    im=new(w+2,h+2)
    rect(im,2,3,2,h,'m3'); rect(im,1,h-1,5,h,'m1'); rect(im,1,2,3,3,'gold')    # tyč, patka, špice
    rect(im,3,4,w-2,4+15,c1); rect(im,3,4,w-2,5,c2) if not star else None
    if star:
        for dx,dy in [(0,-2),(0,-1),(-2,0),(-1,0),(0,0),(1,0),(2,0),(-1,1),(0,1),(1,1),(-1,2),(1,2)]: im.putpixel((12+dx,12+dy),K['yellow'])
    else: rect(im,3,12,w-2,14,c2)
    for y in range(4,20): im.putpixel((w-2,y),K['m0'])
    return outline(im)
def stove(w=10,h=24):
    im=new(w+2,h+2)
    rect(im,4,1,6,10,'m1'); rect(im,3,10,7,11,'m0')               # komín
    rect(im,1,12,w,h-3,'m1'); rect(im,2,13,w-1,h-4,'m0'); rect(im,2,13,2,h-4,'m2'); rect(im,4,16,w-3,19,'rust'); rect(im,5,17,w-4,18,'fire') # dvířka
    rect(im,1,h-2,2,h,'ink'); rect(im,w-1,h-2,w,h,'ink')
    return outline(im)
def armchair(w=15,h=16,c='rust2',hi='rust'):
    im=new(w+2,h+2)
    rect(im,2,1,w-1,8,c); rect(im,3,2,w-2,7,hi)                  # opěradlo
    rect(im,1,6,3,h-3,c); rect(im,w,6,w+0,h-3,c); rect(im,w-2,6,w,h-3,c) # područky
    rect(im,3,9,w-3,h-3,hi); rect(im,3,9,w-3,9,c)
    rect(im,2,h-2,3,h,'m0'); rect(im,w-3,h-2,w-2,h,'m0')
    return outline(im)
items=[('desk Heg',desk()),('desk Con',desk(top='m3',body='olive2',pad='olive4')),('shelf',shelf()),('shelf Con',shelf(frame='m1',book=('olive','rust','yellow','pale','steel'))),
       ('flag Heg',flag(K['steel'],K['rust'])),('flag Con',flag(K['olive2'],K['yellow'],True)),('stove',stove()),('armchair',armchair()),('armchair Con',armchair(c='olive4',hi='olive2'))]
sold=Image.open(os.path.join(ROOT,'web/public/assets/soldiers/hegemony_south.png')).convert('RGBA').crop((5,0,27,32))
x=40; sheet=Image.new('RGBA',(40+sum(i.width+6 for _,i in items),50),(36,36,36,255))
sheet.alpha_composite(sold,(4,50-32))
for n,im in items: sheet.alpha_composite(im,(x,48-im.height)); x+=im.width+6
sheet=sheet.crop((0,0,x,50)); sheet.resize((sheet.width*8,sheet.height*8),Image.NEAREST).convert('RGB').save(os.path.join(ROOT,'docs/mockups/props_code_mock.png'))
print([ (n,i.size) for n,i in items])
