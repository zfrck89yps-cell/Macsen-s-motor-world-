"""Build the additional artwork used by the wash and six race courses."""
from PIL import Image,ImageDraw,ImageFilter,ImageOps
from pathlib import Path
import numpy as np, math
root=Path(__file__).resolve().parents[1];out=root/'assets';gen=root.parent/'generated_images'
def save(im,name): im.save(out/(name+'.webp'),'WEBP',quality=92,method=4)
for prefix,name in [('exec-5ec','jungle'),('exec-32bb','city'),('exec-f5a','space')]:
 im=Image.open(next(gen.glob(prefix+'*.png'))).convert('RGB');im.thumbnail((1600,900));save(im,'course-'+name)
# Crop the arch above the wash, retaining the nozzles and the floor.
bg=Image.open(out/'wash.webp').convert('RGB')
save(bg.crop((0,round(bg.height*85/560),bg.width,bg.height)).resize((1000,560),Image.Resampling.LANCZOS),'wash-open')
# Metallic wheel designs. Preserve the original tyre and use different tread patterns.
styles=['Factory','Split spoke','Off road','Mesh','Deep dish','Beadlock']
for typ in range(4):
 src=Image.open(out/f'wheel-{typ}-0.webp').convert('RGBA').resize((320,320),Image.Resampling.LANCZOS)
 for style in range(1,6):
  im=src.copy();d=ImageDraw.Draw(im)
  if style in (2,5):
   for k in range(32):
    a=2*math.pi*k/32
    pts=[(160+r*math.cos(a+v),160+r*math.sin(a+v)) for r,v in [(131,-.035),(151,-.055),(151,.035),(131,.055)]]
    d.polygon(pts,fill='#39424a',outline='#606972')
  d.ellipse((49,49,271,271),fill='#88949b',outline='#dbe6ec',width=5)
  d.ellipse((57,57,263,263),fill='#303940',outline='#b9c5ca',width=5)
  d.ellipse((75,75,245,245),fill='#505960',outline='#69757a',width=2)
  for k in range(24):
   a=2*math.pi*k/24;cx=160+68*math.cos(a);cy=160+68*math.sin(a)
   d.ellipse((cx-2,cy-2,cx+2,cy+2),fill='#222b31')
  count=[0,5,6,10,5,8][style]
  for k in range(count):
   a=2*math.pi*k/count
   offsets=[-.12,.12] if style in (1,3) else [0]
   for off in offsets:
    pts=[(160+r*math.cos(a+off+b),160+r*math.sin(a+off+b)) for r,b in [(20,-.25),(92,-.085),(99,.075),(35,.23)]]
    d.polygon(pts,fill='#abb8bf',outline='#e0e8eb');d.line(pts[:2],fill='#f0f5f7',width=3)
  if style in (4,5):
   for k in range(12):
    a=2*math.pi*k/12;cx=160+101*math.cos(a);cy=160+101*math.sin(a)
    d.ellipse((cx-3,cy-3,cx+3,cy+3),fill='#edf5f8',outline='#53616a')
  d.ellipse((138,138,182,182),fill='#818d96',outline='#e1ebef',width=5)
  for k in range(5):
   a=2*math.pi*k/5;cx=160+30*math.cos(a);cy=160+30*math.sin(a)
   d.ellipse((cx-4,cy-4,cx+4,cy+4),fill='#d5e1e7',outline='#56616b')
  save(im,f'tread-{typ}-{style}')
# Racing decals with transparent edges.
for name in ['flag','number','flame','stripe','wing','rally']:
 im=Image.new('RGBA',(256,256));d=ImageDraw.Draw(im)
 if name=='flag':
  d.line((52,222,82,35),fill='#f1f4f5',width=12)
  for y in range(4):
   for x in range(6):
    xx=84+x*23-y*3;yy=39+y*23+round(8*math.sin(x))
    d.polygon([(xx,yy),(xx+23,yy+2),(xx+20,yy+25),(xx-3,yy+23)],fill='#f5f5ee' if (x+y)%2 else '#26343d')
 elif name in ('number','rally'):
  d.rounded_rectangle((38,36,218,218),radius=35,fill='#f7eee1',outline='#233642',width=9)
  from PIL import ImageFont
  font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',130)
  d.text((128,120),'1' if name=='number' else '7',font=font,anchor='mm',fill='#253746')
 elif name=='flame':
  pts=[(21,172),(74,119),(51,119),(124,48),(113,104),(178,64),(163,107),(227,89),(204,160),(159,207),(87,216)]
  d.polygon(pts,fill='#ff5a29',outline='#fff0a5',width=7);d.polygon([(59,169),(132,119),(122,145),(191,111),(155,178),(100,195)],fill='#ffd342')
 elif name=='stripe':
  for y in [65,112,159]:d.polygon([(18,y+25),(182,y-18),(234,y-15),(70,y+30)],fill='#f9d14a',outline='#fff2bc',width=4)
 else:
  d.polygon([(18,143),(115,113),(68,65),(154,101),(238,69),(184,147),(131,180),(46,184)],fill='#dae8ee',outline='#27404e',width=7)
 save(im,'decal-'+name)
