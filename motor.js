/* Phaser scenes. Coordinates are in a 1000 × 560 illustrated world.
   The renderer scales to the available iPad area, capped at 1440 × 1080. */
const Motor = (() => {
  const C=1000,H=560, MAX_W=1440,MAX_H=1080;
  const WX=30,WY=-24,WS=1.49,TS=.62;
  function dimensions(el){
    const r=el.getBoundingClientRect(),w=Math.max(1,r.width),h=Math.max(1,r.height);
    const scale=Math.min(window.devicePixelRatio||1,MAX_W/w,MAX_H/h);
    return [Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale))];
  }
  class Base extends Phaser.Scene{
    constructor(key){super(key);this.particles=[];this.activeTouches=new Map();this.ready=false}
    preload(){
      const img=n=>this.load.image(n,GarageVehicles.asset(n)||'assets/'+n+'.webp');
      if(this.sys.settings.key==='wash'){
        ['wash-lift',
          ...['sponge','brush','foam','water','paint','mud'].map(n=>'icon-'+n)].forEach(n=>{
            this.load.image(n.startsWith('icon-')?'tool-'+n.slice(5):n,'assets/'+n+'.webp');
          });
        for(let i=0;i<2;i++)this.load.spritesheet('brush-spin-'+i,'assets/brush-spin-'+i+'.webp',{frameWidth:96,frameHeight:304});
        this.washKeys(this.state.type).forEach(img);
      }else{
        const i=this.state.course||0;
        [MotorCourses.themes[i].bg,'racer-'+i,'racewheel-'+i+'-0','racewheel-'+i+'-1','sticker-star','track-road-'+i,'track-earth-'+i].forEach(img);
      }
    }
    washKeys(t){return ['wash-body-'+t,'panel-v8-'+t,'coat-'+t,'wheel-'+t+'-0','wheel-'+t+'-1']}
    
    base(){
      this.input.addPointer(9);
      this.cameras.main.setBackgroundColor('#b8e9ef');
      this.fit();
      this.scale.on('resize',()=>this.fit());
      this.fx=this.add.graphics().setDepth(50);
      this.events.once('shutdown',()=>{this.activeTouches.clear();MotorAudio.stop()});
      this.sys.game.canvas.parentElement?.querySelector('.sceneLoading')?.remove();
      this.ready=true;
    }
    fit(){
      const cam=this.cameras.main,w=this.scale.width,h=this.scale.height;
      cam.setViewport(0,0,w,h);cam.setZoom(Math.min(w/C,h/H));cam.centerOn(500,280);
      if(this.bg){const z=cam.zoom;this.bg.setDisplaySize(C,H)}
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
          if(p.effect==='fire'||p.effect==='nitro'){
            const c=Math.cos(p.dir||0),s=Math.sin(p.dir||0);
            const pt=(u,v)=>[p.x+u*c-v*s,p.y+u*s+v*c];
            const v=[...pt(-r*2.8,0),...pt(r*.6,-r),...pt(r*.6,r)];
            g.fillStyle(p.color,a*.88);g.fillTriangle(...v);g.fillCircle(p.x,p.y,r*.7);
          }else if(p.effect==='bubbles'){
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
      const body=this.add.image(0,0,'wash-body-'+type).setOrigin(0).setDisplaySize(630,400);
      const wheels=SpriteMeta[type].wheels.map((v,i)=>this.add.image(v.x,v.y,'wheel-'+type+'-'+i).setDisplaySize(v.r*2.025,v.r*2.025));
      c.add([body,...wheels]);c.wheels=wheels;c.bodyImage=body;return c;
    }
    changeVehicle(c,type,color){
      c.bodyImage.setTexture('wash-body-'+type);
      c.bodyImage.setDisplaySize(630,400);
      c.wheels.forEach((w,i)=>{const v=SpriteMeta[type].wheels[i];w.setTexture('wheel-'+type+'-'+i);w.setPosition(v.x,v.y);w.setDisplaySize(v.r*2.025,v.r*2.025);w.setRotation(0)});
    }
  }
  class Wash extends Base{
    constructor(state,notify){super('wash');this.state=state;this.notify=notify;this.cursors=new Map();this.elapsed=0;this.finished=false;this.stickers=[]}
    create(){
      this.bg=this.add.image(500,280,'wash-lift').setDisplaySize(C,H).setDepth(-3);
      this.shadow=this.add.ellipse(500,516,705,20,0x163b50,.3);
      this.brushes=[72,834].map((x,i)=>({x,tile:this.add.sprite(x,88,'brush-spin-'+i,0).setOrigin(0).setDepth(-1).setVisible(false),speed:0,phase:0}));
      this.nozzles=[250,415,585,750].map((x,i)=>({x,y:78,kind:i%2?'rain':'steam',until:0,next:0}));
      this.queuedAssets=new Set();this.switching=false;
      this.spray=[];
      this.car=this.vehicle(this.state.type,this.state.color,WX,WY,WS);
      this.paintTex=this.textures.createCanvas('wash-paint',945,600);
      this.mudTex=this.textures.createCanvas('wash-mud',945,600);
      this.decalTex=this.textures.createCanvas('wash-decals',945,600);
      this.decalStamp=document.createElement('canvas');this.decalStamp.width=945;this.decalStamp.height=600;
      this.decalImage=this.add.image(WX,WY,'wash-decals').setOrigin(0).setDisplaySize(630*WS,400*WS).setDepth(6);
      this.stampCanvas=document.createElement('canvas');this.stampCanvas.width=945;this.stampCanvas.height=600;
      this.paintImage=this.add.image(WX,WY,'wash-paint').setOrigin(0).setDisplaySize(630*WS,400*WS).setDepth(2);
      this.mudImage=this.add.image(WX,WY,'wash-mud').setOrigin(0).setDisplaySize(630*WS,400*WS).setDepth(5);
      this.panelCanvas=document.createElement('canvas');this.panelCanvas.width=945;this.panelCanvas.height=600;
      this.liveryCanvas=document.createElement('canvas');this.liveryCanvas.width=945;this.liveryCanvas.height=600;
      this.coatCanvas=document.createElement('canvas');this.coatCanvas.width=945;this.coatCanvas.height=600;
      this.maskCanvas=document.createElement('canvas');this.maskCanvas.width=189;this.maskCanvas.height=120;
      this.hitCanvas=document.createElement('canvas');this.hitCanvas.width=945;this.hitCanvas.height=600;
      this.foamG=this.add.graphics().setDepth(7);this.beacon=this.add.graphics().setDepth(8);
      this.reset();this.base();MotorAudio.warmWash();
      this.bindGestures({
        down:p=>{MotorAudio.unlock();this.activeTouches.set(p.id,p);this.apply(p,true)},
        move:(p,previous)=>{
          this.activeTouches.set(p.id,p);
          const zoom=this.cameras.main.zoom||1;
          const n=Math.min(48,Math.max(1,Math.ceil(Math.hypot(p.x-previous.x,p.y-previous.y)/zoom/18)));
          for(let i=1;i<=n;i++){const t=i/n;this.apply({...p,x:previous.x+(p.x-previous.x)*t,y:previous.y+(p.y-previous.y)*t})}
        },end:p=>this.release(p)
      });
      this.events.once('shutdown',()=>this.cursors.clear());
    }
    release(p){this.activeTouches.delete(p.id);const c=this.cursors.get(p.id);if(c)c.destroy();this.cursors.delete(p.id)}
    source(key,frame){const f=this.textures.get(key).get(frame);return {image:f.source.image,x:f.cutX,y:f.cutY,w:f.cutWidth,h:f.cutHeight}}
    drawFrame(ctx,f){ctx.drawImage(f.image,f.x,f.y,f.w,f.h,0,0,945,600)}
    rebuildHit(){
      const ctx=this.hitCanvas.getContext('2d');ctx.clearRect(0,0,945,600);
      this.drawFrame(ctx,this.source('wash-body-'+this.state.type));
      SpriteMeta[this.state.type].wheels.forEach((w,i)=>{
        const f=this.source('wheel-'+this.state.type+'-'+i),r=w.r*1.013;
        ctx.drawImage(f.image,f.x,f.y,f.w,f.h,(w.x-r)*1.5,(w.y-r)*1.5,r*3,r*3);
      });
      this.hitData=ctx.getImageData(0,0,945,600).data;
      let top=600,bottom=0;
      for(let y=0;y<600;y++)for(let x=0;x<945;x++)if(this.hitData[(y*945+x)*4+3]>128){top=Math.min(top,y);bottom=Math.max(bottom,y)}
      this.carTop=top/1.5;this.carUpperLimit=(top+(bottom-top)/3)/1.5;
      this.coatHit=this.coatCanvas.getContext('2d').getImageData(0,0,945,600).data;
    }
    hit(x,y){
      const px=Math.floor(x*1.5),py=Math.floor(y*1.5);
      return px>=0&&px<945&&py>=0&&py<600&&(this.hitData[(py*945+px)*4+3]>0||this.coatHit[(py*945+px)*4+3]>0);
    }
    reset(){
      this.stickers=[];
      this.state.wheelStyles=[0,0];this.changeWheels();
      this.stickers=[];this.decalTex.context.clearRect(0,0,945,600);this.decalTex.refresh();
      this.paintTex.context.clearRect(0,0,945,600);
      this.rebuildPanel();
      const coat=this.coatCanvas.getContext('2d');coat.clearRect(0,0,945,600);
      this.rebuildHit();
      if(this.state.type>=4){
        // The original mud texture covers the full body and separate wheels.
        this.drawFrame(coat,this.source('coat-'+this.state.type));
        coat.globalCompositeOperation='destination-in';
        coat.drawImage(this.hitCanvas,0,0);
        coat.globalCompositeOperation='source-over';
      }else{
        // Fill gaps in the original mud artwork using the vehicle silhouette.
        this.drawFrame(coat,this.source('coat-'+this.state.type));
        const mud=coat.getImageData(0,0,945,600);
        for(let i=0;i<mud.data.length;i+=4){
          const a=this.hitData[i+3];if(a>mud.data[i+3]){
            const n= Math.floor(Math.random()*38);
            mud.data[i]=112+n;mud.data[i+1]=70+n;mud.data[i+2]=38+n;mud.data[i+3]=a;
          }
        }
        coat.putImageData(mud,0,0);
      }
      const small=this.maskCanvas.getContext('2d');small.clearRect(0,0,189,120);
      small.drawImage(this.coatCanvas,0,0,189,120);
      const sampled=small.getImageData(0,0,189,120).data;
      this.levels=new Uint8Array(189*120);this.levels.fill(8);
      this.weights=new Uint8Array(189*120);this.lastHits=new Float32Array(189*120);this.lastHits.fill(-1000);
      this.remaining=0;
      for(let i=0;i<this.weights.length;i++){this.weights[i]=sampled[i*4+3];this.remaining+=this.weights[i]*8}
      this.initialMud=this.remaining;this.maskData=small.createImageData(189,120);
      for(let i=0;i<this.weights.length;i++){const j=i*4;this.maskData.data[j]=255;this.maskData.data[j+1]=255;this.maskData.data[j+2]=255}
      this.renderMud();this.paintTex.refresh();this.coatHit=coat.getImageData(0,0,945,600).data;
      this.lastMudCheck=0;this.lastMudRender=-1000;this.progress=0;this.finished=false;this.foam=[];
      this.notify('Rub the mud away');
    }
    loadWashAssets(keys,done){
      const missing=keys.filter(k=>!this.textures.exists(k)&&!this.queuedAssets.has(k));
      for(const k of missing){this.queuedAssets.add(k);this.load.image(k,GarageVehicles.asset(k)||'assets/'+k+'.webp')}
      if(!missing.length&&!this.load.isLoading()){done();return}
      this.load.once('complete',()=>{this.queuedAssets.clear();done()});
      if(!this.load.isLoading())this.load.start();
    }
    setVehicle(){
      const t=this.state.type;this.switching=true;
      this.loadWashAssets(this.washKeys(t),()=>{
        if(this.state.type!==t)return;
        this.changeVehicle(this.car,t,0);this.reset();this.switching=false;
      });
    }
    rebuildPanel(){
      const ctx=this.panelCanvas.getContext('2d'),f=this.source('panel-v8-'+this.state.type);
      ctx.clearRect(0,0,945,600);this.drawFrame(ctx,f);
      const image=ctx.getImageData(0,0,945,600),d=image.data;
      const hex=parseInt(Art.colors[this.state.color].slice(1),16);
      const rgb=[hex>>16,(hex>>8)&255,hex&255],peak=Math.max(...rgb)||1;
      const hue=rgb.map(c=>c/peak),light=.68+.32*peak/255;
      let minX=945,minY=600,maxX=0,maxY=0;
      for(let i=0;i<d.length;i+=4){
        if(!d[i+3])continue;
        const x=(i/4)%945,y=Math.floor(i/4/945);
        if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
        const hi=Math.max(d[i],d[i+1],d[i+2]),lo=Math.min(d[i],d[i+1],d[i+2]);
        const sat=Math.min(1,(hi-lo)/Math.max(1,hi)/.65),v=hi*light;
        for(let j=0;j<3;j++)d[i+j]=Math.round(v*(1-sat+sat*hue[j]));
      }
      if(this.state.pattern&&this.state.pattern!=='solid'&&maxX>minX){
        const lc=this.liveryCanvas.getContext('2d');lc.clearRect(0,0,945,600);
        WashArt.drawLivery(lc,this.state.pattern,[minX,minY,maxX-minX,maxY-minY],Art.colors[this.state.color]);
        const ink=lc.getImageData(0,0,945,600).data;
        for(let i=0;i<d.length;i+=4){
          if(!d[i+3]||!ink[i+3])continue;
          const a=ink[i+3]/255,shade=.72+.28*Math.max(d[i],d[i+1],d[i+2])/255;
          for(let j=0;j<3;j++)d[i+j]=Math.round(d[i+j]*(1-a)+ink[i+j]*shade*a);
        }
      }
      ctx.putImageData(image,0,0);this.panelAlpha=d;
    }
    setColor(){if(!this.switching)this.rebuildPanel()}
    applyWrap(){
      if(this.switching)return;
      this.paintTex.context.drawImage(this.panelCanvas,0,0);
      this.paintTex.refresh();
    }
    changeWheels(){
      if(!this.car)return;
      this.car.wheels.forEach((w,i)=>{
        const style=this.state.wheelStyles?.[i]||0,v=SpriteMeta[this.state.type].wheels[i];
        w.setTexture(style?'rim-detail-'+this.state.type+'-'+style:'wheel-'+this.state.type+'-'+i);
        w.setDisplaySize(v.r*2.025,v.r*2.025);
      });
    }
    setWheels(){
      const t=this.state.type,k=this.state.wheelStyle||0;
      const apply=()=>{if(this.state.type!==t||(this.state.wheelStyle||0)!==k||this.switching)return;this.state.wheelStyles=[k,k];this.changeWheels();MotorAudio.play('wheel')};
      if(!SpriteMeta[t].wheels.length)return;
      if(k)this.loadWashAssets(['rim-detail-'+t+'-'+k],apply);else apply();
    }
    prepareSticker(){
      const key='approved-decal-'+(this.state.sticker||'number');
      this.loadWashAssets([key],()=>{});
    }
    decalAt(x,y){
      const requested='approved-decal-'+(this.state.sticker||'number');
      if(!this.textures.exists(requested)){
        this.loadWashAssets([requested],()=>{
          if(this.state.tool==='sticker'&&requested==='approved-decal-'+(this.state.sticker||'number')&&this.textures.exists(requested)){
            if(this.decalAt(x,y))MotorAudio.play('sticker');
          }
        });
        return false;
      }
      const px=x*1.5,py=y*1.5;
      const alpha=(xx,yy)=>{
        const ix=Math.round(xx),iy=Math.round(yy);
        return ix>=0&&ix<945&&iy>=0&&iy<600?this.panelAlpha[(iy*945+ix)*4+3]:0;
      };
      // Prefer a nearby position where the whole vinyl fits. Small panels
      // receive a smaller decal instead of a heavily cropped graphic.
      let spot=null,best=-Infinity;
      const radius=alpha(px,py)>=100?30:72;
      for(const scale of [1,.78,.58]){
        const width=156*scale,height=97.5*scale;
        for(let r=0;r<=radius;r+=10){
          const count=r?12:1;
          for(let k=0;k<count;k++){
            const a=k*Math.PI*2/count,cx=px+Math.cos(a)*r,cy=py+Math.sin(a)*r;
            if(alpha(cx,cy)<100)continue;
            let coverage=0;
            for(let iy=0;iy<3;iy++)for(let ix=0;ix<7;ix++){
              if(alpha(cx+(ix/6-.5)*width*.86,cy+(iy/2-.5)*height*.7)>=100)coverage++;
            }
            const score=coverage/21-r*.004-(1-scale)*.38;
            if(score>best){best=score;spot={cx,cy,width,height}}
          }
        }
        if(best>.91)break;
      }
      if(!spot)return false;
      const {cx,cy,width,height}=spot;
      const key='approved-decal-'+(this.state.sticker||'number'),f=this.source(key);
      const stamp=this.decalStamp.getContext('2d');
      stamp.clearRect(0,0,945,600);
      stamp.drawImage(f.image,f.x,f.y,f.w,f.h,cx-width/2,cy-height/2,width,height);
      stamp.globalCompositeOperation='destination-in';stamp.drawImage(this.panelCanvas,0,0);
      stamp.globalCompositeOperation='source-over';
      this.decalTex.context.drawImage(this.decalStamp,0,0);
      this.stickers.push({x:cx,y:cy,key});
      this.decalTex.refresh();return true;
    }
    spinBrush(b,delta){
      if(b.speed<=.5){b.tile.setVisible(false);return}
      b.phase=(b.phase+b.speed*delta/1000)%12;
      b.tile.setFrame(Math.floor(b.phase)).setVisible(true);
      b.speed*=Math.pow(.98,delta/16.67);
    }
    nozzle(x,y){
      const n=this.nozzles.find(n=>Math.abs(n.x-x)<42&&Math.abs(n.y-y)<38);
      if(!n)return false;
      n.until=this.time.now+1900;n.next=0;n.cleanPending=true;MotorAudio.play(n.kind==='steam'?'steam':'water');return true;
    }
    sprayUpdate(time,delta){
      const dt=Math.min(delta,50)/1000,g=this.foamG;
      for(const n of this.nozzles)if(n.until>time&&time>n.next){
        n.next=time+30;
        for(let i=0;i<5;i++)this.spray.push({x:n.x+(Math.random()-.5)*25,y:n.y+7,
          vx:(Math.random()-.5)*105,vy:n.kind==='steam'?32+Math.random()*45:180+Math.random()*100,
          life:n.kind==='steam'?1.1:.95,kind:n.kind});
        if(n.cleanPending){
          n.cleanPending=false;
          // One sponge press in the upper third, spread slightly across the roof.
          const x=(n.x-WX)/WS+(Math.random()-.5)*24;
          const y=this.carTop+(this.carUpperLimit-this.carTop)*(.25+Math.random()*.35);
          if(this.hit(x,y))this.stampMud(x,y,false,'sponge',this.carUpperLimit);
          else for(let yy=this.carTop;yy<this.carUpperLimit;yy+=3){
            if(this.hit(x,yy)){this.stampMud(x,yy,false,'sponge',this.carUpperLimit);break}
          }
        }
      }
      this.spray=this.spray.filter(p=>{
        p.life-=dt;if(p.life<=0)return false;p.x+=p.vx*dt;p.y+=p.vy*dt;
        if(p.kind==='steam'){g.fillStyle(0xf1ffff,Math.min(.42,p.life*.5));g.fillCircle(p.x,p.y,5+(1.2-p.life)*17)}
        else{g.lineStyle(2,0x8fe3ff,.85);g.lineBetween(p.x,p.y,p.x-1,p.y+12)}
        return p.y<540;
      });
    }
    mudAmount(){return this.remaining}
    renderMud(){
      const small=this.maskCanvas.getContext('2d'),data=this.maskData.data;
      for(let i=0;i<this.levels.length;i++)data[i*4+3]=Math.round(this.levels[i]*255/8);
      small.putImageData(this.maskData,0,0);
      const ctx=this.mudTex.context;ctx.clearRect(0,0,945,600);ctx.drawImage(this.coatCanvas,0,0);
      ctx.globalCompositeOperation='destination-in';ctx.drawImage(this.maskCanvas,0,0,945,600);
      ctx.globalCompositeOperation='source-over';this.mudTex.refresh();this.mudDirty=false;
    }
    stampMud(x,y,add=false,tool='sponge',maxY=Infinity){
      const scale={sponge:1.7,brush:1.4,water:1.55,foam:1.25,steam:.8,shower:1.15}[tool]||1;
      const power={sponge:2,brush:3,water:2,foam:1,steam:1,shower:2}[tool]||1;
      const px=x*1.5/5,py=y*1.5/5,r=(22+9*(this.state.size??1))*1.5/5*scale;
      const now=this.time.now;
      for(let yy=Math.max(0,Math.floor(py-r));yy<=Math.min(119,Math.ceil(py+r));yy++){
        for(let xx=Math.max(0,Math.floor(px-r));xx<=Math.min(188,Math.ceil(px+r));xx++){
          if((xx-px)**2+(yy-py)**2>r*r||yy*5/1.5>maxY)continue;
          const i=yy*189+xx;if(!this.weights[i])continue;
          const old=this.levels[i];
          if(add){this.levels[i]=8;this.remaining+=(8-old)*this.weights[i];this.finished=false}
          else if(old&&now-this.lastHits[i]>=140){
            this.levels[i]=Math.max(0,old-power);this.remaining-=(old-this.levels[i])*this.weights[i];this.lastHits[i]=now;
          }
          if(old!==this.levels[i])this.mudDirty=true;
        }
      }
    }
    paintAt(x,y){
      const ctx=this.paintTex.context,px=x*1.5,py=y*1.5,r=(18+10*(this.state.size??1))*1.5;
      // Solid and patterned inks share the same brush and panel mask.
      ctx.save();ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.clip();
      ctx.drawImage(this.panelCanvas,0,0);ctx.restore();this.paintDirty=true;

    }
    apply(p,first=false){
      const w=this.world(p),x=(w.x-WX)/WS,y=(w.y-WY)/WS,tool=this.state.tool;
      if(this.switching)return;
      if(first&&w.y>90&&w.y<410&&(w.x<105||w.x>895)){
        const b=this.brushes[w.x<500?0:1];b.speed=48;
        this.burst(w.x,w.y,'spark',40);MotorAudio.play('brush');
        this.nozzles.forEach(n=>{n.until=this.time.now+1900;n.next=0;n.cleanPending=true});return;
      }
      const onCar=this.hit(x,y);
      if(!onCar){
        if(tool==='sticker'&&first&&this.decalAt(x,y)){MotorAudio.play('sticker');return}
        if(this.nozzle(w.x,w.y))return;
        for(const b of this.brushes)if(w.x>=b.x&&w.x<=b.x+96&&w.y>=88&&w.y<=392){b.speed=36;return}
        if(first){this.burst(w.x,w.y,'water',18);MotorAudio.play('water')}
        return;
      }
      let cursor=this.cursors.get(p.id);
      if(!cursor){cursor=this.add.image(w.x,w.y,'tool-'+(['sticker','wheels'].includes(tool)?'paint':tool)).setDisplaySize(['sponge','brush'].includes(tool)?105:64,['sponge','brush'].includes(tool)?105:64).setDepth(60);this.cursors.set(p.id,cursor)}
      cursor.setPosition(w.x,w.y);
      if(tool==='paint')this.paintAt(x,y);
      else if(tool==='sticker'&&first){
        if(this.decalAt(x,y))MotorAudio.play('sticker');
      }else if(tool==='wheels'&&first){
        const wheels=SpriteMeta[this.state.type].wheels;
        if(!wheels.length)return;
        const i=wheels.reduce((best,v,j)=>Math.hypot(x-v.x,y-v.y)<Math.hypot(x-wheels[best].x,y-wheels[best].y)?j:best,0);
        if(Math.hypot(x-wheels[i].x,y-wheels[i].y)<wheels[i].r*1.15){this.state.wheelStyles[i]=this.state.wheelStyle??1;this.changeWheels();MotorAudio.play('wheel')}
      }else if(tool==='foam'){
        this.stampMud(x,y,false,'foam');
        for(let i=0;i<3;i++)this.foam.push({x:w.x+(Math.random()-.5)*40,y:w.y+(Math.random()-.5)*28,r:6+Math.random()*9});
        if(this.foam.length>160)this.foam.splice(0,this.foam.length-160);
      }else if(tool==='mud')this.stampMud(x,y,true);
      else if(['sponge','brush','water'].includes(tool)){
        this.stampMud(x,y,false,tool);
        this.foam=this.foam.filter(b=>Math.hypot(b.x-w.x,b.y-w.y)>45);
      }
      if(first){
        const [x0,,x1]=SpriteMeta[this.state.type].bounds,zone=(x-x0)/(x1-x0);
        MotorAudio.playCar(zone<.24?'exhaust':zone>.76?'engine':'horn');
      }
    }
    update(time,delta){
      this.elapsed+=delta;
      if(this.elapsed>90){this.elapsed=0;for(const p of this.activeTouches.values())this.apply(p)}
      if(this.mudDirty&&time-this.lastMudRender>=33){this.renderMud();this.lastMudRender=time}
      if(this.paintDirty){this.paintTex.refresh();this.paintDirty=false}
      if(time-this.lastMudCheck>450){
        this.lastMudCheck=time;const left=this.mudAmount();
        const pct=Math.max(0,Math.min(100,Math.floor(100*(1-left/Math.max(1,this.initialMud)))));
        if(pct>=96&&!this.finished){this.finished=true;MotorAudio.play('clean');this.burst(500,290,'spark',70);this.notify('All clean!')}
        else if(pct>=10&&Math.floor(pct/10)>Math.floor(this.progress/10)&&['sponge','brush','water'].includes(this.state.tool))this.notify('Getting cleaner! '+pct+'%');
        this.progress=pct;
      }
      for(const b of this.brushes)this.spinBrush(b,delta);
      const f=this.foamG;f.clear();
      for(const b of this.foam){f.fillStyle(0xe6faff,.88);f.fillCircle(b.x,b.y,b.r);f.lineStyle(1.5,0x75c5dd,.8);f.strokeCircle(b.x,b.y,b.r);f.fillStyle(0xffffff,.95);f.fillCircle(b.x-b.r*.3,b.y-b.r*.35,b.r*.25)}
      this.sprayUpdate(time,delta);
      MotorAudio.layers(0,this.activeTouches.size?this.state.tool:'');
      this.beacon.clear();
      if(this.state.type===2){this.beacon.fillStyle(Math.floor(time/220)%2?0x43bfff:0xff5443,.85);this.beacon.fillCircle(WX+350*WS,WY+100*WS,6)}
      this.particlesUpdate(delta);
    }
  }
  class Track extends Base{
    constructor(state,notify,report){super('track');this.state=state;this.notify=notify;this.report=report||(()=>{});this.speed=0;this.distance=0;this.activeTouches=new Map()}
    create(){
      try{this.createTrack()}catch(error){this.recoverTrack(error)}
    }
    createTrack(){
      this.theme=MotorCourses.themes[this.state.course||0];this.course=MotorCourses.build(this.state.course||0);
      this.bgTiles=[-2,-1,0,1,2].map(()=>this.add.image(500,280,this.theme.bg).setDisplaySize(1444,840).setDepth(-10));
      this.base();this.scenery=this.add.graphics().setDepth(-6);this.speedLines=this.add.graphics().setDepth(15);this.roadChunks=new Map();this.simpleRoad=null;this.drawCourse();
      this.rig=this.add.container(0,0).setDepth(10);
      const i=this.state.course||0;
      this.car=this.add.container(0,0).setScale(TS);
      this.car.bodyImage=this.add.image(0,0,'racer-'+i).setOrigin(0).setDisplaySize(630,400);
      this.raceWheels=MotorCourses.racers[i];
      this.car.wheels=this.raceWheels.map((v,j)=>this.add.image(v.x,v.y,'racewheel-'+i+'-'+j).setDisplaySize(v.r*2,v.r*2));
      this.car.add([this.car.bodyImage,...this.car.wheels]);this.rig.add(this.car);
      this.gesturesBound=true;this.bindGestures({
        down:p=>{
          MotorAudio.unlock();
          const point=this.world(p);
          this.tapEffect(point.x,point.y);
        }
      });
      this.reset();
    }
    // Keep driving available if a device cannot create a canvas texture or a scene step fails.
    recoverTrack(error){
      console.error('Track rendering recovered',error);
      if(this.recoveryMode)return;
      this.recoveryMode=true;
      if(!this.ready)this.base();
      this.ready=false;this.children.removeAll(true);
      this.theme=MotorCourses.themes[this.state.course||0];this.course=MotorCourses.build(this.state.course||0);
      this.bgTiles=[-2,-1,0,1,2].map(()=>this.add.image(500,280,this.theme.bg).setDisplaySize(1444,840).setDepth(-10));
      this.simpleRoad=this.add.graphics().setDepth(-3);
      this.rig=this.add.container(0,0).setDepth(10);
      this.car=this.add.container(0,0).setScale(TS);
      const i=this.state.course||0;this.raceWheels=MotorCourses.racers[i];
      this.car.bodyImage=this.add.image(0,0,'racer-'+i).setOrigin(0).setDisplaySize(630,400);
      this.car.wheels=this.raceWheels.map((v,j)=>this.add.image(v.x,v.y,'racewheel-'+i+'-'+j).setDisplaySize(v.r*2,v.r*2));
      this.car.add([this.car.bodyImage,...this.car.wheels]);this.rig.add(this.car);
      this.tokens=[];this.fx=this.add.graphics().setDepth(50);this.speedLines=this.add.graphics().setDepth(15);
      if(!this.gesturesBound){
        this.gesturesBound=true;this.bindGestures({down:p=>{const q=this.world(p);this.tapEffect(q.x,q.y)}});
      }
      this.ready=true;this.reset();
    }
    fit(){
      const cam=this.cameras.main,w=this.scale.width,h=this.scale.height;
      cam.setViewport(0,0,w,h);cam.setZoom(Math.max(w/C,h/H));cam.centerOn(this.cameraX||500,280);
    }
    updateRoad(center){
      if(this.simpleRoad){this.drawSimpleRoad(center);return}
      try{
        const size=960,lo=Math.max(0,Math.floor((center-950)/size)),hi=Math.floor((center+950)/size);
        for(const [n,c] of this.roadChunks){
          if(n<lo||n>hi){c.image.destroy();this.textures.remove(c.key);this.roadChunks.delete(n)}
        }
        for(let n=lo;n<=hi;n++){
          if(this.roadChunks.has(n))continue;
          const key='road-chunk-'+n,tex=this.textures.createCanvas(key,size+4,720);
          if(!tex)throw Error('Road texture unavailable');
          TrackArt.render(tex.getContext(),this.course,this.state.course||0,n*size,size+4,{
            road:this.textures.get('track-road-'+(this.state.course||0)).getSourceImage(),
            earth:this.textures.get('track-earth-'+(this.state.course||0)).getSourceImage()
          });
          tex.refresh();
          const image=this.add.image(n*size,0,key).setOrigin(0).setDepth(-3);
          this.roadChunks.set(n,{key,image});
        }
      }catch(error){
        console.warn('Detailed road unavailable, using illustrated fallback',error);
        this.simpleRoad=this.add.graphics().setDepth(-3);
        for(const c of this.roadChunks.values()){c.image.destroy();this.textures.remove(c.key)}
        this.roadChunks.clear();this.drawSimpleRoad(center);
      }
    }
    drawSimpleRoad(center){
      const g=this.simpleRoad,th=this.theme;g.clear();
      for(const sec of this.course.sections){
        if(sec.kind==='air')continue;
        const pts=sec.points;
        if(!pts.some(p=>Math.abs(p.x-center)<1100))continue;
        const line=pts.map(p=>new Phaser.Geom.Point(p.x,p.y+12));
        g.lineStyle(36,th.edge,1);g.strokePoints(line,false);
        g.lineStyle(28,th.road,1);g.strokePoints(line,false);
        g.lineStyle(3,th.light,1);g.strokePoints(pts.map(p=>new Phaser.Geom.Point(p.x,p.y+1)),false);
      }
    }
    tapEffect(x,y){
      if(this.done)return;
      const nearTruck=Math.abs(x-this.rig.x)<190&&Math.abs(y-this.rig.y)<115;
      if(nearTruck){
        if(x>this.rig.x+65){this.horn();this.burst(x,y,'spark',24)}
        else if(x<this.rig.x-55){this.tailEffect(45);MotorAudio.play('exhaust')}
        else{MotorAudio.play('engine');this.burst(x,y,'spark',22)}
      }else if(y>this.rig.y+65){
        this.emitEffect(x,y,40,0,'dust');MotorAudio.play('crush');
      }else{
        const effects=['rainbow','stars','nitro','fire','bubbles'];
        const effect=effects[(this.tapIndex||0)%effects.length];this.tapIndex=(this.tapIndex||0)+1;
        this.emitEffect(x,y,50,0,effect);this.burst(x,y,'spark',24);MotorAudio.play('sticker');
      }
    }
    drawCourse(){
      const g=this.add.graphics().setDepth(-1);
      const gate=(x,y,finish)=>{
        g.fillStyle(0x345c70,1);g.fillRoundedRect(x-7,y-123,14,124,6);g.fillRoundedRect(x+106,y-123,14,124,6);
        g.fillStyle(finish?0xf4f6ed:0xffc739,1);g.fillRoundedRect(x-8,y-128,128,34,6);
        for(let row=0;row<2;row++)for(let col=0;col<10;col++){
          g.fillStyle((row+col)%2?0x253e50:0xffffff,1);g.fillRect(x+col*11,y-124+row*12,11,12);
        }
      };
      gate(110,440,false);gate(this.course.finishX,440,true);
      this.tokens=[];
      for(const sec of this.course.sections.filter(v=>v.kind==='air')){
        for(const f of [.35,.65]){
          const p=this.course.at(sec.start+(sec.end-sec.start)*f);
          const sprite=this.add.image(p.x,p.y-64,'sticker-star').setDisplaySize(43,43).setDepth(3);
          this.tokens.push({x:p.x,y:p.y-64,sprite,got:false});
        }
      }
    }
    sceneryUpdate(time){
      const g=this.scenery,c=this.rig.x+150,t=time/1000,theme=this.state.course||0;
      g.clear();
      // Animated events live behind the road and move with the distant scenery.
      const x=c+300*Math.sin(t*.21),y=105+24*Math.sin(t*.8);
      if(theme===0||theme===4){
        for(let i=0;i<3;i++){
          const phase=(t*.55+i/3)%1,r=12+phase*63,alpha=(1-phase)*.8;
          const col=[0xffde55,0xff70d6,0x6befff][i];
          for(let k=0;k<16;k++){
            const a=k*Math.PI/8+i;
            g.lineStyle(2,col,alpha);g.lineBetween(x+Math.cos(a)*r*.7,y+Math.sin(a)*r*.7,x+Math.cos(a)*r,y+Math.sin(a)*r);
            g.fillStyle(col,alpha);g.fillCircle(x+Math.cos(a)*r,y+Math.sin(a)*r,3);
          }
        }
      }else if(theme===1||theme===3){
        const bx=c+250,by=225;
        for(let i=0;i<18;i++){
          const f=(t*.34+i/18)%1,xx=bx+Math.sin(i*8+t*2)*f*45,yy=by-f*115;
          g.fillStyle(i%2?0xffa428:0xffda58,(1-f)*.7);g.fillCircle(xx,yy,3+f*7);
        }
      }else if(theme===2){
        for(let i=0;i<25;i++){
          const xx=c-450+((i*73+t*27)%900),yy=30+((i*41+t*20)%250);
          g.fillStyle(0xe5fcff,.75);g.fillCircle(xx,yy,2+i%3);
        }
      }else{
        for(let i=0;i<4;i++){
          const f=(t*.24+i/4)%1,xx=c+480-f*740,yy=35+i*27+f*65;
          g.lineStyle(5,0x99eaff,(1-f)*.8);g.lineBetween(xx,yy,xx+45,yy-15);
          g.fillStyle(0xffffff,(1-f)*.9);g.fillCircle(xx,yy,4);
        }
      }
    }
    reset(){
      this.distance=0;this.speed=330;this.boostTime=0;this.accelerating=false;this.braking=false;this.goPulse=0;this.brakePulse=0;this.touchPulse=0;this.jumpTime=0;this.rollTime=0;this.cameraX=undefined;this.cameraBank=0;
      this.done=false;this.particles=[];this.trailTime=0;this.ambientTime=0;this.activeTouches.clear();this.score=0;this.lastReport=-1;
      for(const t of this.tokens){t.got=false;t.sprite.setVisible(true)}
      this.notify('Reach the finish!');this.report(0,0,this.tokens.length);this.pose(0);this.feedbackUntil=0;
    }
    setVehicle(){
      this.changeVehicle(this.car,this.state.type,this.state.color);
      const w=SpriteMeta[this.state.type].wheels;
      this.car.setPosition(-(w[0].x+w[1].x)/2*TS,-(w[0].y+w[1].y)/2*TS);
    }
    setColor(){this.setVehicle()}
    setEffect(){this.feedback('Effect changed');this.tailEffect(40)}
    feedback(msg){this.notify(msg);this.feedbackUntil=this.time.now+850}
    boost(){if(this.done||this.braking)return;this.boostTime=2.4;this.feedback('Boost!');this.tailEffect(35);MotorAudio.play('exhaust')}
    accelerate(){if(!this.done){this.accelerating=true;this.goPulse=.8;this.brakePulse=0;this.braking=false}}
    releaseAccelerator(){this.accelerating=false}
    brake(){this.braking=true;this.brakePulse=.8;this.goPulse=0;this.boostTime=0;this.touchPulse=0}
    releaseBrake(){this.braking=false}
    horn(){if(!this.done){MotorAudio.play('horn');this.burst(this.rig.x+100,this.rig.y-35,'spark',12)}}

    jump(){
      if(this.done||this.jumpTime>0)return;
      this.jumpTime=.85;this.boostTime=Math.max(this.boostTime,.65);this.feedback('Jump!');
      this.emitEffect(this.rig.x,this.rig.y+28,24);MotorAudio.play('jump');
    }
    roll(){if(this.done||this.rollTime>0)return;this.rollTime=.85;if(!this.jumpTime)this.jumpTime=.85;this.feedback('Roll!');MotorAudio.play('jump')}
    tailEffect(count){
      const a=this.rig.rotation||0,c=Math.cos(a),s=Math.sin(a);
      this.emitEffect(this.rig.x-165*c+20*s,this.rig.y-165*s-20*c,count,a);
    }
    emitEffect(x,y,count=4,dir=0,override){
      const effect=override||this.state.effect||'fire';
      const palettes={fire:[0xff5722,0xff9d1c,0xffdd42,0xfff4bd],nitro:[0x23c9ff,0x7664ff,0x8ffaff],dust:[0xa66c38,0xe0a663],rainbow:[0xff5263,0xffa731,0xffdf48,0x48d79b,0x4baaff,0xb66cff],bubbles:[0x8de5ff,0xc1b6ff],stars:[0xffda50,0xff86c8],glow:[0x53f3ff,0x9b83ff]};
      const colors=palettes[effect]||palettes.dust;
      for(let i=0;i<count;i++){
        const life=.65+Math.random()*.65,index=(this.effectIndex||0)%colors.length;this.effectIndex=(this.effectIndex||0)+1;
        const speed=90+Math.random()*210,side=(Math.random()-.5)*50;
        this.particles.push({x:x+Math.random()*15,y:y+(effect==='rainbow'?(index-2.5)*9:(Math.random()-.5)*35),
          vx:-speed*Math.cos(dir)-side*Math.sin(dir),vy:-speed*Math.sin(dir)+side*Math.cos(dir),dir,
          life,max:life,color:colors[index],r:effect==='dust'?9+Math.random()*12:6+Math.random()*9,effect});
      }
      if(this.particles.length>350)this.particles.splice(0,this.particles.length-350);
    }
    pose(dt){
      if(this.recoveryMode){this.recoveryPose();return}
      const p=this.course.at(this.distance),w=this.raceWheels,r=(w[0].r+w[1].r)/2*TS;
      const a=p.angle,normal={x:Math.sin(a),y:-Math.cos(a)};
      const jump=this.jumpTime>0?Math.sin(Math.PI*(1-this.jumpTime/.85))*125:0;
      const roll=this.rollTime>0?-(1-this.rollTime/.85)*Math.PI*2:0;
      const x=p.x+normal.x*(r+jump),y=p.y+normal.y*(r+jump);
      this.rig.setPosition(x,y).setRotation(a+roll);
      this.car.setPosition(-(w[0].x+w[1].x)/2*TS,-(w[0].y+w[1].y)/2*TS);
      this.car.wheels.forEach((v,i)=>v.setRotation(this.distance/(w[i].r*TS)));
      const ahead=this.course.at(Math.min(this.course.finish,this.distance+180));
      const bend=Math.sin(ahead.angle-a),target=x+150+Math.max(-45,Math.min(45,bend*65));
      this.cameraX=this.cameraX===undefined?target:this.cameraX+(target-this.cameraX)*Math.min(1,dt*4||1);
      const center=this.cameraX;this.cameras.main.centerOn(center,280);
      const parallax=center*.18,tileWidth=1440,base=Math.floor(parallax/tileWidth);
      this.bgTiles.forEach((tile,i)=>{
        const n=base+i-2;
        tile.setPosition(center+(n+.5)*tileWidth-parallax,280).setFlipX(Math.abs(n)%2===1);
      });
      const bank=Math.max(-.085,Math.min(.085,-bend*.085));
      this.cameraBank=(this.cameraBank||0)+(bank-(this.cameraBank||0))*Math.min(1,dt*3||1);
      this.cameras.main.setRotation(this.cameraBank);
      this.updateRoad(center);
    }
    recoveryPose(){
      const p=this.course.at(this.distance),w=this.raceWheels,r=(w[0].r+w[1].r)/2*TS;
      const jump=this.jumpTime>0?Math.sin(Math.PI*(1-this.jumpTime/.85))*125:0;
      const roll=this.rollTime>0?-(1-this.rollTime/.85)*Math.PI*2:0;
      const x=p.x+Math.sin(p.angle)*(r+jump),y=p.y-Math.cos(p.angle)*(r+jump);
      this.rig.setPosition(x,y).setRotation(p.angle+roll);
      this.car.setPosition(-(w[0].x+w[1].x)/2*TS,-(w[0].y+w[1].y)/2*TS);
      this.car.wheels.forEach((v,i)=>v.setRotation(this.distance/(w[i].r*TS)));
      const center=x+150;this.cameras.main.centerOn(center,280);this.cameras.main.rotation=0;
      const parallax=center*.18,base=Math.floor(parallax/1440);
      this.bgTiles.forEach((tile,i)=>{const n=base+i-2;tile.setPosition(center+(n+.5)*1440-parallax,280).setFlipX(Math.abs(n)%2===1)});
      this.drawSimpleRoad(center);
    }
    update(time,delta){
      if(!this.ready||!this.rig)return;
      try{this.updateTrack(time,delta)}catch(error){
        if(!this.recoveryMode)this.recoverTrack(error);
        else console.error('Track update failed',error);
      }
    }
    updateTrack(time,delta){

      if(!this.ready||!this.rig)return;
      const dt=Math.min(delta,50)/1000;
      if(this.feedbackUntil&&time>this.feedbackUntil){this.feedbackUntil=0;this.notify('Reach the finish!')}
      if(!this.done){
        this.touchPulse=Math.max(0,this.touchPulse-dt);
        this.goPulse=Math.max(0,this.goPulse-dt);this.brakePulse=Math.max(0,this.brakePulse-dt);
        const fast=this.boostTime>0;this.boostTime=Math.max(0,this.boostTime-dt);
        const target=(this.braking||this.brakePulse>0)?0:fast?760:(this.accelerating||this.goPulse>0)?510:330;
        this.speed+=(target-this.speed)*Math.min(1,dt*(this.braking?6:3));

        this.distance=Math.min(this.course.finish,this.distance+this.speed*dt);
        const airborne=this.jumpTime>0;
        this.jumpTime=Math.max(0,this.jumpTime-dt);this.rollTime=Math.max(0,this.rollTime-dt);
        if(airborne&&!this.jumpTime)MotorAudio.play('land');
        this.pose(dt);
        for(const t of this.tokens)if(!t.got&&Math.hypot(this.rig.x-t.x,this.rig.y-t.y)<65){
          t.got=true;t.sprite.setVisible(false);this.score++;this.burst(t.x,t.y,'spark',24);MotorAudio.play('sticker');
        }
        this.ambientTime+=dt;
        if(this.ambientTime>1.8){
          this.ambientTime=0;
          const bx=this.rig.x+300+Math.random()*280,by=70+Math.random()*140;
          this.burst(bx,by,'spark',32);
        }
        this.trailTime+=dt;if(this.trailTime>.035){this.trailTime=0;this.tailEffect(fast?12:7)}
        if(this.distance>=this.course.finish){
          this.done=true;this.accelerating=false;this.braking=false;this.activeTouches.clear();this.burst(this.rig.x,this.rig.y,'spark',90);
          MotorAudio.play('clean');this.notify('Finished!');
        }
        const pct=Math.floor(this.distance/this.course.finish*100);
        if(pct!==this.lastReport){this.lastReport=pct;this.report(pct,this.score,this.tokens.length)}
      }
      if(!this.recoveryMode)this.sceneryUpdate(time);
      const lines=this.speedLines;lines.clear();
      if(!this.done&&(this.boostTime>0||this.speed>450)){
        const strength=this.boostTime>0?1:.35,t=time/1000;
        for(let i=0;i<12;i++){
          const phase=(t*(1.5+i%3*.3)+i*.173)%1;
          const x=this.rig.x+300-phase*820,y=this.rig.y-170+(i*47%310);
          lines.lineStyle(1.5+strength,0xfff0ad,(1-phase)*strength*.65);
          lines.lineBetween(x,y,x-30-65*strength,y+4);
        }
      }
      MotorAudio.layers(this.done?0:this.speed/45,'');this.particlesUpdate(delta);
    }
  }
  let game=null,observer=null,current=null;
  function mount(kind,host,state,notify,report){
    destroy();
    const [w,h]=dimensions(host),Scene=kind==='wash'?Wash:Track;
    const loading=document.createElement('div');loading.className='sceneLoading';
    if(kind==='wash'){loading.classList.add('washPreparing');loading.setAttribute('role','status');loading.innerHTML=GarageVehicles.loadingMarkup(state.type)}
    else loading.textContent='Loading…';
    host.appendChild(loading);
    current=new Scene(state,notify,report);
    game=new Phaser.Game({
      type:Phaser.AUTO,parent:host,width:w,height:h,backgroundColor:'#b8e9ef',
      render:{antialias:true,roundPixels:false,powerPreference:'high-performance'},
      scale:{mode:Phaser.Scale.NONE},
      fps:{target:60,forceSetTimeOut:false},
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

