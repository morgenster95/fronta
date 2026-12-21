# Mockup rodové pušky (NÁVRH): puška 64x16 v paletě Trench-24, zářezy podle kills, ×6 nejbližším sousedem
import sys; sys.path.insert(0,'marketing')
from PIL import Image, ImageDraw
import importlib.util
spec=importlib.util.spec_from_file_location('mp','marketing/make_posts.py')
P={k:tuple(int(v[i:i+2],16) for i in (0,2,4)) for k,v in {
 "ink":"0e0d0c","dark":"1c1a17","mud0":"2b2722","mud1":"3d3730","mud2":"524a3f","mud3":"6b6152","sand":"857a68","bone":"a39782",
 "pale":"c4b8a0","white":"e3d9c3","grey":"8a9295","steel":"666d70","khaki":"8c8a5c","olive":"6f7148","rust":"7e3b2a",
 "blood":"5c2a22","fire":"a85a36","gold":"d98f3f","yellow":"c9c26a","water":"2a3138"}.items()}
WOODS={'walnut':('mud1','mud2','mud3'),'oak':('rust','fire','gold'),'ash':('sand','bone','pale'),'dark':('dark','mud0','mud1'),
       'olive':('olive','khaki','yellow'),'red':('blood','rust','fire')}
def rifle(wood='walnut', trim='steel', kills=0, worn=0):
    w=Image.new('RGBA',(64,16),(0,0,0,0)); d=ImageDraw.Draw(w)
    dk,md,lt=[P[c] for c in WOODS[wood]]
    # pažba (vlevo), hlaveň vpravo
    d.polygon([(2,5),(22,5),(24,8),(22,11),(6,13),(2,12)],fill=md)
    d.line([(2,5),(22,5)],fill=lt); d.line([(2,12),(6,13),(22,11)],fill=dk)
    d.rectangle((2,5,3,12),fill=P['ink']) # botka
    d.rectangle((24,6,42,9),fill=dk); d.line([(24,6),(42,6)],fill=lt)   # předpažbí
    d.rectangle((22,5,30,8),fill=P['steel']); d.line([(22,5),(30,5)],fill=P['grey']) # závěr
    d.rectangle((31,6,61,7),fill=P['steel']); d.line([(31,6),(61,6)],fill=P['grey']) # hlaveň
    d.rectangle((61,5,62,7),fill=P['ink'])                                           # mířidlo
    d.rectangle((40,5,41,9),fill=P[trim])                                            # kroužek
    d.rectangle((26,9,28,10),fill=P['ink'])                                          # spoušťový oblouk
    d.point((27,9),fill=P['steel'])
    if worn: # oděrky
        for x,y in [(8,7),(14,6),(20,10),(30,8)][:worn]: d.point((x,y),fill=P['pale'])
    # zářezy kills na pažbě: sloupce od botky, 1 zářez = 1 kill do 20, pak mosazné body
    n=min(kills,20)
    for i in range(n):
        x=5+(i%10)*2; y=8+(i//10)*2
        d.point((x,y),fill=P['ink'])
    if kills>=10: d.rectangle((24,10,25,11),fill=P['gold'])            # mosazný pásek
    if kills>=30:
        d.rectangle((43,6,44,9),fill=P['gold']); d.rectangle((9,5,10,5),fill=P['gold']) # kování a rytina
    return w
def card(im,x,y,title,sub,rif):
    d=ImageDraw.Draw(im)
    d.rectangle((x,y,x+420,y+200),fill=P['mud0'],outline=P['mud3'])
    big=rif.resize((64*6,16*6),Image.NEAREST); im.paste(big,(x+18,y+30),big)
    d.text((x+12,y+8),title,fill=P['white']); d.text((x+12,y+160),sub,fill=P['bone'])
im=Image.new('RGB',(900,660),P['dark'])
rows=[('Fresh: 6th soldier, no kills','walnut',0,0,'steel'),('Veteran: 12 kills, brass band','oak',12,2,'steel'),('Legend: 34 kills, brass fittings','ash',34,3,'gold')]
for i,(t,wd,k,wr,tr) in enumerate(rows):
    card(im,20,20+i*210,'FAMILY RIFLE - '+t,f'{wd} stock · family weapon since generation 6',rifle(wd,tr,k,wr))
vs=Image.new('RGB',(420,630),P['mud0']); d=ImageDraw.Draw(vs); d.text((12,8),'VARIANTS (stock wood, 6 of N)',fill=P['white'])
for i,wd in enumerate(WOODS):
    r=rifle(wd,'steel',8,1).resize((64*3,16*3),Image.NEAREST); vs.paste(r,(14,40+i*98),r); d.text((220,60+i*98),wd,fill=P['bone'])
im.paste(vs,(460,20))
im.save('marketing/mock/family_weapon_mock.png')
