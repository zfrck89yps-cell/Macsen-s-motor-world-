/* Menus and parent controls. Play is handled by the Phaser scenes in motor.js. */
(() => {
  const app=document.getElementById('app');
  const names=['Car','Pickup','Rescue','Monster',...GarageVehicles.names];
  const colors=['Red','Blue','Yellow','Green','Purple','Pink'];
  const tools=[['sponge','Sponge'],['brush','Brush'],['foam','Foam'],['water','Water'],['sticker','Stickers'],['wheels','Wheels'],['paint','Paint'],['mud','Mud']];
  const version='11.0.20';
  let page='home',wash={type:0,color:0,tool:'sponge',size:1},track={type:3,color:0,course:0};
  try{MotorAudio.set(localStorage.getItem('motor-sound')!=='off')}catch(_){}
  const id=n=>document.getElementById(n);
  const icon=(n)=>navigationIcon(n)||extraIcon(n)||(['sponge','brush','foam','water','dryer','cloth','paint','mud'].includes(n)
    ? '<img class="toolArt" alt="" src="./assets/icon-'+n+'.webp">' : Art.icon(n));
  function navigationIcon(n){
    if(!['home','sound','mute'].includes(n))return '';
    const id='nav-'+n;
    const defs='<defs><linearGradient id="'+id+'-a" x2="0" y2="1"><stop stop-color="#f5fdff"/><stop offset=".45" stop-color="#9ce6ff"/><stop offset="1" stop-color="#339bd5"/></linearGradient><linearGradient id="'+id+'-b" x2="0" y2="1"><stop stop-color="#fff59a"/><stop offset="1" stop-color="#ff9b21"/></linearGradient></defs>';
    let art=n==='home'?'<path d="M9 29 32 9 55 29 51 34 32 18 13 34Z" fill="url(#'+id+'-b)" stroke="#9b5018" stroke-width="2.5" stroke-linejoin="round"/><path d="M16 32 32 20 48 32V53H37V39H27V53H16Z" fill="url(#'+id+'-a)" stroke="#174c70" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 35v13" stroke="#fff" stroke-width="3" stroke-linecap="round"/>':
      '<path d="M9 25h12l14-12v38L21 39H9Z" fill="url(#'+id+'-a)" stroke="#174c70" stroke-width="3" stroke-linejoin="round"/><path d="M15 28h7" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'+
      (n==='sound'?'<path d="M42 23q10 9 0 18m6-25q18 16 0 32" fill="none" stroke="#f9a51e" stroke-width="4" stroke-linecap="round"/>':'<path d="m42 25 14 14m0-14L42 39" stroke="#e95146" stroke-width="4" stroke-linecap="round"/>');
    return '<svg viewBox="0 0 64 64" aria-hidden="true">'+defs+art+'</svg>';
  }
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
      '<div class="menuLogo"><img src="./assets/motor-world-logo-v12.svg" alt="Macsen’s Motor World"></div>'+
      '<div class="cards">'+
      '<button class="tile washTile" id="washTile" aria-label="Car Wash"><span class="art"><img alt="" src="./assets/menu-wash-v10.webp"></span>'+gameBadge('wash')+'</button>'+
      '<button class="tile trackTile" id="trackTile" aria-label="Monster Track"><span class="art"><img alt="" src="./assets/menu-track-v10.webp"></span>'+gameBadge('track')+'</button></div></section>';
    bindHeader();id('washTile').onclick=()=>{MotorAudio.play();go('garage')};id('trackTile').onclick=()=>{MotorAudio.play();go('courses')};
  }
  function garageMenu(){
    app.innerHTML=floatingControls()+'<section class="garageMenu" aria-label="Garage"><div class="garageCards">'+names.map((n,i)=>'<button class="garageCard" data-vehicle="'+i+'" aria-label="'+n+'"><img src="'+GarageVehicles.preview(i)+'" alt=""><span>'+n+'</span></button>').join('')+'</div></section>';
    bindHeader();app.querySelectorAll('[data-vehicle]').forEach(b=>b.onclick=()=>{wash.type=+b.dataset.vehicle;wash.pattern='solid';wash.wheelStyles=[0,0];wash.wheelStyle=0;if(!SpriteMeta[wash.type].wheels.length&&wash.tool==='wheels')wash.tool='sponge';MotorAudio.play();go('wash')});
  }
  function garageIcon(){return '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="garageRoof" x2="0" y2="1"><stop stop-color="#fff68e"/><stop offset="1" stop-color="#f39327"/></linearGradient><linearGradient id="garageCar" x2="0" y2="1"><stop stop-color="#ff9b76"/><stop offset="1" stop-color="#d83234"/></linearGradient></defs><path d="M10 28 32 10 54 28V55H10Z" fill="#397ca3" stroke="#174765" stroke-width="2.5"/><path d="M5 28 32 5 59 28 55 34 32 15 9 34Z" fill="url(#garageRoof)" stroke="#99591f" stroke-width="2.5" stroke-linejoin="round"/><rect x="17" y="29" width="30" height="25" rx="3" fill="#183e59"/><path d="M19 33h26m-26 5h26" stroke="#81c9e5" stroke-width="2"/><path d="m20 46 5-7h14l5 7v7H20Z" fill="url(#garageCar)" stroke="#862b32" stroke-width="2"/><path d="m26 40-3 5h18l-3-5Z" fill="#b2edff"/><path d="M23 49h5m8 0h5" stroke="#fff2a3" stroke-width="2.5" stroke-linecap="round"/></svg>'}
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
  // Preview the same livery on a real car thumbnail that the wash renderer uses.
  let liveryImages;
  function previewLiveries(el,color){
    if(!liveryImages)liveryImages=Promise.all(['garage-v17-0','panel-v8-0'].map(n=>new Promise((resolve,reject)=>{
      const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src='./assets/'+n+'.webp';
    })));
    liveryImages.then(([car,mask])=>{
      if(!el.isConnected)return;
      for(const canvas of el.querySelectorAll('[data-livery-preview]')){
        const c=canvas.getContext('2d'),w=189,h=120;
        c.clearRect(0,0,w,h);c.drawImage(car,0,0,w,h);
        const layer=document.createElement('canvas');layer.width=w;layer.height=h;
        const lc=layer.getContext('2d');lc.drawImage(mask,0,0,w,h);
        const data=lc.getImageData(0,0,w,h),d=data.data;
        let x0=w,y0=h,x1=0,y1=0;
        for(let i=0;i<d.length;i+=4)if(d[i+3]>10){
          const x=i/4%w,y=Math.floor(i/4/w);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
          const v=Math.max(d[i],d[i+1],d[i+2])/255;
          const n=parseInt(color.slice(1),16),rgb=[n>>16,(n>>8)&255,n&255];
          for(let j=0;j<3;j++)d[i+j]=Math.min(255,rgb[j]*v*1.25+v*18);
        }
        lc.putImageData(data,0,0);
        const ink=document.createElement('canvas');ink.width=w;ink.height=h;
        const ic=ink.getContext('2d');WashArt.drawLivery(ic,canvas.dataset.liveryPreview,[x0,y0,x1-x0,y1-y0],color);
        ic.globalCompositeOperation='destination-in';ic.drawImage(layer,0,0);
        c.drawImage(layer,0,0);c.drawImage(ink,0,0);
      }
    }).catch(()=>{});
  }
  function options(state){
    const el=id('options');if(!el||page==='track')return;
    el.className='options';
    if(page==='wash'&&['sticker','wheels'].includes(state.tool)){
      const stickers=WashArt.decals,styles=['Factory','Split spoke','Off road','Mesh','Deep dish','Beadlock'];
      el.classList.add('washChoices');
      el.innerHTML=state.tool==='sticker'?stickers.map(([n,label],i)=>'<button class="effectChoice" data-sticker="'+n+'" aria-label="'+label+'" aria-pressed="'+((state.sticker||'sprint')===n)+'"><img class="effectArt" src="./assets/livery-decal-'+n+'.webp" alt=""><span>'+label+'</span></button>').join(''):
        styles.map((n,i)=>'<button class="effectChoice" data-wheel="'+i+'" aria-pressed="'+((state.wheelStyle||0)===i)+'"><img class="effectArt" src="'+GarageVehicles.wheelPreview(state.type,i)+'" alt=""><span>'+n+'</span></button>').join('');
      el.querySelectorAll('[data-sticker]').forEach(b=>b.onclick=()=>{state.sticker=b.dataset.sticker;MotorAudio.play('sticker');options(state)});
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
        el.insertAdjacentHTML('beforeend',WashArt.patterns.map(([n,label])=>'<button class="effectChoice patternChoice" data-pattern="'+n+'" aria-label="'+label+' pattern" aria-pressed="'+(state.pattern===n)+'">'+ '<canvas width="189" height="120" data-livery-preview="'+n+'" aria-hidden="true"></canvas><span>'+label+'</span></button>').join(''));
        previewLiveries(el,Art.colors[state.color]);
        el.querySelectorAll('[data-pattern]').forEach(b=>b.onclick=()=>{state.pattern=b.dataset.pattern;Motor.call('setColor');Motor.call('applyWrap');MotorAudio.play();options(state)});
      }
      el.querySelectorAll('[data-color]').forEach(b=>b.onclick=()=>{const same=state.color===+b.dataset.color;state.color=+b.dataset.color;
        if(page==='wash'&&same)state.pattern='solid';
        Motor.call('setColor');if(page==='wash'&&((state.pattern&&state.pattern!=='solid')||same))Motor.call('applyWrap');
        MotorAudio.play();options(state)});
      if(page==='wash'){
        el.insertAdjacentHTML('beforeend',[0,1,2].map(i=>'<button class="chip sizeChip" data-size="'+i+'" aria-label="'+['Small tool','Medium tool','Large tool'][i]+'" aria-pressed="'+(state.size===i)+'"><i style="width:'+(9+i*6)+'px;height:'+(9+i*6)+'px"></i></button>').join(''));
        el.querySelectorAll('[data-size]').forEach(b=>b.onclick=()=>{state.size=+b.dataset.size;MotorAudio.play();options(state)});
      }
    }
  }
  function driveIcon(key){
    const shapes={
      accelerate:`
        <path d="M27 69 38 21q2-7 9-7h20q7 0 5 7L61 69q-2 7-9 7H32q-7 0-5-7Z" fill="#174b42" transform="translate(2 4)"/>
        <path d="M27 69 38 21q2-7 9-7h20q7 0 5 7L61 69q-2 7-9 7H32q-7 0-5-7Z" fill="url(#face)" stroke="#174b42" stroke-width="3"/>
        <path d="m43 26 20 0m-23 10h20m-23 10h20m-23 10h20m-23 10h20" stroke="#21794c" stroke-width="4" stroke-linecap="round"/>
        <path d="M9 30h20M5 42h19M11 54h12" stroke="#e2ffb3" stroke-width="5" stroke-linecap="round"/>`,
      brake:`
        <path d="M41 12h12v22H41Z" fill="#a6c6d5" stroke="#59353c" stroke-width="3"/>
        <path d="M20 34q27-11 54 0l-4 30q-23 15-46 0Z" fill="#79313e" transform="translate(0 5)"/>
        <path d="M20 34q27-11 54 0l-4 30q-23 15-46 0Z" fill="url(#face)" stroke="#75303d" stroke-width="3"/>
        <path d="m29 39 35 0m-34 9h33m-32 9h30" stroke="#993747" stroke-width="5" stroke-linecap="round"/>
        <path d="M27 33q20-7 39-1" fill="none" stroke="#ffd8cf" stroke-width="3" stroke-linecap="round"/>`,
      jump:`<path d="M22 15h52M22 77h52" stroke="#75451e" stroke-width="9" stroke-linecap="round"/><path d="M28 18 69 28 27 39 69 50 27 61 68 73" fill="none" stroke="#9c5a22" stroke-width="13" stroke-linejoin="round"/><path d="M28 18 69 28 27 39 69 50 27 61 68 73" fill="none" stroke="url(#face)" stroke-width="8" stroke-linejoin="round"/>`,
      roll:`
        <path d="M23 59a31 31 0 1 1 43 10" fill="none" stroke="#593783" stroke-width="15" stroke-linecap="round" transform="translate(0 4)"/>
        <path d="M23 59a31 31 0 1 1 43 10" fill="none" stroke="url(#face)" stroke-width="11" stroke-linecap="round"/>
        <path d="m54 59 23 5-16 19Z" fill="url(#face)" stroke="#593783" stroke-width="3" stroke-linejoin="round"/>
        <path d="M22 31q8-15 23-17" fill="none" stroke="#f6e0ff" stroke-width="3" stroke-linecap="round"/>`,
      boost:`
        <path d="M11 70q20-15 20-33l13 9q0-20 25-37-6 19 5 30 18 23-10 36Z" fill="#a34620" transform="translate(1 5)"/>
        <path d="M11 70q20-15 20-33l13 9q0-20 25-37-6 19 5 30 18 23-10 36Z" fill="url(#face)" stroke="#a34620" stroke-width="3" stroke-linejoin="round"/>
        <path d="M29 69q16-6 27-29 15 17 1 29Z" fill="#fff2a2"/>
        <path d="M7 50h12M5 60h10" stroke="#ffe49b" stroke-width="4" stroke-linecap="round"/>`,
      horn:`
        <path d="M12 34h22l28-18v53L34 51H12Z" fill="#895420" transform="translate(0 4)"/>
        <path d="M12 34h22l28-18v53L34 51H12Z" fill="url(#face)" stroke="#795322" stroke-width="3" stroke-linejoin="round"/>
        <path d="M18 34v17m17-17v17" stroke="#b17825" stroke-width="3"/>
        <ellipse cx="62" cy="42" rx="7" ry="26" fill="#a66b24" stroke="#795322" stroke-width="3"/>
        <ellipse cx="63" cy="42" rx="3" ry="17" fill="#70491f"/>
        <path d="M73 31q9 11 0 22m6-31q16 20 0 40" fill="none" stroke="#fff1a0" stroke-width="4" stroke-linecap="round"/>`
    };
    const colors={accelerate:['#edffad','#51cd79','#219553'],brake:['#ffd4ba','#f66a66','#ca3448'],jump:['#fff2a6','#ffb643','#e17c1d'],roll:['#f8dcff','#b77bff','#7940c3'],boost:['#fff59b','#ffab32','#f05a25'],horn:['#fff5b6','#f8cc50','#cb8725']}[key];
    return '<svg viewBox="0 0 96 92" aria-hidden="true"><defs><linearGradient id="face-'+key+'" x1="0" y1="0" x2=".35" y2="1"><stop stop-color="'+colors[0]+'"/><stop offset=".48" stop-color="'+colors[1]+'"/><stop offset="1" stop-color="'+colors[2]+'"/></linearGradient></defs>'+shapes[key].replaceAll('url(#face)','url(#face-'+key+')')+'</svg>';
  }
  function raceIcon(kind){
    return kind==='flag'?'<svg viewBox="0 0 64 64"><path d="M12 58V8" stroke="#183b59" stroke-width="5"/><path d="M15 9h40v32H15z" fill="white" stroke="#183b59" stroke-width="2"/>'+Array.from({length:12},(_,i)=>((i%4+Math.floor(i/4))%2?'<rect x="'+(15+i%4*10)+'" y="'+(9+Math.floor(i/4)*10.67)+'" width="10" height="10.67" fill="#183b59"/>':'')).join('')+'</svg>':'<svg viewBox="0 0 64 64"><rect x="8" y="10" width="48" height="44" rx="19" fill="none" stroke="#183b59" stroke-width="14"/><rect x="8" y="10" width="48" height="44" rx="19" fill="none" stroke="white" stroke-width="2" stroke-dasharray="5 4"/></svg>';
  }
  function driveRail(){
    return '<aside class="driveRail" aria-label="Driving controls">'+
      [['accelerate','Go'],['brake','Brake'],['jump','Jump'],['roll','Roll'],['boost','Boost'],['horn','Horn']].map(([key,label])=>
        '<button class="driveButton drive-'+key+'" id="'+key+'Btn" aria-label="'+label+'">'+driveIcon(key)+'<span>'+label+'</span></button>').join('')+'</aside>';
  }
  function play(){
    const state=page==='wash'?wash:track,engine=page==='track'?CanvasTrack:Motor;
    const dock=page==='wash'?tools.filter(([key])=>key!=='wheels'||SpriteMeta[state.type].wheels.length).map(([key,label])=>'<button class="tool" data-tool="'+key+'" aria-pressed="'+(state.tool===key)+'">'+icon(key)+'<span>'+label+'</span></button>').join(''):'';
    if(page==='track'){
      app.innerHTML=header()+'<section class="play trackPlay">'+
        '<div class="scene" id="scene"><div class="raceStatus"><div class="raceBar"><i id="raceFill"></i></div><span id="raceScore">★ 0 / 0</span></div></div>'+
        '<div class="trackFooter">'+driveRail()+'<div class="trackActions"><button class="smallAction" id="coursesBtn">'+raceIcon('track')+'<span>Courses</span></button><button class="smallAction" id="againBtn" aria-label="Race again">'+raceIcon('flag')+'<span>Again</span></button></div></div></section>';
    }else{
      app.innerHTML=header()+'<section class="play washPlay"><div class="scene" id="scene"><div class="sceneHint" id="hint">Tap or rub the vehicle</div><button id="garageBtn" aria-label="Garage">'+garageIcon()+'</button></div><div class="options" id="options"></div><div class="dock">'+dock+
        '<button class="tool" id="againBtn">'+icon('replay')+'<span>Again</span></button></div></section>';
    }
    bindHeader();options(state);if(id('garageBtn'))id('garageBtn').onclick=()=>go('garage');
    const notify=s=>{
      if(id('hint'))id('hint').textContent=s;
      if(page==='track'&&s==='Finished!'&&!id('finishCard')){
        const card=document.createElement('div');card.id='finishCard';card.className='finishCard';
        card.innerHTML='<div class="fireworks" aria-hidden="true">'+Array.from({length:12},(_,i)=>'<i style="--x:'+((i*37)%96)+'%;--y:'+((i*23)%75)+'%;--delay:'+(-i*.19)+'s;--hue:'+(i*47)+'"></i>').join('')+'</div><div class="bigTrophy" aria-label="Trophy">🏆</div><div class="finishActions"><button id="raceAgain">'+raceIcon('flag')+'<span>Again</span></button><button id="nextCourse">'+raceIcon('track')+'<span>Courses</span></button></div>';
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
      await script('./motor.js?v=11.0.20');
    })().catch(e=>{enginePromise=null;throw e});
    return enginePromise;
  }
  async function go(next){
    if(navigating)return;
    if(next==='home')window.dispatchEvent(new Event('motor-home'));
    if(next==='wash'){
      navigating=true;
      const loading=document.createElement('div');loading.className='sceneLoading';loading.textContent='Loading game…';app.appendChild(loading);
      try{await ensureEngine()}catch(_){loading.textContent='Could not load game. Check your connection and try again.';setTimeout(()=>loading.remove(),3000);navigating=false;return}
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


