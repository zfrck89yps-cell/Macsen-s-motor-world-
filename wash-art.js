/* Racing vinyl and paint patterns used in the wash. */
const WashArt=(()=>{
  const decals=[
    ['sprint','Sprint'],['flame','Flame'],['bolt','Lightning'],['wing','Wings'],
    ['rally','Rally'],['number','Race number'],['flag','Chequered flag'],['rocket','Rocket'],
    ['shield','Shield'],['slashes','Race stripes'],['stars','Stars'],['apex','Apex']
  ];
  const patterns=[['stripe','Stripe'],['double','Double stripe'],['stars','Stars'],
    ['check','Chequered'],['bolt','Lightning'],['dots','Dots']];
  const mod=(x,n)=>((x%n)+n)%n;
  // Return the brightness of the vinyl ink at a point on the vehicle.
  function ink(pattern,x,y){
    const d=x+y*.72;
    switch(pattern){
      case 'stripe':return mod(d,48)<15?1:0;
      case 'double':{const p=mod(d,58);return p<9||p>15&&p<21?1:0}
      case 'check':return (Math.floor((x+y*.35)/22)+Math.floor(y/22))%2===0?-1:0;
      case 'dots':{const a=mod(x+Math.floor(y/24)*12,24)-12,b=mod(y,24)-12;return a*a+b*b<30?1:0}
      case 'stars':{
        const a=mod(x+Math.floor(y/42)*24,48)-24,b=mod(y,42)-21;
        const r=Math.hypot(a,b),angle=Math.atan2(b,a)+Math.PI/2;
        return r<7+5*Math.cos(5*angle)?1:0;
      }
      case 'bolt':{
        const a=mod(x,52),b=mod(y,48);
        return Math.abs(a-(b<24?35-b*.8:16+(b-24)*.8))<5?1:0;
      }
      default:return 0;
    }
  }
  function preview(p){
    const shapes={
      stripe:'<path d="M-4 30 20-4h12L8 30Z M20 30 44-4h12L32 30Z"/>',
      double:'<path d="M-5 28 19-4h7L2 28Z M5 28 29-4h4L9 28Z M22 28 46-4h7L29 28Z"/>',
      stars:'<path d="m14 3 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1Z M33 2l2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z"/>',
      check:'<path d="M0 0h10v10H0z M20 0h10v10H20z M10 10h10v10H10z M30 10h10v10H30z M0 20h10v8H0z M20 20h10v8H20z"/>',
      bolt:'<path d="M19 1h12l-10 11h10L10 27l6-12H8Z M35 0h6l-7 8h-5Z"/>',
      dots:'<circle cx="5" cy="6" r="3"/><circle cx="19" cy="6" r="3"/><circle cx="33" cy="6" r="3"/><circle cx="12" cy="19" r="3"/><circle cx="26" cy="19" r="3"/>'
    };
    return '<svg viewBox="0 0 40 28" aria-hidden="true"><rect width="40" height="28" rx="5" fill="#235e91"/><g fill="#fff0a4" stroke="#ffd05a" stroke-width=".5">'+shapes[p]+'</g></svg>';
  }
  const maps=new Map();
  function patternMap(p){
    if(p==='solid'||!p)return null;
    if(!maps.has(p)){
      const map=new Int8Array(473*300);
      for(let y=0;y<300;y++)for(let x=0;x<473;x++)map[y*473+x]=ink(p,x*2,y*2);
      maps.set(p,map);
    }
    return maps.get(p);
  }
  return {decals,patterns,ink,preview,patternMap};
})();
