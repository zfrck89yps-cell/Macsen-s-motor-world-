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
