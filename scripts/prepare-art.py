"""Prepare the rendered vehicle and environment art for the Phaser scenes.
Usage: python3 scripts/prepare-art.py /path/to/generated_images
Requires Pillow and numpy. Source filenames are the image generation IDs below.
"""
from PIL import Image, ImageDraw, ImageFilter, ImageOps
import numpy as np
import sys, json, glob
from pathlib import Path
src=Path(sys.argv[1]); out=Path(__file__).resolve().parents[1]/'assets'; out.mkdir(exist_ok=True)
def source(key): return Image.open(next(src.glob('*'+key+'*'))).convert('RGBA')
def save(im,name): im.save(out/(name+'.webp'),'WEBP',quality=90,method=6)
vehicles=[
 ('cee406',[(405,622,184),(1424,622,184)]),
 ('990a',[(460,645,175),(1464,645,175)]),
 ('b6b280',[(530,670,151),(1366,670,151)]),
 ('f7e6',[(376,793,228),(1145,792,228)])]
meta=[]; full=[]
for t,(key,ws) in enumerate(vehicles):
 im=source(key); a=np.asarray(im.getchannel('A')); ys,xs=np.where(a>100)
 box=(max(0,int(xs.min())-2),max(0,int(ys.min())-2),min(im.width,int(xs.max())+3),min(im.height,int(ys.max())+3))
 bw,bh=box[2]-box[0],box[3]-box[1]
 s=min((440 if t==3 else 600)/bw,350/bh); left=(630-bw*s)/2; top=365-bh*s
 def coord(x,y): return (left+(x-box[0])*s,top+(y-box[1])*s)
 def canvas(img):
  frame=Image.new('RGBA',(945,600))
  crop=img.crop(box).resize((round(bw*s*1.5),round(bh*s*1.5)),Image.Resampling.LANCZOS)
  frame.alpha_composite(crop,(round(left*1.5),round(top*1.5)))
  return frame
 full.append(canvas(im))
 wheel_mask=Image.new('L',im.size)
 draw=ImageDraw.Draw(wheel_mask)
 wheels=[]
 for j,(x,y,r) in enumerate(ws):
  draw.ellipse((x-r,y-r,x+r,y+r),fill=255)
  wx,wy=coord(x,y); wr=r*s; wheels.append(dict(x=round(wx,2),y=round(wy,2),r=round(wr,2)))
  crop=im.crop((x-r-2,y-r-2,x+r+3,y+r+3))
  m=Image.new('L',crop.size); ImageDraw.Draw(m).ellipse((2,2,2+2*r,2+2*r),fill=255)
  m=m.filter(ImageFilter.GaussianBlur(1.2))
  crop.putalpha(Image.fromarray((np.asarray(crop.getchannel('A')).astype(float)*np.asarray(m)/255).astype('uint8')))
  save(crop.resize((320,320),Image.Resampling.LANCZOS),f'wheel-{t}-{j}')
 alpha=np.asarray(im.getchannel('A')).astype(float)
 bodyalpha=Image.fromarray((alpha*(1-np.asarray(wheel_mask)/255)).astype('uint8'))
 hsv=np.array(im.convert('RGB').convert('HSV')); h=hsv[:,:,0].astype(int); sat=hsv[:,:,1].astype(int)
 selection=((h>236)|(h<15)) if t!=1 else ((h>23)&(h<48))
 selection &= sat>85
 # Preserve yellow detailing on the red monster truck and blue glass on all vehicles.
 frames=[]
 for hue in [None,145,32,100,185,230]:
  hh=hsv.copy()
  if hue is not None: hh[:,:,0][selection]=hue
  rgb=Image.fromarray(hh,'HSV').convert('RGB').convert('RGBA'); rgb.putalpha(bodyalpha)
  frames.append(canvas(rgb))
 sheet=Image.new('RGBA',(2835,1200))
 for i,f in enumerate(frames): sheet.alpha_composite(f,((i%3)*945,(i//3)*600))
 save(sheet,f'body-{t}')
 bounds=[*coord(box[0],box[1]),*coord(box[2],box[3])]
 # Distribute mud over the visible silhouette using a deterministic grid.
 fa=np.asarray(full[-1].getchannel('A'))
 spots=[]
 x0,y0,x1,y1=bounds
 for row in range(3):
  for col in range(6):
   x=x0+(col+.5+(row%2)*.12)*(x1-x0)/6
   y=y0+(row+.55)*(y1-y0)/3
   if fa[min(599,round(y*1.5)),min(944,round(x*1.5))]>180:
    spots.append([round(x,1),round(y,1),round(min(22,(x1-x0)/20),1)])
 meta.append(dict(wheels=wheels,bounds=[round(v,2) for v in bounds],spots=spots))
(Path(__file__).resolve().parents[1]/'sprites.js').write_text('const SpriteMeta = '+json.dumps(meta,separators=(',',':'))+';\n')
wash=source('10ace9').convert('RGB'); track=source('1cc442').convert('RGB')
save(wash,'wash'); save(track,'landscape')
soil=track.crop((0,int(track.height*.85),track.width,track.height)).resize((1000,150))
save(Image.new('RGB',(1,1)),'unused') if False else None
tile=Image.new('RGB',(2000,150));tile.paste(soil,(0,0));tile.paste(ImageOps.mirror(soil),(1000,0));save(tile,'soil')
icons=source('80889')
for i,name in enumerate(['sponge','brush','foam','water','dryer','cloth','paint','mud']):
 x=(i%4)*icons.width//4; y=(i//4)*icons.height//2
 icon=icons.crop((x,y,x+icons.width//4,y+icons.height//2))
 ab=icon.getchannel('A').point(lambda a: 255 if a>35 else 0).getbbox()
 if ab: icon=icon.crop(ab)
 icon.thumbnail((150,150),Image.Resampling.LANCZOS)
 pad=Image.new('RGBA',(160,160));pad.alpha_composite(icon,((160-icon.width)//2,(160-icon.height)//2));save(pad,'icon-'+name)
def preview(bg,t,name):
 bg=bg.resize((1000,560),Image.Resampling.LANCZOS).convert('RGBA')
 f=full[t].resize((round(630*1.09),round(400*1.09)),Image.Resampling.LANCZOS)
 if t==3: f=full[t].resize((535,340),Image.Resampling.LANCZOS);xy=(232,105)
 else: xy=(156,32)
 shadow=Image.new('RGBA',bg.size);d=ImageDraw.Draw(shadow);d.ellipse((200,418,800,447),fill=(20,32,40,85));bg.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(7)))
 bg.alpha_composite(f,xy);save(bg,'preview-'+name)
preview(wash,0,'wash');preview(track,3,'track')
