/* Phaser scenes. Coordinates are in a 1000 × 560 illustrated world.
   The renderer scales to the available iPad area, capped at 1440 × 1080. */
const Motor = (() => {
  const C=1000,H=560, MAX_W=1440,MAX_H=1080;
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
      for(const n of ['wash','landscape','wheel-0','wheel-1'])this.load.image(n,dir+n+'.webp');
      for(let t=0;t<4;t++)this.load.spritesheet('body'+t,dir+'bodies-'+t+'.webp',{frameWidth:945,frameHeight:398});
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
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=110*dt;
        const a=Math.min(1,p.life*2.8);g.fillStyle(p.color,a);
        if(p.star){const r=p.r*1.5;g.fillTriangle(p.x-r,p.y,p.x+r,p.y,p.x,p.y-r);g.fillTriangle(p.x-r,p.y,p.x+r,p.y,p.x,p.y+r)}
        else g.fillCircle(p.x,p.y,p.r);
        return true;
      });
    }
    vehicle(type,color,x,y,scale=1){
      const c=this.add.container(x,y).setScale(scale);
      const body=this.add.image(0,0,'body'+type,color).setOrigin(0).setDisplaySize(630,265);
      const m=type===3,wy=m?198:186,wx=m?[145,481]:[133,488];
      const wheels=wx.map(v=>this.add.image(v,wy,'wheel-'+(m?1:0)).setDisplaySize(128,128));
      c.add([body,...wheels]);c.wheels=wheels;c.bodyImage=body;return c;
    }
    changeVehicle(c,type,color){
      c.bodyImage.setTexture('body'+type,color);
      c.bodyImage.setDisplaySize(630,265);
      const m=type===3,wy=m?198:186,wx=m?[145,481]:[133,488];
      c.wheels.forEach((w,i)=>{w.setTexture('wheel-'+(m?1:0));w.setPosition(wx[i],wy);w.setDisplaySize(128,128)});
    }
  }
  const initialSpots=[[71,137,23],[105,155,27],[154,125,24],[194,147,25],[224,93,20],[255,66,18],[277,145,26],[326,89,21],[350,145,28],[399,127,22],[450,143,26],[502,141,25],[553,158,23],[129,185,23],[485,185,23]];
  class Wash extends Base{
    constructor(state,notify){super('wash');this.state=state;this.notify=notify;this.cursors=new Map();this.elapsed=0;this.finished=false}
    create(){
      this.add.image(0,0,'wash').setOrigin(0).setDisplaySize(C,H);
      this.shadow=this.add.ellipse(500,433,600,22,0x183b59,.18);
      this.car=this.vehicle(this.state.type,this.state.color,156,181,1.09);
      this.paintG=this.add.graphics().setDepth(2);
      this.paintMask=this.add.graphics().setVisible(false);
      const panel=[[45,139],[75,124],[155,113],[420,113],[545,125],[585,148],[585,170],[531,170],[512,151],[464,151],[445,174],[178,174],[157,151],[111,151],[90,173],[45,173]];
      this.paintMask.fillStyle(0xffffff).fillPoints(panel.map(([x,y])=>new Phaser.Geom.Point(156+x*1.09,181+y*1.09)),true);
      this.paintG.setMask(this.paintMask.createGeometryMask());
      this.dirtG=this.add.graphics().setDepth(5);this.foamG=this.add.graphics().setDepth(6);this.beacon=this.add.graphics().setDepth(7);
      this.reset();this.base();
      this.input.on('pointerdown',p=>{MotorAudio.unlock();this.activeTouches.set(p.id,p);this.apply(p,true)});
      this.input.on('pointerup',p=>this.release(p));
      this.input.on('pointerupoutside',p=>this.release(p));
      this.input.on('gameout',()=>{for(const id of this.activeTouches.keys())this.release({id})});
      this.events.once('shutdown',()=>this.cursors.clear());
    }
    release(p){this.activeTouches.delete(p.id);const c=this.cursors.get(p.id);if(c)c.destroy();this.cursors.delete(p.id)}
    reset(){
      this.dirt=initialSpots.map(([x,y,r])=>({x,y,r,power:1,seed:Math.random()*10}));
      this.foam=[];this.finished=false;this.paintG.clear();this.drawDirt();this.notify('Tap or rub the vehicle');
    }
    setVehicle(){this.changeVehicle(this.car,this.state.type,this.state.color);this.reset()}
    setColor(){ /* Colour is applied by touching the body with Paint. */ }
    drawDirt(){
      if(!this.dirtG)return;
      const g=this.dirtG;g.clear();
      for(const d of this.dirt){
        if(d.power<.07)continue;
        const x=156+d.x*1.09,y=181+d.y*1.09,r=d.r*(.4+.6*d.power)*1.09,pts=[];
        for(let i=0;i<14;i++){const a=i*Math.PI*2/14,rr=r*(.83+.19*Math.sin(i*2.6+d.seed));pts.push(new Phaser.Geom.Point(x+Math.cos(a)*rr,y+Math.sin(a)*rr*.78))}
        g.fillStyle(0x795435,.94);g.fillPoints(pts,true);
        g.fillStyle(0xad8552,1);g.fillCircle(x-r*.28,y-r*.17,r*.2);
        g.fillStyle(0x5b402c,.8);g.fillCircle(x+r*.3,y+r*.16,r*.12);
      }
      const f=this.foamG;f.clear();
      for(const b of this.foam||[]){f.fillStyle(0xe6faff,.92);f.fillCircle(b.x,b.y,b.r);f.lineStyle(1.5,0x75c5dd,.9);f.strokeCircle(b.x,b.y,b.r);f.fillStyle(0xffffff,1);f.fillCircle(b.x-b.r*.3,b.y-b.r*.35,b.r*.25)}
    }
    apply(p,first=false){
      const w=this.world(p),x=(w.x-156)/1.09,y=(w.y-181)/1.09,tool=this.state.tool;
      let cursor=this.cursors.get(p.id);
      if(!cursor){cursor=this.add.image(w.x+24,w.y-24,'tool-'+tool).setDisplaySize(52,52).setDepth(60);this.cursors.set(p.id,cursor)}
      cursor.setTexture('tool-'+tool).setPosition(w.x+24,w.y-24);
      const onCar=x>=15&&x<=610&&y>=20&&y<=240;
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
        this.beacon.fillCircle(156+(flash?316:272)*1.09,181+24*1.09,6);
      }
      this.particlesUpdate(delta);
    }
  }
  class Track extends Base{
    constructor(state,notify){super('track');this.state=state;this.notify=notify;this.chunks=new Map();this.obstacles=[];this.boostTime=0;this.guide=null;this.rollTime=0;this.badTime=0;this.taps=0;this.lastTap=0;this.lastLoop=-1}
    create(){
      this.bg=this.add.image(0,0,'landscape').setOrigin(0).setDisplaySize(C,H).setDepth(-10);
      this.clouds=this.add.container(0,0).setDepth(-5);
      for(let i=0;i<6;i++){
        const c=this.add.container(0,0);
        c.add([this.add.ellipse(0,0,64,16,0xffffff,.55),this.add.ellipse(-12,-7,27,19,0xffffff,.55),this.add.ellipse(11,-4,32,17,0xffffff,.55)]);
        c.cloudIndex=i;this.clouds.add(c);
      }
      this.base();
      const M=Matter();this.M=M;
      this.group=M.Body.nextGroup(true);
      this.makeRig(280,336);
      this.rig=this.add.container(0,0).setDepth(10);
      this.car=this.vehicle(this.state.type,this.state.color,-318*.42,-130*.42,.42);this.rig.add(this.car);
      this.ensureChunks(280);
      this.matter.world.on('collisionstart',event=>{
        for(const pair of event.pairs){
          const a=pair.bodyA,b=pair.bodyB;
          const prop=a.motorProp?a:b.motorProp?b:null;
          const other=prop===a?b:a;
          if(prop&&other.collisionFilter.group===this.group)this.crush(prop);
        }
      });
      this.input.on('pointerdown',p=>{
        MotorAudio.unlock();this.activeTouches.set(p.id,{p,x:p.x,y:p.y});
        const now=this.time.now;this.taps=now-this.lastTap<350?this.taps+1:1;this.lastTap=now;
        this.boostTime=Math.min(3,.8+this.taps*.35);
        this.burst(this.chassis.position.x-85,this.chassis.position.y+20,'mud',7);
        MotorAudio.play('tap');
      });
      this.input.on('pointermove',p=>{
        const t=this.activeTouches.get(p.id);if(!t)return;
        const dx=p.x-t.x,dy=p.y-t.y;
        if(Math.abs(dy)>55){dy<0?this.jump():this.roll();t.x=p.x;t.y=p.y}
        else if(Math.abs(dx)>70){this.boostTime=2;t.x=p.x;t.y=p.y}
      });
      const end=p=>this.activeTouches.delete(p.id);
      this.input.on('pointerup',end);this.input.on('pointerupoutside',end);
      this.input.on('gameout',()=>this.activeTouches.clear());
      this.notify('Tap, hold or swipe');
    }
    makeRig(x,y){
      const M=this.M,opts={collisionFilter:{group:this.group,category:0x0002,mask:0xffffffff},friction:.8,frictionAir:.015};
      this.chassis=this.matter.add.rectangle(x,y,208,48,{...opts,label:'truck-chassis',density:.002});
      this.wheels=[];this.joints=[];
      const m=this.state.type===3,wx=m?[-72.66,68.46]:[-77.7,71.4],wy=m?28.56:23.52,r=m?24.4:15.6;
      this.offsets=wx.map(dx=>({x:dx,y:wy}));
      wx.forEach((dx,i)=>{
        const wheel=this.matter.add.circle(x+dx,y+wy,r,{...opts,label:'truck-wheel',friction:1,density:.0015});
        const joint=this.matter.add.constraint(this.chassis,wheel,0,.8,{pointA:{x:dx,y:wy},pointB:{x:0,y:0},damping:.2});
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
    }
    setColor(){if(this.car)this.changeVehicle(this.car,this.state.type,this.state.color)}
    jump(){
      if(this.guide)return;
      this.M.Body.setVelocity(this.chassis,{x:5.5,y:-11});
      this.wheels.forEach(b=>this.M.Body.setVelocity(b,{x:5.5,y:-11}));
      this.boostTime=1.4;this.burst(this.chassis.position.x,this.chassis.position.y+50,'mud',12);MotorAudio.play('jump');
    }
    roll(){
      if(this.guide)return;
      this.jump();this.rollTime=1.05;MotorAudio.play('roll');
    }
    reset(){
      if(!this.chassis)return;
      this.guide=null;this.rollTime=0;this.badTime=0;this.boostTime=0;this.mask(0xffffffff);
      this.placeRig(280,336,0,0);this.lastLoop=-1;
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
        ch.g.destroy();for(const b of ch.bodies)this.matter.world.remove(b);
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
      g.fillStyle(0xd78b44,1);g.fillPoints(poly,true);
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
      const chunk={g,bodies,props};this.chunks.set(k,chunk);
      for(const [x,y,kind] of [[535,369,'crate'],[700,369,'crate'],[750,369,'crate'],[1095,356,'barrel'],[1240,369,'barrel'],[1835,369,'crate'],[2070,369,'crate']]){
        const prop=this.makeProp(start+x,y,kind);props.push(prop);this.obstacles.push(prop);
      }
    }
    makeProp(x,y,kind){
      const g=this.add.graphics().setDepth(2);
      if(kind==='crate'){
        g.fillStyle(0xb57838,1);g.fillRoundedRect(x-19,y-20,38,40,3);
        g.lineStyle(3,0x754824,1);g.strokeRect(x-19,y-20,38,40);
        g.lineStyle(4,0xe5aa5b,1);g.lineBetween(x-15,y-16,x+15,y+16);g.lineBetween(x+15,y-16,x-15,y+16);
      }else{
        g.fillStyle(0x4a99bd,1);g.fillRoundedRect(x-15,y-22,30,44,7);
        g.lineStyle(4,0x28617c,1);g.strokeRoundedRect(x-15,y-22,30,44,7);g.lineBetween(x-14,y-9,x+14,y-9);g.lineBetween(x-14,y+10,x+14,y+10);
      }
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
        this.placeRig(q.x+r*Math.sin(a),298+r*Math.cos(a),-a,0);
        if(q.t>=1){this.guide=null;this.mask(0xffffffff);this.placeRig(q.x+12,336,0,4.5)}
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
      this.cameras.main.centerOn(center,280);this.bg.setPosition(center-500,0);
      this.clouds.list.forEach((c,i)=>{
        const x=((i*211-pos.x*.18)%1266+1266)%1266-130;
        c.setPosition(center-500+x,48+(i%3)*29);
      });
      this.ensureChunks(pos.x);
      if(Math.random()<dt*8)this.burst(pos.x-100,pos.y+25,'mud',2);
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
