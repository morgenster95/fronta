# Mapa světa MUD & IRON (NÁVRH). Kreslí se v kódu v mřížce 192x150 a zvětší ×6, paleta podobná Trench-24.
# Použití: python docs/world/make_world_map.py  → docs/world/world_map.png, docs/world/emblems.png
import random, math
from PIL import Image, ImageDraw, ImageFont
random.seed(7)
W, H, K = 192, 150, 6
SEA=(46,67,84); SEA2=(55,78,96); HEG=(110,112,116); HEG2=(92,94,98); CON=(110,120,70); CON2=(94,104,58)
KHA=(196,160,100); ZAH=(176,138,84); NEU=(150,126,96); BAS=(122,98,70); ICE=(214,220,226)
INK=(20,16,14); CREAM=(232,222,196); RED=(168,66,40); WATER=(88,128,160)
im = Image.new('RGB', (W, H), SEA); d = ImageDraw.Draw(im)
for y in range(H):
    for x in range(W):
        if (x + y) % 7 == 0 and random.random() < .5: im.putpixel((x, y), SEA2)
def jag(pts, step=3, amp=1.6):
    out=[]
    for (x0,y0),(x1,y1) in zip(pts, pts[1:]+pts[:1]):
        n=max(1,int(math.hypot(x1-x0,y1-y0)/step))
        for i in range(n):
            t=i/n; out.append((x0+(x1-x0)*t+random.uniform(-amp,amp), y0+(y1-y0)*t+random.uniform(-amp,amp)))
    return out
def land(pts, col, col2, edge=True):
    p = jag(pts); d.polygon(p, fill=col)
    if edge: d.line(p + [p[0]], fill=INK, width=1)
    for _ in range(int(len(pts)*45)):
        x, y = random.randint(0,W-1), random.randint(0,H-1)
        if im.getpixel((x,y)) == col and (x*3+y*5) % 4 == 0: im.putpixel((x,y), col2)
# Hegemonie (sever): průmyslová říše na Nordhaven Sound
land([(14,12),(60,8),(110,10),(150,16),(158,36),(138,48),(118,54),(70,54),(40,52),(18,40)], HEG, HEG2)
# Basin: úzký pás mezi říšemi
land([(66,53),(120,53),(116,64),(122,78),(118,92),(70,92),(74,78),(68,64)], BAS, (104,82,58))
# Concord (jih od Basinu): svaz měst a farem
land([(22,88),(70,86),(120,88),(160,92),(170,112),(150,124),(100,120),(60,122),(28,112)], CON, CON2)
# daleký jih: Kharsun (západ) a Zahran (východ) za jižním mořem
land([(16,134),(52,128),(84,132),(88,150),(10,150)], KHA, (180,146,88))
land([(110,132),(150,126),(188,130),(192,150),(106,150)], ZAH, (162,126,74))
# ostrovy Skerry a Port Ember
for cx,cy in [(172,6),(182,10),(176,14)]: d.ellipse((cx-3,cy-2,cx+3,cy+2), fill=NEU, outline=INK)
land([(86,118),(100,118),(102,126),(88,127)], NEU, (136,112,84))
# Blackwater Canal: z dolů na severu přes Basin do Port Ember
canal=[(96,40),(96,54),(94,64),(97,74),(95,86),(96,98),(94,110),(93,120)]
d.line(canal, fill=WATER, width=2); d.line(canal, fill=INK, width=1)
# linie fronty (čárkovaná) přes Basin
for x in range(66,124,4): d.line((x,66,x+2,66), fill=RED, width=1)
# cesty a železnice
for a,b in [((60,28),(96,40)),((60,28),(40,44)),((70,98),(96,98)),((70,98),(50,108)),((96,98),(130,106))]: d.line((a,b), fill=(70,60,50), width=1)
# města
def city(x,y,col=CREAM,r=1): d.rectangle((x-r,y-r,x+r,y+r), fill=col, outline=INK)
for x,y in [(60,28),(40,44),(100,30),(130,26),(96,40)]: city(x,y)
for x,y in [(70,98),(50,108),(130,106),(110,100),(36,96)]: city(x,y)
city(60,28,(220,180,60),2); city(70,98,(220,180,60),2); city(94,122,CREAM,2)
for x,y in [(40,138),(66,134)]: city(x,y); 
for x,y in [(124,138),(160,134)]: city(x,y)
# kóty
for x,y in [(80,58),(104,60),(88,72),(106,80),(100,88)]: d.polygon([(x,y-2),(x+2,y+1),(x-2,y+1)], fill=INK)
# lesy a hory (dither)
for _ in range(120):
    x,y=random.randint(20,150),random.randint(14,50)
    if im.getpixel((x,y))==HEG: d.point((x,y),fill=(70,72,76))
