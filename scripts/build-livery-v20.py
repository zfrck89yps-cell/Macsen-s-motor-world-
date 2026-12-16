"""Original, print-style racing vinyl. Render using Inkscape and Pillow."""
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
import subprocess
A=Path(__file__).resolve().parents[1]/'assets'
defs='''<defs>
<linearGradient id="chrome" x2=".08" y2="1"><stop stop-color="#fff"/><stop offset=".24" stop-color="#dcebf5"/><stop offset=".47" stop-color="#7a9caf"/><stop offset=".5" stop-color="#f7ffff"/><stop offset=".75" stop-color="#bdd2de"/><stop offset="1" stop-color="#66879c"/></linearGradient>
<linearGradient id="fire" x2=".12" y2="1"><stop stop-color="#fff2a5"/><stop offset=".25" stop-color="#ffb739"/><stop offset=".6" stop-color="#f44726"/><stop offset="1" stop-color="#9e1631"/></linearGradient>
<linearGradient id="blue" x2=".12" y2="1"><stop stop-color="#e0ffff"/><stop offset=".28" stop-color="#50d7ee"/><stop offset=".63" stop-color="#157ab4"/><stop offset="1" stop-color="#183c79"/></linearGradient>
<linearGradient id="ink" x2=".1" y2="1"><stop stop-color="#425d76"/><stop offset="1" stop-color="#142039"/></linearGradient>
</defs>'''
def p(d,fill,stroke='none',sw=1):
 return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"/>'
def line(d,c='#fff',w=1):return p(d,'none',c,w)
def edge(d,fill):
 return p(d,'#15253d','#12243a',6)+p(d,fill,'#e7f4fb',2)
def label(x,y,text,size,fill='url(#chrome)'):
 return f'<text x="{x}" y="{y}" font-family="Barlow Condensed" font-weight="bold" font-style="italic" font-size="{size}" fill="{fill}" stroke="#192c44" stroke-width="2" paint-order="stroke fill">{text}</text>'
def rivets(points):
 return ''.join(f'<circle cx="{x}" cy="{y}" r="2.3" fill="url(#chrome)" stroke="#324659" stroke-width=".8"/>' for x,y in points)
def star(x,y,r):
 import math
 pts=[]
 for i in range(10):
  a=i*math.pi/5-math.pi/2;rr=r if not i%2 else r*.43
  pts.append(f'{x+rr*math.cos(a):.2f} {y+rr*math.sin(a):.2f}')
 return p('M'+' L'.join(pts)+'Z','url(#fire)','#fdf1bd',1.5)
plate=lambda:edge('M108 17 L260 17 L245 111 L92 111Z','url(#ink)')+p('M115 24 L251 24 L239 103 L103 103Z','url(#chrome)','#e7f4fb',1)
speed=lambda: p('M10 82 L118 38 L99 61 L155 51 L70 94Z','url(#fire)','#f1faff',1.5)+p('M21 96 L96 70 L82 83 L42 100Z','url(#blue)')+line('M17 79 L95 49','#fff2c0',1.5)
art={}
for num in ['07','88']:
 art['number' if num=='07' else 'shield']=speed()+plate()+label(113,90,num,75,'url(#ink)')+rivets([(118,30),(244,30),(109,97),(232,97)])
