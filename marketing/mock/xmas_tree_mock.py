# Náhled vánočních stromků kreslených v kódu přímo v cílové velikosti (1 px = 5,8 cm; voják 19×30 px). Svíčky = bílý pixel + žlutý plamen.
from PIL import Image
P={k:tuple(int(v[i:i+2],16) for i in (0,2,4))+(255,) for k,v in {"ink":"0e0d0c","dark":"1c1a17","mud1":"3d3730","mud2":"524a3f","sand":"857a68","bone":"a39782","pale":"c4b8a0","white":"e3d9c3","olive":"6f7148","khaki":"8c8a5c","rust":"7e3b2a","blood":"5c2a22","fire":"a85a36","gold":"d98f3f","yellow":"c9c26a","grey":"8a9295","steel":"666d70"}.items()}
G1,G2,G3=(34,52,36,255),(46,74,46,255),(62,96,58,255)  # jedle: tmavá, střední, světlá (odstíny z Trench-24 zeleně → při nasazení přemapovat na nejbližší)
def tree(h=18, box=False, star=True, flame=True):
    w=h*2//3|1; im=Image.new('RGBA',(w+2,h+3),(0,0,0,0)); c=w//2+1
    tiers=4; th=(h-4)//tiers
    for t in range(tiers):
        top=1+t*th; half=1+t*(w//2-1)//(tiers-1) if tiers>1 else 1
        for y in range(top,top+th+1):
            span=max(0,round(half*(y-top+1)/(th+1)))+ (1 if t else 0)
            for x in range(c-span,c+span+1):
                col=G3 if x<c-span+2 and span>1 else G2 if (x+y)%3 else G1
                im.putpixel((x,y),col)
    # kmen
    for y in range(h-3,h): im.putpixel((c,y),P['mud2'])
    if box:
        for x in range(c-4,c+5):
            for y in range(h-2,h+2): im.putpixel((x,y),P['olive'] if y<h+1 else P['dark'])
        for x in range(c-4,c+5): im.putpixel((x,h-2),P['khaki'])
    if star: im.putpixel((c,0),P['gold'])
    # svíčky: bílý pixel + plamen nad ním, na koncích větví
    spots=[(c,2+th),(c-2,2+2*th-1),(c+2,2+2*th-1),(c-3,2+3*th-1),(c+3,2+3*th-1),(c,2+3*th)]
    for x,y in spots:
        if 0<=y<h: im.putpixel((x,y),P['white']);
        if flame and y-1>=0: im.putpixel((x,y-1),P['yellow'] if (x+y)%2 else P['gold'])
    return im
sol=Image.open('web/public/assets/soldiers/hegemony@idle_south_0.png').convert('RGBA'); sol=sol.crop(sol.getbbox())
S=Image.new('RGBA',(150,50),(58,50,40,255)); x=6
S.alpha_composite(sol,(x,46-sol.height)); x+=sol.width+8
for h,b in ((14,False),(18,False),(22,False),(18,True),(24,True)):
    t=tree(h,b); S.alpha_composite(t,(x,46-t.height)); x+=t.width+8
S.resize((S.width*8,S.height*8),Image.NEAREST).save('marketing/mock/xmas_tree_mock.png'); print(sol.size)
