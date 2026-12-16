const assert=require('node:assert/strict');
const courses=require('../courses.js'),art=require('../track-art.js');
for(let theme=0;theme<6;theme++){
  const course=courses.build(theme);
  for(const loop of course.sections.filter(s=>s.kind==='loop')){
    const xs=loop.points.map(p=>p.x),ys=loop.points.map(p=>p.y);
    assert.ok(Math.max(...xs)-Math.min(...xs)>Math.max(...ys)-Math.min(...ys),
      'Loop is wider than it is tall');
    let clipped=false,points=0;
    art.clipLoopFront({beginPath(){},moveTo(){points++},lineTo(){points++},
      closePath(){},clip(){clipped=true}},loop);
    assert.ok(clipped&&points>20,'Near road has a foreground clipping path');
  }
}
console.log('Wide loops and foreground clipping passed');
for(let theme=0;theme<6;theme++){
  const course=courses.build(theme);
  for(const loop of course.sections.filter(s=>s.kind==='loop')){
    for(const distance of [loop.start,(loop.start+loop.end)/2,loop.end]){
      const frame=courses.loopFrame(course,distance);
      assert.equal(frame.weight,1,'Loop stays fully framed throughout');
      assert.ok(frame.top<=Math.min(...loop.points.map(p=>p.y))-100);
      assert.ok(frame.bottom>=Math.max(...loop.points.map(p=>p.y))+100);
      for(const [w,h] of [[1024,620],[1366,500],[768,800],[1920,400]]){
        const zoom=Math.min(1.12*Math.max(w/1000,h/560),h*.82/(frame.bottom-frame.top));
        const center=(frame.top+frame.bottom)/2;
        assert.ok((frame.top-center)*zoom+h/2>=h*.089);
        assert.ok((frame.bottom-center)*zoom+h/2<=h*.911);
      }
    }
    assert.equal(courses.loopFrame(course,loop.start-1000).weight,0);
  }
}
console.log('Loop camera fits road bounds at landscape and portrait sizes');
