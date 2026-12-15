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
    cx=[x+w['x']*1.5*scale for w in positions]
    # The truck wheel sprites have transparent padding below the tread.
    # Use the visible tread bounds for the contact plane.
    visible=[]
    for im,w in zip(wheels,positions):
        box=im.getchannel('A').point(lambda a:255 if a>100 else 0).getbbox()
        visible.append((w['y']-w['r']+2*w['r']*1.0125*box[3]/320)*1.5*scale+y)
    floor=max(visible)
    shifts=[(floor-v)/scale for v in visible]
    d.ellipse((cx[0]-105,floor-22,cx[-1]+105,floor+17),fill=(22,36,42,115))
    shadow=shadow.filter(ImageFilter.GaussianBlur(11))
    contact=Image.new('RGBA',bg.size);d=ImageDraw.Draw(contact)
    for xx,w in zip(cx,positions):
        r=w['r']*1.5*scale
        d.ellipse((xx-r*.72,floor-5,xx+r*.72,floor+6),fill=(20,25,28,215))
    bg.alpha_composite(shadow);bg.alpha_composite(contact.filter(ImageFilter.GaussianBlur(2)))
    vehicle=body.copy()
    for im,w,shift in zip(wheels,positions,shifts):
        r=w['r']*1.5*1.0125
        wheel=im.resize((round(r*2),round(r*2)),Image.Resampling.LANCZOS)
        vehicle.alpha_composite(wheel,(round(w['x']*1.5-r),round(w['y']*1.5-r+shift)))
    vehicle=vehicle.resize((round(945*scale),round(600*scale)),Image.Resampling.LANCZOS)
    bg.alpha_composite(vehicle,(x,y))
    bg.convert('RGB').save(a/(name+'.webp'),'WEBP',quality=91,method=6)
compose(load('wash-lift'),load('wash-body-0'),[load('wheel-0-0'),load('wheel-0-1')],
        meta[0]['wheels'],.94,55,-12,'menu-wash-v10')
land=ImageOps.fit(load('landscape'),(1000,560),method=Image.Resampling.LANCZOS)
compose(land,load('racer-0'),[load('racewheel-0-0'),load('racewheel-0-1')],
        racers[0],.85,100,12,'menu-track-v10')
