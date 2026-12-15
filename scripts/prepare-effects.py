"""Generate small shaded game effects and track props. Requires Pillow and numpy."""
from PIL import Image,ImageDraw,ImageFilter
import numpy as np, random
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'assets'
def save(im,name): im.save(out/(name+'.webp'),'WEBP',quality=92,method=6)
N=256
yy,xx=np.mgrid[0:N,0:N]
for seed in range(3):
 rng=random.Random(32+seed); noise=np.random.default_rng(seed)
 mask=Image.new('L',(N,N));d=ImageDraw.Draw(mask)
 d.ellipse((48,55,204,197),fill=255)
 for j in range(23):
  a=j*2*np.pi/23;cx=126+75*np.cos(a)+rng.uniform(-9,9);cy=126+64*np.sin(a)+rng.uniform(-8,8);r=rng.uniform(12,31)
  d.ellipse((cx-r,cy-r*.82,cx+r,cy+r*.82),fill=255)
 for j in range(13):
  a=rng.uniform(0,2*np.pi);cx=126+rng.uniform(96,113)*np.cos(a);cy=126+rng.uniform(86,108)*np.sin(a);r=rng.uniform(2,7)
  d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=255)
 alpha=np.asarray(mask).astype(float)/255
 soft=np.asarray(mask.filter(ImageFilter.GaussianBlur(4))).astype(float)/255
 grain=noise.normal(0,2.5,(N,N))
 light=10*(1-yy/N)+8*np.sin(xx/23+yy/31)+grain
 edge=np.clip(soft*1.5,0,1)
 rgb=np.stack([np.clip(c+light*scale-18*(1-edge),0,255) for c,scale in [(111,1.4),(76,1.1),(43,.8)]],axis=2)
 im=Image.fromarray(np.dstack((rgb,alpha*255)).astype('uint8'),'RGBA')
 highlights=Image.new('RGBA',(N,N));d=ImageDraw.Draw(highlights)
 for j in range(15):
  x=rng.randint(70,180);y=rng.randint(73,169);r=rng.randint(2,7)
  d.ellipse((x-r,y-r*.45,x+r,y+r*.45),fill=(185,139,84,125))
 highlights.putalpha(Image.fromarray((np.asarray(highlights.getchannel('A'))*alpha).astype('uint8')))
 im.alpha_composite(highlights);save(im,'mud-'+str(seed))
# Draw props at high resolution then downsample for smooth edges.
S=256
for kind in ['crate','barrel']:
 im=Image.new('RGBA',(S,S));d=ImageDraw.Draw(im)
 if kind=='crate':
  d.rounded_rectangle((22,27,235,232),18,fill='#704019')
  d.rounded_rectangle((26,19,225,216),15,fill='#ba7834',outline='#edb66d',width=5)
  d.rounded_rectangle((43,38,209,196),7,fill='#a9632c')
  for x in [79,123,166]:
   d.line((x,40,x,193),fill='#874a22',width=3)
  d.line((48,187,202,46),fill='#75421e',width=24)
  d.line((47,181,201,40),fill='#dc9950',width=17)
  for x,y in [(35,32),(214,32),(35,203),(214,203)]:
   d.ellipse((x-4,y-4,x+4,y+4),fill='#654829');d.ellipse((x-2,y-3,x+1,y),fill='#f5d69b')
 else:
  d.rounded_rectangle((50,18,206,238),35,fill='#255777')
  for x in range(55,202):
   l= int(52+65*np.sin((x-55)/147*np.pi))
   d.line((x,42,x,207),fill=(34+l//2,87+l//2,119+l//2,255),width=1)
  for y in [57,168]:
   d.rounded_rectangle((48,y,208,y+24),9,fill='#245472')
   d.line((57,y+5,198,y+5),fill='#8bc8df',width=4)
  d.ellipse((50,15,206,54),fill='#2d6684',outline='#a3d4e4',width=5)
  d.ellipse((68,24,188,43),fill='#518ba6')
  d.ellipse((158,25,175,36),fill='#234a64')
 save(im.resize((144,144),Image.Resampling.LANCZOS),'prop-'+kind)
