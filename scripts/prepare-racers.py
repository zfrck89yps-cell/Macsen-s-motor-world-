"""Prepare independently illustrated race trucks and rotating wheel sprites.
Pass six transparent side-view PNGs in course order. Source crops are measured
in a 580-pixel-wide preview of each alpha-bounded image.
"""
from PIL import Image,ImageDraw
from pathlib import Path
import json,sys
root=Path(__file__).resolve().parents[1];out=root/'assets'
prefixes=['580a','d1dc','bd17','a7a5','7145','84b9']
if len(sys.argv)>1: files=list(map(Path,sys.argv[1:]))
else: files=[next((root.parent/'generated_images').glob('exec-'+p+'*')) for p in prefixes]
wheels=[
 [(142,234,76),(434,234,76)],[(155,233,75),(444,233,75)],
 [(157,225,71),(421,225,71)],[(144,308,82),(435,308,82)],
 [(130,210,82),(465,210,82)],[(158,290,98),(450,290,98)]
]
def save(im,name):im.save(out/(name+'.webp'),'WEBP',quality=94,method=4)
meta=[]
for i,(file,ws) in enumerate(zip(files,wheels)):
 im=Image.open(file).convert('RGBA');im=im.crop(im.getchannel('A').getbbox())
 thumb=im.copy();thumb.thumbnail((580,400));tw,th=thumb.size
 scale=min(910/tw,550/th);nw,nh=round(tw*scale),round(th*scale)
 ox,oy=(945-nw)//2,575-nh
 full=Image.new('RGBA',(945,600));full.alpha_composite(im.resize((nw,nh),Image.Resampling.LANCZOS),(ox,oy))
 body=full.copy();data=[]
 for j,(cx,cy,r) in enumerate(ws):
  x=ox+cx/tw*nw;y=oy+cy/th*nh;rad=r/tw*nw
  box=(round(x-rad),round(y-rad),round(x+rad),round(y+rad))
  crop=full.crop(box);mask=Image.new('L',(crop.width*3,crop.height*3));d=ImageDraw.Draw(mask)
  d.ellipse((0,0,mask.width-1,mask.height-1),fill=255)
  mask=mask.resize(crop.size,Image.Resampling.LANCZOS)
  import numpy as np
  alpha=np.minimum(np.array(crop.getchannel('A')),np.array(mask));crop.putalpha(Image.fromarray(alpha))
  save(crop.resize((320,320),Image.Resampling.LANCZOS),f'racewheel-{i}-{j}')
  erase=Image.new('L',body.size);d=ImageDraw.Draw(erase);d.ellipse(box,fill=255)
  body.paste((0,0,0,0),(0,0),erase)
  data.append({'x':round(x/1.5,3),'y':round(y/1.5,3),'r':round(rad/1.5,3)})
 save(body,f'racer-{i}');meta.append(data)
 # Preview uses the full truck before the wheels are separated.
 bgname=['landscape','course-desert','course-snow','course-jungle','course-city','course-space'][i]
 bg=Image.open(out/(bgname+'.webp')).convert('RGBA').resize((480,270),Image.Resampling.LANCZOS)
 d=ImageDraw.Draw(bg);d.polygon([(0,236),(100,221),(190,237),(315,211),(480,230),(480,270),(0,270)],fill='#ba7542')
 truck=full.crop(full.getbbox());truck.thumbnail((235,160),Image.Resampling.LANCZOS)
 bg.alpha_composite(truck,((480-truck.width)//2,254-truck.height))
 save(bg.convert('RGB'),'preview-course-'+str(i))
p=root/'courses.js';s=p.read_text();start=s.index('  const racers=');end=s.index(';',start)+1
s=s[:start]+'  const racers='+json.dumps(meta,separators=(',',':'))+';'+s[end:]
p.write_text(s)
