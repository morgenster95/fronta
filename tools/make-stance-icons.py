# Ikony denních postojů 16x16 (paleta Trench-24), kreslené v kódu, symetrické (levá polovina se zrcadlí).
# python tools/make-stance-icons.py  -> web/public/assets/ui/stance_<id>.png
from PIL import Image
import os
C={'.':None,'k':'#0e0d0c','p':'#e3d9c3','b':'#c4b8a0','s':'#a8aeb0','S':'#666d70','r':'#a83a2a','R':'#7e2a1f','g':'#e0a040','G':'#a86a28','w':'#8a6a44','W':'#5e4630'}
# levá polovina (8 sloupců), pravá se zrcadlí => vždy symetrické
H={
'letter':[
"........","........","........",
"kkkkkkkk",
"kpkbbbbb",
"kbpkbbbb",
"kbbpkbbb",
"kbbbpkbb",
"kbbbbpkk",
"kbbbbbpr",
"kbbbbbbp",
"kbbbbbbb",
"kkkkkkkk",
"........","........","........"],
'aim':[
".......k",
".....kkk",
"...kkSSk",
"..kSk..k",
"..kk...k",
".kS.....",
".kk.....",
"kkkkk..r",
"kkkkk..r",
".kk.....",
".kS.....",
"..kk...k",
"..kSk..k",
"...kkSSk",
".....kkk",
".......k"],
'digin':[
"........",
".....kkk",
"....kwkk",
"....kk.k",
".....kwk",
"......kw",
"......kw",
"......kw",
"......kW",
"...kkkkk",
"...ksssS",
"...ksssS",
"...ksssS",
"....ksss",
".....kss",
"......kk"],
'help':[
"........","..kkkkkk",".kpppppp",".kpppprr",".kpppprr",".kprrrrr",".kprrrrr",".kprrrrr",".kprrrrr",".kpppprr",".kpppprr",".kpppppp",".kbbbbbb","..kkkkkk","........","........"],
'mend':[
"........",
"..kkkkkk",
".kssssss",
".kssssss",
".kSSSSSS",
"..kkkkkk",
"......kw",
"......kw",
"......kw",
"......kw",
"......kw",
"......kW",
"......kW",
"......kW",
"......kk",
"........"],
'drill':[
"........",
"......kk",
".....kgg",
"....kggg",
"...kgGkk",
"..kgGk..",
".kgGk...",
".kkk..kk",
".....kgg",
"....kggg",
"...kgGkk",
"..kgGk..",
".kgGk...",
".kkk....",
"........","........"],
}
def draw(h):
  im=Image.new('RGBA',(16,16),(0,0,0,0))
  for y,row in enumerate(h):
    assert len(row)==8,(y,row)
    full=row+row[::-1]
    for x,ch in enumerate(full):
      if C[ch]: im.putpixel((x,y),tuple(int(C[ch][i:i+2],16) for i in (1,3,5))+(255,))
  return im
names=list(H)
sheet=Image.new('RGBA',(20*len(names)+4,24),(43,39,34,255))
for i,n in enumerate(names):
  im=draw(H[n]); im.save(f'web/public/assets/ui/stance_{n}.png'); sheet.alpha_composite(im,(4+i*20,4))
sheet.resize((sheet.width*8,sheet.height*8),Image.NEAREST).save('/tmp/icons16_x8.png')
sol=Image.open('/home/user/fronta/web/public/assets/soldiers/hegemony_south.png').convert('RGBA')
cmp=Image.new('RGBA',(160,40),(43,39,34,255)); cmp.alpha_composite(sol.crop(sol.getbbox()),(4,4))
for i,n in enumerate(names): cmp.alpha_composite(draw(H[n]),(30+i*20,14))
cmp.resize((cmp.width*6,cmp.height*6),Image.NEAREST).save('/tmp/icons16_vs_soldier.png')
