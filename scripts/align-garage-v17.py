"""Rebuild aligned wash artwork and complete garage thumbnails from v16 sources."""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,json,re
from scipy.ndimage import median_filter, distance_transform_edt, binary_closing, binary_fill_holes
A=Path('assets')
S=Path(__file__).resolve().parents[2]/'original-assets'
meta=json.loads(re.search(r'=(.*);',Path('garage-meta-v16.js').read_text()).group(1))
out={}
def read(p):return Image.open(p).convert('RGBA')
def shift(im,dy):
 dst=Image.new('RGBA',im.size);dst.paste(im,(0,round(dy*1.5)));return dst
def wheel(im,t,ws):
 for i,w in enumerate(ws):
  x,y,r=w['x'],w['y'],w['r']
  src=read(A/f'wheel-{t if t<4 else 0}-{i if t<4 else 0}.webp')
  size=round(r*3.0375)
  im.alpha_composite(src.resize((size,size),Image.Resampling.LANCZOS),(round((x-r*1.0125)*1.5),round((y-r*1.0125)*1.5)))
 return im
for t in range(4):
 im=wheel(read(S/f'wash-body-{t}.webp'),t,[]) 
 # Original sprite metadata is expressed in 630 x 400 coordinates.
 src=Path('sprites.js').read_text()
 original=json.loads(re.search(r'const SpriteMeta = (.*);',src).group(1))
 wheel(im,t,original[t]['wheels'])
 im.save(A/f'garage-v17-{t}.webp',quality=89,method=6)
for t in range(4,16):
 body=read(S/f'wash-body-{t}.webp')
 panel=read(S/f'panel-v8-{t}.webp')
 alpha=np.asarray(body.getchannel('A'))>128
 ws=[]
 if meta[str(t)]:
  bottom=median_filter(np.array([np.where(alpha[:,x])[0][-1] if alpha[:,x].any() else 0 for x in range(945)])/1.5,size=7)
  for old in meta[str(t)]:
   x=old['x']
   xs=np.arange(round((x-30)*1.5),round((x+30)*1.5))
   coef=np.polyfit(xs/1.5-x,bottom[xs],2)
   radius=float(np.clip(1/(2*coef[0]),40,85))
   center=float(coef[2]+radius)
   ws.append(dict(x=x,y=round(center,2),r=round(radius*.96,2)))
  dy=round(365-max(w['y']+w['r'] for w in ws))
 else:
  box=body.getchannel('A').getbbox()
  dy=round(365-box[3]/1.5)
 # Extend panel colour into nearby pale highlights, keeping blue glazing and dark trim protected.
 a=np.array(panel); b=np.array(body); rgb=b[:,:,:3].astype(float)
 hi=rgb.max(2);lo=rgb.min(2);sat=(hi-lo)/np.maximum(hi,1)
 seed=a[:,:,3]>180
 dist,indices=distance_transform_edt(~seed,return_indices=True)
 pale=(sat<.43)&(hi>105)&(alpha)
 fill=(dist<=10)&pale&(~seed)
 nearest=a[indices[0],indices[1]]
 a[fill,:3]=b[fill,:3];a[fill,3]=np.minimum(b[fill,3],nearest[fill,3])
 panel=Image.fromarray(a)
 body=shift(body,dy);panel=shift(panel,dy)
 body.save(A/f'wash-body-{t}.webp',quality=92,method=6)
 panel.save(A/f'panel-v8-{t}.webp',quality=94,method=6)
 for w in ws:w['y']=round(w['y']+dy,2)
 out[t]=ws
 preview=wheel(body.copy(),t,ws)
 preview.save(A/f'garage-v17-{t}.webp',quality=88,method=6)
Path('garage-meta-v17.js').write_text('const GarageMetaV17='+json.dumps(out,separators=(',',':'))+';\n')