art['sprint']=edge('M12 90 L112 22 L146 22 L100 63 L167 22 L216 22 L155 71 L304 38 L223 94 L85 111Z','url(#ink)')+p('M27 91 L119 29 L135 29 L77 78 L157 34 L190 29 L125 82Z','url(#fire)','#f9dc9c',1.5)+p('M106 100 L192 72 L280 48 L216 86Z','url(#blue)')+line('M38 83 L117 30 M140 94 L232 68','#fff3c6',2)+label(170,73,'GT',30)
art['flame']=edge('M9 89 Q64 86 86 57 L47 62 Q93 45 125 22 L116 49 Q158 33 182 14 Q172 48 232 33 Q214 56 306 45 Q266 87 210 98 Q131 117 9 89Z','url(#fire)')+p('M43 91 Q103 75 140 45 Q126 67 183 42 Q165 66 226 53 Q189 91 105 98Z','url(#chrome)')+p('M74 94 Q133 80 159 59 L152 74 Q191 65 207 62 Q161 92 99 98Z','url(#fire)')+line('M66 83 Q106 69 124 46','#fff2b3',2)
art['bolt']=edge('M123 12 L260 12 L201 54 L298 45 L97 116 L131 72 L36 82Z','url(#fire)')+p('M133 20 L224 20 L160 62 L242 54 L112 104 L159 63 L72 72Z','url(#blue)','#eafcff',1.5)+line('M137 23 L207 23 M89 68 L146 60','#fff',2)
art['wing']=edge('M10 30 L123 48 L159 26 L197 48 L310 30 L274 55 L231 63 L253 69 L217 84 L182 85 L160 110 L137 85 L100 83 L65 69 L87 63 L44 55Z','url(#chrome)')+p('M27 37 L116 53 L133 67 L76 53Z M292 37 L204 53 L187 67 L245 53Z','url(#blue)')+line('M57 58 L123 76 M263 58 L198 76','#273d53',2)+p('M160 33 L184 57 L177 83 L160 102 L141 83 L136 57Z','url(#fire)','#f9f3ca',2)+star(160,64,14)
art['rally']=edge('M10 38 L289 16 L310 89 L37 111Z','url(#ink)')+p('M18 43 L285 23 L291 39 L23 58Z','url(#fire)')+p('M28 79 L300 59 L305 77 L34 96Z','url(#blue)')+label(75,83,'RALLY',53)+line('M43 103 L295 84','#eafaff',2)
art['flag']=edge('M42 17 Q113 4 183 23 Q239 39 292 18 L279 99 Q217 116 151 97 Q91 79 22 104Z','url(#ink)')
art['flag']+='<g clip-path="url(#flagclip)">' if False else ''
# Curved checkerboard patches, each with matching shared edges.
for r in range(4):
 for c in range(10):
  x=47+c*24-r*3;y=23+r*18+7*__import__('math').sin(c*.7)
  art['flag']+=p(f'M{x:.1f} {y:.1f} l24 2 -3 18 -24 -2Z','url(#chrome)' if (r+c)%2 else 'url(#ink)','#33495b',.5)
art['flag']+=line('M43 18 L22 107','#e5a82e',4)
art['rocket']=edge('M11 90 L85 61 L57 58 L120 35 Q205 9 308 20 Q277 56 189 72 L147 100 L99 103 L113 80 L40 106Z','url(#blue)')+p('M112 45 Q205 20 284 25 L218 48 L126 63Z','url(#chrome)','#d9f8ff',1)+p('M230 29 L299 23 L266 45 L220 49Z','url(#fire)')+p('M21 94 L112 65 L91 86 L40 101Z','url(#fire)')+line('M133 41 Q198 23 248 25','#fff',2)
art['slashes']=edge('M13 99 L91 22 L130 22 L64 104Z M94 104 L174 22 L211 22 L144 104Z M174 104 L253 22 L302 22 L224 104Z','url(#fire)')+line('M25 93 L94 28 M106 96 L176 28 M186 96 L256 28','#fff3c2',2)+p('M51 95 L93 54 L81 77 L63 97Z M132 95 L174 54 L162 77 L144 97Z M211 95 L253 54 L241 77 L223 97Z','url(#blue)')
art['stars']=edge('M10 86 Q133 16 293 23 L263 86 Q144 98 31 108Z','url(#ink)')+p('M22 94 Q155 33 287 29 L279 42 Q130 46 27 102Z','url(#blue)')+star(129,63,32)+star(197,55,23)+star(245,51,14)+line('M38 91 Q72 72 96 66','#eafaff',2)
art['apex']=edge('M10 99 L92 18 L133 18 L212 99 L165 99 L111 45 L58 99Z M186 23 L224 23 L300 99 L258 99Z','url(#blue)')+p('M49 95 L110 36 L169 95 L147 95 L110 59 L73 95Z','url(#fire)')+line('M92 25 L127 25 M219 30 L283 92','#e9ffff',2)
art['bolt']=edge('M136 12 L263 12 L209 48 L307 39 L98 116 L137 69 L26 83Z','url(#fire)')+p('M144 21 L231 21 L164 62 L254 51 L115 103 L163 61 L62 72Z','url(#blue)','#e3f9ff',1.5)+line('M145 25 L212 25 M79 66 L149 58','#fff',2)
with TemporaryDirectory() as tmp:
 t=Path(tmp)
 for name,body in art.items():
  svg=t/(name+'.svg');png=t/(name+'.png')
  svg.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="256" viewBox="0 0 320 128">{defs}{body}</svg>')
  subprocess.run(['inkscape',str(svg),'--export-filename='+str(png)],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  Image.open(png).convert('RGBA').resize((384,154),Image.Resampling.LANCZOS).save(A/f'livery-decal-{name}.webp',quality=93,method=6)
