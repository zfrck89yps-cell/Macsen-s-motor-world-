/* Menus and parent controls. Play is handled by the Phaser scenes in motor.js. */
(() => {
  const app=document.getElementById('app');
  const names=['Car','Pickup','Rescue','Monster',...GarageVehicles.names];
  const colors=['Red','Blue','Yellow','Green','Purple','Pink'];
  const tools=[['sponge','Sponge'],['brush','Brush'],['foam','Foam'],['water','Water'],['sticker','Stickers'],['wheels','Wheels'],['paint','Paint'],['mud','Mud']];
  const version='11.0.27';
  let page='home',wash={type:0,color:0,tool:'sponge',size:1},track={type:3,color:0,course:0};
  try{MotorAudio.set(localStorage.getItem('motor-sound')!=='off')}catch(_){}
  const id=n=>document.getElementById(n);
  const gameButtons=new Set(['sponge','brush','foam','mud','paint','water','stickers','wheels','again','accelerate','brake','jump','roll','boost','horn','courses','race-again']);
  const buttonArt=n=>'<img class="buttonArt" alt="" src="./assets/button-'+n+'.webp">';
  const icon=(n)=>gameButtons.has(n)?buttonArt(n):navigationIcon(n)||extraIcon(n)||(['sponge','brush','foam','water','dryer','cloth','paint','mud'].includes(n)
    ? '<img class="toolArt" alt="" src="./assets/icon-'+n+'.webp">' : Art.icon(n));
  function navigationIcon(n){
    if(!['home','sound','mute','settings','garage'].includes(n))return '';
    return '<img class="navArt" alt="" src="./assets/nav-'+n+'.webp">';
  }
  function extraIcon(n){
    if(n==='sticker')return '<svg class="toolArt" viewBox="0 0 64 64"><path d="m31 5 7 17 19 2-14 13 4 19-16-10-17 10 4-19L4 24l19-2Z" fill="#ffc83d" stroke="#a96b18" stroke-width="3" stroke-linejoin="round"/><path d="m29 13 4 11-12 2" fill="none" stroke="#fff0a3" stroke-width="4"/></svg>';
    if(n==='wheels')return '<svg class="toolArt" viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="#273846" stroke="#142632" stroke-width="3"/><circle cx="32" cy="32" r="17" fill="#a9c0cf" stroke="#e9f6ff" stroke-width="3"/><path d="M32 16v32M17 27l30 10M22 45l20-26" stroke="#526b7d" stroke-width="5"/><circle cx="32" cy="32" r="6" fill="#e7f4fa"/></svg>';
    return '';
  }
  function soundButton(){return '<button class="round" id="soundBtn" aria-label="'+(MotorAudio.isEnabled()?'Mute sound':'Enable sound')+'">'+icon(MotorAudio.isEnabled()?'sound':'mute')+'</button>'}
  function floatingControls(home=false){
    return '<div class="floatingControls">'+(home?'<button class="round" id="settingsBtn" aria-label="Grown-up settings">'+icon('settings')+'</button>':'<button class="round" id="homeBtn" aria-label="Home">'+icon('home')+'</button>')+soundButton()+'</div>';
  }
  function header(){
    if(page==='wash')return '<header class="washHeader"><button class="round" id="homeBtn" aria-label="Home">'+icon('home')+'</button>'+soundButton()+'</header>';
    return '<header class="washHeader trackHeader"><button class="round" id="homeBtn" aria-label="Home">'+icon('home')+'</button>'+soundButton()+'</header>';
  }
  function gameBadge(kind){
    const wash='<g fill="#e1faff" stroke="#1686b4" stroke-width="2.5"><circle cx="19" cy="31" r="10"/><circle cx="34" cy="19" r="12"/><circle cx="46" cy="37" r="11"/><circle cx="27" cy="46" r="8"/></g><g fill="white"><circle cx="30" cy="15" r="3"/><circle cx="42" cy="33" r="3"/></g>';
    const race='<path d="M15 53 24 10" stroke="#163b58" stroke-width="5" stroke-linecap="round"/><path d="M24 12q13-7 29 2l-5 27q-15-9-29-1z" fill="#fff" stroke="#163b58" stroke-width="3" stroke-linejoin="round"/><path d="m25 13 9-2-2 8-9 2zm17 0 10 2-2 8-10-3zm-10 6 9 1-2 9-9-2zm-12 10 10-2-2 9-9 3zm19 0 10 3-2 8-10-3z" fill="#163b58"/>';
    return '<span class="gameBadge" aria-hidden="true"><svg viewBox="0 0 64 64">'+(kind==='wash'?wash:race)+'</svg></span>';
  }
  function bindHeader(){
    id('soundBtn').onclick=()=>{
      MotorAudio.set(!MotorAudio.isEnabled());
      try{localStorage.setItem('motor-sound',MotorAudio.isEnabled()?'on':'off')}catch(_){}
      const b=id('soundBtn');b.innerHTML=icon(MotorAudio.isEnabled()?'sound':'mute');b.setAttribute('aria-label',MotorAudio.isEnabled()?'Mute sound':'Enable sound');MotorAudio.play();
    };
    if(id('homeBtn'))id('homeBtn').onclick=()=>go('home');
    if(id('settingsBtn'))id('settingsBtn').onclick=settings;
  }
  function home(){
    app.innerHTML=floatingControls(true)+'<section class="homeMenu" aria-label="Games">'+
      '<div class="menuLogo"><img src="./assets/motor-world-logo-v12.svg" alt="Macsen’s Motor World"></div>'+
      '<div class="cards">'+
      '<button class="tile washTile" id="washTile" aria-label="Car Wash"><span class="art"><img alt="" src="./assets/menu-wash-v10.webp"></span>'+gameBadge('wash')+'</button>'+
      '<button class="tile trackTile" id="trackTile" aria-label="Monster Track"><span class="art"><img alt="" src="./assets/menu-track-v10.webp"></span>'+gameBadge('track')+'</button></div></section>';
    bindHeader();id('washTile').onclick=()=>{MotorAudio.play();go('garage')};id('trackTile').onclick=()=>{MotorAudio.play();go('courses')};
  }
  function garageMenu(){
    app.innerHTML=floatingControls()+'<section class="garageMenu" aria-label="Garage"><div class="garageCards">'+names.map((n,i)=>'<button class="garageCard" data-vehicle="'+i+'" aria-label="'+n+'"><span class="garageThumbSlot" aria-hidden="true"><i class="garageThumb" style="background-position:'+((i%4)*100/3)+'% '+(Math.floor(i/4)*100/3)+'%"></i></span><span>'+n+'</span></button>').join('')+'</div></section>';
    bindHeader();warmGarage();app.querySelectorAll('[data-vehicle]').forEach(b=>b.onclick=()=>{wash.type=+b.dataset.vehicle;warmVehicle(wash.type);wash.pattern='solid';wash.wheelStyles=[0,0];wash.wheelStyle=0;if(!SpriteMeta[wash.type].wheels.length&&wash.tool==='wheels')wash.tool='sponge';MotorAudio.play();go('wash')});
  }
  function garageIcon(){return icon('garage')}
  function courseMenu(){
    app.innerHTML=floatingControls()+'<section class="courseMenu" aria-label="Monster Track courses"><div class="courseCards">'+MotorCourses.themes.map((t,i)=>
        '<button class="courseCard" data-course="'+i+'" aria-label="'+t.name+'"><img src="./assets/preview-course-'+i+'.webp" alt=""><span>'+t.name+'</span></button>').join('')+'</div></section>';
    bindHeader();
    const start=()=>{if(page==='courses'&&typeof fetch==='function')warmCourse(0)};
    if(typeof requestIdleCallback==='function')requestIdleCallback(start,{timeout:1200});else setTimeout(start,100);
    app.querySelectorAll('[data-course]').forEach(b=>{
      b.onpointerdown=()=>warmCourse(+b.dataset.course);
      b.onclick=()=>{track.course=+b.dataset.course;warmCourse(track.course);MotorAudio.play();go('track')};
    });
  }
  function settings(){
    const overlay=document.createElement('div');overlay.className='overlay';
    overlay.innerHTML='<div class="dialog settings" role="dialog" aria-label="Grown-up settings"><p>Grown-up settings</p><button class="smallAction" id="updateBtn">Check for updates</button><button class="smallAction" id="offlineBtn">Download games for offline use</button><small><a href="https://github.com/jdecked/twemoji" target="_blank" rel="noopener">Twemoji</a> graphics by Twitter and contributors, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Resized with sticker borders.</small><small id="version">Version '+version+'</small><button class="smallAction" id="closeSettings">Close</button></div>';
    app.appendChild(overlay);id('closeSettings').onclick=()=>overlay.remove();
    id('offlineBtn').onclick=async()=>{
      const label=id('version'),button=id('offlineBtn');
      button.disabled=true;label.textContent='Preparing download…';
      let channel,timer;
      const finish=message=>{clearTimeout(timer);if(channel)channel.port1.close();button.disabled=false;label.textContent=message};
      const timeout=()=>{clearTimeout(timer);timer=setTimeout(()=>finish('Download timed out. Try again on Wi-Fi.'),45000)};
      timeout();
      try{
        if(!('serviceWorker' in navigator))throw Error();
        await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});
        const reg=await navigator.serviceWorker.ready;if(!reg.active||!button.disabled)return;
        label.textContent='Downloading…';
        channel=new MessageChannel();
        channel.port1.onmessage=e=>{
          const m=e.data;
          if(m.done)finish(m.failed?'Some files could not be downloaded. Try again.':'Games ready for offline use');
          else{timeout();label.textContent='Downloading '+m.count+' / '+m.total}
        };
        reg.active.postMessage('CACHE_ALL',[channel.port2]);
      }catch(_){finish('Open online to download games')}
    };
    id('updateBtn').onclick=async()=>{
      const button=id('updateBtn'),label=id('version');button.disabled=true;
      try{await MotorUpdates.check(label,true)}finally{button.disabled=false}
    };

  }
  // Pattern swatches use the same ink renderer as the paint brush.
  function patternSwatches(el){
    for(const canvas of el.querySelectorAll('[data-pattern-swatch]')){
      const c=canvas.getContext('2d');
      c.clearRect(0,0,64,64);c.save();c.scale(64/120,64/120);
      WashArt.drawLivery(c,canvas.dataset.patternSwatch,[0,0,600,600]);
      c.restore();
    }
  }
  function options(state){
    const el=id('options');if(!el||page==='track')return;
    el.className='options';
    if(page==='wash'&&['sticker','wheels'].includes(state.tool)){
      const stickers=WashArt.decals,styles=['Factory','Split spoke','Off road','Mesh','Deep dish','Beadlock'];
      el.classList.add('washChoices');
      el.innerHTML=state.tool==='sticker'?stickers.map(([n,label],i)=>'<button class="effectChoice" data-sticker="'+n+'" aria-label="'+label+'" aria-pressed="'+((state.sticker||'number')===n)+'"><img class="effectArt" src="./assets/approved-decal-'+n+'.webp" alt=""><span>'+label+'</span></button>').join(''):
        styles.map((n,i)=>'<button class="effectChoice" data-wheel="'+i+'" aria-pressed="'+((state.wheelStyle||0)===i)+'"><img class="effectArt" src="'+GarageVehicles.wheelPreview(state.type,i)+'" alt=""><span>'+n+'</span></button>').join('');
      el.querySelectorAll('[data-sticker]').forEach(b=>b.onclick=()=>{state.sticker=b.dataset.sticker;Motor.call('prepareSticker');MotorAudio.play('sticker');options(state)});
      el.querySelectorAll('[data-wheel]').forEach(b=>b.onclick=()=>{state.wheelStyle=+b.dataset.wheel;Motor.call('setWheels');options(state)});
      return;
    }
    if(page==='wash'&&state.tool!=='paint'){
      el.innerHTML=[0,1,2].map(i=>'<button class="chip sizeChip" data-size="'+i+'" aria-label="'+['Small tool','Medium tool','Large tool'][i]+'" aria-pressed="'+(state.size===i)+'"><i style="width:'+(9+i*6)+'px;height:'+(9+i*6)+'px"></i></button>').join('');
      el.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{state.type=+b.dataset.type;Motor.call('setVehicle');MotorAudio.play(state.type===2?'siren':'tap');options(state)});
      el.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{state.size=+b.dataset.size;MotorAudio.play();options(state)});
    }else{
      const vehicles=page==='track'?[1,3].map(t=>'<button class="chip" data-type="'+t+'" aria-pressed="'+(state.type===t)+'">'+names[t]+'</button>').join(''):'';
      if(page==='wash')el.classList.add('washChoices');
      el.innerHTML=vehicles+Art.colors.map((c,i)=>'<button class="chip" data-color="'+i+'" aria-label="'+colors[i]+'" aria-pressed="'+(state.color===i)+'"><i class="swatch" style="background:'+c+'"></i></button>').join('');
      el.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{state.type=+b.dataset.type;Motor.call('setVehicle');MotorAudio.play();options(state)});
      if(page==='wash'){
        el.insertAdjacentHTML('beforeend',WashArt.patterns.map(([n,label])=>'<button class="chip patternChip" data-pattern="'+n+'" aria-label="'+label+' paint" aria-pressed="'+(state.pattern===n)+'"><canvas class="swatch" width="64" height="64" data-pattern-swatch="'+n+'" aria-hidden="true"></canvas></button>').join(''));
        patternSwatches(el);
        el.querySelectorAll('[data-pattern]').forEach(b=>b.onclick=()=>{state.pattern=b.dataset.pattern;Motor.call('setColor');MotorAudio.play();options(state)});
      }
      el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{state.color=+b.dataset.color;
        if(page==='wash')state.pattern='solid';
        Motor.call('setColor');
        MotorAudio.play();options(state)});
      if(page==='wash'){
        el.insertAdjacentHTML('beforeend',[0,1,2].map(i=>'<button class="chip sizeChip" data-size="'+i+'" aria-label="'+['Small tool','Medium tool','Large tool'][i]+'" aria-pressed="'+(state.size===i)+'"><i style="width:'+(9+i*6)+'px;height:'+(9+i*6)+'px"></i></button>').join(''));
        el.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{state.size=+b.dataset.size;MotorAudio.play();options(state)});
      }
    }
  }
  function driveIcon(key){return buttonArt(key)}
  function raceIcon(kind){return buttonArt(kind==='flag'?'race-again':'courses')}
  function driveRail(){
    return '<aside class="driveRail" aria-label="Driving controls">'+
      [['accelerate','Go'],['brake','Brake'],['jump','Jump'],['roll','Roll'],['boost','Boost'],['horn','Horn']].map(([key,label])=>
        '<button class="driveButton drive-'+key+'" id="'+key+'Btn" aria-label="'+label+'">'+driveIcon(key)+'<span>'+label+'</span></button>').join('')+'</aside>';
  }
  function play(){
    const state=page==='wash'?wash:track,engine=page==='track'?CanvasTrack:Motor;
    const dock=page==='wash'?tools.filter(([key])=>key!=='wheels'||SpriteMeta[state.type].wheels.length).map(([key,label])=>'<button class="tool" data-tool="'+key+'" aria-pressed="'+(state.tool===key)+'">'+icon(key==='sticker'?'stickers':key)+'<span>'+label+'</span></button>').join(''):'';
    if(page==='track'){
      app.innerHTML=header()+'<section class="play trackPlay">'+
        '<div class="scene" id="scene"><div class="raceStatus"><div class="raceBar"><i id="raceFill"></i></div><span id="raceScore">★ 0 / 0</span></div></div>'+
        '<div class="trackFooter">'+driveRail()+'<div class="trackActions"><button class="smallAction" id="coursesBtn">'+raceIcon('track')+'<span>Courses</span></button><button class="smallAction" id="againBtn" aria-label="Race again">'+raceIcon('flag')+'<span>Again</span></button></div></div></section>';
    }else{
      app.innerHTML=header()+'<section class="play washPlay"><div class="scene" id="scene"><div class="sceneHint" id="hint">Tap or rub the vehicle</div><button id="garageBtn" aria-label="Garage">'+garageIcon()+'</button></div><div class="options" id="options"></div><div class="dock">'+dock+
        '<button class="tool" id="againBtn">'+buttonArt('again')+'<span>Again</span></button></div></section>';
    }
    bindHeader();options(state);if(id('garageBtn'))id('garageBtn').onclick=()=>go('garage');
    const notify=s=>{
      if(id('hint'))id('hint').textContent=s;
      if(page==='track'&&s==='Finished!'&&!id('finishCard')){
        const card=document.createElement('div');card.id='finishCard';card.className='finishCard';
        card.innerHTML='<div class="fireworks" aria-hidden="true">'+Array.from({length:12},(_,i)=>'<i style="--x:'+((i*37)%96)+'%;--y:'+((i*23)%75)+'%;--delay:'+(-i*.19)+'s;--hue:'+(i*47)+'"></i>').join('')+'</div><div class="bigTrophy"><img src="./assets/gold-trophy-v25.svg" alt="Trophy"></div><div class="finishActions"><button id="raceAgain">'+raceIcon('flag')+'<span>Again</span></button><button id="nextCourse">'+raceIcon('track')+'<span>Courses</span></button></div>';
        id('scene').appendChild(card);
        id('raceAgain').onclick=()=>{card.remove();engine.call('reset')};
        id('nextCourse').onclick=()=>{go('courses')};
      }
    };
    const report=(pct,score,total)=>{
      state.score=score;
      if(id('raceFill'))id('raceFill').style.width=pct+'%';
      if(id('raceScore'))id('raceScore').textContent='★ '+score+' / '+total;
    };
    engine.mount(page,id('scene'),state,notify,report);
    if(page==='wash'){
      app.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{
        state.tool=b.dataset.tool;app.querySelectorAll('[data-tool]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
        notify({sponge:'Rub the mud',brush:'Brush the mud',foam:'Add foam',water:'Spray water',sticker:'Pick a sticker and tap the car',wheels:'Choose wheels',paint:'Paint the panels',mud:'Add mud'}[state.tool]);
        if(state.tool==='sticker')Motor.call('prepareSticker');
        MotorAudio.play();options(state);
      });
      id('againBtn').onclick=()=>{state.pattern='solid';engine.call('reset');options(state);MotorAudio.play()};
    }else{
      for(const key of ['accelerate','brake','jump','roll','boost','horn'])
        id(key+'Btn').onclick=()=>engine.call(key);
      id('coursesBtn').onclick=()=>go('courses');
      id('againBtn').onclick=()=>{if(id('finishCard'))id('finishCard').remove();engine.call('reset')};
    }
  }
  // Fetch at low priority after the garage is visible. The service worker and
  // HTTP cache reuse these responses when Phaser opens the wash.
  const warmed=new Map();
  function warm(url){
    if(!warmed.has(url)){
      const task=fetch(url,{priority:'low'}).then(r=>{
        if(!r.ok)throw Error('Preload failed');
        return r.arrayBuffer();
      }).catch(()=>{warmed.delete(url)});
      warmed.set(url,task);
    }
    return warmed.get(url);
  }
  function warmVehicle(t){
    if(typeof fetch!=='function')return;
    for(const key of ['wash-body-'+t,'panel-v8-'+t,'coat-'+t,'wheel-'+t+'-0','wheel-'+t+'-1'])
      warm(GarageVehicles.asset(key)||'./assets/'+key+'.webp');
  }
  function warmCourse(i){
    if(typeof fetch!=='function')return;
    for(const key of [MotorCourses.themes[i].bg,'racer-'+i,'racewheel-'+i+'-0','racewheel-'+i+'-1','track-road-'+i,'track-earth-'+i,'sticker-star'])
      warm('./assets/'+key+'.webp');
  }
  function warmGarage(){
    const start=()=>{
      if(page!=='garage'||typeof fetch!=='function')return;
      for(const url of ['./vendor/phaser.min.js','./motor.js?v=11.0.27','./assets/wash-lift.webp',
        './assets/brush-spin-0.webp','./assets/brush-spin-1.webp'])warm(url);
      warmVehicle(0);
    };
    // Let the garage paint and accept input before starting background work.
    if(typeof requestIdleCallback==='function')requestIdleCallback(start,{timeout:1200});
    else setTimeout(start,100);
  }
  let enginePromise=null,navigating=false;
  function script(src){
    return new Promise((resolve,reject)=>{
      const el=document.createElement('script');el.src=src;el.onload=resolve;
      el.onerror=()=>{el.remove();reject(Error('Could not load game engine'))};document.head.appendChild(el);
    });
  }
  function ensureEngine(){
    if(typeof Motor!=='undefined')return Promise.resolve();
    if(!enginePromise)enginePromise=(async()=>{
      if(typeof Phaser==='undefined')await script('./vendor/phaser.min.js');
      await script('./motor.js?v=11.0.27');
    })().catch(e=>{enginePromise=null;throw e});
    return enginePromise;
  }
  async function go(next){
    if(navigating)return;
    if(next==='home')window.dispatchEvent(new Event('motor-home'));
    if(next==='wash'){
      navigating=true;
      const loading=document.createElement('div');loading.className='sceneLoading washPreparing';loading.setAttribute('role','status');loading.innerHTML=GarageVehicles.loadingMarkup(wash.type);app.appendChild(loading);
      try{await ensureEngine()}catch(_){loading.className='sceneLoading';loading.textContent='Could not load game. Check your connection and try again.';setTimeout(()=>loading.remove(),3000);navigating=false;return}
      loading.remove();navigating=false;
    }
    CanvasTrack.destroy();if(typeof Motor!=='undefined')Motor.destroy();page=next;app.className=next==='home'?'homeScreen':next==='garage'?'courseScreen garageScreen':next==='courses'?'courseScreen':next==='track'?'trackScreen':next==='wash'?'washScreen':'';
    const theme=document.querySelector('meta[name="theme-color"]');
    if(theme)theme.content=(next==='wash'||next==='track')?'#123d60':'#183b59';
    if(next==='home')home();else if(next==='courses')courseMenu();else if(next==='garage')garageMenu();else play();
  }
  document.addEventListener('pointerdown',()=>MotorAudio.unlock(),{passive:true});
  document.addEventListener('pointerup',()=>MotorAudio.unlock(),{passive:true});
  document.addEventListener('touchend',()=>MotorAudio.unlock(),{passive:true});
  document.addEventListener('click',()=>MotorAudio.unlock(),{passive:true});
  document.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)MotorAudio.stop()});
  go('home');

})();


