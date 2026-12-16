/* Audio is unlocked by a touch/click. Wash vehicle samples are warmed on entry. */
const MotorAudio=(()=>{
  let ctx,master,enabled=true,engine,toolLoop,toolName='';
  const buffers={},loads={};
  let carQueue=[],lastCar=0;
  function unlock(){
    if(!enabled)return Promise.resolve(false);
    try{
      if(!ctx){
        const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return Promise.resolve(false);
        ctx=new AC();master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);
      }
      if(ctx.state!=='running')return ctx.resume().then(()=>{
        const ok=ctx.state==='running';if(ok)flushCar();return ok;
      }).catch(()=>false);
      flushCar();return Promise.resolve(true);
    }catch(_){return Promise.resolve(false)}
  }
  function sample(name){
    if(buffers[name])return Promise.resolve(buffers[name]);
    if(!loads[name])loads[name]=fetch('./sounds/'+name+'.wav').then(r=>{
      if(!r.ok)throw Error('Sound unavailable');return r.arrayBuffer();
    }).then(b=>ctx.decodeAudioData(b)).then(b=>buffers[name]=b).catch(()=>{delete loads[name];return null});
    return loads[name];
  }
  function voice(buffer,volume,loop=false,rate=1){
    if(!ctx||!buffer||!enabled)return null;
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=buffer;source.loop=loop;source.playbackRate.value=rate;
    gain.gain.value=volume;source.connect(gain);gain.connect(master);source.start();
    if(!loop)source.onended=()=>{source.disconnect();gain.disconnect()};
    return {source,gain};
  }
  function stopLoop(v){if(v){try{v.source.stop()}catch(_){}v.source.disconnect();v.gain.disconnect()}}
  const washNames=['engine','exhaust','horn','steam','water','brush','sponge','foam'];
  function warmWash(){
    unlock().then(ok=>{if(ok)for(const name of washNames)sample('wash-'+name)});
  }
  function flushCar(){
    if(!ctx||ctx.state!=='running'||!enabled)return;
    const queued=carQueue;carQueue=[];
    for(const q of queued)if(Date.now()-q.time<1800){
      sample('wash-'+q.name).then(b=>{if(b&&enabled&&ctx.state==='running')voice(b,.48)});
    }
  }
  function playCar(name){
    if(!enabled||!['engine','exhaust','horn'].includes(name))return;
    const now=Date.now();if(now-lastCar<140)return;lastCar=now;
    carQueue.push({name,time:now});
    // A suspended iPad audio context may resume on the following touchend.
    unlock().then(ok=>{if(ok)flushCar()});
  }
  function play(kind='tap'){
    if(!enabled)return;
    const map={tap:'sticker',splash:'water',clean:'finish',roll:'jump',siren:'horn'},name=map[kind]||kind;
    unlock().then(ok=>{
      if(!ok||!enabled)return;
      const file=washNames.includes(name)?'wash-'+name:name;
      sample(file).then(b=>{if(b&&enabled)voice(b,.40)});
    });
  }
  function set(v){enabled=v;if(master)master.gain.setTargetAtTime(v?.5:0,ctx.currentTime,.04);if(v)unlock();else stop()}
  function layers(speed=0,tool=''){
    if(!ctx||!enabled||ctx.state!=='running')return;
    if(speed>0&&!engine&&buffers.engine)engine=voice(buffers.engine,.13,true);
    if(speed>0&&!buffers.engine&&!loads.engine)sample('engine').then(()=>{});
    if(engine){engine.gain.gain.setTargetAtTime(speed>0?.13:0,ctx.currentTime,.08);engine.source.playbackRate.setTargetAtTime(.85+Math.min(speed,12)*.055,ctx.currentTime,.12)}
    const name=['water','brush','foam','sponge'].includes(tool)?tool:'';
    if(name!==toolName){stopLoop(toolLoop);toolLoop=null;toolName=name;if(name)sample('wash-'+name).then(()=>{})}
    if(name&&!toolLoop&&buffers['wash-'+name])toolLoop=voice(buffers['wash-'+name],.24,true);
  }
  function driveEffect(kind){
    unlock().then(ok=>{if(!ok)return;
      const t=ctx.currentTime,d=.65,g=ctx.createGain();g.connect(master);
      g.gain.setValueAtTime(.23,t);g.gain.exponentialRampToValueAtTime(.001,t+d);
      if(kind==='rev'){
        const o=ctx.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(65,t);o.frequency.exponentialRampToValueAtTime(210,t+.35);o.frequency.exponentialRampToValueAtTime(100,t+d);o.connect(g);o.start(t);o.stop(t+d);
      }else{
        const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*d),ctx.sampleRate),a=b.getChannelData(0);
        for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*.7;
        const o=ctx.createBufferSource(),f=ctx.createBiquadFilter();o.buffer=b;f.type='bandpass';f.Q.value=2;f.frequency.setValueAtTime(2400,t);f.frequency.exponentialRampToValueAtTime(550,t+d);o.connect(f);f.connect(g);o.start(t);
      }
    });
  }
  function stop(){carQueue=[];stopLoop(engine);stopLoop(toolLoop);engine=null;toolLoop=null;toolName=''}
  return {unlock,set,layers,play,driveEffect,playCar,stop,warmWash,isEnabled:()=>enabled};
})();
