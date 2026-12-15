// Exercise scene logic with real Matter.js and a minimal rendering adapter.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const M=require('./matter.min.js'),root=path.resolve(__dirname,'..');
function display(){
  const d={list:[],active:true,add(v){this.list.push(...(Array.isArray(v)?v:[v]));return this},destroy(){this.active=false}};
  const proxy=new Proxy(d,{get(o,k){if(k in o)return o[k];return (...args)=>proxy}});return proxy;
}
function eventTarget(){
  const listeners=new Map();
  return {
    addEventListener(n,f){if(!listeners.has(n))listeners.set(n,new Set());listeners.get(n).add(f)},
    removeEventListener(n,f){listeners.get(n)?.delete(f)},
    emit(n,props={}){for(const f of listeners.get(n)||[])f({cancelable:true,preventDefault(){},...props})},
    getBoundingClientRect(){return {left:0,top:0,width:1024,height:600}},
    setPointerCapture(){}
  };
}
const fakeWindow=Object.assign(eventTarget(),{devicePixelRatio:1,PointerEvent:function(){}});
class Scene{
  constructor(){
    this.sys={game:{canvas:eventTarget()}};
    const engine=M.Engine.create(),world=engine.world;
    this.engine=engine;
    this.matter={
      add:{
        rectangle:(...a)=>{const b=M.Bodies.rectangle(...a);M.Composite.add(world,b);return b},
        circle:(...a)=>{const b=M.Bodies.circle(...a);M.Composite.add(world,b);return b},
        constraint:(a,b,length,stiffness,o)=>{const c=M.Constraint.create({...o,bodyA:a,bodyB:b,length,stiffness});M.Composite.add(world,c);return c}
      },
      world:{remove:b=>M.Composite.remove(world,b),on:(name,fn)=>M.Events.on(engine,name==='collisionstart'?'collisionStart':name,fn)}
    };
    this.add=new Proxy({},{get:()=>()=>display()});
    this.input={addPointer(){},on(){}};
    this.scale={width:1024,height:600,on(){}};
    const cam={setBackgroundColor(){return this},setViewport(){return this},setZoom(){return this},centerOn(){return this},shake(){},getWorldPoint:(x,y)=>({x,y})};
    this.cameras={main:cam};this.events={once(){}};this.time={now:0};
  }
}
const Phaser={Scene,Physics:{Matter:{Matter:M}},Geom:{Point:class{constructor(x,y){this.x=x;this.y=y}}}};
const audio={play(){},layers(){},stop(){},unlock(){}};
const ctx=vm.createContext({Phaser,MotorAudio:audio,window:fakeWindow,Math,Map,console});
vm.runInContext(fs.readFileSync(path.join(root,'sprites.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'motor.js'),'utf8')+';globalThis.Motor=Motor',ctx);
const {Wash,Track}=ctx.Motor.Scenes;
const wash=new Wash({type:3,color:1,tool:'sponge',size:1},()=>{});
wash.create();
const pointer=(canvas,event,id,x,y)=>canvas.emit(event,{pointerId:id,pointerType:'touch',button:0,clientX:x,clientY:y});
const wc=wash.sys.game.canvas;
let samples=0;const apply=wash.apply.bind(wash);wash.apply=(...args)=>{samples++;return apply(...args)};
pointer(wc,'pointerdown',1,250,320);
pointer(wc,'pointermove',1,750,320);
assert.ok(samples>15,'fast wash swipes interpolate along the stroke');
pointer(wc,'pointercancel',1,750,320);
assert.equal(wash.activeTouches.size,0,'cancel releases the wash pointer');
wash.apply=apply;
for(let x=160;x<840;x+=15)for(let y=30;y<450;y+=15)wash.apply({id:1,x,y});
assert.ok(wash.finished,'wash can be completed by rubbing');
wash.state.tool='mud';wash.apply({id:1,x:500,y:350});assert.equal(wash.finished,false);
wash.state.tool='foam';wash.apply({id:1,x:500,y:350});assert.ok(wash.foam.length);
wash.state.tool='dryer';wash.apply({id:1,x:500,y:350});
wash.state.tool='paint';wash.apply({id:1,x:500,y:350});
const track=new Track({type:3,color:1},()=>{});track.create();
const tc=track.sys.game.canvas;
pointer(tc,'pointerdown',2,400,350);pointer(tc,'pointermove',2,400,300);
assert.ok(track.chassis.velocity.y<0,'swiping up jumps');
pointer(tc,'pointerup',2,400,300);
pointer(tc,'pointerdown',3,400,300);pointer(tc,'pointerup',3,400,350);
assert.ok(track.rollTime>0,'swiping down on release rolls');
pointer(tc,'pointerdown',4,300,300);pointer(tc,'pointermove',4,360,300);
assert.ok(track.boostTime>=2,'horizontal swipe boosts');
pointer(tc,'pointercancel',4,360,300);
assert.equal(track.activeTouches.size,0,'cancel releases track pointer');
track.reset();
for(const effect of ['dust','rainbow','bubbles','stars','glow']){
  track.state.effect=effect;track.particles=[];track.setEffect();
  assert.equal(track.particles.length,28);
  assert.ok(track.particles.every(p=>p.effect===effect),'selected effect is emitted');
  if(effect==='rainbow')assert.equal(new Set(track.particles.map(p=>p.color)).size,6);
}
track.state.effect='dust';
let sawLoop=false,crushed=false;
for(let i=0;i<5000;i++){
  M.Engine.update(track.engine,1000/60);
  track.update(i*1000/60,1000/60);
  if(track.guide)sawLoop=true;
  if(track.obstacles.some(p=>p.dead))crushed=true;
}
assert.ok(track.chassis.position.x>2200,'automatic driving crosses a full course');
assert.ok(sawLoop,'loop is reachable');
assert.ok(crushed,'obstacles can be crushed');
for(const b of [track.chassis,...track.wheels])assert.ok(Number.isFinite(b.position.x)&&Number.isFinite(b.position.y));
const distance=Math.round(track.chassis.position.x);
track.jump();track.roll();track.reset();
const assets=fs.readdirSync(path.join(root,'assets'));
for(const n of ['wash','landscape','soil','mud-0','mud-1','mud-2','prop-crate','prop-barrel','preview-wash','preview-track',...Array.from({length:4},(_,i)=>'body-'+i),...Array.from({length:8},(_,i)=>'wheel-'+Math.floor(i/2)+'-'+i%2),'icon-sponge','icon-brush','icon-foam','icon-water','icon-dryer','icon-cloth','icon-paint','icon-mud']){
  assert.ok(assets.includes(n+'.webp'),n+' exists');
  const buf=fs.readFileSync(path.join(root,'assets',n+'.webp'));
  assert.equal(buf.toString('ascii',0,4),'RIFF');assert.equal(buf.toString('ascii',8,12),'WEBP');
}
assert.ok(fs.statSync(path.join(root,'vendor/phaser.min.js')).size>1000000);
console.log('Scene, physics and asset checks passed', {distance});
