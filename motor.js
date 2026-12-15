/* Phaser scenes. Coordinates are in a 1000 × 560 illustrated world.
   The renderer scales to the available iPad area, capped at 1440 × 1080. */
const Motor = (() => {
  const C=1000,H=560, MAX_W=1440,MAX_H=1080;
  const WX=156,WY=32,WS=1.09,TS=.55;
  const Matter=()=>Phaser.Physics.Matter.Matter;
  function dimensions(el){
    const r=el.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);
    const scale=Math.min(window.devicePixelRatio||1,MAX_W/w,MAX_H/h);
    return [Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale))];
  }
  class Base extends Phaser.Scene{
    constructor(key){super(key);this.particles=[];this.activeTouches=new Map();this.ready=false}
    preload(){
      const dir='assets/';
      for(const n of ['wash','landscape','soil','mud-0','mud-1','mud-2','prop-crate','prop-barrel',...Array.from({length:8},(_,i)=>'wheel-'+Math.floor(i/2)+'-'+i%2)])this.load.image(n,dir+n+'.webp');
      for(let t=0;t<4;t++)this.load.spritesheet('body'+t,dir+'body-'+t+'.webp',{frameWidth:945,frameHeight:600});
      for(const n of ['sponge','brush','foam','water','dryer','cloth','paint','mud'])this.load.image('tool-'+n,dir+'icon-'+n+'.webp');
    }
    base(){
      this.input.addPointer(9);
      this.cameras.main.setBackgroundColor('#b8e9ef');
      this.fit();
      this.scale.on('resize',()=>this.fit());
      this.fx=this.add.graphics().setDepth(50);
      this.events.once('shutdown',()=>{this.activeTouches.clear();MotorAudio.stop()});
      this.ready=true;
    }
    fit(){
      const cam=this.cameras.main,w=this.scale.width,h=this.scale.height;
      cam.setViewport(0,0,w,h);cam.setZoom(Math.min(w/C,h/H));cam.centerOn(500,280);
      if(this.bg){const z=cam.zoom;this.bg.setDisplaySize(Math.max(C,w/z),Math.max(H,h/z))}
    }
    bindGestures(handlers){
      const canvas=this.sys.game.canvas,active=new Map(),listeners=[];
      const listen=(target,name,fn,options={passive:false})=>{
        target.addEventListener(name,fn,options);listeners.push(()=>target.removeEventListener(name,fn,options));
      };
      const point=(id,cx,cy)=>{
        const r=canvas.getBoundingClientRect();
        return {id,cx,cy,x:(cx-r.left)*this.scale.width/Math.max(1,r.width),
          y:(cy-r.top)*this.scale.height/Math.max(1,r.height),isDown:true};
      };
      const down=(id,x,y)=>{
        if(active.has(id))return;
        const p=point(id,x,y);active.set(id,p);handlers.down?.(p);
      };
      const move=(id,x,y)=>{
        const previous=active.get(id);if(!previous)return;
        const p=point(id,x,y);active.set(id,p);handlers.move?.(p,previous);
      };
      const end=(id,x,y,cancel=false)=>{
        if(!active.has(id))return;
        if(!cancel&&Number.isFinite(x)&&Number.isFinite(y)){
          const previous=active.get(id);
          if(previous.cx!==x||previous.cy!==y)move(id,x,y);
        }
        const p=active.get(id);active.delete(id);handlers.end?.(p,cancel);
      };
      const prevent=e=>{if(e.cancelable)e.preventDefault()};
      if('PointerEvent' in window){
        listen(canvas,'pointerdown',e=>{
          if(e.pointerType==='mouse'&&e.button!==0)return;
          prevent(e);down(e.pointerId,e.clientX,e.clientY);
          try{canvas.setPointerCapture(e.pointerId)}catch(_){}
        });
        listen(canvas,'pointermove',e=>{if(active.has(e.pointerId)){prevent(e);move(e.pointerId,e.clientX,e.clientY)}});
        listen(canvas,'pointerup',e=>{prevent(e);end(e.pointerId,e.clientX,e.clientY)});
        listen(canvas,'pointercancel',e=>end(e.pointerId,undefined,undefined,true));
        listen(canvas,'lostpointercapture',e=>end(e.pointerId,undefined,undefined,true));
      }else{
        const touches=(e,fn)=>{prevent(e);for(const t of e.changedTouches)fn(t.identifier,t.clientX,t.clientY)};
        listen(canvas,'touchstart',e=>touches(e,down));
        listen(canvas,'touchmove',e=>touches(e,move));
        listen(canvas,'touchend',e=>touches(e,(id,x,y)=>end(id,x,y)));
        listen(canvas,'touchcancel',e=>touches(e,id=>end(id,undefined,undefined,true)));
        listen(canvas,'mousedown',e=>{if(e.button===0){prevent(e);down('mouse',e.clientX,e.clientY)}});
        listen(window,'mousemove',e=>move('mouse',e.clientX,e.clientY));
        listen(window,'mouseup',e=>end('mouse',e.clientX,e.clientY));
      }
      const clear=()=>{for(const id of [...active.keys()])end(id,undefined,undefined,true)};
      listen(window,'blur',clear);
      this.events.once('shutdown',()=>{clear();listeners.forEach(remove=>remove())});
    }
    world(p){return this.cameras.main.getWorldPoint(p.x,p.y)}
    burst(x,y,kind='spark',count=12){
      for(let i=0;i<count;i++){
        const angle=Math.random()*Math.PI*2, speed=30+Math.random()*120;
        const colors=kind==='mud'?[0x805936,0xaa7949]:kind==='water'?[0x79d9ff,0xdaf7ff]:[0xffcc45,0x60d9ff,0xff78a8,0x9a80ff];
        this.particles.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-35,life:.35+Math.random()*.55,max: .9,
          color:colors[i%colors.length],r:2+Math.random()*5,star:kind==='spark'});
      }
      if(this.particles.length>350)this.particles.splice(0,this.particles.length-350);
    }
    particlesUpdate(delta){
      const dt=Math.min(delta,50)/1000,g=this.fx;g.clear();
      this.particles=this.particles.filter(p=>{
        p.life-=dt;if(p.life<=0)return false;
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.effect?(p.effect==='dust'?65:p.effect==='bubbles'?-12:0):110)*dt;
        if(p.effect){
          const a=Math.max(0,Math.min(1,p.life/p.max)),r=p.r*(.6+.4*a);
          if(p.effect==='bubbles'){
            g.fillStyle(p.color,a*.22);g.fillCircle(p.x,p.y,r);
            g.lineStyle(1.6,p.color,a*.85);g.strokeCircle(p.x,p.y,r);
            g.fillStyle(0xffffff,a*.9);g.fillCircle(p.x-r*.33,p.y-r*.38,r*.25);
          }else if(p.effect==='stars'){
            g.fillStyle(p.color,a);
            g.fillTriangle(p.x-r,p.y,p.x,p.y-r*1.25,p.x+r,p.y);
            g.fillTriangle(p.x-r,p.y,p.x,p.y+r*1.25,p.x+r,p.y);
          }else if(p.effect==='glow'){
            g.fillStyle(p.color,a*.15);g.fillCircle(p.x,p.y,r*1.6);
            g.fillStyle(p.color,a*.4);g.fillCircle(p.x,p.y,r);
            g.fillStyle(0xe7ffff,a*.8);g.fillCircle(p.x,p.y,r*.38);
          }else if(p.effect==='dust'){
            g.fillStyle(p.color,a*.48);g.fillEllipse(p.x,p.y,r*2.3,r*1.5);
            g.fillStyle(0xe6b879,a*.22);g.fillEllipse(p.x-r*.2,p.y-r*.25,r*1.5,r*.8);
          }else{
            g.fillStyle(p.color,a*.85);g.fillEllipse(p.x,p.y,r*3,r*1.15);
          }
          return true;
        }
        const a=Math.min(1,p.life*2.8);g.fillStyle(p.color,a);
        if(p.star){const r=p.r*1.5;g.fillTriangle(p.x-r,p.y,p.x+r,p.y,p.x,p.y-r);g.fillTriangle(p.x-r,p.y,p.x+r,p.y,p.x,p.y+r)}
        else g.fillCircle(p.x,p.y,p.r);
        return true;
      });
    }
    vehicle(type,color,x,y,scale=1){
      const c=this.add.container(x,y).setScale(scale);
      const body=this.add.image(0,0,'body'+type,color).setOrigin(0).setDisplaySize(630,400);
      const wheels=SpriteMeta[type].wheels.map((v,i)=>this.add.image(v.x,v.y,'wheel-'+type+'-'+i).setDisplaySize(v.r*2.025,v.r*2.025));
      c.add([body,...wheels]);c.wheels=wheels;c.bodyImage=body;return c;
    }
    changeVehicle(c,type,color){
      c.bodyImage.setTexture('body'+type,color);
      c.bodyImage.setDisplaySize(630,400);
      c.wheels.forEach((w,i)=>{const v=SpriteMeta[type].wheels[i];w.setTexture('wheel-'+type+'-'+i);w.setPosition(v.x,v.y);w.setDisplaySize(v.r*2.025,v.r*2.025);w.setRotation(0)});
    }
  }
  class Wash extends Base{
    constructor(state,notify){super('wash');this.state=state;this.notify=notify;this.cursors=new Map();this.elapsed=0;this.finished=false}
    create(){
      this.bg=this.add.image(500,280,'wash').setDisplaySize(C,H);
      this.shadow=this.add.ellipse(500,433,600,22,0x183b59,.18);
      this.car=this.vehicle(this.state.type,this.state.color,WX,WY,WS);
      this.paintG=this.add.graphics().setDepth(2);
      this.paintMask=this.add.graphics().setVisible(false);
      this.updatePaintMask();
      this.paintG.setMask(this.paintMask.createGeometryMask());
      this.mudSprites=[];this.foamG=this.add.graphics().setDepth(6);this.beacon=this.add.graphics().setDepth(7);
      this.reset();this.base();
      this.bindGestures({
        down:p=>{MotorAudio.unlock();this.activeTouches.set(p.id,p);this.apply(p,true)},
        move:(p,previous)=>{
          this.activeTouches.set(p.id,p);
          const zoom=this.cameras.main.zoom||1;
          const count=Math.min(48,Math.max(1,Math.ceil(Math.hypot(p.x-previous.x,p.y-previous.y)/zoom/18)));
          for(let i=1;i<=count;i++){
            const t=i/count;
            this.apply({...p,x:previous.x+(p.x-previous.x)*t,y:previous.y+(p.y-previous.y)*t});
          }
        },
        end:p=>this.release(p)
      });
      this.events.once('shutdown',()=>this.cursors.clear());
    }
    release(p){this.activeTouches.delete(p.id);const c=this.cursors.get(p.id);if(c)c.destroy();this.cursors.delete(p.id)}
    updatePaintMask(){
      const [x0,y0,x1,y1]=SpriteMeta[this.state.type].bounds;
      const w=x1-x0,h=y1-y0;
      const panel=[[x0+.04*w,y0+.53*h],[x0+.2*w,y0+.42*h],[x0+.8*w,y0+.42*h],[x1-.03*w,y0+.56*h],[x1-.02*w,y0+.68*h],[x0+.04*w,y0+.68*h]];
      this.paintMask.clear().fillStyle(0xffffff).fillPoints(panel.map(([x,y])=>new Phaser.Geom.Point(WX+x*WS,WY+y*WS)),true);
    }
    reset(){
      for(const sprite of this.mudSprites||[])sprite.destroy();this.mudSprites=[];
      this.dirt=SpriteMeta[this.state.type].spots.map(([x,y,r])=>({x,y,r,power:1,seed:Math.random()*10}));
      this.foam=[];this.finished=false;this.paintG.clear();this.drawDirt();this.notify('Tap or rub the vehicle');
    }
    setVehicle(){this.changeVehicle(this.car,this.state.type,this.state.color);this.updatePaintMask();this.reset()}
    setColor(){ /* Colour is applied by touching the body with Paint. */ }
    drawDirt(){
      if(!this.mudSprites)return;
      this.dirt.forEach((d,i)=>{
        let sprite=this.mudSprites[i];
        if(!sprite){sprite=this.add.image(0,0,'mud-'+(i%3)).setDepth(5);this.mudSprites[i]=sprite}
        const r=d.r*(.4+.6*d.power)*WS*2.8;
        sprite.setPosition(WX+d.x*WS,WY+d.y*WS).setDisplaySize(r,r*.82)
          .setRotation(d.seed*.4).setAlpha(Math.min(1,d.power*3)).setVisible(d.power>=.07);
      });
      while(this.mudSprites.length>this.dirt.length)this.mudSprites.pop().destroy();
      const f=this.foamG;f.clear();
      for(const b of this.foam||[]){f.fillStyle(0xe6faff,.92);f.fillCircle(b.x,b.y,b.r);f.lineStyle(1.5,0x75c5dd,.9);f.strokeCircle(b.x,b.y,b.r);f.fillStyle(0xffffff,1);f.fillCircle(b.x-b.r*.3,b.y-b.r*.35,b.r*.25)}
    }
    apply(p,first=false){
      const w=this.world(p),x=(w.x-WX)/WS,y=(w.y-WY)/WS,tool=this.state.tool;
      let cursor=this.cursors.get(p.id);
      if(!cursor){cursor=this.add.image(w.x+24,w.y-24,'tool-'+tool).setDisplaySize(52,52).setDepth(60);this.cursors.set(p.id,cursor)}
      cursor.setTexture('tool-'+tool).setPosition(w.x+24,w.y-24);
      const [x0,y0,x1,y1]=SpriteMeta[this.state.type].bounds;
      const onCar=x>=x0&&x<=x1&&y>=y0&&y<=y1;
      if(tool==='paint'&&onCar){
        const palette=[0xf45b46,0x2d93ed,0xf5b82e,0x38b982,0x9969e6,0xec65a1];
        this.paintG.fillStyle(palette[this.state.color],.82);
        this.paintG.fillCircle(w.x,w.y,26*[.65,1,1.45][this.state.size??1]);
      }
      else if(tool==='foam'&&onCar){
        for(let i=0;i<4;i++)this.foam.push({x:w.x+(Math.random()-.5)*45,y:w.y+(Math.random()-.5)*30,r:6+Math.random()*10});
        if(this.foam.length>180)this.foam.splice(0,this.foam.length-180);
      }else if(tool==='mud'&&onCar){
        this.dirt.push({x,y,r:20,power:1,seed:Math.random()*10});if(this.dirt.length>100)this.dirt.shift();this.finished=false;
      }else if(['sponge','brush','water','cloth','dryer'].includes(tool)&&onCar){
        const radius=(tool==='water'?78:tool==='brush'?68:60)*[.65,1,1.45][this.state.size??1];
        if(tool!=='dryer')for(const d of this.dirt)if(Math.hypot(d.x-x,d.y-y)<radius+d.r*.4)d.power=Math.max(0,d.power-(first?.65:.27));
        this.foam=this.foam.filter(b=>Math.hypot(b.x-w.x,b.y-w.y)>radius);
        if(tool==='water'||tool==='brush'||tool==='sponge')for(const wheel of this.car.wheels)wheel.rotation+=.08;
      }
      this.burst(w.x,w.y,tool==='mud'?'mud':tool==='water'||tool==='foam'?'water':'spark',first?10:3);
      this.drawDirt();
      if(first)MotorAudio.play(tool==='water'||tool==='foam'?'splash':'tap');
      if(!this.finished&&this.dirt.every(d=>d.power<.07)){this.finished=true;this.burst(500,290,'spark',70);MotorAudio.play('clean');this.notify('All clean!')}
    }
    update(time,delta){
      this.elapsed+=delta;
      if(this.elapsed>90){this.elapsed=0;for(const p of this.activeTouches.values())if(p.isDown)this.apply(p)}
      MotorAudio.layers(0,this.activeTouches.size?this.state.tool:'');
      this.beacon.clear();
      if(this.state.type===2){
        const flash=Math.floor(time/220)%2;
        this.beacon.fillStyle(flash?0x43bfff:0xff5443,.85);
        this.beacon.fillCircle(WX+(flash?350:325)*WS,WY+125*WS,6);
      }
      this.particlesUpdate(delta);
    }
  }
  class Track extends Base{
    constructor(state,notify){super('track');this.state=state;this.notify=notify;this.chunks=new Map();this.obstacles=[];this.boostTime=0;this.guide=null;this.rollTime=0;this.badTime=0;this.taps=0;this.lastTap=0;this.lastLoop=-1}
    create(){
      this.bg=this.add.image(500,280,'landscape').setDisplaySize(C,H).setDepth(-10);
      this.base();
      const M=Matter();this.M=M;
      this.group=M.Body.nextGroup(true);
      this.makeRig(280,330);
      this.rig=this.add.container(0,0).setDepth(10);
      this.car=this.vehicle(this.state.type,this.state.color,-315*TS,-this.anchorY*TS,TS);this.rig.add(this.car);
      this.ensureChunks(280);
      this.matter.world.on('collisionstart',event=>{
        for(const pair of event.pairs){
          const a=pair.bodyA,b=pair.bodyB;
          const prop=a.motorProp?a:b.motorProp?b:null;
          const other=prop===a?b:a;
          if(prop&&other.collisionFilter.group===this.group)this.crush(prop);
        }
      });
      this.bindGestures({
        down:p=>{
          MotorAudio.unlock();
          this.activeTouches.set(p.id,{cx:p.cx,cy:p.cy,used:false});
          const now=this.time.now;this.taps=now-this.lastTap<350?this.taps+1:1;this.lastTap=now;
          this.boostTime=Math.min(3,.8+this.taps*.35);
          this.emitEffect(this.chassis.position.x-85,this.chassis.position.y+20,12);
          MotorAudio.play('tap');
        },
        move:p=>{
          const t=this.activeTouches.get(p.id);if(!t||t.used)return;
          const dx=p.cx-t.cx,dy=p.cy-t.cy;
          if(Math.max(Math.abs(dx),Math.abs(dy))<26)return;
          t.used=true;
          if(Math.abs(dy)>=Math.abs(dx)){
            if(dy<0)this.jump();else this.roll();
          }else{
            this.boostTime=2;this.feedback('Boost!');
          }
        },
        end:p=>this.activeTouches.delete(p.id)
      });
      this.notify('Tap, hold or swipe');
    }
    makeRig(x,y){
      const M=this.M,opts={collisionFilter:{group:this.group,category:0x0002,mask:0xffffffff},friction:.8,frictionAir:.015};
      const meta=SpriteMeta[this.state.type],wy=meta.wheels[0].y;
      this.anchorY=wy-45;
      this.wheelRadius=meta.wheels[0].r*TS;
      this.groundY=390-45*TS-this.wheelRadius;
      this.offsets=meta.wheels.map(v=>({x:(v.x-315)*TS,y:(v.y-this.anchorY)*TS}));
      const width=Math.abs(this.offsets[1].x-this.offsets[0].x)*.85;
      this.chassis=this.matter.add.rectangle(x,y,width,34,{...opts,label:'truck-chassis',density:.002});
      this.wheels=[];this.joints=[];
      this.offsets.forEach(o=>{
        const wheel=this.matter.add.circle(x+o.x,y+o.y,this.wheelRadius,{...opts,label:'truck-wheel',friction:1,density:.0015});
        const joint=this.matter.add.constraint(this.chassis,wheel,0,.8,{pointA:o,pointB:{x:0,y:0},damping:.2});
        this.wheels.push(wheel);this.joints.push(joint);
      });
    }
    removeRig(){
      if(!this.chassis)return;
      for(const j of this.joints)this.matter.world.remove(j);
      for(const b of [this.chassis,...this.wheels])this.matter.world.remove(b);
    }
    setVehicle(){
      if(!this.chassis)return;
      const p=this.chassis.position;this.removeRig();this.makeRig(p.x,p.y-12);
      this.changeVehicle(this.car,this.state.type,this.state.color);
      this.car.setPosition(-315*TS,-this.anchorY*TS);
      this.placeRig(p.x,this.groundY-8,0,0);
    }
    setColor(){if(this.car)this.changeVehicle(this.car,this.state.type,this.state.color)}
    emitEffect(x,y,count=4){
      const effect=this.state.effect||'dust';
      const palettes={
        dust:[0xa66c38,0xc38b4f,0xe0a663],
        rainbow:[0xff5263,0xffa731,0xffdf48,0x48d79b,0x4baaff,0xb66cff],
        bubbles:[0x8de5ff,0xc1b6ff,0x7be7e5],
        stars:[0xffda50,0xfff0a6,0xff86c8],
        glow:[0x53f3ff,0x9b83ff,0x72caff]
      };
      const colors=palettes[effect]||palettes.dust;
      for(let i=0;i<count;i++){
        const life=.45+Math.random()*.5;
        const index=(this.effectIndex||0)%colors.length;this.effectIndex=(this.effectIndex||0)+1;
        this.particles.push({
          x:x+Math.random()*12,y:y+(effect==='rainbow'?(index-(colors.length-1)/2)*5:(Math.random()-.5)*20),
          vx:-30-Math.random()*85,vy:effect==='bubbles'?-35-Math.random()*50:(Math.random()-.55)*65,
          life,max:life,color:colors[index],r:effect==='dust'?5+Math.random()*8:3+Math.random()*6,effect
        });
      }
      if(this.particles.length>350)this.particles.splice(0,this.particles.length-350);
    }
    setEffect(){
      const labels={dust:'Dust!',rainbow:'Rainbow!',bubbles:'Bubbles!',stars:'Stars!',glow:'Glow!'};
      this.feedback(labels[this.state.effect]||'Dust!');
      this.emitEffect(this.chassis.position.x-65,this.chassis.position.y+20,28);
    }
    feedback(message){
      this.notify(message);this.feedbackUntil=this.time.now+900;
    }
    jump(){
      if(this.guide)return;
      this.M.Body.setVelocity(this.chassis,{x:5.5,y:-11});
      this.wheels.forEach(b=>this.M.Body.setVelocity(b,{x:5.5,y:-11}));
      this.feedback('Jump!');this.boostTime=1.4;this.burst(this.chassis.position.x,this.chassis.position.y+50,'mud',12);MotorAudio.play('jump');
    }
    roll(){
      if(this.guide)return;
      this.jump();this.rollTime=1.05;this.feedback('Roll!');MotorAudio.play('roll');
    }
    reset(){
      if(!this.chassis)return;
      this.guide=null;this.rollTime=0;this.badTime=0;this.boostTime=0;this.mask(0xffffffff);
      this.placeRig(280,this.groundY-3,0,0);this.lastLoop=-1;
      this.cameras.main.centerOn(500,280);this.notify('Tap, hold or swipe');
    }
    placeRig(x,y,angle,velocity){
      const B=this.M.Body;
      B.setPosition(this.chassis,{x,y});B.setAngle(this.chassis,angle);
      B.setVelocity(this.chassis,{x:velocity,y:0});B.setAngularVelocity(this.chassis,0);
      this.wheels.forEach((b,i)=>{
        const o=this.offsets[i],cos=Math.cos(angle),sin=Math.sin(angle);
        B.setPosition(b,{x:x+o.x*cos-o.y*sin,y:y+o.x*sin+o.y*cos});
        B.setVelocity(b,{x:velocity,y:0});B.setAngularVelocity(b,0);
      });
    }
    mask(value){for(const b of [this.chassis,...this.wheels])b.collisionFilter.mask=value}
    ensureChunks(x){
      const current=Math.floor(x/2200);
      for(let k=Math.max(0,current-1);k<=current+2;k++)if(!this.chunks.has(k))this.makeChunk(k);
      for(const [k,ch] of this.chunks)if(k<current-2){
        ch.g.destroy();ch.soil.destroy();ch.clip.destroy();for(const b of ch.bodies)this.matter.world.remove(b);
        for(const o of ch.props){if(o.g.active)o.g.destroy();if(!o.dead)this.matter.world.remove(o.body)}
        this.obstacles=this.obstacles.filter(o=>!ch.props.includes(o));
        this.chunks.delete(k);
      }
    }
    makeChunk(k){
      const start=k*2200,points=[[0,390],[250,390],[400,310],[480,310],[620,390],[820,390],[950,335],[1080,335],[1200,390],[1500,390],[1650,350],[1800,390],[2200,390]];
      const g=this.add.graphics().setDepth(0),bodies=[],props=[];
      const top=points.map(([x,y])=>new Phaser.Geom.Point(start+x,y));
      const poly=[...top,new Phaser.Geom.Point(start+2200,600),new Phaser.Geom.Point(start,600)];
      const clip=this.add.graphics().setVisible(false);clip.fillStyle(0xffffff).fillPoints(poly,true);
      const soil=this.add.tileSprite(start,300,2200,300,'soil').setOrigin(0).setDepth(-1);
      soil.setMask(clip.createGeometryMask());
      g.lineStyle(8,0xa9612c,1);g.strokePoints(top,false);
      g.lineStyle(3,0xf6bd70,.8);
      for(let x=20;x<2200;x+=95){g.lineBetween(start+x,465+(x%23),start+x+38,465+(x%23))}
      for(let i=1;i<points.length;i++){
        const [ax,ay]=points[i-1],[bx,by]=points[i],dx=bx-ax,dy=by-ay,angle=Math.atan2(dy,dx),len=Math.hypot(dx,dy);
        bodies.push(this.matter.add.rectangle(start+(ax+bx)/2-Math.sin(angle)*12,(ay+by)/2+Math.cos(angle)*12,len+4,24,{isStatic:true,angle,friction:1,label:'terrain'}));
      }
      // Loop road, timber bridge, tunnel arch and mud.
      const lx=start+1350,ly=298;
      g.lineStyle(25,0x97592c,1);g.strokeCircle(lx,ly,92);
      g.lineStyle(17,0xf2b75d,1);g.strokeCircle(lx,ly,92);
      g.fillStyle(0x795337,.85);g.fillEllipse(start+1235,391,125,21);
      g.fillStyle(0x9c6b42,1);
      for(let x=1510;x<1810;x+=30){const y=x<1650?390-(x-1500)*40/150:350+(x-1650)*40/150;g.fillRect(start+x,y+8,10,65)}
      g.lineStyle(7,0x94603a,1);
      g.lineBetween(start+1510,365,start+1650,325);g.lineBetween(start+1650,325,start+1800,365);
      for(let x=1510;x<=1800;x+=28){const y=x<1650?390-(x-1500)*40/150:350+(x-1650)*40/150;g.lineBetween(start+x,y,start+x,y-25)}
      g.fillStyle(0x78929a,1);g.fillRoundedRect(start+1900,265,120,130,28);
      g.fillStyle(0x3b5867,1);g.fillRoundedRect(start+1914,284,92,112,25);
      g.lineStyle(5,0xa9bdc1,1);g.strokeRoundedRect(start+1900,265,120,130,28);
      const chunk={g,bodies,props,soil,clip};this.chunks.set(k,chunk);
      for(const [x,y,kind] of [[535,369,'crate'],[700,369,'crate'],[750,369,'crate'],[1095,356,'barrel'],[1240,369,'barrel'],[1835,369,'crate'],[2070,369,'crate']]){
        const prop=this.makeProp(start+x,y,kind);props.push(prop);this.obstacles.push(prop);
      }
    }
    makeProp(x,y,kind){
      const g=this.add.image(x,y,'prop-'+kind).setDisplaySize(43,46).setDepth(2);
      const body=this.matter.add.rectangle(x,y,36,40,{isStatic:true,isSensor:true,label:'crushable'});
      body.motorProp=true;
      const p={g,body,kind,dead:false};body.motorObject=p;return p;
    }
    crush(body){
      const p=body.motorObject;if(!p||p.dead)return;
      p.dead=true;const {x,y}=body.position;
      p.g.destroy();this.matter.world.remove(body);
      this.burst(x,y,'mud',22);this.burst(x,y,'spark',8);MotorAudio.play('crush');
      this.cameras.main.shake(85,.0015);
    }
    update(time,delta){
      if(!this.ready||!this.chassis)return;
      if(this.feedbackUntil&&time>this.feedbackUntil){this.feedbackUntil=0;this.notify('Tap, hold or swipe')}
      const dt=Math.min(delta,50)/1000,B=this.M.Body;
      const p=this.chassis.position;
      if(this.activeTouches.size)this.boostTime=Math.max(this.boostTime,.7);
      this.boostTime=Math.max(0,this.boostTime-dt);
      const loopX=Math.floor(p.x/2200)*2200+1350;
      if(!this.guide&&p.x>=loopX&&p.x<loopX+30&&this.lastLoop!==loopX){
        this.lastLoop=loopX;this.guide={x:loopX,t:0};this.mask(0);MotorAudio.play('jump');
      }
      if(this.guide){
        const q=this.guide;q.t=Math.min(1,q.t+dt/1.15);
        const a=q.t*Math.PI*2,r=38;
        this.placeRig(q.x+r*Math.sin(a),this.groundY-r+r*Math.cos(a),-a,0);
        if(q.t>=1){this.guide=null;this.mask(0xffffffff);this.placeRig(q.x+12,this.groundY,0,4.5)}
      }else{
        const vel=this.chassis.velocity,target=this.boostTime?5.5:4.2;
        B.setVelocity(this.chassis,{x:vel.x+(target-vel.x)*.045,y:vel.y});
        this.wheels.forEach(b=>{B.setAngularVelocity(b,.17);B.setVelocity(b,{x:b.velocity.x+(target-b.velocity.x)*.035,y:b.velocity.y})});
        if(this.rollTime>0){this.rollTime-=dt;B.setAngularVelocity(this.chassis,-.17)}
        const angle=Math.atan2(Math.sin(this.chassis.angle),Math.cos(this.chassis.angle));
        this.badTime=Math.abs(angle)>2.15?this.badTime+dt:0;
        if(this.chassis.position.y>480||this.badTime>1){
          this.placeRig(this.chassis.position.x+25,325,0,4.2);this.badTime=0;
        }
      }
      const pos=this.chassis.position,angle=this.chassis.angle;
      this.rig.setPosition(pos.x,pos.y).setRotation(angle);
      this.car.wheels.forEach((w,i)=>w.setRotation(this.wheels[i].angle-angle));
      const center=pos.x+220;
      this.cameras.main.centerOn(center,280);this.bg.setPosition(center,280);
      this.ensureChunks(pos.x);
      this.trailTime=(this.trailTime||0)+dt;
      if(this.trailTime>=.045){this.trailTime=0;this.emitEffect(pos.x-85,pos.y+23,3)}
      MotorAudio.layers(this.boostTime?6:4,'');this.particlesUpdate(delta);
    }
  }
  let game=null,observer=null,current=null;
  function mount(kind,host,state,notify){
    destroy();
    const [w,h]=dimensions(host),Scene=kind==='wash'?Wash:Track;
    current=new Scene(state,notify);
    game=new Phaser.Game({
      type:Phaser.AUTO,parent:host,width:w,height:h,backgroundColor:'#b8e9ef',
      render:{antialias:true,roundPixels:false,powerPreference:'high-performance'},
      scale:{mode:Phaser.Scale.NONE},
      fps:{target:60,forceSetTimeOut:false},
      physics:{default:'matter',matter:{gravity:{y:1},enableSleeping:false,debug:false}},
      scene:[current],audio:{noAudio:true},
      callbacks:{postBoot:g=>{
        g.canvas.style.width='100%';g.canvas.style.height='100%';g.canvas.style.display='block';g.canvas.style.touchAction='none';
      }}
    });
    observer=new ResizeObserver(()=>{
      if(!game||!host.isConnected)return;
      const [nw,nh]=dimensions(host);
      if(game.scale.width!==nw||game.scale.height!==nh)game.scale.resize(nw,nh);
      if(current&&current.ready)current.fit();
    });
    observer.observe(host);
  }
  function destroy(){
    if(observer){observer.disconnect();observer=null}
    if(game){game.destroy(true);game=null}
    current=null;MotorAudio.stop();
  }
  function call(method){if(current&&current.ready&&typeof current[method]==='function')current[method]()}
  return {mount,destroy,call,Scenes:{Wash,Track}};
})();