img = im.resize((W*K,H*K), Image.NEAREST); d = ImageDraw.Draw(img)
fnt = lambda s: ImageFont.truetype('marketing/fonts/Silkscreen-Bold.ttf', s)
def label(x,y,t,s=15,col=CREAM,anchor='mm'):
    f=fnt(s)
    for dx,dy in [(-2,0),(2,0),(0,-2),(0,2),(2,2),(-2,-2)]: d.text((x*K+dx,y*K+dy),t,font=f,fill=INK,anchor=anchor)
    d.text((x*K,y*K),t,font=f,fill=col,anchor=anchor)
label(96,3,'NORDHAVEN SOUND',14,(160,190,210)); label(172,17,'SKERRY',11,(190,170,140))
label(60,20,'HEGEMONY',22,(230,230,235)); label(60,25,'Brenhold',11); label(40,50,'Hollenwerk',10); label(130,22,'Rothmund',10); label(104,36,'Cinderfell mines',10)
label(95,50,'BLACKWATER BASIN',13,(240,210,150)); label(78,60,'Verdel Ridge',9); label(112,57,'Hill 304',9); label(80,72,'Grey Mill',9); label(115,76,'Bone Quarry',9); label(108,86,'The Locks',9)
label(104,67,'FRONT',10,(240,120,90)); label(122,96,'Blackwater Canal',9,(150,200,230))
label(95,106,'CONCORD',22,(230,240,190)); label(70,104,'Aldermere',11); label(50,114,'Fenwick',10); label(130,112,'Saltmarsh',10)
label(94,128,'PORT EMBER',11,(235,215,170)); label(94,133,'(neutral)',9,(235,215,170))
label(48,144,'KHARSUN',17,(255,240,200)); label(46,138,'Sand Corps',9); label(150,144,'ZAHRAN',17,(255,235,190)); label(142,138,'the Emirate',9)
label(96,146,'THE SOUTH SEA',11,(160,190,210))
label(20,5,'MUD & IRON: THE WORLD (draft)',12,CREAM,'lm')
# kompas bez světových stran domovských zemí (jen severka)
d.polygon([(17*K,138*K),(20*K,146*K),(14*K,146*K)], fill=CREAM, outline=INK); label(17,134,'N',11)
img.save('docs/world/world_map.png')
# znaky států, 16x16 v mřížce ×10
E_ = Image.new('RGB',(5*18,22),(30,26,22)); e=ImageDraw.Draw(E_)
def flag(ox,base,stripe,shape,name):
    e.rectangle((ox+1,3,ox+15,15), fill=base, outline=INK); shape(ox)
def heg(ox): e.rectangle((ox+1,8,ox+15,10), fill=RED); e.rectangle((ox+7,4,ox+9,14), fill=(60,62,66))
def con(ox): e.polygon([(ox+8,5),(ox+9,8),(ox+12,8),(ox+10,10),(ox+11,13),(ox+8,11),(ox+5,13),(ox+6,10),(ox+4,8),(ox+7,8)], fill=(230,190,50))
def kha(ox): e.ellipse((ox+4,5,ox+12,13), fill=(190,50,40)); e.rectangle((ox+1,13,ox+15,15), fill=(90,110,60))
def zah(ox): e.polygon([(ox+8,4),(ox+13,9),(ox+8,14),(ox+3,9)], fill=(240,230,200)); e.ellipse((ox+6,7,ox+10,11), fill=(40,100,140))
def emb(ox): e.rectangle((ox+1,3,ox+15,9), fill=(40,50,70)); e.rectangle((ox+1,9,ox+15,15), fill=(200,110,40)); e.ellipse((ox+6,6,ox+10,12), fill=(240,200,80))
for i,(b,s,n) in enumerate([(HEG,heg,'H'),(CON,con,'C'),(KHA,kha,'K'),(ZAH,zah,'Z'),((90,80,70),emb,'E')]): flag(i*18,b,None,s,n)
E_.resize((E_.width*10,E_.height*10),Image.NEAREST).save('docs/world/emblems.png')
print('ok')
