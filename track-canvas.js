/* Monster Track uses its own small Canvas 2D loop. Car Wash remains in Phaser. */
const CanvasTrack=(()=>{
  let active=null;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const palettes={fire:['#ff5429','#ff9b22','#ffe45c'],nitro:['#47cfff','#7868ff','#baffff'],
    rainbow:['#ff5263','#ffb32d','#60da8f','#53baff','#ba78ff'],stars:['#ffdc55','#ff87c8'],
    dust:['#b47c47','#e7b579'],bubbles:['#91e8ff','#c9b6ff']};
  function load(name){
    return new Promise(resolve=>{
      const image=new Image();
      image.onload=()=>resolve(image);image.onerror=()=>resolve(null);
      image.src='./assets/'+name+'.webp';
    });
  }
  class Race{
    constructor(host,state,notify,report){
      this.host=host;this.state=state;this.notify=notify;this.report=report||(()=>{});
      this.course=MotorCourses.build(state.course||0);this.theme=MotorCourses.themes[state.course||0];
      this.wheels=MotorCourses.racers[state.course||0];this.chunks=new Map();this.particles=[];
      this.canvas=document.createElement('canvas');this.canvas.className='trackCanvas';
      this.canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
      host.appendChild(this.canvas);this.ctx=this.canvas.getContext('2d');this.dead=false;this.ready=false;
      this.resize=()=>this.measure();
      this.observer=new ResizeObserver(this.resize);this.observer.observe(host);
      this.tap=e=>{
        if(e.cancelable)e.preventDefault();
        MotorAudio.unlock();if(!this.ready||this.done)return;
        const r=this.canvas.getBoundingClientRect(),sx=(e.clientX-r.left)*this.canvas.width/r.width,
          sy=(e.clientY-r.top)*this.canvas.height/r.height;
        const dx=(sx-this.canvas.width/2)/this.zoom,dy=(sy-this.canvas.height/2)/this.zoom;
        const c=Math.cos(this.bank),s=Math.sin(this.bank);
        this.tapAt(this.cameraX+dx*c+dy*s,this.cameraY-dx*s+dy*c);
      };
      this.canvas.addEventListener('pointerdown',this.tap,{passive:false});
      this.measure();this.reset();
      this.canvas.style.visibility='hidden';this.last=0;this.frame=t=>this.tick(t);
      const i=state.course||0;
      this.loading=document.createElement('div');this.loading.className='trackLoading';
      this.loading.style.backgroundImage='linear-gradient(#123d6044,#123d6077),url("./assets/preview-course-'+i+'.webp")';
      host.appendChild(this.loading);this.loadScene(i);
    }
    loadScene(i){
      this.loading.textContent='Loading track…';
      Promise.all([this.theme.bg,'racer-'+i,'racewheel-'+i+'-0','racewheel-'+i+'-1',
        'track-road-'+i,'track-earth-'+i,'sticker-star'].map(load)).then(images=>{
        if(this.dead)return;
        if(images.slice(0,4).some(im=>!im)){
          this.loading.textContent='Track could not load. ';
          const retry=document.createElement('button');retry.textContent='Try again';
          retry.onclick=()=>this.loadScene(i);this.loading.appendChild(retry);return;
        }
        [this.bg,this.body,this.wheel0,this.wheel1,this.road,this.earth,this.star]=images;
        this.chunks.clear();this.loading.remove();this.canvas.style.visibility='visible';
        this.ready=true;this.last=0;this.raf=requestAnimationFrame(this.frame);
      });
    }
    measure(){
      const r=this.host.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.6,1440/Math.max(1,r.width),1080/Math.max(1,r.height));
      this.canvas.width=Math.max(1,Math.round(r.width*d));this.canvas.height=Math.max(1,Math.round(r.height*d));
      this.baseZoom=1.12*Math.max(this.canvas.width/1000,this.canvas.height/560);this.zoom=this.baseZoom;
    }
    reset(){
      this.distance=0;this.speed=330;this.cruiseSpeed=330;this.boostTime=0;this.jumpTime=0;this.rollTime=0;
      this.done=false;
      this.particles=[];this.tapIndex=0;this.bank=0;this.cameraX=150;this.cameraY=280;this.followY=280;this.lastPct=-1;this.score=0;
      this.tokens=[];
      for(const sec of this.course.sections)if(sec.kind==='air')for(const f of [.35,.65]){
        const p=this.course.at(sec.start+(sec.end-sec.start)*f);this.tokens.push({x:p.x,y:p.y-64,got:false});
      }
      this.notify('Reach the finish!');this.report(0,0,this.tokens.length);
    }
    accelerate(){if(this.done)return;this.cruiseSpeed=Math.min(560,this.cruiseSpeed+70);MotorAudio.play('engine');MotorAudio.driveEffect('rev')}
    brake(){if(this.done)return;this.cruiseSpeed=Math.max(0,this.cruiseSpeed-70);this.boostTime=0;MotorAudio.play('crush');MotorAudio.driveEffect('skid')}
    boost(){if(this.done)return;this.boostTime=2.4;this.scatter(this.x,this.y,'nitro',35);MotorAudio.play('exhaust')}
    jump(){if(this.done||this.jumpTime>0)return;this.jumpTime=.85;this.boostTime=Math.max(this.boostTime,.65);MotorAudio.play('jump')}
    roll(){if(this.done||this.rollTime>0)return;this.rollTime=.85;if(!this.jumpTime)this.jumpTime=.85;MotorAudio.play('jump')}
    horn(){MotorAudio.play('horn');this.scatter(this.x+100,this.y-35,'stars',18)}
    scatter(x,y,kind,count=32){
      const colors=palettes[kind]||palettes.stars;
      for(let i=0;i<count;i++){
        const a=Math.random()*Math.PI*2,v=50+Math.random()*190;
        this.particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.5+Math.random()*.65,
          color:colors[i%colors.length],r:3+Math.random()*7,kind});
      }
      if(this.particles.length>300)this.particles.splice(0,this.particles.length-300);
    }
    tapAt(x,y){
      if(Math.abs(x-this.x)<190&&Math.abs(y-this.y)<115){
        if(x>this.x+65){this.horn();return}
        if(x<this.x-55){this.scatter(x,y,'fire',40);MotorAudio.play('exhaust');return}
        this.scatter(x,y,'stars',22);MotorAudio.play('engine');return;
      }
      const effects=y>this.y+65?['dust']:['rainbow','stars','nitro','fire','bubbles'];
      const kind=effects[this.tapIndex++%effects.length];this.scatter(x,y,kind,50);
      MotorAudio.play(kind==='dust'?'crush':'sticker');
    }
    chunk(n){
      if(this.chunks.has(n))return this.chunks.get(n);
      const c=document.createElement('canvas');c.width=964;c.height=720;
      const ctx=c.getContext('2d');
      try{TrackArt.render(ctx,this.course,this.state.course||0,n*960,964,{road:this.road,earth:this.earth})}
      catch(error){
        console.warn('Using simple track surface',error);
        ctx.translate(-n*960,0);ctx.lineJoin='round';ctx.lineCap='round';
        for(const sec of this.course.sections){
          if(sec.kind==='air'||!sec.points.some(p=>p.x>=n*960-100&&p.x<=(n+1)*960+100))continue;
          for(const [width,color] of [[40,'#704225'],[30,'#d18c47'],[3,'#ffe5a2']]){
            ctx.beginPath();sec.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y+width/3):ctx.moveTo(p.x,p.y+width/3));
            ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
          }
        }
      }
      this.chunks.set(n,c);return c;
    }
    drawGate(ctx,x,y){
      ctx.fillStyle='#365c70';ctx.fillRect(x-6,y-123,12,123);ctx.fillRect(x+106,y-123,12,123);
      ctx.fillStyle='#ffd25a';ctx.fillRect(x-8,y-128,128,34);
      for(let r=0;r<2;r++)for(let c=0;c<10;c++){
        ctx.fillStyle=(r+c)%2?'#253e50':'#fff';ctx.fillRect(x+c*11,y-124+r*12,11,12);
      }
    }
    draw(){
      const ctx=this.ctx,w=this.canvas.width,h=this.canvas.height;
      const p=this.course.at(this.distance),wheel=this.wheels,r=(wheel[0].r+wheel[1].r)/2*.62;
      const jump=this.jumpTime>0?Math.sin(Math.PI*(1-this.jumpTime/.85))*125:0;
      const roll=this.rollTime>0?-(1-this.rollTime/.85)*Math.PI*2:0;
      this.x=p.x+Math.sin(p.angle)*(r+jump);this.y=p.y-Math.cos(p.angle)*(r+jump);
      const ahead=this.course.at(Math.min(this.course.finish,this.distance+180));
      const bend=Math.sin(ahead.angle-p.angle),target=this.x+150+clamp(bend*55,-40,40);
      const frame=MotorCourses.loopFrame(this.course,this.distance);
      const fit=frame.weight?Math.min(this.baseZoom,h*.82/(frame.bottom-frame.top)):this.baseZoom;
      this.zoom=this.baseZoom+(fit-this.baseZoom)*frame.weight;
      const z=this.zoom;
      this.cameraX+=(target-this.cameraX)*.12;
      this.bank+=(clamp(-bend*.07,-.07,.07)*(1-frame.weight)-this.bank)*.1;
      this.followY+=(280+(p.y-440)*.38-this.followY)*.1;
      this.cameraY=this.followY+(frame.weight?(frame.top+frame.bottom)/2-this.followY:0)*frame.weight;
      ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#a9ddec';ctx.fillRect(0,0,w,h);
      ctx.translate(w/2,h/2);ctx.scale(z,z);ctx.rotate(this.bank);ctx.translate(-this.cameraX,-this.cameraY);
      const extent=Math.hypot(w,h)/z/2+120,left=this.cameraX-extent,right=this.cameraX+extent;
      if(this.bg){
        const par=this.cameraX*.18,base=Math.floor(par/1440);
        for(let n=base-2;n<=base+2;n++){
          const x=this.cameraX+(n+.5)*1440-par;
          ctx.save();ctx.translate(x,280);if(Math.abs(n)%2)ctx.scale(-1,1);
          ctx.drawImage(this.bg,-722,-420,1444,840);ctx.restore();
        }
      }
      const lo=Math.max(0,Math.floor(left/960)),hi=Math.max(lo,Math.floor(right/960));
      for(let n=lo;n<=hi;n++)ctx.drawImage(this.chunk(n),n*960,0);
      for(const n of this.chunks.keys())if(n<lo-1||n>hi+1)this.chunks.delete(n);
      if(110>=left-130&&110<=right)this.drawGate(ctx,110,440);
      if(this.course.finishX>=left-130&&this.course.finishX<=right)this.drawGate(ctx,this.course.finishX,440);
      for(const t of this.tokens)if(!t.got&&t.x>=left-25&&t.x<=right+25&&this.star)ctx.drawImage(this.star,t.x-21,t.y-21,43,43);
      const mx=(wheel[0].x+wheel[1].x)/2,my=(wheel[0].y+wheel[1].y)/2;
      ctx.save();ctx.translate(this.x,this.y);ctx.rotate(p.angle+roll);ctx.scale(.62,.62);
      if(this.body)ctx.drawImage(this.body,-mx,-my,630,400);
      else{
        ctx.fillStyle='#2679d8';ctx.strokeStyle='#17476b';ctx.lineWidth=8;
        ctx.beginPath();ctx.roundRect(-270-mx*.1,-210,540,155,22);ctx.fill();ctx.stroke();
        ctx.fillStyle='#86dfff';ctx.fillRect(-55,-200,140,65);
      }
      [this.wheel0,this.wheel1].forEach((im,i)=>{
        const v=wheel[i];ctx.save();ctx.translate(v.x-mx,v.y-my);
        ctx.rotate(this.distance/(v.r*.62));
        if(im)ctx.drawImage(im,-v.r,-v.r,v.r*2,v.r*2);
        else{ctx.fillStyle='#233448';ctx.beginPath();ctx.arc(0,0,v.r,0,Math.PI*2);ctx.fill();
          ctx.fillStyle='#a7c5d4';ctx.beginPath();ctx.arc(0,0,v.r*.55,0,Math.PI*2);ctx.fill()}
        ctx.restore();
      });ctx.restore();
      // On the return side of a loop, the near road hides the truck at
      // the crossing. Reuse the painted road so its markings stay aligned.
      const loop=this.course.sections.find(s=>s.kind==='loop'&&
        this.distance>s.start+(s.end-s.start)*.6&&this.distance<s.end);
      if(loop){
        ctx.save();TrackArt.clipLoopFront(ctx,loop);
        for(let n=lo;n<=hi;n++)ctx.drawImage(this.chunk(n),n*960,0);
        ctx.restore();
      }
      for(const q of this.particles){
        ctx.globalAlpha=clamp(q.life*2,0,1);ctx.fillStyle=q.color;
        if(q.kind==='stars'){
          ctx.beginPath();
          for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,r=q.r*(k%2?.45:1.4);
            const x=q.x+Math.cos(a)*r,y=q.y+Math.sin(a)*r;k?ctx.lineTo(x,y):ctx.moveTo(x,y)}
          ctx.closePath();ctx.fill();
        }else if(q.kind==='fire'||q.kind==='nitro'){
          ctx.beginPath();ctx.moveTo(q.x-q.r*2,q.y);ctx.lineTo(q.x+q.r,q.y-q.r);
          ctx.lineTo(q.x+q.r*.7,q.y+q.r);ctx.closePath();ctx.fill();
        }else{
          ctx.beginPath();ctx.arc(q.x,q.y,q.r,0,Math.PI*2);
          if(q.kind==='bubbles'){ctx.strokeStyle=q.color;ctx.lineWidth=2;ctx.stroke()}else ctx.fill();
        }
      }
      ctx.globalAlpha=1;
    }
    tick(t){
      if(this.dead)return;
      const dt=this.last?Math.min(.05,(t-this.last)/1000):0;this.last=t;
      if(!this.done){
        this.boostTime=Math.max(0,this.boostTime-dt);
        const target=this.boostTime>0?760:this.cruiseSpeed;
        this.speed+=(target-this.speed)*Math.min(1,dt*4);this.distance=Math.min(this.course.finish,this.distance+this.speed*dt);
        this.jumpTime=Math.max(0,this.jumpTime-dt);this.rollTime=Math.max(0,this.rollTime-dt);
        const p=this.course.at(this.distance);
        for(const star of this.tokens)if(!star.got&&Math.hypot(p.x-star.x,p.y-55-star.y)<70){
          star.got=true;this.score++;this.scatter(star.x,star.y,'stars',20);MotorAudio.play('sticker');
        }
        if(this.boostTime>0&&Math.random()<.7)this.scatter((this.x||p.x)-150,this.y||p.y,'fire',4);
        const pct=Math.floor(this.distance/this.course.finish*100);
        if(pct!==this.lastPct){this.lastPct=pct;this.report(pct,this.score,this.tokens.length)}
        if(this.distance>=this.course.finish){this.done=true;this.notify('Finished!');MotorAudio.play('clean')}
      }
      this.particles=this.particles.filter(q=>{q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=80*dt;return q.life>0});
      try{this.draw()}catch(error){console.error('Track frame',error)}
      this.raf=requestAnimationFrame(this.frame);
    }
    destroy(){
      this.dead=true;cancelAnimationFrame(this.raf);this.observer.disconnect();
      this.canvas.removeEventListener('pointerdown',this.tap);this.canvas.remove();this.loading.remove();this.chunks.clear();MotorAudio.stop();
    }
  }
  return {
    mount(scene,host,state,notify,report){this.destroy();active=new Race(host,state,notify,report)},
    call(method){if(active&&typeof active[method]==='function')active[method]()},
    destroy(){if(active){active.destroy();active=null}}
  };
})();
