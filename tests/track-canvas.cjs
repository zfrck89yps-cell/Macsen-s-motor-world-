const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
let frame,clock=0,events={},sounds=[],reports=[],messages=[];
const ctx=new Proxy({createPattern(){return '#abc'},createLinearGradient(){return {addColorStop(){}}}},{
  get(o,k){return k in o?o[k]:()=>{}}
});
const canvas={style:{},width:0,height:0,getContext:()=>ctx,addEventListener:(n,f)=>events[n]=f,
  removeEventListener(){},remove(){},getBoundingClientRect:()=>({left:0,top:0,width:1000,height:560})};
const host={appendChild(){},getBoundingClientRect:()=>({width:1000,height:560})};
const context=vm.createContext({console,Math,Promise,devicePixelRatio:1,
  document:{createElement:()=>({...canvas,style:{}})},
  ResizeObserver:class{observe(){}disconnect(){}},
  Image:class{set src(v){queueMicrotask(()=>this.onload())}},
  requestAnimationFrame:f=>{frame=f;return 1},cancelAnimationFrame:()=>{},
  MotorAudio:{unlock(){},stop(){},play:n=>sounds.push(n),driveEffect:n=>sounds.push(n)},
  MotorCourses:require('../courses.js'),TrackArt:require('../track-art.js')});
vm.runInContext(fs.readFileSync(path.join(root,'track-canvas.js'),'utf8')+';globalThis.track=CanvasTrack',context);
const game=context.track;
function step(n){for(let i=0;i<n;i++){clock+=16.667;frame(clock)}}
(async()=>{
  game.mount('track',host,{course:0},m=>messages.push(m),p=>reports.push(p));
  assert.equal(frame,undefined,'race waits for artwork');
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(typeof frame,'function','race starts after artwork loads');
  step(70);assert.ok(reports.at(-1)>0,'moves without any input');
  for(let i=0;i<5;i++)game.call('brake');
  step(120);const stopped=reports.at(-1);step(120);
  assert.equal(reports.at(-1),stopped,'repeated brake taps stop the truck permanently');
  game.call('accelerate');step(300);const slow=reports.at(-1)-stopped;
  game.call('accelerate');game.call('accelerate');step(300);
  const faster=reports.at(-1)-stopped-slow;
  assert.ok(slow>0&&faster>slow,'each Go tap raises the persistent speed');
  for(let i=0;i<12;i++)game.call('accelerate');
  step(60);const capped=reports.at(-1);step(120);
  const normal=reports.at(-1)-capped;
  game.call('boost');step(120);
  assert.ok(reports.at(-1)-capped-normal>normal,'boost exceeds the Go speed cap');
  game.call('jump');game.call('roll');game.call('boost');game.call('horn');
  events.pointerdown({cancelable:true,preventDefault(){},clientX:900,clientY:100});
  assert.ok(sounds.includes('skid')&&sounds.includes('rev'),'brake and accelerator sound effects');
  assert.ok(sounds.includes('horn')&&sounds.includes('sticker'),'button and scene sounds');
  for(let i=0;i<5000&&!messages.includes('Finished!');i++)step(1);
  assert.ok(messages.includes('Finished!')&&reports.at(-1)===100,'race finishes');
  game.call('reset');step(70);assert.ok(reports.at(-1)>0,'restart moves');
  game.destroy();await Promise.resolve();console.log('Canvas track movement, controls, taps, finish and restart passed');
})().catch(e=>{console.error(e);process.exitCode=1});
