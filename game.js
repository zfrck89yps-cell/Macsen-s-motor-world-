/* Menus and parent controls. Play is handled by the Phaser scenes in motor.js. */
(() => {
  const app=document.getElementById('app');
  const names=['Car','Pickup','Rescue','Monster'];
  const colors=['Red','Blue','Yellow','Green','Purple','Pink'];
  const tools=[['sponge','Sponge'],['brush','Brush'],['foam','Foam'],['water','Water'],['dryer','Dryer'],['cloth','Polish'],['paint','Paint'],['mud','Mud']];
  const version='2.0.0';
  let page='home',wash={type:0,color:0,tool:'sponge',size:1},track={type:3,color:1};
  try{MotorAudio.set(localStorage.getItem('motor-sound')!=='off')}catch(_){}
  const id=n=>document.getElementById(n);
  const icon=(n)=>Art.icon(n);
  function soundButton(){return '<button class="round" id="soundBtn" aria-label="'+(MotorAudio.isEnabled()?'Mute sound':'Enable sound')+'">'+icon(MotorAudio.isEnabled()?'sound':'mute')+'</button>'}
  function header(){
    if(page==='home')return '<header class="top"><div class="brand">'+Art.badge()+'<span>Macsen’s Motor World</span></div><div class="headerActions"><button class="round" id="settingsBtn" aria-label="Grown-up settings"><span class="gear">⚙</span></button>'+soundButton()+'</div></header>';
    return '<header class="top"><button class="round" id="homeBtn" aria-label="Home">'+icon('home')+'</button><div class="brand"><span>'+(page==='wash'?'Car Wash':'Monster Track')+'</span></div>'+soundButton()+'</header>';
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
    app.innerHTML=header()+'<section class="home"><h1>Choose a game</h1><div class="cards">'+
      '<button class="tile" id="washTile"><span class="art">'+Art.washScene().replace('xMidYMid meet','xMidYMid slice').replace('<g id="car" transform="translate(156 181) scale(1.09)"></g>','<g transform="translate(156 181) scale(1.09)">'+Art.vehicle(3,Art.colors[0],'tilewash').replace('<svg ','<svg width="630" height="265" ')+'</g>')+'</span><strong>Car Wash</strong></button>'+
      '<button class="tile" id="trackTile"><span class="art">'+Art.trackScene().replace('xMidYMid meet','xMidYMid slice').replace('<g id="truck"></g>','<g transform="translate(180 188) scale(.93)">'+Art.vehicle(3,Art.colors[1],'tiletrack').replace('<svg ','<svg width="630" height="265" ')+'</g>')+'</span><strong>Monster Track</strong></button></div><div class="parentUpdate">Version '+version+'</div></section>';
    bindHeader();id('washTile').onclick=()=>{MotorAudio.play();go('wash')};id('trackTile').onclick=()=>{MotorAudio.play();go('track')};
  }
  function settings(){
    const overlay=document.createElement('div');overlay.className='overlay';
    overlay.innerHTML='<div class="dialog settings" role="dialog" aria-label="Grown-up settings"><p>Grown-up settings</p><button class="smallAction" id="updateBtn">Check for updates</button><small id="version">Version '+version+'</small><button class="smallAction" id="closeSettings">Close</button></div>';
    app.appendChild(overlay);id('closeSettings').onclick=()=>overlay.remove();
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
  function options(state){
    const el=id('options');if(!el)return;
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
  function play(){
    const state=page==='wash'?wash:track;
    const dock=page==='wash'?tools.map(([key,label])=>'<button class="tool" data-tool="'+key+'" aria-pressed="'+(state.tool===key)+'">'+icon(key)+'<span>'+label+'</span></button>').join(''):
      '<button class="tool" id="jumpBtn">'+icon('jump')+'<span>Jump</span></button><button class="tool" id="rollBtn">'+icon('roll')+'<span>Roll</span></button>';
    app.innerHTML=header()+'<section class="play"><div class="scene" id="scene"><div class="sceneHint" id="hint">'+(page==='wash'?'Tap or rub the vehicle':'Tap, hold or swipe')+'</div></div><div class="options" id="options"></div><div class="dock">'+dock+
      '<button class="tool" id="againBtn">'+icon('replay')+'<span>Again</span></button></div></section>';
    bindHeader();options(state);
    const notify=s=>{if(id('hint'))id('hint').textContent=s};
    Motor.mount(page,id('scene'),state,notify);
    if(page==='wash'){
      app.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{
        state.tool=b.dataset.tool;app.querySelectorAll('[data-tool]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
        notify({sponge:'Rub the mud',brush:'Brush the mud',foam:'Add foam',water:'Spray water',dryer:'Blow away bubbles',cloth:'Polish',paint:'Choose a colour',mud:'Add mud'}[state.tool]);
        MotorAudio.play();options(state);
      });
      id('againBtn').onclick=()=>{Motor.call('reset');MotorAudio.play()};
    }else{
      id('jumpBtn').onclick=()=>Motor.call('jump');id('rollBtn').onclick=()=>Motor.call('roll');
      id('againBtn').onclick=()=>go('track');
    }
  }
  function go(next){
    Motor.destroy();page=next;
    if(next==='home')home();else play();
  }
  document.addEventListener('pointerdown',()=>MotorAudio.unlock(),{passive:true});
  document.addEventListener('contextmenu',e=>e.preventDefault());
  document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)MotorAudio.stop()});
  go('home');
  if('serviceWorker' in navigator&&location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
})();
