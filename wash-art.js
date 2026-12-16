/* Repeating roller inks. The same artwork is used in the selector and on the car. */
const WashArt=(()=>{
  const decals=[['number','Race 07'],['flame','Flame'],['bolt','Lightning'],['wing','Wings'],
    ['flag','Chequered flag'],['turbo','Turbo'],['trail','Speed flame'],['helmet','Helmet'],
    ['stars','Star badge'],['shark','Shark'],['shield','Shield'],['eagle','Eagle']];
  const patterns=[['stripe','Rainbow stripes'],['stars','Yellow stars'],['check','Chequer'],
    ['dots','Blue dots'],['bolt','Lightning'],['zigzag','Zigzags']];
  function drawLivery(ctx,pattern,box){
    if(!patterns.some(([p])=>p===pattern))return;
    const [x,y,w,h]=box;if(w<=0||h<=0)return;
    ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
    // Scale motifs with the vehicle so they remain readable on different screens.
    const s=Math.max(.1,w/600);ctx.scale(s,s);
    const W=w/s,H=h/s;
    function rect(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
    function poly(c,pts){ctx.fillStyle=c;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
    function star(x,y,r,c){const p=[];for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,rr=i%2?r*.43:r;p.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}poly(c,p)}
    if(pattern==='stripe'){
      const colors=['#f33439','#ff861c','#ffdc21','#00c8bd','#1676fa','#9b32e8'];
      for(let y=0,k=0;y<H;y+=15,k++)rect(colors[k%colors.length],0,y,W,15.2);
    }else if(pattern==='stars'){
      rect('#1638b9',0,0,W,H);
      for(let r=0;r*34<H+20;r++)for(let c=0;c*38<W+20;c++){
        let xx=c*38+(r%2?19:0),yy=r*34+14;star(xx,yy,(r+c)%3===0?14:10,'#ffe52c');
      }
    }else if(pattern==='check'){
      rect('#f5f7fa',0,0,W,H);
      for(let r=0;r*23<H;r++)for(let c=0;c*23<W;c++)if((r+c)%2===0)rect('#18202b',c*23,r*23,23,23);
    }else if(pattern==='dots'){
      rect('#064d60',0,0,W,H);
      for(let r=0;r*29<H+16;r++)for(let c=0;c*32<W+16;c++){
        ctx.fillStyle=(r+c)%2?'#1ee9df':'#248fff';ctx.beginPath();ctx.arc(c*32+(r%2?16:0),r*29+12,(r+c)%2?9:6,0,Math.PI*2);ctx.fill();
      }
    }else if(pattern==='bolt'){
      rect('#fa6417',0,0,W,H);
      for(let r=0;r*38<H+25;r++)for(let c=0;c*36<W+25;c++){
        let a=c*36+(r%2?18:0),b=r*38;
        poly('#ffe127',[[a+14,b],[a+29,b],[a+17,b+14],[a+29,b+14],[a+5,b+37],[a+11,b+21],[a,b+21]]);
      }
    }else if(pattern==='zigzag'){
      rect('#41137d',0,0,W,H);
      for(let y=-20;y<H+30;y+=26){
        const pts=[];for(let x=-32,i=0;x<W+32;x+=16,i++)pts.push([x,y+(i%2?13:0)]);
        for(let x=pts.length-1;x>=0;x--)pts.push([pts[x][0],pts[x][1]+10]);
        poly('#ef36b4',pts);
      }
    }
    ctx.restore();
  }
  return {decals,patterns,drawLivery};
})();
