"""Prepare panel masks and distinct wheel artwork for the wash."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
from scipy import ndimage as nd
import subprocess,tempfile,math,sys
root=Path(__file__).resolve().parents[1];out=root/'assets'
# Exclude fittings, lights and glass. The colour selection also excludes chrome
# and glass, including the fine trim around the windows.
exclude=[
 [[(42,319),(76,322),(99,337),(95,359),(82,378),(39,377)]],
 [[(38,340),(59,339),(65,351),(65,400),(53,410),(36,404)]],
 [[(41,356),(69,355),(70,406),(42,409)],[(827,357),(866,357),(869,403),(826,405)]],
 [[(160,204),(188,206),(191,258),(160,259)]]
]
for t in range(4):
 im=Image.open(out/f'wash-body-{t}.webp').convert('RGBA');a=np.array(im);r,g,b=a[:,:,:3].astype(float).transpose(2,0,1)
 if t==1: sel=(r>b*1.45)&(g>b*1.28)&(r>g*.94)&(r>65)
 else: sel=(r>g*1.35)&(r>b*1.30)&(r>45)
 sel &= a[:,:,3]>30
 sel=nd.binary_closing(sel,iterations=2)
 holes=nd.binary_fill_holes(sel)&~sel
 labels,n=nd.label(holes);sizes=np.bincount(labels.ravel())
 sel |= holes & (sizes[labels]<180)
 # Keep strong specular highlights immediately inside a painted panel.
 dist=nd.distance_transform_edt(~sel)
 neutral=(np.maximum.reduce([r,g,b])-np.minimum.reduce([r,g,b])<55)&(r>125)
 sel |= (dist<=3)&neutral
 mask=Image.fromarray((sel*255).astype('uint8'));d=ImageDraw.Draw(mask)
 for polygon in exclude[t]: d.polygon(polygon,fill=0)
 if t==3: d.rectangle((0,316,944,599),fill=0)
 alpha=np.minimum(np.array(mask.filter(ImageFilter.GaussianBlur(.65))),a[:,:,3])
 a[:,:,3]=alpha
 Image.fromarray(a).save(out/f'panel-detail-{t}.webp','WEBP',quality=96,method=6)

if "--masks-only" in sys.argv: sys.exit()

def svg(style):
 defs='''<defs>
 <linearGradient id="metal" x1="0" y1="0" x2=".8" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#f8fbff"/><stop offset=".18" stop-color="#a9b6bf"/><stop offset=".34" stop-color="#f9f3df"/><stop offset=".52" stop-color="#6b747c"/><stop offset=".7" stop-color="#e7e9e6"/><stop offset="1" stop-color="#7d858c"/></linearGradient>
 <radialGradient id="dish"><stop stop-color="#d8d6cb"/><stop offset=".35" stop-color="#50565a"/><stop offset=".72" stop-color="#202b32"/><stop offset="1" stop-color="#87969f"/></radialGradient>
 <radialGradient id="hub"><stop stop-color="#fff7db"/><stop offset=".4" stop-color="#b8c1c4"/><stop offset=".8" stop-color="#58636b"/><stop offset="1" stop-color="#e9edef"/></radialGradient>
 <clipPath id="inner"><circle r="87"/></clipPath></defs>'''
 s=[f'<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">{defs}<g transform="translate(160 160)">',
 '<circle r="104" fill="#252b30" stroke="#cbd1d2" stroke-width="4"/><circle r="100" fill="url(#metal)" stroke="#f1e9d8" stroke-width="2"/><circle r="92" fill="url(#dish)" stroke="#535e68" stroke-width="3"/><circle r="87" fill="#20282e" stroke="#b6b8b5" stroke-width="2"/>']
 def spokes(n,path):
  for k in range(n):
   s.append(f'<g transform="rotate({k*360/n})"><path d="{path}" fill="url(#metal)" stroke="#41484c" stroke-width="3" stroke-linejoin="round"/><path d="M-5 -30 L-13 -82" fill="none" stroke="#f5f3e6" stroke-opacity=".65" stroke-width="2"/></g>')
 if style==1: spokes(5,'M-10 -22 L-26 -70 L-23 -89 L-12 -89 L-3 -53 L4 -53 L15 -89 L26 -87 L21 -68 L9 -22 Z')
 if style==2: spokes(6,'M-13 -22 L-22 -77 Q-22 -90 -10 -91 L13 -91 Q23 -86 19 -75 L12 -22 Z')
 if style==3:
  s.append('<g clip-path="url(#inner)">')
  for k in range(-120,121,17):
   s.append(f'<path d="M{k-90} -90 L{k+90} 90 M{k+90} -90 L{k-90} 90" stroke="#424a50" stroke-width="7"/><path d="M{k-90} -90 L{k+90} 90 M{k+90} -90 L{k-90} 90" stroke="#bec5c6" stroke-width="3"/>')
  s.append('</g>')
 if style==4:
  s.append('<circle r="81" fill="url(#metal)" stroke="#ccd0d1" stroke-width="3"/><circle r="69" fill="url(#dish)" stroke="#565d60" stroke-width="3"/>')
  spokes(5,'M-9 -21 Q-30 -42 -25 -66 L-7 -76 Q-15 -46 12 -25 Z')
 if style==5:
  s.append('<circle r="88" fill="url(#metal)"/><circle r="72" fill="url(#dish)" stroke="#555d62" stroke-width="3"/>')
  spokes(8,'M-8 -20 L-12 -64 Q0 -74 13 -65 L9 -20 Z')
  for k in range(16):
   a=k*math.tau/16;s.append(f'<circle cx="{81*math.sin(a):.2f}" cy="{81*math.cos(a):.2f}" r="3.5" fill="#41484d" stroke="#e3d9c0" stroke-width="1.5"/>')
 s.append('<circle r="29" fill="url(#metal)" stroke="#464d51" stroke-width="3"/>')
 for k in range(5):
  a=k*math.tau/5;s.append(f'<circle cx="{22*math.sin(a):.2f}" cy="{22*math.cos(a):.2f}" r="4" fill="#e4ded0" stroke="#444c52" stroke-width="2"/>')
 s.append('<circle r="15" fill="url(#hub)" stroke="#535c62" stroke-width="2"/><path d="M-9 -8 Q0 -14 9 -8" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/></g></svg>')
 return ''.join(s)
with tempfile.TemporaryDirectory() as tmp:
 tmp=Path(tmp)
 for style in range(1,6):
  f=tmp/'rim.svg';f.write_text(svg(style));png=tmp/'rim.png'
  subprocess.run(['inkscape',str(f),'--export-filename='+str(png)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  rim=Image.open(png).convert('RGBA')
  for t in range(4):
   wheel=Image.open(out/f'wheel-{t}-0.webp').convert('RGBA')
   # Only the rim is replaced, retaining the original tyre and its lighting.
   wheel.alpha_composite(rim)
   wheel.save(out/f'rim-detail-{t}-{style}.webp','WEBP',quality=94,method=6)
