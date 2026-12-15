"""Compose the home menu illustrations with tyres resting on the ground."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter,ImageOps
import json,re
root=Path(__file__).resolve().parents[1];a=root/'assets'
def load(n):return Image.open(a/(n+'.webp')).convert('RGBA')
sprites=(root/'sprites.js').read_text()
meta=json.loads(re.search(r'const SpriteMeta = (.*);',sprites).group(1))
courses=(root/'courses.js').read_text()
racers=json.loads(re.search(r'const racers=(.*);',courses).group(1))
def compose(bg,body,wheels,positions,scale,x,y,name):
    bg=bg.resize((1000,560),Image.Resampling.LANCZOS)
    shadow=Image.new('RGBA',bg.size);d=ImageDraw.Draw(shadow)
    bottoms=[y+(w['y']+w['r'])*1.5*scale for w in positions]
    cx=[x+w['x']*1.5*scale for w in positions]
    floor=sum(bottoms)/len(bottoms)
    d.ellipse((cx[0]-85,floor-15,cx[-1]+85,floor+14),fill=(22,36,42,95))
    shadow=shadow.filter(ImageFilter.GaussianBlur(12))
    contact=Image.new('RGBA',bg.size);d=ImageDraw.Draw(contact)
    for xx,yy,w in zip(cx,bottoms,positions):
        r=w['r']*1.5*scale
        d.ellipse((xx-r*.64,yy-7,xx+r*.64,yy+5),fill=(21,29,34,150))
    bg.alpha_composite(shadow);bg.alpha_composite(contact.filter(ImageFilter.GaussianBlur(3)))
    vehicle=body.copy()
    for im,w in zip(wheels,positions):
        r=w['r']*1.5*1.0125
        wheel=im.resize((round(r*2),round(r*2)),Image.Resampling.LANCZOS)
        vehicle.alpha_composite(wheel,(round(w['x']*1.5-r),round(w['y']*1.5-r)))
    vehicle=vehicle.resize((round(945*scale),round(600*scale)),Image.Resampling.LANCZOS)
    bg.alpha_composite(vehicle,(x,y))
    bg.convert('RGB').save(a/(name+'.webp'),'WEBP',quality=91,method=6)
compose(load('wash-lift'),load('wash-body-0'),[load('wheel-0-0'),load('wheel-0-1')],
        meta[0]['wheels'],.94,55,-12,'menu-wash-v9')
land=ImageOps.fit(load('landscape'),(1000,560),method=Image.Resampling.LANCZOS)
compose(land,load('racer-0'),[load('racewheel-0-0'),load('racewheel-0-1')],
        racers[0],.85,100,-5,'menu-track-v9')
