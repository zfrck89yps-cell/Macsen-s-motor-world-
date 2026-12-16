"""Extract the approved racing decals from the generated concept sheet."""
from PIL import Image, ImageFilter
import numpy as np
from scipy import ndimage as ndi
from pathlib import Path
import sys
im=Image.open(sys.argv[1]).convert('RGB')
out=Path(__file__).resolve().parents[1]/'assets'
names=['number','flame','bolt','wing','flag','turbo','trail','helmet','stars','shark','shield','eagle']
xs_by_row=[[0,390,800,1175,1536],[0,390,770,1175,1536],[0,385,805,1120,1536]]; ys=[0,365,675,1024]
for i,name in enumerate(names):
 r,c=divmod(i,4)
 xs=xs_by_row[r]
 crop=im.crop((xs[c],ys[r],xs[c+1],ys[r+1]))
 a=np.asarray(crop).astype(float)
 hi=a.max(2); lo=a.min(2)
 # The sheet background is light and nearly neutral. Retain the dark
 # outlines and saturated colours, then fill enclosed chrome highlights.
 fg=(hi-lo>27)|(hi<170)
 labels,n=ndi.label(fg)
 sizes=np.bincount(labels.ravel()); sizes[0]=0
 fg=fg & (sizes[labels]>70)
 fg=ndi.binary_fill_holes(fg)
 fg=ndi.binary_dilation(fg,iterations=1)
 alpha=Image.fromarray((fg*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.55))
 crop.putalpha(alpha)
 bbox=alpha.getbbox()
 crop=crop.crop(bbox)
 crop.thumbnail((370,230),Image.Resampling.LANCZOS)
 tile=Image.new('RGBA',(384,240))
 tile.alpha_composite(crop,((384-crop.width)//2,(240-crop.height)//2))
 tile.save(out/('approved-decal-'+name+'.webp'),quality=90,method=6)
