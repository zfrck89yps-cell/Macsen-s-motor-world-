/* Touch-first play. Every gesture works without a timer or a failure state. */
(() => {
  const app=document.getElementById('app');
  const names=['Car','Pickup','Rescue','Monster'];
  const colorNames=['Red','Blue','Yellow','Green','Purple','Pink'];
  const tools=[['sponge','Sponge'],['brush','Brush'],['foam','Foam'],['water','Water'],['dryer','Dryer'],['cloth','Polish'],['paint','Paint'],['mud','Mud']];
  let page='home', sound=true, audioCtx, type=0, color=0, tool='sponge', dirty=[], bubbles=[], completed=false;
  let selectedPaint=0, pointers=new Map(), washFrame=0, frame=0, lastTime=0, truckX=120, speed=0, jump=0, roll=0, rollLeft=0, truckType=3, truckColor=1;
  const svgNS='http://www.w3.org/2000/svg';
  const byId=id=>document.getElementById(id);
  function beep(kind='tap'){
    if(!sound) return;
    try{
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      audioCtx=audioCtx||new AC();
      if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});
      const notes=kind==='yay'?[523,659,784,1047]:kind==='spray'?[480,620]:kind==='jump'?[330,520]:[560];
      notes.forEach((hz,i)=>{
        const t=audioCtx.currentTime+i*.065, o=audioCtx.createOscillator(), g=audioCtx.createGain();
        o.type=kind==='spray'?'sine':'triangle';o.frequency.setValueAtTime(hz,t);
        g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.055,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.105);
        o.connect(g);g.connect(audioCtx.destination);o.start(t);o.stop(t+.11);
      });
    }catch(e){}
  }
  function header(){
    return '<header class="top">'+(page==='home'?'<div class="brand">'+Art.badge()+'<span>Macsen’s Motor World</span></div>':
      '<button class="round" id="homeBtn" aria-label="Home">'+Art.icon('home')+'</button><div class="brand"><span>'+(page==='wash'?'Car Wash':'Monster Track')+'</span></div>')+
      '<button class="round" id="soundBtn" aria-label="'+(sound?'Mute sound':'Turn sound on')+'">'+Art.icon(sound?'sound':'mute')+'</button></header>';
  }
  function bindHeader(){
    const home=byId('homeBtn');if(home)home.onclick=()=>{beep();go('home')};
    byId('soundBtn').onclick=()=>{sound=!sound;if(sound)beep();const b=byId('soundBtn');b.innerHTML=Art.icon(sound?'sound':'mute');b.setAttribute('aria-label',sound?'Mute sound':'Turn sound on')};
  }
  function sizedVehicle(t,c,id){return Art.vehicle(t,Art.colors[c],id).replace('<svg ','<svg width="630" height="265" ')}
  function home(){
    app.innerHTML=header()+'<section class="home"><h1>Choose a game</h1><div class="cards">'+
      '<button class="tile" id="washTile"><span class="art">'+Art.washScene().replace('xMidYMid meet','xMidYMid slice').replace('<g id="car" transform="translate(156 181) scale(1.09)"></g>','<g transform="translate(156 181) scale(1.09)">'+sizedVehicle(0,0,'homecar')+'</g>')+'</span><strong>Car Wash</strong></button>'+
      '<button class="tile" id="trackTile"><span class="art">'+Art.trackScene().replace('xMidYMid meet','xMidYMid slice').replace('<g id="truck"></g>','<g transform="translate(180 188) scale(.93)">'+sizedVehicle(3,1,'hometruck')+'</g>')+'</span><strong>Monster Track</strong></button></div><div class="parentUpdate"><button id="updateBtn">Check for updates</button><small id="version">Version 1.0.0</small></div></section>';
    bindHeader();
    byId('updateBtn').onclick=async()=>{
      const label=byId('version');
      if(!('serviceWorker' in navigator)){label.textContent='Updates need the installed web app';return}
      try{
        const reg=await navigator.serviceWorker.getRegistration();
        if(!reg){label.textContent='Open online to enable updates';return}
        if(reg.waiting){navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});reg.waiting.postMessage('ACTIVATE_UPDATE');return}
        await reg.update();
        if(reg.waiting){navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});reg.waiting.postMessage('ACTIVATE_UPDATE');return}
        if(reg.installing){
          const worker=reg.installing;
          worker.addEventListener('statechange',()=>{
            if(worker.state==='installed'&&reg.waiting){navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});reg.waiting.postMessage('ACTIVATE_UPDATE')}
          });
          label.textContent='Installing update…';
        }else label.textContent='Version 1.0.0 · Up to date';
      }catch(e){label.textContent='Could not check while offline'}
    };
    byId('washTile').onclick=()=>{beep();go('wash')};byId('trackTile').onclick=()=>{beep();go('track')};
  }
  const spots=[[71,137,23],[105,155,27],[154,125,24],[194,147,25],[224,93,20],[255,66,18],[277,145,26],[326,89,21],[350,145,28],[399,127,22],[450,143,26],[502,141,25],[553,158,23],[129,185,23],[485,185,23]];
  function resetDirt(){dirty=spots.map((s,i)=>({x:s[0],y:s[1],r:s[2],power:1,seed:i}));bubbles=[];completed=false}
  function drawCar(){
    byId('car').innerHTML=sizedVehicle(type,color,'washcar');
  }
  function splat(d){
    const x=d.x,y=d.y,r=d.r*(.42+.58*d.power);
    return '<g transform="translate('+x+' '+y+')" opacity="'+(.55+.4*d.power)+'"><path d="M'+(-r)+' 0 Q'+(-r*1.25)+' '+(-r*.65)+' '+(-r*.45)+' '+(-r*.65)+' Q0 '+(-r*1.3)+' '+(r*.4)+' '+(-r*.62)+' Q'+(r*1.15)+' '+(-r*.8)+' '+r+' 0 Q'+(r*1.4)+' '+(r*.65)+' '+(r*.45)+' '+(r*.63)+' Q0 '+(r*1.2)+' '+(-r*.45)+' '+(r*.65)+' Q'+(-r*1.2)+' '+(r*.8)+' '+(-r)+' 0Z" fill="#85613d"/>'+
      '<circle cx="'+(-r*.35)+'" cy="'+(-r*.22)+'" r="'+(r*.23)+'" fill="#aa8050"/><circle cx="'+(r*.36)+'" cy="'+(r*.2)+'" r="'+(r*.16)+'" fill="#654a32"/>'+
      '<circle cx="'+(r*1.23)+'" cy="'+(-r*.45)+'" r="'+(r*.16)+'" fill="#85613d"/></g>';
  }
  function drawDirt(){
    const el=byId('dirt');if(!el)return;
    el.setAttribute('transform','translate(156 181) scale(1.09)');
    el.innerHTML=dirty.filter(d=>d.power>.06).map(splat).join('')+
      bubbles.map(b=>'<g><circle cx="'+b.x+'" cy="'+b.y+'" r="'+b.r+'" fill="#e8fbff" fill-opacity=".88" stroke="#83cddd" stroke-width="2"/><circle cx="'+(b.x-b.r*.32)+'" cy="'+(b.y-b.r*.35)+'" r="'+(b.r*.23)+'" fill="#fff"/></g>').join('');
    el.setAttribute('pointer-events','none');
  }
  function dock(){
    return '<div class="options" id="options"></div><div class="dock">'+tools.map(([id,label])=>'<button class="tool" data-tool="'+id+'" aria-pressed="'+(tool===id)+'">'+Art.icon(id)+'<span>'+label+'</span></button>').join('')+
      '<button class="tool" id="mudBtn" aria-label="Make the vehicle muddy again">'+Art.icon('replay')+'<span>Again</span></button></div>';
  }
  function options(){
    const el=byId('options');if(!el)return;
    if(tool==='paint'){
      el.innerHTML=Art.colors.map((c,i)=>'<button class="chip" data-color="'+i+'" aria-pressed="'+(selectedPaint===i)+'"><i class="swatch" style="background:'+c+'"></i>'+colorNames[i]+'</button>').join('');
      el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{selectedPaint=+b.dataset.color;color=selectedPaint;drawCar();beep();options()});
    }else{
      el.innerHTML=names.map((n,i)=>'<button class="chip" data-type="'+i+'" aria-pressed="'+(type===i)+'">'+n+'</button>').join('');
      el.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{type=+b.dataset.type;resetDirt();drawCar();drawDirt();hint('Tap or rub the vehicle');beep();options()});
    }
  }
  function hint(s){const h=byId('hint');if(h)h.textContent=s}
  function wash(){
    resetDirt();
    app.innerHTML=header()+'<section class="play"><div class="scene" id="scene">'+Art.washScene()+'<div class="sceneHint" id="hint">Tap or rub the vehicle</div></div>'+dock()+'</section>';
    bindHeader();drawCar();drawDirt();options();
    app.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{
      tool=b.dataset.tool;if(tool==='paint'){selectedPaint=color}
      app.querySelectorAll('[data-tool]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
      hint({sponge:'Rub the mud',brush:'Brush the mud',foam:'Add bubbly foam',water:'Spray the bubbles',dryer:'Blow away bubbles',cloth:'Polish the vehicle',paint:'Choose a colour',mud:'Add some mud'}[tool]);beep();options();
    });
    byId('mudBtn').onclick=()=>{resetDirt();drawDirt();hint('Tap or rub the vehicle');beep()};
    const scene=byId('scene');
    scene.addEventListener('pointerdown',e=>{
      e.preventDefault();pointers.set(e.pointerId,{pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY});
      try{scene.setPointerCapture(e.pointerId)}catch(_){}
      interact(e,true);
      if(!washFrame)washFrame=requestAnimationFrame(holdTools);
    });
    scene.addEventListener('pointermove',e=>{
      if(pointers.has(e.pointerId)){e.preventDefault();pointers.set(e.pointerId,{pointerId:e.pointerId,clientX:e.clientX,clientY:e.clientY});interact(e,false)}
    });
    const stop=e=>{pointers.delete(e.pointerId);const cursor=byId('cursor'+e.pointerId);if(cursor)cursor.remove();if(!pointers.size){cancelAnimationFrame(washFrame);washFrame=0}};
    scene.addEventListener('pointerup',stop);scene.addEventListener('pointercancel',stop);scene.addEventListener('lostpointercapture',stop);
  }
  let lastFx=0, lastHold=0;
  function holdTools(t){
    if(page!=='wash'||!pointers.size){washFrame=0;return}
    if(t-lastHold>100){pointers.forEach(p=>interact(p,false));lastHold=t}
    washFrame=requestAnimationFrame(holdTools);
  }
  function pointFor(e,el){
    const p=el.ownerSVGElement.createSVGPoint();p.x=e.clientX;p.y=e.clientY;
    const v=p.matrixTransform(el.getScreenCTM().inverse());return {x:v.x,y:v.y};
  }
  function interact(e,first){
    const car=byId('car');if(!car)return;
    const p=pointFor(e,car);
    if(p.x<15||p.x>610||p.y<20||p.y>240){const cursor=byId('cursor'+e.pointerId);if(cursor)cursor.remove();return}
    const layer=byId('cursors');
    if(layer){
      let cursor=byId('cursor'+e.pointerId);
      if(!cursor){cursor=document.createElementNS(svgNS,'g');cursor.setAttribute('id','cursor'+e.pointerId);layer.appendChild(cursor)}
      cursor.setAttribute('transform','translate('+(p.x*1.09+156+12)+' '+(p.y*1.09+181-57)+')');
      cursor.innerHTML=Art.icon(tool).replace('<svg ','<svg width="52" height="52" ');
    }
    if(tool==='paint'){
      if(color!==selectedPaint){color=selectedPaint;drawCar()}
    }else if(tool==='mud'){
      dirty.push({x:p.x,y:p.y,r:18+Math.random()*10,power:1});
      if(dirty.length>100)dirty.shift();
      completed=false;hint('Rub the mud');
    }else if(tool==='foam'){
      for(let i=0;i<4;i++)bubbles.push({x:Math.max(35,Math.min(590,p.x+(Math.random()-.5)*55)),y:Math.max(35,Math.min(205,p.y+(Math.random()-.5)*36)),r:7+Math.random()*9});
      if(bubbles.length>220)bubbles.splice(0,bubbles.length-220);
    }else{
      const radius=tool==='water'?76:tool==='brush'?68:tool==='sponge'?62:54;
      if(tool!=='dryer')dirty.forEach(d=>{if(Math.hypot(d.x-p.x,d.y-p.y)<radius+d.r*.4)d.power=Math.max(0,d.power-(first ? .65 : .32))});
      if(['water','cloth','sponge','brush','dryer'].includes(tool))bubbles=bubbles.filter(b=>Math.hypot(b.x-p.x,b.y-p.y)>radius);
    }
    drawDirt();
    const now=Date.now();
    if(first||now-lastFx>85){effect(p.x*1.09+156,p.y*1.09+181,tool==='paint'?Art.colors[color]:tool==='sponge'?'#fff3a3':'#e7fbff',false);lastFx=now}
    if(first)beep(tool==='water'||tool==='foam'?'spray':'tap');
    if(!completed&&dirty.every(d=>d.power<=.06)){completed=true;hint('All clean!');celebrate();beep('yay')}
  }
  function effect(x,y,c,star){
    const fx=byId('fx');if(!fx)return;
    for(let i=0;i<(star?22:5);i++){
      const el=document.createElementNS(svgNS,star?'path':'circle');
      if(star){el.setAttribute('d','M0 -9 L3 -3 L10 0 L3 3 L0 9 L-3 3 L-10 0 L-3 -3Z');el.setAttribute('fill',Art.colors[i%6])}
      else{el.setAttribute('r',3+Math.random()*5);el.setAttribute('fill',c)}
      fx.appendChild(el);
      const dx=(Math.random()-.5)*(star?460:100),dy=(Math.random()-.7)*(star?350:100);
      const duration=star?950:420, start=performance.now();
      function tick(t){const f=Math.min(1,(t-start)/duration);el.setAttribute('transform','translate('+(x+dx*f)+' '+(y+dy*f+35*f*f)+')');el.setAttribute('opacity',1-f);if(f<1&&el.isConnected)requestAnimationFrame(tick);else el.remove()}
      requestAnimationFrame(tick);
    }
  }
  function celebrate(){effect(500,260,'#fff',true)}
  function track(){
    truckX=120;speed=0;jump=0;roll=0;rollLeft=0;lastTime=0;
    app.innerHTML=header()+'<section class="play"><div class="scene" id="scene">'+Art.trackScene()+'<div class="sceneHint" id="hint">Tap the track to drive</div></div>'+
      '<div class="options" id="trackOptions"></div><div class="dock">'+
      '<button class="tool" id="jumpBtn">'+Art.icon('jump')+'<span>Jump</span></button>'+
      '<button class="tool" id="rollBtn">'+Art.icon('roll')+'<span>Roll</span></button>'+
      '<button class="tool" id="resetBtn">'+Art.icon('replay')+'<span>Again</span></button></div></section>';
    bindHeader();
    function trackOptions(){
      const el=byId('trackOptions');
      el.innerHTML=[1,3].map((t,i)=>'<button class="chip" data-ride="'+t+'" aria-pressed="'+(truckType===t)+'">'+(i?'Monster truck':'Pickup')+'</button>').join('')+
      Art.colors.map((c,i)=>'<button class="chip" data-truckcolor="'+i+'" aria-label="'+colorNames[i]+'" aria-pressed="'+(truckColor===i)+'"><i class="swatch" style="background:'+c+'"></i></button>').join('');
      el.querySelectorAll('[data-ride]').forEach(b=>b.onclick=()=>{truckType=+b.dataset.ride;drawTruck();trackOptions();beep()});
      el.querySelectorAll('[data-truckcolor]').forEach(b=>b.onclick=()=>{truckColor=+b.dataset.truckcolor;drawTruck();trackOptions();beep()});
    }
    function drawTruck(){byId('truck').innerHTML=sizedVehicle(truckType,truckColor,'trackcar')}
    drawTruck();trackOptions();
    byId('scene').addEventListener('pointerdown',e=>{e.preventDefault();speed=210;hint('Off we go!');beep()});
    byId('jumpBtn').onclick=()=>{speed=Math.max(speed,190);jump=1;hint('Jump!');beep('jump')};
    byId('rollBtn').onclick=()=>{speed=Math.max(speed,190);jump=1;rollLeft=1;hint('Roll!');beep('jump')};
    byId('resetBtn').onclick=()=>{truckX=120;speed=0;jump=0;roll=0;rollLeft=0;hint('Tap the track to drive');beep()};
    frame=requestAnimationFrame(animate);
  }
  function ground(x){
    const pts=[[0,317],[210,322],[330,322],[460,228],[495,241],[560,320],[720,320],[828,265],[874,265],[942,321],[1000,321]];
    for(let i=1;i<pts.length;i++)if(x<=pts[i][0]){
      const [a,b]=pts[i-1],[c,d]=pts[i];return b+(d-b)*(x-a)/(c-a);
    }
    return 321;
  }
  function animate(t){
    if(page!=='track')return;
    const dt=lastTime?Math.min(.04,(t-lastTime)/1000):0;lastTime=t;
    const old=truckX;truckX=(truckX+speed*dt)%1120;
    if(truckX>1000)truckX=0;
    const cx=Math.min(999,truckX+85),gy=ground(cx);
    const slope=Math.atan2(ground(Math.min(999,cx+18))-ground(Math.max(0,cx-18)),36)*180/Math.PI;
    if(speed>0&&((old<435&&truckX>=435)||(old<800&&truckX>=800))&&jump===0)jump=.68;
    let lift=0;
    if(jump>0){lift=Math.sin(jump*Math.PI)*88;jump=Math.max(0,jump-dt*1.05)}
    if(rollLeft>0){rollLeft=Math.max(0,rollLeft-dt*1.05);roll=(1-rollLeft)*360}else roll=0;
    const el=byId('truck');if(el)el.setAttribute('transform','translate('+(truckX+85)+' '+(gy-(truckType===3?128:112)-lift)+') rotate('+(slope*.65+roll)+' 0 105) translate(-155 0) scale(.5)');
    speed=Math.max(0,speed-dt*21);
    frame=requestAnimationFrame(animate);
  }
  function go(next){
    cancelAnimationFrame(frame);cancelAnimationFrame(washFrame);washFrame=0;pointers.clear();page=next;
    if(next==='home')home();else if(next==='wash')wash();else track();
  }
  document.addEventListener('visibilitychange',()=>{lastTime=0;pointers.clear()});
  document.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
  go('home');
  if('serviceWorker' in navigator && location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
