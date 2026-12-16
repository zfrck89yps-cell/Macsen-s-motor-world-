from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
import numpy as np
from scipy.ndimage import distance_transform_edt
A=Path('assets')
wheels={4:[[131,305,59],[470,305,59]],5:[[118,305,56],[474,305,56]],
9:[[177,295,75],[450,305,63]],10:[[136,305,61],[459,305,62]],
11:[[130,305,50],[486,305,48]],12:[[129,305,60],[470,305,59]],
13:[[134,305,62],[453,305,62]],14:[[134,305,57],[471,305,57]],15:[[137,305,56],[475,305,56]]}
# Hue ranges for the painted panels, with protected glazing and trim.
ranges={4:[(.60,.73)],5:[(.09,.19),(.23,.42)],6:[(0,.045),(.95,1)],
7:[(0,.045),(.95,1)],8:[(0,.055),(.95,1)],9:[(0,.055),(.95,1)],
10:[(0,.055),(.95,1)],11:[(.43,.53)],12:[(.86,.98)],
13:[(.07,.19),(.43,.53)],14:[(.045,.13)],15:[(.74,.88)]}
exclude={4:[[(150,182),(213,125),(357,120),(443,182)]],
11:[[(202,188),(272,144),(380,143),(460,190)]],
13:[[(66,128),(485,128),(535,207),(70,207)]]}
for t in range(4,16):
 im=Image.open(A/f'wash-body-{t}.webp').convert('RGBA')
 hsv=np.asarray(im.convert('RGB').convert('HSV')).astype(float)/255
 h,s,v=hsv[:,:,0],hsv[:,:,1],hsv[:,:,2]
 sel=np.zeros(h.shape,dtype=bool)
 for lo,hi in ranges[t]:sel|=(h>=lo)&(h<=hi)
 sel &= (s>(.13 if t==13 else .39)) & (v>.22)
 if t==4:sel[:int(95*1.5)]=False
 if t==8:sel[int(260*1.5):]=False
 if t in exclude:
  cut=Image.new('L',im.size);d=ImageDraw.Draw(cut)
  for poly in exclude[t]:d.polygon([(round(x*1.5),round(y*1.5)) for x,y in poly],fill=255)
  sel &= np.asarray(cut)==0
 alpha=np.asarray(im.getchannel('A')).copy()
 alpha[~sel]=0
 panel=im.copy();panel.putalpha(Image.fromarray(alpha))
 panel.save(A/f'panel-v8-{t}.webp',quality=90,method=4)
 # Garage previews include the same separately rendered wheels as the game.
 preview=im.copy()
 for i,(x,y,r) in enumerate(wheels.get(t,[])):
  wheel=Image.open(A/f'wheel-0-{i}.webp').convert('RGBA').resize((round(r*3.0375),)*2,Image.Resampling.LANCZOS)
  preview.alpha_composite(wheel,(round((x-r*1.0125)*1.5),round((y-r*1.0125)*1.5)))
 preview.save(A/f'garage-v16-{t}.webp',quality=86,method=4)
# Reuse the original wash's textured mud, extending the opaque texture across
# the canvas so every new silhouette can be covered completely.
im=Image.open(A/'coat-0.webp').convert('RGBA')
from scipy.ndimage import uniform_filter
alpha=np.asarray(im.getchannel('A'))
score=uniform_filter((alpha>245).astype(float),size=(100,180))
cy,cx=np.unravel_index(score.argmax(),score.shape)
patch=im.crop((cx-90,cy-50,cx+90,cy+50)).convert('RGB')
tile=Image.new('RGB',(360,200))
tile.paste(patch,(0,0));tile.paste(patch.transpose(Image.Transpose.FLIP_LEFT_RIGHT),(180,0))
tile.paste(tile.crop((0,0,360,100)).transpose(Image.Transpose.FLIP_TOP_BOTTOM),(0,100))
base=Image.new('RGB',im.size)
for y in range(0,600,200):
 for x in range(0,945,360):base.paste(tile,(x,y))
blend=im.getchannel('A').filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(2))
base=Image.composite(im.convert('RGB'),base,blend)
base.save(A/'mud-grain-v16.webp',quality=90,method=4)
import json
Path('garage-meta-v16.js').write_text('const GarageMetaV16='+json.dumps({t:[{'x':x,'y':y,'r':r} for x,y,r in wheels.get(t,[])] for t in range(4,16)},separators=(',',':'))+';\n')
