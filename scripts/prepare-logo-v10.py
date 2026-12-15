"""Build the outlined racing logo using Open Sans ExtraBold Italic lettering."""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
root=Path(__file__).resolve().parents[1]
font=TTFont('/usr/share/fonts/truetype/open-sans/OpenSans-ExtraBoldItalic.ttf')
glyphs=font.getGlyphSet();cmap=font.getBestCmap();metrics=font['hmtx'].metrics
def lettering(text,x,y,width,height):
    # Fit the actual glyph bounds to the requested rectangle.
    from fontTools.pens.boundsPen import BoundsPen
    pen=BoundsPen(glyphs);pos=0
    for c in text:
        name=cmap[ord(c)];glyphs[name].draw(TransformPen(pen,(1,0,0,1,pos,0)));pos+=metrics[name][0]
    x0,y0,x1,y1=pen.bounds;sx=width/(x1-x0);sy=height/(y1-y0)
    out=SVGPathPen(glyphs);pos=0
    for c in text:
        name=cmap[ord(c)]
        glyphs[name].draw(TransformPen(out,(sx,0,0,-sy,x+(pos-x0)*sx,y+y1*sy)))
        pos+=metrics[name][0]
    return out.getCommands()
main=lettering('MOTOR WORLD',106,105,588,76)
name=lettering('MACSEN’S',277,45,246,38)
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 265" role="img" aria-labelledby="title">
<title id="title">Macsen’s Motor World</title>
<defs>
 <linearGradient id="shell" x2=".2" y2="1"><stop stop-color="#36b8e9"/><stop offset=".38" stop-color="#146ca8"/><stop offset="1" stop-color="#102c59"/></linearGradient>
 <linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fff9b5"/><stop offset=".32" stop-color="#ffe45b"/><stop offset=".68" stop-color="#ffb72b"/><stop offset="1" stop-color="#ff8522"/></linearGradient>
 <linearGradient id="steel" x2=".75" y2="1"><stop stop-color="#fff"/><stop offset=".42" stop-color="#bceeff"/><stop offset=".7" stop-color="#68accd"/><stop offset="1" stop-color="#e6f8ff"/></linearGradient>
 <pattern id="checks" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#f4fbff"/><path d="M0 0h14v14H0zM14 14h14v14H14z" fill="#13365d"/></pattern>
</defs>
<!-- Swept racing wings -->
<g stroke="#102e54" stroke-width="6" stroke-linejoin="round">
 <path d="M176 75 28 43 53 89 13 84 54 132 20 131 76 181 171 168z" fill="url(#shell)"/>
 <path d="M624 75 772 43 747 89 787 84 746 132 780 131 724 181 629 168z" fill="url(#shell)"/>
</g>
<g fill="#51d2ff" stroke="#125a91" stroke-width="2">
 <path d="m44 61 118 25-17 11L58 78zM32 99l124 16-16 12-96-13zM44 144l110 5-16 12-77-4z"/>
 <path d="m756 61-118 25 17 11 87-19zM768 99l-124 16 16 12 96-13zM756 144l-110 5 16 12 77-4z"/>
</g>
<g stroke="#102e54" stroke-width="5" stroke-linejoin="round" fill="url(#checks)">
 <path d="M86 35q44-13 89 11l-16 39q-43-23-85-10z"/>
 <path d="M714 35q-44-13-89 11l16 39q43-23 85-10z"/>
</g>
<!-- Layered badge and enamel rim -->
<path d="M156 67 230 27 400 16 570 27 644 67 626 175 552 219 400 254 248 219 174 175z" fill="#102a4c" stroke="#102a4c" stroke-width="10" stroke-linejoin="round" transform="translate(0 5)"/>
<path d="M156 67 230 27 400 16 570 27 644 67 626 175 552 219 400 250 248 219 174 175z" fill="url(#shell)" stroke="#102e54" stroke-width="7" stroke-linejoin="round"/>
<path d="M171 70 237 36 400 25 563 36 629 70 612 168 544 209 400 240 256 209 188 168z" fill="none" stroke="#ffcd43" stroke-width="4" stroke-linejoin="round"/>
<path d="m225 61 49-13m-59 25 50-12m310 0-49-13m59 25-50-12" stroke="#76dfff" stroke-width="5" stroke-linecap="round"/>
<path d="m268 36 264-6-15 57-265 5z" fill="#143b69" stroke="#7bdcff" stroke-width="3" stroke-linejoin="round"/>
<path d="{name}" fill="url(#steel)" stroke="#102e54" stroke-width="4" stroke-linejoin="round" paint-order="stroke fill"/>
<!-- Dimensional main banner -->
<path d="m73 101 650-15-24 98-649 16z" fill="#102a4c" stroke="#102a4c" stroke-width="8" stroke-linejoin="round"/>
<path d="m73 94 650-15-24 98-649 16z" fill="url(#gold)" stroke="#12345b" stroke-width="6" stroke-linejoin="round"/>
<path d="m81 101 629-14" stroke="#fff7a2" stroke-width="4" stroke-linecap="round"/>
<g transform="rotate(-1.3 400 143)">
 <path d="{main}" fill="#a44b1b" stroke="#102e54" stroke-width="7" stroke-linejoin="round" transform="translate(1 6)"/>
 <path d="{main}" fill="#14375b" stroke="#14375b" stroke-width="3" stroke-linejoin="round"/>
</g>
<g fill="none" stroke="#6ddcff" stroke-width="4" stroke-linecap="round"><path d="m245 193 93 15m217-15-93 15"/></g>
<circle cx="400" cy="214" r="22" fill="#122d49" stroke="#8cc7e1" stroke-width="4"/>
<circle cx="400" cy="214" r="13" fill="url(#steel)" stroke="#24496b" stroke-width="3"/>
<path d="m400 205 0 18m-9-9h18" stroke="#427597" stroke-width="3"/>
</svg>'''
(root/'assets/motor-world-logo-v10.svg').write_text(svg)
