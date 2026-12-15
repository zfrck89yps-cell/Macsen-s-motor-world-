/* Menus and parent controls. Play is handled by the Phaser scenes in motor.js. */
(() => {
  const app=document.getElementById('app');
  const names=['Car','Pickup','Rescue','Monster'];
  const colors=['Red','Blue','Yellow','Green','Purple','Pink'];
  const tools=[['sponge','Sponge'],['brush','Brush'],['foam','Foam'],['water','Water'],['sticker','Stickers'],['wheels','Wheels'],['paint','Paint'],['mud','Mud']];
  const version='11.0.0';
  let page='home',wash={type:0,color:0,tool:'sponge',size:1},track={type:3,color:0,effect:'fire',course:0};
  try{MotorAudio.set(localStorage.getItem('motor-sound')!=='off')}catch(_){}
  const id=n=>document.getElementById(n);
  const icon=(n)=>extraIcon(n)||(['sponge','brush','foam','water','dryer','cloth','paint','mud'].includes(n)
    ? '<img class="toolArt" alt="" src="./assets/icon-'+n+'.webp">' : Art.icon(n));
  function extraIcon(n){
    if(n==='sticker')return '<svg class="toolArt" viewBox="0 0 64 64"><path d="m31 5 7 17 19 2-14 13 4 19-16-10-17 10 4-19L4 24l19-2Z" fill="#ffc83d" stroke="#a96b18" stroke-width="3" stroke-linejoin="round"/><path d="m29 13 4 11-12 2" fill="none" stroke="#fff0a3" stroke-width="4"/></svg>';
    if(n==='wheels')return '<svg class="toolArt" viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="#273846" stroke="#142632" stroke-width="3"/><circle cx="32" cy="32" r="17" fill="#a9c0cf" stroke="#e9f6ff" stroke-width="3"/><path d="M32 16v32M17 27l30 10M22 45l20-26" stroke="#526b7d" stroke-width="5"/><circle cx="32" cy="32" r="6" fill="#e7f4fa"/></svg>';
    return '';
  }
  function soundButton(){return '<button class="round" id="soundBtn" aria-label="'+(MotorAudio.isEnabled()?'Mute sound':'Enable sound')+'">'+icon(MotorAudio.isEnabled()?'sound':'mute')+'</button>'}
  function floatingControls(home=false){
    return '<div class="floatingControls">'+(home?'<button class="round" id="settingsBtn" aria-label="Grown-up settings"><span class="gear">⚙</span></button>':'<button class="round" id="homeBtn" aria-label="Home">'+icon('home')+'</button>')+soundButton()+'</div>';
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
      '<div class="menuLogo"><img src="./assets/motor-world-logo-v11.svg" alt="Macsen’s Motor World"></div>'+
      '<div class="cards">'+
      '<button class="tile washTile" id="washTile" aria-label="Car Wash"><span class="art"><img alt="" src="./assets/menu-wash-v10.webp"></span>'+gameBadge('wash')+'</button>'+
      '<button class="tile trackTile" id="trackTile" aria-label="Monster Track"><span class="art"><img alt="" src="./assets/menu-track-v10.webp"></span>'+gameBadge('track')+'</button></div></section>';
    bindHeader();id('washTile').onclick=()=>{MotorAudio.play();go('wash')};id('trackTile').onclick=()=>{MotorAudio.play();go('courses')};
  }
  function courseMenu(){
    app.innerHTML=floatingControls()+'<section class="courseMenu" aria-label="Monster Track courses"><div class="courseCards">'+MotorCourses.themes.map((t,i)=>
        '<button class="courseCard" data-course="'+i+'" aria-label="'+t.name+'"><img src="./assets/preview-course-'+i+'.webp" alt=""></button>').join('')+'</div></section>';
    bindHeader();
    app.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>{track.course=+b.dataset.course;MotorAudio.play();go('track')});
  }
  function settings(){
    const overlay=document.createElement('div');overlay.className='overlay';
    overlay.innerHTML='<div class="dialog settings" role="dialog" aria-label="Grown-up settings"><p>Grown-up settings</p><button class="smallAction" id="updateBtn">Check for updates</button><button class="smallAction" id="offlineBtn">Download games for offline use</button><small><a href="https://github.com/jdecked/twemoji" target="_blank" rel="noopener">Twemoji</a> graphics by Twitter and contributors, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Resized with sticker borders.</small><small id="version">Version '+version+'</small><button class="smallAction" id="closeSettings">Close</button></div>';
    app.appendChild(overlay);id('closeSettings').onclick=()=>overlay.remove();
    id('offlineBtn').onclick=async()=>{
      const label=id('version'),button=id('offlineBtn');
      try{
        if(!('serviceWorker' in navigator))throw Error();
        const reg=await navigator.serviceWorker.ready;if(!reg.active)throw Error();
        button.disabled=true;label.textContent='Downloading…';
        const channel=new MessageChannel();
        channel.port1.onmessage=e=>{
          const m=e.data;
          if(m.done){button.disabled=false;label.textContent=m.failed?'Some files could not be downloaded. Try again.':'Games ready for offline use';channel.port1.close()}
          else label.textContent='Downloading '+m.count+' / '+m.total;
        };
        reg.active.postMessage('CACHE_ALL',[channel.port2]);
      }catch(_){button.disabled=false;label.textContent='Open online to download games'}
    };
    id('updateBtn').onclick=async()=>{
      const label=id('version');
      if(!('serviceWorker' in navigator)){label.textContent='Updates unavailable here';return}
      try{
        const reg=await navigator.serviceWorker.getRegistration();if(!reg){label.textContent='Open online first';return}
        if(!reg.waiting)await reg.update();
        const activate=()=>{navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});reg.waiting.postMessage('ACTIVATE_UPDATE')};
        if(reg.waiting){activate();return}
        if(reg.installing){
          label.textContent='Installing update…';
          reg.installing.addEventListener('statechange',()=>{if(reg.waiting)activate()});
        }else label.textContent='Version '+version+' · Up to date';
      }catch(_){label.textContent='Could not check while offline'}
    };
  }
  const effects=[['fire','Exhaust fire'],['nitro','Nitro'],['rainbow','Rainbow'],['stars','Stars'],['dust','Dust']];
  function effectIcon(key){
    const art={
      fire:'<path d="M9 45Q12 27 32 9L29 25 50 15Q58 42 37 54Q18 60 9 45Z" fill="#f65b25"/><path d="M19 46Q20 32 41 25Q45 45 31 52Z" fill="#ffce38"/>',
      nitro:'<path d="M8 45 24 19 25 31 46 8 40 31 57 24 43 49 23 56Z" fill="#42caff" stroke="#a5faff" stroke-width="3"/><path d="m20 46 15-18-4 13 12-6-15 16Z" fill="#fff"/>',
      dust:'<path d="M13 43h30c12 0 15-15 5-20-2-12-20-15-26-4-11-2-18 13-9 21Z" fill="url(#G)"/><circle cx="13" cy="47" r="4" fill="#ae713e"/><circle cx="48" cy="46" r="3" fill="#d09553"/>',
      rainbow:'<path d="M8 45a24 24 0 0 1 48 0" fill="none" stroke="#ef5156" stroke-width="8"/><path d="M15 45a17 17 0 0 1 34 0" fill="none" stroke="#ffb935" stroke-width="7"/><path d="M22 45a10 10 0 0 1 20 0" fill="none" stroke="#38bb86" stroke-width="7"/><path d="M5 47q0-9 9-9 7-6 13 3 5 0 5 7Z M35 48q0-7 7-8 9-8 14 1 6 0 6 7Z" fill="#e5f5ff" stroke="#91bed6" stroke-width="2"/>',
      bubbles:'<circle cx="26" cy="34" r="18" fill="url(#G)"/><circle cx="48" cy="16" r="10" fill="url(#G)"/><circle cx="48" cy="47" r="7" fill="url(#G)"/><path d="M15 30q1-8 10-10 M44 12q3-3 6-2" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"/>',
      stars:'<path d="m29 6 7 16 18 2-13 12 4 18-16-9-16 9 4-18L4 24l18-2Z" fill="url(#G)" stroke="#bc7b17" stroke-width="2"/><path d="m46 7 2 5 6 1-5 3 1 6-5-4-5 3 2-6-4-4 6-1Z" fill="#fff0a0"/>',
      glow:'<circle cx="32" cy="32" r="23" fill="url(#G)"/><path d="m32 13 4 14 14 5-14 4-4 15-5-15-14-4 14-5Z" fill="#f1fcff"/><circle cx="32" cy="32" r="6" fill="#a3f7ff"/>'
    };
    const stops={fire:['#ffdb63','#f05225'],nitro:['#bdffff','#5265ec'],dust:['#f0c181','#a66332'],rainbow:['#fff','#9ad7ec'],bubbles:['#e9ffff','#55b9ed'],stars:['#fff2a1','#f4a618'],glow:['#b9fcff','#7864ed']}[key];
    return '<svg class="effectArt" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="eg-'+key+'" x2=".8" y2="1"><stop stop-color="'+stops[0]+'"/><stop offset="1" stop-color="'+stops[1]+'"/></linearGradient></defs><g stroke-linejoin="round">'+art[key].replaceAll('url(#G)','url(#eg-'+key+')')+'</g></svg>';
  }
  function options(state){
    const el=id('options');if(!el)return;
    if(page==='track'){
      el.className='options trackOptions';
      el.innerHTML='<div class="optionGroup effectGroup" aria-label="Special effects">'+effects.map(([key,label])=>'<button class="effectChoice" data-effect="'+key+'" aria-pressed="'+(state.effect===key)+'">'+effectIcon(key)+'<span>'+label+'</span></button>').join('')+'</div>';
      el.querySelectorAll('[data-effect]').forEach(b=>b.onclick=()=>{
        state.effect=b.dataset.effect;Motor.call('setEffect');MotorAudio.play('clean');options(state);
      });
      return;
    }
    el.className='options';
    if(page==='wash'&&['sticker','wheels'].includes(state.tool)){
      const stickers=['flag','flame','bolt','rocket','trophy','gear'],styles=['Factory','Split spoke','Off road','Mesh','Deep dish','Beadlock'];
      el.innerHTML=state.tool==='sticker'?stickers.map(n=>'<button class="effectChoice" data-sticker="'+n+'" aria-pressed="'+((state.sticker||'flag')===n)+'"><img class="effectArt" src="./assets/decal-'+n+'.webp" alt=""><span>'+n+'</span></button>').join(''):
        styles.map((n,i)=>'<button class="effectChoice" data-wheel="'+i+'" aria-pressed="'+((state.wheelStyle||0)===i)+'"><img class="effectArt" src="./assets/'+(i?'rim-detail-'+state.type+'-'+i:'wheel-'+state.type+'-0')+'.webp" alt=""><span>'+n+'</span></button>').join('');
      el.querySelectorAll('[data-sticker]').forEach(b=>b.onclick=()=>{state.sticker=b.dataset.sticker;MotorAudio.play('sticker');options(state)});
      el.querySelectorAll('[data-wheel]').forEach(b=>b.onclick=()=>{state.wheelStyle=+b.dataset.wheel;Motor.call('setWheels');options(state)});
      return;
    }
    if(page==='wash'&&state.tool!=='paint'){
      el.innerHTML=names.map((n,i)=>'<button class="chip" data-type="'+i+'" aria-pressed="'+(state.type===i)+'">'+n+'</button>').join('')+[0,1,2].map(i=>'<button class="chip sizeChip" data-size="'+i+'" aria-label="'+['Small tool','Medium tool','Large tool'][i]+'" aria-pressed="'+(state.size===i)+'"><i style="width:'+(9+i*6)+'px;height:'+(9+i*6)+'px"></i></button>').join('');
      el.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{state.type=+b.dataset.type;Motor.call('setVehicle');MotorAudio.play(state.type===2?'siren':'tap');options(state)});
      el.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{state.size=+b.dataset.size;MotorAudio.play();options(state)});
    }else{
      const vehicles=page==='track'?[1,3].map(t=>'<button class="chip" data-type="'+t+'" aria-pressed="'+(state.type===t)+'">'+names[t]+'</button>').join(''):'';
      el.innerHTML=vehicles+Art.colors.map((c,i)=>'<button class="chip" data-color="'+i+'" aria-label="'+colors[i]+'" aria-pressed="'+(state.color===i)+'"><i class="swatch" style="background:'+c+'"></i></button>').join('');
      el.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{state.type=+b.dataset.type;Motor.call('setVehicle');MotorAudio.play();options(state)});
      el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{state.color=+b.dataset.color;Motor.call('setColor');MotorAudio.play();options(state)});
      if(page==='wash'){
        el.insertAdjacentHTML('beforeend',[0,1,2].map(i=>'<button class="chip sizeChip" data-size="'+i+'" aria-label="'+['Small tool','Medium tool','Large tool'][i]+'" aria-pressed="'+(state.size===i)+'"><i style="width:'+(9+i*6)+'px;height:'+(9+i*6)+'px"></i></button>').join(''));
        el.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{state.size=+b.dataset.size;MotorAudio.play();options(state)});
      }
    }
  }
  function driveIcon(key){
    const shapes={
      accelerate:'<path d="M21 51 28 13q1-5 6-5h13q5 0 4 5l-8 38q-1 4-5 4H25q-5 0-4-4Z" fill="url(#driveMetal)" stroke="#174e42" stroke-width="3"/><path d="m30 19 15 0m-18 9h15m-17 9h15m-17 9h15" stroke="#246b50" stroke-width="3" stroke-linecap="round"/><path d="M7 20h13m-16 9h12m-14 9h12" stroke="#e0ffb5" stroke-width="4" stroke-linecap="round"/>',
      brake:'<path d="M14 18q18-8 36 0l-3 30q-15 8-30 0Z" fill="url(#driveMetal)" stroke="#762b2e" stroke-width="3"/><path d="M21 24h23m-24 8h24m-23 8h22" stroke="#8b3438" stroke-width="4" stroke-linecap="round"/><path d="M29 8h8v10h-8Z" fill="#d4e5eb" stroke="#762b2e" stroke-width="2"/>',
      jump:'<path d="M4 51q24-1 40-18l15 18Z" fill="url(#driveMetal)" stroke="#8b4c1f" stroke-width="3"/><path d="M17 34 35 15l-1 10 14-3-1-15 10 17-19 13 2-10-16 12Z" fill="#fff4a5" stroke="#a65d18" stroke-width="2.5" stroke-linejoin="round"/>',
      roll:'<path d="M13 40a22 22 0 1 1 31 10" fill="none" stroke="#7344a4" stroke-width="11" stroke-linecap="round"/><path d="M13 40a22 22 0 1 1 31 10" fill="none" stroke="url(#driveMetal)" stroke-width="7" stroke-linecap="round"/><path d="m35 41 18 6-13 12Z" fill="#d9b4ff" stroke="#7344a4" stroke-width="3" stroke-linejoin="round"/>',
      boost:'<path d="M6 53q15-10 15-23l12 5q-1-15 16-28-4 15 4 22 13 17-7 27Z" fill="url(#driveMetal)" stroke="#a13d19" stroke-width="3"/><path d="M20 51q13-4 21-20 10 12-2 21Z" fill="#fff3ab"/>',
      horn:'<path d="M8 25h16l22-13v39L24 39H8Z" fill="url(#driveMetal)" stroke="#805323" stroke-width="3" stroke-linejoin="round"/><ellipse cx="46" cy="31" rx="6" ry="20" fill="#ab7126" stroke="#805323" stroke-width="3"/><path d="M54 20q8 11 0 23M59 12q10 19 0 39" fill="none" stroke="#fff1a0" stroke-width="3" stroke-linecap="round"/>'
    };
    const colors={accelerate:['#d7ff83','#37c77c'],brake:['#ffb1a2','#ed454f'],jump:['#ffe582','#f69a29'],roll:['#edccff','#a36afa'],boost:['#fff17b','#ff6129'],horn:['#fff2a8','#e7a329']}[key];
    return '<svg viewBox="0 0 68 64" aria-hidden="true"><defs><linearGradient id="driveMetal-'+key+'" x2=".2" y2="1"><stop stop-color="'+colors[0]+'"/><stop offset="1" stop-color="'+colors[1]+'"/></linearGradient></defs>'+shapes[key].replaceAll('url(#driveMetal)','url(#driveMetal-'+key+')')+'</svg>';
  }
  function driveRail(){
    return '<aside class="driveRail" aria-label="Driving controls">'+
      [['accelerate','Go'],['brake','Brake'],['jump','Jump'],['roll','Roll'],['boost','Boost'],['horn','Horn']].map(([key,label])=>
        '<button class="driveButton drive-'+key+'" id="'+key+'Btn" aria-label="'+label+'">'+driveIcon(key)+'<span>'+label+'</span></button>').join('')+'</aside>';
  }
  function play(){
    const state=page==='wash'?wash:track;
    const dock=page==='wash'?tools.map(([key,label])=>'<button class="tool" data-tool="'+key+'" aria-pressed="'+(state.tool===key)+'">'+icon(key)+'<span>'+label+'</span></button>').join(''):
      '<button class="tool boostBtn" id="boostBtn"><span class="boostSymbol">▶</span><span>Boost</span></button><button class="tool" id="jumpBtn">'+icon('jump')+'<span>Jump</span></button><button class="tool" id="rollBtn">'+icon('roll')+'<span>Roll</span></button><button class="smallAction" id="coursesBtn">Courses</button>';
    if(page==='track'){
      app.innerHTML=header()+'<section class="play trackPlay">'+driveRail()+
        '<div class="scene" id="scene"><div class="raceStatus"><div class="raceBar"><i id="raceFill"></i></div><span id="raceScore">★ 0 / 0</span></div></div>'+
        '<div class="trackFooter"><div class="options" id="options"></div><div class="trackActions"><button class="smallAction" id="coursesBtn">Courses</button><button class="smallAction" id="againBtn" aria-label="Race again">'+icon('replay')+'<span>Again</span></button></div></div></section>';
    }else{
      app.innerHTML=header()+'<section class="play washPlay"><div class="scene" id="scene"><div class="sceneHint" id="hint">Tap or rub the vehicle</div></div><div class="options" id="options"></div><div class="dock">'+dock+
        '<button class="tool" id="againBtn">'+icon('replay')+'<span>Again</span></button></div></section>';
    }
    bindHeader();options(state);
    const notify=s=>{
      if(id('hint'))id('hint').textContent=s;
      if(page==='track'&&s==='Finished!'&&!id('finishCard')){
        const card=document.createElement('div');card.id='finishCard';card.className='finishCard';
        card.innerHTML='<strong>Finish!</strong><span>★ '+(track.score||0)+' stars</span><button id="raceAgain">Race again</button><button id="nextCourse">Next course</button>';
        id('scene').appendChild(card);
        id('raceAgain').onclick=()=>{card.remove();Motor.call('reset')};
        id('nextCourse').onclick=()=>{track.course=(track.course+1)%MotorCourses.themes.length;go('track')};
      }
    };
    const report=(pct,score,total)=>{
      state.score=score;
      if(id('raceFill'))id('raceFill').style.width=pct+'%';
      if(id('raceScore'))id('raceScore').textContent='★ '+score+' / '+total;
    };
    Motor.mount(page,id('scene'),state,notify,report);
    if(page==='wash'){
      app.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{
        state.tool=b.dataset.tool;app.querySelectorAll('[data-tool]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
        notify({sponge:'Rub the mud',brush:'Brush the mud',foam:'Add foam',water:'Spray water',sticker:'Pick a sticker and tap the car',wheels:'Choose wheels',paint:'Paint the panels',mud:'Add mud'}[state.tool]);
        MotorAudio.play();options(state);
      });
      id('againBtn').onclick=()=>{Motor.call('reset');MotorAudio.play()};
    }else{
      function hold(button,start,stop){
        const b=id(button),release=()=>{b.classList.remove('held');Motor.call(stop)};
        b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('held');Motor.call(start)};
        b.onpointerup=b.onpointercancel=b.onlostpointercapture=release;
        b.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();b.classList.add('held');Motor.call(start)}};
        b.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();release()}};
        b.onblur=release;
      }
      hold('accelerateBtn','accelerate','releaseAccelerator');
      hold('brakeBtn','brake','releaseBrake');
      for(const key of ['jump','roll','boost','horn'])id(key+'Btn').onclick=()=>Motor.call(key);
      id('coursesBtn').onclick=()=>go('courses');
      id('againBtn').onclick=()=>{if(id('finishCard'))id('finishCard').remove();Motor.call('reset')};
    }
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
      await script('./motor.js');
    })().catch(e=>{enginePromise=null;throw e});
    return enginePromise;
  }
  async function go(next){
    if(navigating)return;
    if(next==='wash'||next==='track'){
      navigating=true;
      const loading=document.createElement('div');loading.className='sceneLoading';loading.textContent='Loading game…';app.appendChild(loading);
      try{await ensureEngine()}catch(_){loading.textContent='Could not load game. Check your connection and try again.';setTimeout(()=>loading.remove(),3000);navigating=false;return}
      loading.remove();navigating=false;
    }
    if(typeof Motor!=='undefined')Motor.destroy();page=next;app.className=next==='home'?'homeScreen':next==='courses'?'courseScreen':next==='track'?'trackScreen':next==='wash'?'washScreen':'';
    const theme=document.querySelector('meta[name="theme-color"]');
    if(theme)theme.content=(next==='wash'||next==='track')?'#123d60':'#183b59';
    if(next==='home')home();else if(next==='courses')courseMenu();else play();
  }
  document.addEventListener('pointerdown',()=>MotorAudio.unlock(),{passive:true});
  document.addEventListener('pointerup',()=>MotorAudio.unlock(),{passive:true});
  document.addEventListener('touchend',()=>MotorAudio.unlock(),{passive:true});
  document.addEventListener('click',()=>MotorAudio.unlock(),{passive:true});
  document.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)MotorAudio.stop()});
  go('home');
  if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
