// Exercise course progression, scene controls, and the shipped assets.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),courses=require('../courses.js');
function target(){
  const listeners=new Map();
  return {addEventListener(n,f){if(!listeners.has(n))listeners.set(n,new Set());listeners.get(n).add(f)},
    removeEventListener(n,f){listeners.get(n)?.delete(f)},
    emit(n,p={}){for(const f of listeners.get(n)||[])f({cancelable:true,preventDefault(){},...p})},
    getBoundingClientRect(){return {left:0,top:0,width:1024,height:600}},setPointerCapture(){}};
}
function context(){
  return new Proxy({getImageData(x,y,w,h){const data=new Uint8ClampedArray(w*h*4);data.fill(255);return {data}},
    createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},
    createRadialGradient(){return {addColorStop(){}}},createLinearGradient(){return {addColorStop(){}}}}, {get(o,k){return k in o?o[k]:(()=>{})}});
}
function canvas(){const ctx=context();return {getContext:()=>ctx}}
// Chainable rendering adapter.
function object(){
  let proxy;const o={x:0,y:0,rotation:0,active:true,list:[],add(v){this.list.push(...(Array.isArray(v)?v:[v]));return this},
    setPosition(x,y){this.x=x;this.y=y;return proxy},setVisible(v){this.visible=v;return proxy},
    setRotation(r){this.rotation=r;return proxy},destroy(){this.active=false}};
  proxy=new Proxy(o,{get(o,k){return k in o?o[k]:(()=>proxy)}});return proxy;
}
const win=Object.assign(target(),{devicePixelRatio:1,PointerEvent:function(){}});
class Scene{
  constructor(){
    this.children={removeAll(){}};this.sys={game:{canvas:target()}};this.add=new Proxy({},{get:()=>()=>object()});
    this.load={isLoading(){return false}};this.queuedAssets=new Set();this.input={addPointer(){}};this.scale={width:1024,height:600,on(){}};
    const cam={zoom:1,setBackgroundColor(){return this},setViewport(){return this},setZoom(z){this.zoom=z;return this},
      centerOn(){return this},setRotation(){return this},getWorldPoint:(x,y)=>({x,y})};
    this.cameras={main:cam};this.events={once(){}};this.time={now:0};
    this.textures={exists(){return true},remove(){},createCanvas(){const ctx=context();return {context:ctx,getContext(){return ctx},refresh(){}}},
      get(){return {getSourceImage(){return {width:96,height:480}},get(){return {source:{image:{}},cutX:0,cutY:0,cutWidth:945,cutHeight:600}}}}};
  }
}
const Phaser={Scene,Geom:{Point:class{constructor(x,y){this.x=x;this.y=y}}}};
const carSounds=[];
const audio={playCar(n){carSounds.push(n)},play(){},layers(){},stop(){},unlock(){},warmWash(){}};
const ctx=vm.createContext({Path2D:class{constructor(d){this.d=d}},Phaser,TrackArt:require('../track-art.js'),MotorAudio:audio,MotorCourses:courses,window:win,document:{createElement:canvas},Math,Map,console});
vm.runInContext(fs.readFileSync(path.join(root,'art.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'wash-art.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'garage-meta-v17.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'garage.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'sprites.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'motor.js'),'utf8')+';globalThis.Motor=Motor',ctx);
const {Wash,Track}=ctx.Motor.Scenes;
const pointer=(c,n,id,x,y)=>c.emit(n,{pointerId:id,pointerType:'touch',button:0,clientX:x,clientY:y});
const wash=new Wash({type:0,color:0,tool:'sponge',size:1},()=>{});wash.create();
const wc=wash.sys.game.canvas;
pointer(wc,'pointerdown',1,300,330);pointer(wc,'pointermove',1,700,330);
assert.equal(wash.mudDirty,true);pointer(wc,'pointerup',1,700,330);
wash.state.tool='paint';wash.paintAt(300,260);assert.equal(wash.paintDirty,true);
wash.state.tool='sticker';wash.state.sticker='star';pointer(wc,'pointerdown',2,400,330);
assert.equal(wash.decalTex.context!==undefined,true);pointer(wc,'pointerup',2,400,330);
wash.state.wheelStyle=5;wash.setWheels();assert.equal(wash.state.wheelStyles[0],5);
wash.nozzle(250,78);assert.ok(wash.nozzles[0].until>0);
wash.brushes[0].speed=36;wash.spinBrush(wash.brushes[0],40);assert.ok(wash.brushes[0].phase>0);
wash.state.tool='foam';wash.apply({id:9,x:400,y:330},true);
assert.ok(wash.remaining<wash.initialMud,'foam cleans');
wash.stickers=[];wash.state.sticker='rocket';wash.decalAt(300,260);wash.decalAt(300,260);
assert.equal(wash.stickers.length,2,'nearby taps preserve previous stickers');
// A tap near trim snaps to a usable body panel.
wash.panelAlpha=new Uint8ClampedArray(945*600*4);
for(let y=350;y<430;y++)for(let x=440;x<550;x++)wash.panelAlpha[(y*945+x)*4+3]=255;
wash.stickers=[];
assert.equal(wash.decalAt(270,260),true,'edge tap finds nearby bodywork');
assert.equal(wash.stickers.length,1);
wash.state.tool='sponge';carSounds.length=0;
wash.apply({id:10,x:400,y:330},true);
assert.ok(carSounds.length,'car sound plays while muddy');
wash.reset();wash.apply({id:11,x:400,y:330},true);
assert.equal(carSounds.length,2,'car sound also plays after reset');

wash.reset();const initial=wash.mudAmount();wash.stampMud(300,260);const once=wash.mudAmount();
wash.stampMud(300,260);assert.equal(wash.mudAmount(),once,'no instant repeated removal');
for(let i=1;i<8;i++){wash.time.now=i*201;wash.stampMud(300,260)}
assert.ok(wash.mudAmount()<once&&once<initial,'mud thins across repeated passes');
wash.time.now=2000;wash.stampMud(300,260,true,'sponge');assert.equal(wash.mudAmount(),initial,'mud can be restored');
for(let theme=0;theme<6;theme++){
  const c=courses.build(theme);
  assert.ok(c.finish>10000&&c.finish<c.length);
  assert.ok(c.sections.some(s=>s.kind==='loop')&&c.sections.filter(s=>s.kind==='air').length>=3);
  for(let d=0;d<c.finish;d+=20){const p=c.at(d);assert.ok(Number.isFinite(p.x+p.y+p.angle))}
  let messages=[],progress=0;
  const track=new Track({type:3,color:1,course:theme,effect:'fire'},s=>messages.push(s),p=>progress=p);
  track.create();const tc=track.sys.game.canvas;
  track.update(16,16);assert.ok(track.distance>0,'truck starts moving without input');
  track.reset();
  pointer(tc,'pointerdown',1,400,100);pointer(tc,'pointerup',1,400,250);
  assert.equal(track.jumpTime,0,'scene gestures do not drive or jump');
  assert.ok(track.particles.length>0,'scene taps produce effects');
  track.jump();assert.ok(track.jumpTime>0);
  track.roll();assert.ok(track.rollTime>0);
  track.accelerate();for(let f=0;f<30;f++)track.update(f*16.667,16.667);
  assert.ok(track.speed>330,'accelerator increases speed');
  track.releaseAccelerator();track.boost();assert.equal(track.boostTime,2.4);
  track.brake();for(let f=0;f<90;f++)track.update(f*16.667,16.667);
  assert.ok(track.speed<5&&track.boostTime===0,'brake slows and cancels boost');
  track.releaseBrake();track.horn();
  track.tapEffect(track.rig.x+500,100);assert.ok(track.particles.some(p=>p.effect));
  for(let f=0;f<10000&&!track.done;f++){track.time.now=f*16.667;track.update(f*16.667,16.667)}
  assert.ok(track.done&&messages.includes('Finished!')&&progress===100,'course finishes');
  track.reset();assert.equal(track.distance,0);assert.equal(track.done,false);
  for(let f=0;f<20;f++)track.update(f*16.667,16.667);
  assert.ok(track.distance>0,'restart moves immediately');
}
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
for(let t=0;t<4;t++){
  for(const n of ['coat-'+t,'wash-body-'+t,'panel-v8-'+t,...Array.from({length:5},(_,i)=>'rim-detail-'+t+'-'+(i+1))])
    assert.ok(fs.existsSync(path.join(root,'assets',n+'.webp')),n);
}
for(const n of ['flag','flame','bolt','rocket','trophy','gear'])
  assert.ok(fs.existsSync(path.join(root,'assets','decal-'+n+'.webp')),n);
for(const n of ['engine','exhaust','horn','water','brush','foam','sponge','wheel','sticker','jump','land','finish','crush'])
  assert.ok(fs.existsSync(path.join(root,'sounds',n+'.wav')),n);
assert.ok(sw.includes('courses.js'));
console.log('Wash interactions, six courses, finish/restart, and assets passed');
for(let i=0;i<6;i++){
  assert.equal(courses.racers[i].length,2);
  for(const n of ['racer-'+i,'racewheel-'+i+'-0','racewheel-'+i+'-1','preview-course-'+i])
    assert.ok(fs.existsSync(path.join(root,'assets',n+'.webp')),n);
  const c=courses.build(i);
  assert.ok(c.sections.filter(s=>s.kind==='loop').length>=2);
  assert.ok(c.sections.filter(s=>s.kind==='air').length>=5);
  for(const sec of c.sections.filter(s=>s.kind==='loop')){
    const a=sec.points[0],b=sec.points.at(-1);
    assert.ok(Math.abs(a.y-b.y)<.01 && b.x>a.x,'loop meets the road');
  }
}
let cacheFiles;
const swctx=vm.createContext({self:{addEventListener(){},registration:{scope:'http://localhost/'}}});
vm.runInContext(fs.readFileSync(path.join(root,'sw.js'),'utf8')+';globalThis.files=FILES',swctx);
cacheFiles=swctx.files;
for(const f of cacheFiles)assert.ok(fs.existsSync(path.join(root,f.split('?')[0])), 'Missing cache file '+f);
assert.ok(fs.existsSync(path.join(root,'sounds','steam.wav')));
console.log('Six distinct truck assets, loop joins, and offline cache passed');

const ui=fs.readFileSync(path.join(root,'game.js'),'utf8');
for(const id of ['coursesBtn','againBtn'])
  assert.ok(ui.includes('id="'+id+'"'), 'Missing control '+id);
for(const key of ['accelerate','brake','jump','roll','boost','horn'])
  assert.ok(ui.includes("['"+key+"',"),'Missing driving control '+key);
console.log('Track control markup passed');

// A rendering failure must still leave a playable scene.
const recovered=new Track({type:3,course:0},()=>{});
recovered.createTrack=()=>{throw Error('simulated rendering failure')};
recovered.create();assert.equal(recovered.recoveryMode,true);
recovered.update(16,16);assert.ok(recovered.distance>0,'recovered truck moves');
recovered.jump();assert.ok(recovered.jumpTime>0);
const gameUI=fs.readFileSync(path.join(root,'game.js'),'utf8');
assert.ok(!gameUI.includes('data-effect='),'no special effect selectors');
console.log('Automatic driving, tap effects and rendering recovery passed');

// Every new garage entry has a real sprite, paint mask and preview.
for(let t=4;t<16;t++){
  for(const prefix of ['wash-body','panel-v8','garage-v17'])
    assert.ok(fs.statSync(path.join(root,'assets',prefix+'-'+t+'.webp')).size>1000);
  assert.ok(Array.isArray(vm.runInContext('GarageMetaV17['+t+']',ctx)));
}
assert.ok(fs.statSync(path.join(root,'assets','mud-grain-v16.webp')).size>1000);
// Each activation makes one sponge-sized pass within the upper third.
for(const kind of ['steam','rain']){
  const hits=[],scene={nozzles:[{x:415,y:78,kind,until:2000,next:0,cleanPending:true}],spray:[],
    carTop:100,carUpperLimit:180,
    foamG:{fillStyle(){},fillCircle(){},lineStyle(){},lineBetween(){}},
    hit:()=>true,stampMud:(x,y,add,tool,maxY)=>hits.push({x,y,add,tool,maxY})};
  Wash.prototype.sprayUpdate.call(scene,500,16);
  assert.equal(hits.length,1);
  assert.equal(hits[0].tool,'sponge');
  assert.ok(hits[0].y>=100&&hits[0].y<=180&&hits[0].maxY===180&&!hits[0].add);
  Wash.prototype.sprayUpdate.call(scene,550,16);
  assert.equal(hits.length,1,'one sponge press per activation');
}
for(let t=0;t<16;t++)assert.ok(fs.statSync(path.join(root,'assets','garage-v17-'+t+'.webp')).size>1000);
assert.ok(gameUI.includes("go('garage')"));
console.log('Complete garage previews and upper-third nozzle cleaning passed');

const art=vm.runInContext('WashArt',ctx);
assert.equal(art.decals.length,12);
for(const [key] of art.decals)assert.ok(fs.statSync(path.join(root,'assets','approved-decal-'+key+'.webp')).size>1000);
assert.equal(art.patterns.length,6);
for(const [key] of art.patterns){
 let fills=0;
 const c=context();c.fill=()=>fills++;c.fillRect=()=>fills++;
 art.drawLivery(c,key,[0,0,945,600],'#f45b46');
 assert.ok(fills>0,key+' draws repeating paint');
}
wash.state.pattern='stars';wash.rebuildPanel();wash.applyWrap();wash.paintAt(300,260);
assert.ok(wash.paintDirty,'pattern painting works');
console.log('Racing decals, persistent placement and full-body liveries passed');
