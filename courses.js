/* Sampled arcade courses. Distances are measured along the road, including loops. */
const MotorCourses=(()=>{
  const themes=[
    {name:'Green Hills',bg:'landscape',road:0xd88c42,edge:0x965322,light:0xffc476},
    {name:'Canyon',bg:'course-desert',road:0xd87536,edge:0x96451f,light:0xffaf60},
    {name:'Snow Peaks',bg:'course-snow',road:0xb8dbe9,edge:0x6596b4,light:0xf2fcff}
  ];
  function build(theme=0){
    const sections=[],samples=[];let distance=0,last=null;
    function add(kind,points){
      const section={kind,points,start:distance};
      for(const p of points){
        if(last){const d=Math.hypot(p.x-last.x,p.y-last.y);if(d<.001)continue;distance+=d}
        const q={...p,s:distance,kind};samples.push(q);last=q;
      }
      section.end=distance;sections.push(section);
    }
    function ground(knots){
      const pts=[];
      for(let i=0;i<knots.length-1;i++){
        const [x,y]=knots[i],[xx,yy]=knots[i+1],dx=xx-x;
        const slope=j=>j===0||j===knots.length-1?0:(knots[j+1][1]-knots[j-1][1])/(knots[j+1][0]-knots[j-1][0]);
        const a=slope(i)*dx,b=slope(i+1)*dx,n=Math.max(2,Math.ceil(dx/10));
        for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;pts.push({x:x+dx*t,y:(2*t3-3*t2+1)*y+(t3-2*t2+t)*a+(-2*t3+3*t2)*yy+(t3-t2)*b})}
      }
      const [x,y]=knots.at(-1);pts.push({x,y});add('ground',pts);
    }
    function jump(x,y,xx,yy,height){
      const pts=[];for(let k=0;k<=70;k++){const t=k/70;pts.push({x:x+(xx-x)*t,y:y+(yy-y)*t-height*Math.sin(Math.PI*t)})}
      add('air',pts);
    }
    function loop(x,y,r){
      const pts=[];for(let k=0;k<=160;k++){const a=k/160*Math.PI*2;pts.push({x:x+r*Math.sin(a),y:y-r+r*Math.cos(a)})}
      add('loop',pts);sections.at(-1).circle={x,y:y-r,r};
    }
    const floor=440;
    const layouts=[
      [['jump',370,450,180],['loop',440,165],['jump',390,510,205],['jump',320,380,155]],
      [['jump',420,590,195],['jump',300,390,145],['loop',360,175],['jump',430,620,210],['loop',330,155]],
      [['loop',420,155],['jump',460,570,180],['jump',340,460,210],['loop',300,170],['jump',400,500,175]]
    ];
    let x=0;
    for(const item of layouts[theme]||layouts[0]){
      if(item[0]==='jump'){
        const [,approach,gap,rise]=item,launch=x+approach;
        ground([[x,floor],[x+approach*.45,floor],[launch-65,floor-rise*.55],[launch,floor-rise]]);
        jump(launch,floor-rise,launch+gap,400,75);
        x=launch+gap;
        ground([[x,400],[x+130,floor]]);x+=130;
      }else{
        const [,run,r]=item;
        ground([[x,floor],[x+run,floor]]);x+=run;loop(x,floor,r);
        ground([[x,floor],[x+120,floor]]);x+=120;
      }
    }
    ground([[x,floor],[x+180,floor-32],[x+370,floor],[x+850,floor]]);
    const finishX=x+640,finish=sampleDistance(finishX);
    function sampleDistance(x){const p=samples.find(p=>p.x>=x&&p.kind==='ground');return p?p.s:distance}
    function at(s){
      s=Math.max(0,Math.min(distance,s));let lo=0,hi=samples.length-1;
      while(lo+1<hi){const m=(lo+hi)>>1;if(samples[m].s<=s)lo=m;else hi=m}
      const a=samples[lo],b=samples[hi],t=(s-a.s)/(b.s-a.s||1);
      return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,angle:Math.atan2(b.y-a.y,b.x-a.x),kind:b.kind};
    }
    return {sections,samples,length:distance,finish,finishX,at};
  }
  return {themes,build};
})();
if(typeof module!=='undefined')module.exports=MotorCourses;
