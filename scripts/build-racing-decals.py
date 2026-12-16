"""Render the original racing vinyl illustrations using Inkscape and Pillow."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
from PIL import Image
A=Path(__file__).resolve().parents[1]/'assets'
defs='''<defs>
<linearGradient id="red" x2=".15" y2="1"><stop stop-color="#ffb49a"/><stop offset=".32" stop-color="#f74736"/><stop offset=".66" stop-color="#c6202e"/><stop offset="1" stop-color="#781c38"/></linearGradient>
<linearGradient id="gold" x2=".15" y2="1"><stop stop-color="#fff5ae"/><stop offset=".35" stop-color="#ffc341"/><stop offset=".7" stop-color="#f28b22"/><stop offset="1" stop-color="#b75321"/></linearGradient>
<linearGradient id="ice" x2=".1" y2="1"><stop stop-color="#e0ffff"/><stop offset=".38" stop-color="#46e4ef"/><stop offset=".7" stop-color="#128dc2"/><stop offset="1" stop-color="#184681"/></linearGradient>
<linearGradient id="metal" x2=".1" y2="1"><stop stop-color="#fff"/><stop offset=".25" stop-color="#d6e9ee"/><stop offset=".48" stop-color="#829eaf"/><stop offset=".52" stop-color="#effaff"/><stop offset="1" stop-color="#6d879c"/></linearGradient>
<linearGradient id="dark" x2=".1" y2="1"><stop stop-color="#38536c"/><stop offset="1" stop-color="#17243b"/></linearGradient>
</defs>'''
def path(d,fill,stroke='#26334a',width=3):
 return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" stroke-linejoin="round" stroke-linecap="round"/>'
def vinyl(d,fill):
 return path(d,'#f5fcff','#142638',8)+path(d,fill,'#e6f5fb',3)
def line(d,c='#fff',w=3):return path(d,'none',c,w)
def star(x,y,r,fill):
 import math
 pts=[]
 for i in range(10):
  a=-math.pi/2+i*math.pi/5;rr=r if i%2==0 else r*.43
  pts.append((x+rr*math.cos(a),y+rr*math.sin(a)))
 return path('M'+' '.join(f'{a:.1f},{b:.1f}' for a,b in pts)+'Z',fill,'#fff1c5',2)
flag=''
for y in range(4):
 for x in range(6):
  xx=59+x*23+y*3; yy=22+y*20
  flag+=path(f'M{xx} {yy}l23 -3 3 20 -23 3Z','#f5fbff' if (x+y)%2 else '#25344b','#26334a',.6)
art={
 'sprint':vinyl('M12 83 75 24 113 24 63 80 111 80 169 24 211 24 144 91 49 108Z','url(#red)')+path('M54 91 118 29 147 29 88 88Z','url(#gold)')+line('M77 31 33 74 M172 31 143 60','#ffd7ae',3),
 'turbo':vinyl('M18 79Q59 67 82 34L120 18 177 27 230 58 187 64 151 99 70 108Z','url(#ice)')+path('M64 86 99 48 133 34 176 40 196 53 154 55 119 89Z','url(#dark)')+path('M80 94 130 58 159 57 122 93Z','url(#metal)')+line('M27 80 66 72 M142 28 177 34','#c9ffff'),
 'flame':vinyl('M13 95Q58 86 65 58L34 64Q70 45 97 24L90 51Q116 43 144 16L140 45Q170 33 195 22Q179 57 231 55Q197 75 168 86 109 116 13 95Z','url(#red)')+path('M53 91Q97 75 112 49L108 69 169 42Q149 73 183 65 127 100 53 91Z','url(#gold)')+line('M76 91Q112 80 130 65','#fff4ac'),
 'bolt':vinyl('M109 12 199 12 151 49 215 49 84 113 111 68 48 68Z','url(#gold)')+path('M116 20 164 20 123 57 174 57 101 97 132 57 73 57Z','url(#red)')+line('M116 21 91 48','#fff6ba'),
 'wing':vinyl('M11 28 106 38 128 24 151 38 243 28 216 52 182 57 198 64 173 77 145 77 128 103 108 77 79 76 52 62 72 57 37 52Z','url(#metal)')+path('M24 36 102 47 110 57 51 48Z','url(#ice)')+path('M232 36 155 47 146 57 206 48Z','url(#ice)')+path('M128 32 146 50 140 74 128 88 114 73 110 50Z','url(#red)')+star(128,56,10,'url(#gold)'),
 'rally':vinyl('M29 32 219 20 236 77 48 105Z','url(#dark)')+path('M35 37 211 27 219 42 42 57Z','url(#red)')+path('M47 65 225 49 229 64 53 81Z','url(#gold)')+line('M58 93 211 74','#a4dfea',3),
 'number':vinyl('M51 18 207 18 192 104 36 104Z','url(#dark)')+path('M58 24 198 24 186 97 46 97Z','url(#metal)')+path('M68 35 125 35 120 46 85 46 80 54 116 54 107 86 57 86 60 74 93 74 96 65 63 65Z','url(#red)')+path('M135 35 181 35 179 48 150 86 132 86 160 48 132 48Z','url(#red)'),
 'flag':vinyl('M48 18 205 12 228 91 60 106 30 111Z','url(#dark)')+flag+line('M48 18 30 108','url(#gold)',6),
 'rocket':vinyl('M23 90 72 60 50 58 100 41Q163 12 230 20 209 54 144 72L119 94 88 94 102 76 51 103Z','url(#ice)')+path('M109 43Q158 21 209 25L173 47 115 59Z','url(#metal)')+path('M182 30 222 23 201 43 174 46Z','url(#red)')+path('M67 75 102 60 88 82 33 98Z','url(#gold)')+line('M120 44 156 32','#fff',3),
 'shield':vinyl('M67 18 128 9 191 18 185 71 128 111 71 71Z','url(#gold)')+path('M76 25 128 17 182 25 176 67 128 100 80 66Z','url(#dark)')+star(128,54,27,'url(#gold)')+line('M83 34 97 30 M160 30 174 34','#c7eaf7'),
 'slashes':vinyl('M13 92 83 19 116 19 55 99Z M78 98 148 19 180 19 121 99Z M143 98 213 19 244 19 187 99Z','url(#red)')+line('M32 78 83 27 M97 76 148 27 M163 76 213 27','#ffd7a5',3),
 'stars':vinyl('M13 72 89 31 152 22 235 46 187 79 102 101 31 98Z','url(#dark)')+star(145,52,30,'url(#gold)')+star(91,66,17,'url(#metal)')+star(52,79,11,'url(#gold)')+line('M162 76 200 59','#63dceb',4),
 'apex':vinyl('M12 91 74 25 122 25 184 91 146 91 101 45 58 91Z M165 28 192 28 242 88 211 88Z','url(#ice)')+path('M47 91 101 39 153 91 133 91 101 58 70 91Z','url(#gold)')+line('M77 30 110 30','#e4ffff',3)
}
with TemporaryDirectory() as tmp:
 tmp=Path(tmp)
 for name,body in art.items():
  svg=tmp/(name+'.svg');png=tmp/(name+'.png')
  svg.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="512" height="256" viewBox="0 0 256 128">{defs}{body}</svg>')
  subprocess.run(['inkscape',str(svg),'--export-filename='+str(png)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  Image.open(png).convert('RGBA').resize((320,160),Image.Resampling.LANCZOS).save(A/f'race-decal-{name}.webp',quality=91,method=6)
