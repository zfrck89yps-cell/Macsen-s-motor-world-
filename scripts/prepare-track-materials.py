"""Generate small, tileable road and earth textures for the six courses."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter

out = Path(__file__).resolve().parents[1] / 'assets'
palettes = [
    ((173,105,52),(112,66,36)), ((195,103,58),(133,62,34)),
    ((146,188,207),(91,135,162)), ((148,108,57),(93,73,39)),
    ((78,75,112),(47,47,78)), ((115,94,146),(70,57,97)),
]
size=512
for theme, pair in enumerate(palettes):
    for material, base in zip(('road','earth'), pair):
        rng=np.random.default_rng(912+theme*43+(material=='earth')*17)
        raw=rng.normal(size=(size,size))
        noise=np.zeros_like(raw)
        for sigma, strength in [(0,5),(1,5),(3,8),(10,10),(34,9)]:
            layer=raw if not sigma else gaussian_filter(rng.normal(size=raw.shape),sigma,mode='wrap')
            noise+=layer/max(layer.std(),.001)*strength
        # Subtle directional grain gives the surface a worn, dimensional appearance.
        grain=gaussian_filter(rng.normal(size=raw.shape),1.4,mode='wrap')
        noise+=(grain-np.roll(grain,2,axis=0))*17
        rgb=np.clip(np.array(base)[None,None,:]+noise[:,:,None]*np.array([1,.88,.74]),0,255).astype('uint8')
        im=Image.fromarray(rgb,'RGB')
        d=ImageDraw.Draw(im,'RGBA')
        for _ in range(2100 if material=='earth' else 1350):
            x,y=rng.integers(0,size,2);r=rng.choice([1,1,1,2,2,3,4])
            light=bool(rng.integers(0,2))
            col=(255,231,193,48) if light else (40,26,32,45)
            # Wrap marks at the tile edges.
            for xx in (int(x)-size,int(x),int(x)+size):
                for yy in (int(y)-size,int(y),int(y)+size):
                    if -8<xx<size+8 and -8<yy<size+8:
                        d.ellipse((xx-r,yy-r*.45,xx+r,yy+r*.45),fill=col)
        im.save(out/f'track-{material}-{theme}.webp',quality=79,method=6)
