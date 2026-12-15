"""Prepare compact, aligned wash art and photographic wheel variants."""
from PIL import Image,ImageDraw,ImageFilter,ImageOps
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates
import subprocess,tempfile
root=Path(__file__).resolve().parents[1];out=root/'assets'
def save(im,name,quality=91):im.save(out/(name+'.webp'),'WEBP',quality=quality,method=6)
# Lift the wash artwork, leaving the floor at the bottom of the scene.
bg=Image.open(out/'wash-open.webp').convert('RGB').crop((0,20,1000,560)).resize((1000,560),Image.Resampling.LANCZOS)
save(bg,'wash-lift',94)
# Exact silhouettes in the original wash-open image. All frames share the same
# outline and only the surface moves around the cylinder.
polys=[
 [(77,127),(82,116),(96,109),(129,109),(146,117),(158,130),(162,149),(162,353),(157,373),(143,385),(99,385),(83,374),(76,351)],
 [(838,129),(846,115),(864,109),(896,109),(913,119),(921,137),(923,351),(919,370),(908,383),(862,385),(844,376),(837,359)]]
a=np.asarray(bg)
for side,(x0,poly) in enumerate(zip([72,834],polys)):
 w,h=96,304;y0=88
 pts=[(x-x0,round((y-20)*560/540)-y0) for x,y in poly]
 mask=Image.new('L',(w*4,h*4));ImageDraw.Draw(mask).polygon([(x*4,y*4) for x,y in pts],fill=255)
 mask=mask.resize((w,h),Image.Resampling.LANCZOS)
 m=np.array(mask);crop=np.array(bg.crop((x0,y0,x0+w,y0+h)))
 sheet=Image.new('RGBA',(w*12,h))
 for frame in range(12):
  arr=crop.copy()
  if frame:
   for y in range(h):
    cols=np.flatnonzero(m[y]>100)
    if len(cols)<3:continue
    lo,hi=cols[0],cols[-1];u=np.clip((np.arange(w)-lo)/(hi-lo)*2-1,-1,1)
    sx=lo+(np.sin(np.arcsin(u)+frame*2*np.pi/12)+1)*(hi-lo)/2
    for c in range(3):arr[y,:,c]=map_coordinates(crop[:,:,c], [np.full(w,y),sx],order=1,mode='nearest')
  im=Image.fromarray(arr,'RGB').convert('RGBA');im.putalpha(mask);sheet.paste(im,(frame*w,0))
 save(sheet,'brush-spin-'+str(side),90)
for t in range(4):
 body=Image.open(out/f'body-{t}.webp').convert('RGBA').crop((0,0,945,600))
 save(body,f'wash-body-{t}',93)
 panel=Image.open(out/f'panels-{t}.webp').convert('RGBA').crop((0,0,945,600))
 rgb=np.array(panel);lum=np.max(rgb[:,:,:3],axis=2)
 rgb[:,:,:3]=lum[:,:,None];save(Image.fromarray(rgb),f'panel-mask-{t}',92)
 # Warp the original rendered chrome photographically, retaining highlights,
 # rim edges and tyre texture. Only the spoke area is reprojected.
 wheel=Image.open(out/f'wheel-{t}-0.webp').convert('RGBA').resize((320,320),Image.Resampling.LANCZOS)
 src=np.array(wheel).astype(float);Y,X=np.mgrid[:320,:320];dx=X-159.5;dy=Y-159.5
 rad=np.hypot(dx,dy);theta=np.arctan2(dy,dx)
 blend=np.clip((rad-30)/14,0,1)*np.clip((106-rad)/12,0,1)
 for style,count in enumerate([6,8,10,5,7],1):
  angle=theta*count/5+(rad-65)*([.002,0,.001,.009,-.004][style-1])
  sx=159.5+rad*np.cos(angle);sy=159.5+rad*np.sin(angle)
  warped=np.stack([map_coordinates(src[:,:,c],[sy,sx],order=1,mode='nearest') for c in range(4)],axis=2)
  result=src.copy();result[:,:,:3]=src[:,:,:3]*(1-blend[:,:,None])+warped[:,:,:3]*blend[:,:,None]
  save(Image.fromarray(np.clip(result,0,255).astype('uint8')),f'chrome-{t}-{style}',94)
# Rasterize the attributed Twemoji artwork once, adding a small white die-cut
# edge and shadow. The SVG originals remain in assets for attribution.
for name in ['flag','flame','bolt','rocket','trophy','gear']:
 with tempfile.TemporaryDirectory() as tmp:
  png=Path(tmp)/'icon.png'
  subprocess.run(['inkscape',str(out/f'twemoji-{name}.svg'),'--export-width=112','--export-height=112','--export-filename='+str(png)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  icon=Image.open(png).convert('RGBA');a=icon.getchannel('A')
  edge=Image.new('L',(128,128));edge.paste(a,(8,7));edge=edge.filter(ImageFilter.MaxFilter(9))
  shadow=edge.filter(ImageFilter.GaussianBlur(2));sh=Image.new('RGBA',(128,128),(25,35,44,0));sh.putalpha(shadow.point(lambda x:int(x*.45)))
  base=Image.new('RGBA',(128,128));base.alpha_composite(sh,(0,2))
  white=Image.new('RGBA',(128,128),'white');white.putalpha(edge);base.alpha_composite(white)
  base.alpha_composite(icon,(8,7));save(base,'decal-'+name,94)
