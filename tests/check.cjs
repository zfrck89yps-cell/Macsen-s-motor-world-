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
  return new Proxy({getImageData(){const data=new Uint8ClampedArray(945*600*4);data.fill(255);return {data}},
    createRadialGradient(){return {addColorStop(){}}}}, {get(o,k){return k in o?o[k]:(()=>{})}});
}
function canvas(){const ctx=context();return {getContext:()=>ctx}}
// Chainable rendering adapter.
function object(){
  let proxy;const o={x:0,y:0,active:true,list:[],add(v){this.list.push(...(Array.isArray(v)?v:[v]));return this},
    setPosition(x,y){this.x=x;this.y=y;return proxy},setVisible(v){this.visible=v;return proxy},
    setRotation(r){this.rotation=r;return proxy},destroy(){this.active=false}};
  proxy=new Proxy(o,{get(o,k){return k in o?o[k]:(()=>proxy)}});return proxy;
}
const win=Object.assign(target(),{devicePixelRatio:1,PointerEvent:function(){}});
class Scene{
  constructor(){
    this.sys={game:{canvas:target()}};this.add=new Proxy({},{get:()=>()=>object()});
    this.input={addPointer(){}};this.scale={width:1024,height:600,on(){}};
    const cam={zoom:1,setBackgroundColor(){return this},setViewport(){return this},setZoom(z){this.zoom=z;return this},
      centerOn(){return this},getWorldPoint:(x,y)=>({x,y})};
    this.cameras={main:cam};this.events={once(){}};this.time={now:0};
    this.textures={createCanvas(){return {context:context(),refresh(){}}},
      get(){return {get(){return {source:{image:{}},cutX:0,cutY:0,cutWidth:945,cutHeight:600}}}}};
  }
}
const Phaser={Scene,Geom:{Point:class{constructor(x,y){this.x=x;this.y=y}}}};
const audio={play(){},layers(){},stop(){},unlock(){}};
const ctx=vm.createContext({Phaser,MotorAudio:audio,MotorCourses:courses,window:win,document:{createElement:canvas},Math,Map,console});
vm.runInContext(fs.readFileSync(path.join(root,'sprites.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'motor.js'),'utf8')+';globalThis.Motor=Motor',ctx);
const {Wash,Track}=ctx.Motor.Scenes;
const pointer=(c,n,id,x,y)=>c.emit(n,{pointerId:id,pointerType:'touch',button:0,clientX:x,clientY:y});
const wash=new Wash({type:0,color:0,tool:'sponge',size:1},()=>{});wash.create();
const wc=wash.sys.game.canvas;
pointer(wc,'pointerdown',1,300,330);pointer(wc,'pointermove',1,700,330);
assert.equal(wash.mudDirty,true);pointer(wc,'pointerup',1,700,330);
wash.state.tool='paint';wash.paintAt(300,260);assert.equal(wash.paintDirty,true);
wash.state.tool='sticker';wash.state.sticker='star';pointer(wc,'pointerdown',2,400,330);
assert.equal(wash.stickers.length,1);pointer(wc,'pointerup',2,400,330);
wash.state.wheelStyle=7;wash.setWheels();assert.equal(wash.state.wheelStyles[0],7);
pointer(wc,'pointerdown',3,100,250);assert.ok(wash.brushes[0].speed>0);pointer(wc,'pointercancel',3,100,250);
for(let theme=0;theme<3;theme++){
  const c=courses.build(theme);
  assert.ok(c.finish>3000&&c.finish<c.length);
  assert.ok(c.sections.some(s=>s.kind==='loop')&&c.sections.filter(s=>s.kind==='air').length>=3);
  for(let d=0;d<c.finish;d+=20){const p=c.at(d);assert.ok(Number.isFinite(p.x+p.y+p.angle))}
  let messages=[],progress=0;
  const track=new Track({type:3,color:1,course:theme,effect:'rainbow'},s=>messages.push(s),p=>progress=p);
  track.create();const tc=track.sys.game.canvas;
  pointer(tc,'pointerdown',1,400,300);pointer(tc,'pointerup',1,400,250);
  assert.ok(track.jumpTime>0,'swipe jumps');
  track.roll();assert.ok(track.rollTime>0);
  track.setEffect();assert.ok(track.particles.some(p=>p.effect==='rainbow'));
  for(let f=0;f<2000&&!track.done;f++){track.time.now=f*16.667;track.update(f*16.667,16.667)}
  assert.ok(track.done&&messages.includes('Finished!')&&progress===100,'course finishes');
  track.reset();assert.equal(track.distance,0);assert.equal(track.done,false);
  for(let f=0;f<20;f++)track.update(f*16.667,16.667);
  assert.ok(track.distance>0,'restart moves immediately');
}
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
for(let t=0;t<4;t++){
  for(const n of ['coat-'+t,'panels-'+t,...Array.from({length:7},(_,i)=>'rim-'+t+'-'+(i+1))])
    assert.ok(fs.existsSync(path.join(root,'assets',n+'.webp')),n);
}
for(const n of ['engine','exhaust','horn','water','brush','foam','sponge','wheel','sticker','jump','land','finish','crush'])
  assert.ok(fs.existsSync(path.join(root,'sounds',n+'.wav')),n);
assert.ok(sw.includes('courses.js'));
console.log('Wash interactions, three courses, finish/restart, and assets passed');
