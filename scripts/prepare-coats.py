"""Render raised mud with broad clumps and fine surface highlights."""
from PIL import Image,ImageFilter
import numpy as np,json
from pathlib import Path
root=Path(__file__).resolve().parents[1];out=root/'assets'
meta=json.loads((root/'sprites.js').read_text().split(' = ',1)[1].rstrip().rstrip(';'))
rng=np.random.default_rng(172)
def noise(scale):
 a=Image.fromarray(rng.integers(0,256,(max(2,600//scale),max(2,945//scale)),dtype=np.uint8))
 return np.asarray(a.resize((945,600),Image.Resampling.BICUBIC)).astype(float)/255
for t in range(4):
 im=Image.open(out/f'body-{t}.webp').convert('RGBA').crop((0,0,945,600))
 for j,w in enumerate(meta[t]['wheels']):
  wh=Image.open(out/f'wheel-{t}-{j}.webp').convert('RGBA').resize((round(w['r']*3.04),)*2,Image.Resampling.LANCZOS)
  im.alpha_composite(wh,(round((w['x']-w['r']*1.013)*1.5),round((w['y']-w['r']*1.013)*1.5)))
 silhouette=np.asarray(im.getchannel('A')).astype(float)/255
 broad=noise(75)*.56+noise(28)*.29+noise(9)*.12+noise(3)*.03
 cover=np.clip((broad-.32)*13,0,1)*silhouette
 height=np.clip((broad-.32)*3.4,0,1)**.8 + noise(7)*.065+noise(2)*.018
 dy,dx=np.gradient(height)
 light=np.clip((-dx-dy)*680,-36,36)+(height-.5)*24+(noise(3)-.5)*8
 # Dark edges give the mud a little thickness against the paint.
 edge=np.clip((broad-.32)*23,0,1)
 rgb=np.stack([np.clip(c+light*k-16*(1-edge),0,255) for c,k in [(128,1.2),(86,1.0),(48,.72)]],axis=2)
 coat=Image.fromarray(np.dstack([rgb,cover*255]).astype('uint8'),'RGBA')
 coat.save(out/f'coat-{t}.webp','WEBP',quality=92,method=5)
