/* Cached, illustrated road surfaces. All coordinates follow the driving centre line. */
const TrackArt=(()=>{
  const palettes=[
    ['#633b24','#a6642d','#f6bc62','#f5dc9a'],['#743822','#b65f32','#ffad57','#ffe0a1'],
    ['#456f8d','#87bbd2','#e6faff','#ffffff'],['#514323','#87602d','#efbd60','#f9de98'],
    ['#282745','#54487d','#65eaff','#caa4ff'],['#40345e','#71558f','#ed9fff','#c9b5ff']
  ];
  function path(ctx,pts,dy=0){
    ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y+dy);
    for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x,pts[i].y+dy);
  }
  function normal(pts,i){
    const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];
    const len=Math.hypot(b.x-a.x,b.y-a.y)||1;
    return {x:-(b.y-a.y)/len,y:(b.x-a.x)/len};
  }
  function edge(ctx,pts,offset,dy=0){
    ctx.beginPath();
    pts.forEach((p,i)=>{const n=normal(pts,i),x=p.x+n.x*offset,y=p.y+n.y*offset+dy;
      if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)});
  }
  function stroke(ctx,pts,width,color,dy=0){
    path(ctx,pts,dy);ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  function clipLoopFront(ctx,sec){
    const pts=sec.points, end=Math.floor(pts.length*.4);
    function side(offset,reverse){
      for(let k=0;k<=end;k++){
        const i=reverse?end-k:k,p=pts[i],n=normal(pts,i);
        const x=p.x+n.x*offset,y=p.y+n.y*offset;
        if(!reverse&&!k)ctx.moveTo(x,y);else ctx.lineTo(x,y);
      }
    }
    ctx.beginPath();side(-8,false);side(104,true);ctx.closePath();ctx.clip();
  }
  function render(ctx,course,theme,start,width,materials){
    const [dark,mid,accent,light]=palettes[theme];
    ctx.save();ctx.translate(-start,0);
    const visible=course.sections.filter(s=>{
      const xs=s.points.map(p=>p.x);return Math.max(...xs)>start-110&&Math.min(...xs)<start+width+110;
    });
    const earth=materials.earth&&ctx.createPattern(materials.earth,'repeat');
    const road=materials.road&&ctx.createPattern(materials.road,'repeat');
    // The ravine remains visible below jumps, with a textured floor.
    for(const sec of visible){
      if(sec.kind!=='air')continue;
      const a=sec.points[0],b=sec.points.at(-1),floor=555;
      ctx.beginPath();ctx.moveTo(a.x,a.y+35);
      ctx.bezierCurveTo(a.x+55,floor,b.x-55,floor,b.x,b.y+35);
      ctx.lineTo(b.x,720);ctx.lineTo(a.x,720);ctx.closePath();
      ctx.fillStyle=earth||mid;ctx.fill();
      ctx.fillStyle='rgba(36,22,37,.22)';ctx.fill();
    }
    for(const sec of visible){
      if(sec.kind!=='ground'&&sec.kind!=='loop')continue;
      const pts=sec.kind==='loop'?[sec.points[0],sec.points.at(-1)]:sec.points,a=pts[0],b=pts.at(-1);
      path(ctx,pts);ctx.lineTo(b.x,720);ctx.lineTo(a.x,720);ctx.closePath();
      ctx.fillStyle=earth||mid;ctx.fill();
      ctx.save();ctx.clip();
      const shade=ctx.createLinearGradient(0,380,0,720);
      shade.addColorStop(0,'rgba(255,215,145,.13)');shade.addColorStop(.48,'rgba(57,29,22,.08)');shade.addColorStop(1,'rgba(29,20,38,.48)');
      ctx.fillStyle=shade;ctx.fillRect(a.x-5,0,b.x-a.x+10,720);
      // Thin sediment bands sit below the driving surface.
      for(let k=0;k<4;k++){
        ctx.beginPath();pts.forEach((p,i)=>{const y=p.y+55+k*28+Math.sin(p.x*.022+k)*5;i?ctx.lineTo(p.x,y):ctx.moveTo(p.x,y)});
        ctx.strokeStyle=k%2?'rgba(255,214,148,.13)':'rgba(46,25,22,.17)';ctx.lineWidth=k%2?2:4;ctx.stroke();
      }
      ctx.restore();
    }
    ctx.lineJoin='round';ctx.lineCap='round';
    // Keep the whole loop in one path so the crest has no cap or seam.
    const runs=[];let run=null;
    function join(pts){
      if(!run){run=[];runs.push(run)}
      const first=run.at(-1);
      run.push(...(first&&Math.hypot(first.x-pts[0].x,first.y-pts[0].y)<2?pts.slice(1):pts));
    }
    for(const sec of visible){
      if(sec.kind==='air'){run=null;continue}
      join(sec.points);
    }
    function drawRoad(centre){
      if(centre.length<2)return;
      // The driving line is the top edge of the surface, so tyres meet the road.
      const pts=centre.map((p,i)=>{const n=normal(centre,i);return {x:p.x+n.x*48,y:p.y+n.y*48}});
      stroke(ctx,pts,120,'rgba(29,21,28,.32)',15);
      stroke(ctx,pts,112,dark,10);
      stroke(ctx,pts,108,mid,5);
      stroke(ctx,pts,104,dark);
      stroke(ctx,pts,100,accent);
      stroke(ctx,pts,96,road||mid);
      // Light and dark shoulders give the road a rounded, raised edge.
      for(const [offset,color,w] of [[-50,'rgba(255,239,194,.7)',2],[50,'rgba(35,22,31,.65)',3],
        [-42,'rgba(255,235,192,.28)',2],[42,'rgba(39,24,33,.27)',2]]){
        edge(ctx,pts,offset);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
      }
      let travelled=0,next=20;
      for(let i=1;i<pts.length;i++){
        const a=pts[i-1],b=pts[i],len=Math.hypot(b.x-a.x,b.y-a.y);
        if(!len)continue;
        while(next<=travelled+len){
          const t=(next-travelled)/len,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
          const ang=Math.atan2(b.y-a.y,b.x-a.x);
          ctx.save();ctx.translate(x,y);ctx.rotate(ang);
          // Alternating kerbs and a broken centre marking.
          for(const side of [-1,1]){
            ctx.fillStyle=light;ctx.globalAlpha=.85;ctx.fillRect(-9,side<0?-51:46,18,5);
            ctx.fillStyle=dark;ctx.globalAlpha=.72;ctx.fillRect(10,side<0?-51:46,5,5);
          }
          if(Math.floor(next/36)%3===0){
            ctx.globalAlpha=.52;ctx.fillStyle=light;ctx.fillRect(-9,-1.5,18,3);
          }
          ctx.restore();next+=36;
        }
        travelled+=len;
      }
    }
    for(const centre of runs)drawRoad(centre);
    // Repaint only the near approach at the crossing. The clip stays well
    // below the crest, leaving the continuous curve and its markings intact.
    for(const sec of visible){
      if(sec.kind!=='loop')continue;
      const pts=sec.points,base=pts[0].y,top=Math.min(...pts.map(p=>p.y));
      ctx.save();ctx.beginPath();
      ctx.rect(Math.min(...pts.map(p=>p.x))-120,base-(base-top)*.36,
        Math.max(...pts.map(p=>p.x))-Math.min(...pts.map(p=>p.x))+240,(base-top)*.36+125);
      ctx.clip();clipLoopFront(ctx,sec);
      const centre=runs.find(r=>r.includes(pts[1]));
      if(centre){
        const end=centre.indexOf(pts[Math.floor(pts.length*.4)]);
        if(end>0)drawRoad(centre.slice(0,end+1));
      }
      ctx.restore();
    }
    // Roadside directional boards emphasise the changes in slope.
    for(const sec of visible){
      if(sec.kind!=='ground')continue;
      const pts=sec.points;
      for(let i=12;i<pts.length-8;i+=30){
        const p=pts[i],q=pts[i+4],angle=Math.atan2(q.y-p.y,q.x-p.x);
        if(p.x<start-70||p.x>start+width+70)continue;
        ctx.save();ctx.translate(p.x,p.y-48);
        ctx.fillStyle=dark;ctx.fillRect(-2,-14,5,18);
        ctx.rotate(Math.max(-.24,Math.min(.24,angle*.3)));
        ctx.fillStyle=dark;ctx.fillRect(-17,-23,36,17);
        ctx.fillStyle=accent;ctx.fillRect(-15,-22,32,13);
        ctx.fillStyle=dark;ctx.beginPath();ctx.moveTo(-9,-20);ctx.lineTo(-2,-20);ctx.lineTo(5,-15);
        ctx.lineTo(-2,-11);ctx.lineTo(-9,-11);ctx.lineTo(-2,-15);ctx.closePath();ctx.fill();ctx.restore();
      }
    }
    ctx.restore();
  }
  return {render,clipLoopFront};
})();
if(typeof module!=='undefined')module.exports=TrackArt;
