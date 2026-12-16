/* Full-size racing liveries. Coordinates follow the bounds of the painted body. */
const WashArt=(()=>{
  const decals=[['sprint','Sprint'],['flame','Flame'],['bolt','Lightning'],['wing','Wings'],
    ['rally','Rally'],['number','Race 07'],['flag','Chequered flag'],['rocket','Rocket'],
    ['shield','Race 88'],['slashes','Race stripes'],['stars','Stars'],['apex','Apex']];
  const patterns=[['stripe','Speed stripes'],['double','Sweeping stripes'],['stars','Star burst'],
    ['check','Chequer'],['bolt','Lightning'],['dots','Halftone']];
  function drawLivery(ctx,pattern,box,base){
    if(!patterns.some(([p])=>p===pattern))return;
    const [x,y,w,h]=box;
    if(w<=0||h<=0)return;
    ctx.save();ctx.translate(x,y);ctx.scale(w/600,h/350);
    const dark='#142b4b',white='#f4fbff',gold=base==='#f5b82e'?'#30c9ff':'#ffca45';
    const shine=ctx.createLinearGradient(0,80,0,345);
    shine.addColorStop(0,white);shine.addColorStop(.28,gold);
    shine.addColorStop(.54,white);shine.addColorStop(.59,gold);shine.addColorStop(1,'#e98523');
    function shape(d,fill,edge=null,line=2){
      const p=new Path2D(d);
      if(edge){ctx.strokeStyle=edge;ctx.lineWidth=line;ctx.lineJoin='round';ctx.stroke(p)}
      ctx.fillStyle=fill;ctx.fill(p);
    }
    function stroke(d,c,width=2){
      ctx.strokeStyle=c;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke(new Path2D(d));
    }
    function star(cx,cy,r){
      let d='';
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.44:r;
        d+=(i?'L':'M')+(cx+Math.cos(a)*rr)+' '+(cy+Math.sin(a)*rr);
      }
      shape(d+'Z',shine,dark,3);
    }
    if(pattern==='stripe'){
      shape('M112 350 L226 117 L270 105 L156 350Z',shine,dark,4);
      shape('M168 350 L283 106 L296 102 L185 350Z',white,dark,2);
      stroke('M120 338 L229 124 L261 113',white,2);
    }else if(pattern==='double'){
      shape('M25 175 C147 148 290 265 565 145 L545 181 C345 305 137 204 25 208Z',shine,dark,4);
      shape('M27 221 C162 205 332 307 540 195 L528 209 C339 319 154 221 27 232Z',white,dark,2);
      stroke('M45 179 C155 163 305 267 527 166',white,2);
    }else if(pattern==='stars'){
      shape('M66 285 Q176 179 330 170 Q445 163 530 133 Q463 193 342 245 Q207 249 66 301Z',dark);
      shape('M70 288 Q177 204 321 200 Q442 188 522 141 Q449 201 329 225 Q190 218 70 297Z',shine);
      star(316,204,35);star(389,193,25);star(251,220,20);
      stroke('M100 280 Q176 229 214 224',white,3);
    }else if(pattern==='check'){
      // Tapered, swept chequers.
      for(let r=0;r<4;r++)for(let c=0;c<9;c++)if((r+c)%2===0){
        const xx=85+c*35+r*8,yy=164+r*28+c*7,size=32-c*1.2;
        shape('M'+xx+' '+yy+' l'+size+' 6 -8 26 -'+size+' -6Z',r%2?white:dark);
      }
      shape('M65 251 Q202 263 376 308 L367 318 Q204 277 60 260Z',shine,dark,2);
    }else if(pattern==='bolt'){
      shape('M46 260 L242 137 L216 194 L399 127 L351 191 L571 97 L409 248 L441 196 L267 270 L292 218 L30 316Z',shine,dark,5);
      stroke('M70 249 L230 150 L204 204 L379 142',white,3);
      shape('M44 327 L237 256 L216 274 L27 341Z',white);
    }else if(pattern==='dots'){
      ctx.fillStyle=dark;
      for(let r=0;r<5;r++)for(let c=0;c<11;c++){
        const xx=110+c*28+r*7,yy=153+r*26+c*7;
        const radius=Math.max(1.5,12-c*.8-r*.6);
        ctx.beginPath();ctx.arc(xx,yy,radius,0,Math.PI*2);ctx.fill();
      }
      shape('M65 257 Q199 243 370 308 L489 320 L371 320 Q187 264 65 268Z',shine,dark,2);
      stroke('M84 258 Q212 251 347 301',white,2);
    }
    ctx.restore();
  }
  return {decals,patterns,drawLivery};
})();
