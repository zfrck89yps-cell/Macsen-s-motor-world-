/* Guided arcade routes. Each route is measured along its continuous centre line. */
const MotorCourses=(()=>{
  const racers=[[{"x":159.862,"y":311.221,"r":79.494},{"x":465.287,"y":311.221,"r":79.494}],[{"x":173.46,"y":311.135,"r":78.448},{"x":475.747,"y":311.135,"r":78.448}],[{"x":175.552,"y":315.345,"r":74.264},{"x":451.69,"y":315.345,"r":74.264}],[{"x":177.393,"y":306.239,"r":77.099},{"x":451.0,"y":306.239,"r":77.099}],[{"x":147.31,"y":293.459,"r":85.77},{"x":497.713,"y":293.459,"r":85.77}],[{"x":190.253,"y":290.017,"r":92.368},{"x":465.471,"y":290.017,"r":92.368}]];
  const themes=[
    {name:'Green Hills',bg:'landscape',road:0xd88c42,edge:0x965322,light:0xffc476},
    {name:'Canyon Run',bg:'course-desert',road:0xd87536,edge:0x96451f,light:0xffaf60},
    {name:'Snow Peaks',bg:'course-snow',road:0xb8dbe9,edge:0x6596b4,light:0xf2fcff},
    {name:'Jungle Rush',bg:'course-jungle',road:0xb88941,edge:0x775426,light:0xf6ce77},
    {name:'Neon City',bg:'course-city',road:0x7559b7,edge:0x463578,light:0x70efff},
    {name:'Moon Jump',bg:'course-space',road:0x9d78bb,edge:0x634b89,light:0xf2a8ff}
  ];
  // Positive values are jumps, negative values are loop radii.
  const layouts=[
    [145,180,-145,120,185,150,-160,175,135,190],
    [190,125,175,-165,205,140,-175,180,210,140],
    [-155,170,205,135,-170,185,145,205,-150,160],
    [160,-150,210,130,180,-170,205,155,190,145],
    [180,205,-160,145,-175,200,165,-155,190,210],
    [-170,210,180,-165,205,155,-175,220,190,205]
  ];
  function build(theme=0){
    const sections=[],samples=[];let distance=0,last=null;
    function add(kind,points){
      const sec={kind,points,start:distance};
      for(const p of points){
        if(last){const d=Math.hypot(p.x-last.x,p.y-last.y);if(d<.001)continue;distance+=d}
        samples.push({...p,s:distance,kind});last=p;
      }
      sec.end=distance;sections.push(sec);
    }
    function ground(knots){
      const pts=[];
      for(let i=0;i<knots.length-1;i++){
        const [x,y]=knots[i],[xx,yy]=knots[i+1],dx=xx-x;
        const slope=j=>j===0||j===knots.length-1?0:(knots[j+1][1]-knots[j-1][1])/(knots[j+1][0]-knots[j-1][0]);
        const a=slope(i)*dx,b=slope(i+1)*dx,n=Math.max(2,Math.ceil(dx/9));
        for(let k=0;k<n;k++){const t=k/n,u=t*t,v=u*t;pts.push({x:x+dx*t,y:(2*v-3*u+1)*y+(v-2*u+t)*a+(-2*v+3*u)*yy+(v-u)*b})}
      }
      const [x,y]=knots.at(-1);pts.push({x,y});add('ground',pts);
    }
    function jump(x,y,xx,yy,height){
      const pts=[];for(let k=0;k<=90;k++){const t=k/90;pts.push({x:x+(xx-x)*t,y:y+(yy-y)*t-height*Math.sin(Math.PI*t)})}
      add('air',pts);
    }
    function loop(x,y,rx,ry){
      // The wider oval meets the approach and departure with horizontal tangents.
      const pts=[];for(let k=0;k<=220;k++){const t=k/220,a=t*2*Math.PI;
        pts.push({x:x+rx*Math.sin(a)+2*rx*t,y:y-ry+ry*Math.cos(a)})}
      add('loop',pts);
    }
    const floor=440;let x=0;
    for(const [i,n] of (layouts[theme]||layouts[0]).entries()){
      if(n<0){
        const ry=Math.round(-n*1.08),rx=Math.round(ry*2.1);
        ground([[x,floor],[x+170,floor-20],[x+350,floor],[x+460,floor]]);
        x+=460;loop(x,floor,rx,ry);x+=2*rx;
        ground([[x,floor],[x+140,floor+15],[x+260,floor]]);x+=260;
      }else{
        const rise=n,run=410+(i%3)*55,gap=440+(i%4)*65,landing=400-(i%3)*22;
        ground([[x,floor],[x+run*.28,floor+(i%2?18:-22)],[x+run*.55,floor-20],[x+run,floor-rise]]);
        x+=run;jump(x,floor-rise,x+gap,landing,65+(i%3)*20);x+=gap;
        ground([[x,landing],[x+130,floor],[x+235,floor+(i%2?-30:15)],[x+320,floor]]);x+=320;
      }
    }
    ground([[x,floor],[x+200,floor-35],[x+420,floor],[x+900,floor]]);
    const finishX=x+660;
    function at(s){
      s=Math.max(0,Math.min(distance,s));let lo=0,hi=samples.length-1;
      while(lo+1<hi){const m=(lo+hi)>>1;if(samples[m].s<=s)lo=m;else hi=m}
      const a=samples[lo],b=samples[hi],t=(s-a.s)/(b.s-a.s||1);
      return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,angle:Math.atan2(b.y-a.y,b.x-a.x),kind:b.kind};
    }
    const finish=samples.find(p=>p.x>=finishX&&p.kind==='ground')?.s||distance;
    for(const sec of sections)if(sec.kind==='loop'){
      const ys=sec.points.map(p=>p.y);
      // Include the road surface and its raised edge in the camera bounds.
      sec.frameTop=Math.min(...ys)-110;sec.frameBottom=Math.max(...ys)+110;
    }
    return {sections,samples,length:distance,finish,finishX,at};
  }
  function loopFrame(course,distance){
    let weight=0,top=0,bottom=0;
    for(const sec of course.sections){
      if(sec.kind!=='loop')continue;
      const gap=Math.max(sec.start-distance,distance-sec.end,0);
      const t=Math.max(0,1-gap/1000),w=t*t*(3-2*t);
      if(w>weight){weight=w;top=sec.frameTop;bottom=sec.frameBottom}
    }
    return {weight,top,bottom};
  }
  return {themes,build,racers,loopFrame};
})();
if(typeof module!=='undefined')module.exports=MotorCourses;
