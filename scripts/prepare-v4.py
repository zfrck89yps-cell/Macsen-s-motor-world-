"""Build panel masks, mud, wheels, stickers, and wash brush textures."""
from PIL import Image,ImageDraw,ImageFilter,ImageOps
import numpy as np, json
from pathlib import Path
root=Path(__file__).resolve().parents[1]; out=root/'assets'
rng=np.random.default_rng(117)
meta=json.loads((root/'sprites.js').read_text().split(' = ',1)[1].rstrip().rstrip(';'))
def save(im,n): im.save(out/(n+'.webp'),'WEBP',quality=92,method=4)
def noise(w,h,scale):
 a=Image.fromarray(rng.integers(0,256,(max(2,h//scale),max(2,w//scale)),dtype=np.uint8))
 return np.asarray(a.resize((w,h),Image.Resampling.BICUBIC)).astype(float)/255
# Bounds in the 630 x 400 vehicle coordinate space.
polys=[
 [(12,181),(79,170),(143,128),(190,115),(335,116),(383,132),(444,184),(550,190),(610,217),(620,292),(610,340),(18,340)],
 [(12,175),(247,172),(258,102),(293,92),(397,93),(440,174),(565,177),(612,205),(620,310),(595,338),(12,338)],
 [(12,151),(30,128),(340,128),(361,111),(403,105),(455,116),(490,177),(585,196),(618,242),(620,334),(12,338)],
 [(95,125),(208,118),(245,67),(302,48),(400,49),(439,104),(492,128),(540,152),(541,231),(510,267),(96,268)]
]
for t in range(4):
 sheet=Image.open(out/f'body-{t}.webp').convert('RGBA')
 im=sheet.crop((0,0,945,600)); a=np.array(im); rgb=a[:,:,:3].astype(float)
 hsv=np.array(im.convert('RGB').convert('HSV')).astype(float); h,s,v=hsv[:,:,0],hsv[:,:,1],hsv[:,:,2]
 hue=((h<32)|(h>220)) if t!=1 else ((h>22)&(h<49))
 mask=Image.new('L',im.size);d=ImageDraw.Draw(mask);d.polygon([(round(x*1.5),round(y*1.5)) for x,y in polys[t]],fill=255)
 m=(np.asarray(mask)>0)&hue&(s>26)&(v>42)&(a[:,:,3]>180)
 # Dark seams and bright hardware retain their original appearance.
 lum=rgb.mean(axis=2);blur=np.asarray(Image.fromarray(lum.astype('uint8')).filter(ImageFilter.GaussianBlur(2.4))).astype(float)
 m &= (lum>blur*.60)
 # Leave lamps, roof beacons and rear lights untouched.
 yy,xx=np.mgrid[:600,:945];xx=xx/1.5;yy=yy/1.5
 exclusions=[[(16,207,63,258)],[(12,214,38,278)],[(385,55,520,105),(560,196,607,245)],[(96,135,126,192),(485,151,525,193)]]
 for x0,y0,x1,y1 in exclusions[t]:m &= ~((xx>=x0)&(xx<=x1)&(yy>=y0)&(yy<=y1))
 mm=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.45))
 panels=Image.new('RGBA',(2835,1200))
 for c,hueval in enumerate([0,145,32,100,185,230]):
  hh=hsv.copy();hh[:,:,0]=hueval;hh[:,:,1]=np.minimum(255,s*.92)
  recol=Image.fromarray(hh.astype('uint8'),'HSV').convert('RGBA');recol.putalpha(mm)
  panels.alpha_composite(recol,((c%3)*945,(c//3)*600))
 save(panels,f'panels-{t}')
 if '--panels-only' in __import__('sys').argv:continue
 # Composite silhouette including wheels for a continuous, textured coat of mud.
 for j,w in enumerate(meta[t]['wheels']):
  wh=Image.open(out/f'wheel-{t}-{j}.webp').convert('RGBA').resize((round(w['r']*3.04),)*2,Image.Resampling.LANCZOS)
  im.alpha_composite(wh,(round((w['x']-w['r']*1.013)*1.5),round((w['y']-w['r']*1.013)*1.5)))
 alpha=np.asarray(im.getchannel('A')).astype(float)/255
 broad=noise(945,600,55)*.55+noise(945,600,18)*.28+noise(945,600,5)*.12+noise(945,600,2)*.05
 cover=np.clip((broad-.27)*8,0,1)*alpha
 fine=noise(945,600,3);rough=noise(945,600,11)
 light=(broad-.5)*65+(fine-.5)*28+(rough-.5)*24
 cols=np.stack([np.clip(c+light*k,0,255) for c,k in [(121,1.25),(82,1.05),(47,.8)]],axis=2)
 mud=Image.fromarray(np.dstack([cols,cover*255]).astype('uint8'),'RGBA');save(mud,f'coat-{t}')
 # Each wheel design uses the same tyre silhouette. Hub colours preserve metallic shading.
 wheel=Image.open(out/f'wheel-{t}-0.webp').convert('RGBA')
 ar=np.array(wheel);Y,X=np.mgrid[:320,:320];rad=np.hypot(X-160,Y-160)/160
 hub=np.clip((.61-rad)*30,0,1)*np.clip((rad-.08)*35,0,1)
 for k,col in enumerate([(220,157,43),(41,147,239),(233,87,147),(45,190,128),(147,99,225),(231,69,57)],1):
  b=ar.copy();grey=ar[:,:,:3].mean(axis=2)/155
  for ch in range(3):b[:,:,ch]=np.clip(ar[:,:,ch]*(1-hub)+np.clip(col[ch]*grey,0,255)*hub,0,255)
  save(Image.fromarray(b),f'rim-{t}-{k}')
 # Sport hub with curved-looking five spokes, shaded over original metallic centre.
 sport=wheel.copy();d=ImageDraw.Draw(sport);d.ellipse((91,91,229,229),fill='#273541',outline='#b1c4cf',width=5)
 import math
 for q in range(5):
  a=q*2*math.pi/5
  pts=[(160+rr*math.cos(a+off),160+rr*math.sin(a+off)) for rr,off in [(15,-.5),(62,-.15),(62,.15),(25,.45)]]
  d.polygon(pts,fill='#cbdce5');d.line(pts[:2],fill='#f5ffff',width=3)
 d.ellipse((143,143,177,177),fill='#708899',outline='#e4f3fa',width=4);save(sport,f'rim-{t}-7')
if '--panels-only' in __import__('sys').argv:raise SystemExit
# Small glossy stickers.
for name,col in [('star','#ffc83d'),('bolt','#ffac2c'),('heart','#f35f92'),('smile','#ffe05b'),('dino','#42bd83')]:
 im=Image.new('RGBA',(256,256));d=ImageDraw.Draw(im)
 import math
 if name=='star':
  pts=[(128+(105 if i%2==0 else 48)*math.sin(i*math.pi/5),128-(105 if i%2==0 else 48)*math.cos(i*math.pi/5)) for i in range(10)]
 elif name=='bolt':pts=[(136,18),(51,145),(115,145),(91,239),(210,101),(143,101),(164,18)]
 elif name=='heart':
  pts=[(128+6*16*math.sin(a)**3,120-6*(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))) for a in np.linspace(0,2*math.pi,140)]
 elif name=='smile':pts=None;d.ellipse((25,25,231,231),fill='white');d.ellipse((34,34,222,222),fill=col,outline='#bd841f',width=5)
 else:pts=[(27,171),(61,129),(90,131),(110,82),(146,45),(185,48),(213,74),(216,104),(181,115),(169,143),(182,180),(157,189),(139,164),(112,166),(94,198),(69,198),(77,170),(46,187)]
 if pts:
  d.polygon(pts,fill='white');d.line(pts+[pts[0]],fill='white',width=12,joint='curve');d.polygon(pts,fill=col);d.line(pts+[pts[0]],fill='#78552a',width=3,joint='curve')
 if name=='smile':
  for x in [92,163]:d.ellipse((x-9,91,x+9,113),fill='#563f30')
  d.arc((83,111,174,172),0,180,fill='#67422e',width=8)
 if name=='dino':d.ellipse((181,68,194,81),fill='#244b46')
 save(im,'sticker-'+name)
# Brush overlay extracted from the background, repeated vertically for rotation.
bg=Image.open(out/'wash.webp').convert('RGB')
for side,box in [('left',(60,124,130,302)),('right',(671,124,739,302))]:
 # Coordinates correspond to the 800-wide preview of the background.
 crop=bg.crop(tuple(round(v*(bg.width/800 if i%2==0 else bg.height/410)) for i,v in enumerate(box)))
 crop=crop.resize((96,240),Image.Resampling.LANCZOS)
 tile=Image.new('RGB',(96,480));tile.paste(crop);tile.paste(ImageOps.flip(crop),(0,240));save(tile,'wash-brush-'+side)
