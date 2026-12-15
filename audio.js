/* Original sampled sounds, loaded locally after the first user gesture. */
const MotorAudio=(()=>{
  let ctx,master,enabled=true,loading=false,engine,toolLoop,toolName='';
  const buffers={},names=['engine','exhaust','horn','water','brush','foam','sponge','wheel','sticker','jump','land','finish','crush','steam'];
  function stopLoop(v){if(v){try{v.source.stop()}catch(_){}v.source.disconnect();v.gain.disconnect()}}
  function voice(name,volume=1,loop=false,rate=1){
    if(!ctx||!buffers[name]||!enabled)return null;
    const source=ctx.createBufferSource(),gain=ctx.createGain();
    source.buffer=buffers[name];source.loop=loop;source.playbackRate.value=rate;gain.gain.value=volume;
    source.connect(gain);gain.connect(master);source.start();
    if(!loop)source.onended=()=>{source.disconnect();gain.disconnect()};
    return {source,gain};
  }
  function unlock(){
    if(!enabled)return;
    try{
      if(!ctx){
        const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
        ctx=new AC();master=ctx.createGain();master.gain.value=.55;master.connect(ctx.destination);
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
      if(!loading){
        loading=true;
        Promise.all(names.map(async n=>{
          try{const r=await fetch('./sounds/'+n+'.wav');if(!r.ok)return;buffers[n]=await ctx.decodeAudioData(await r.arrayBuffer())}catch(_){}
        })).catch(()=>{});
      }
    }catch(_){}
  }
  function set(v){enabled=v;if(master)master.gain.setTargetAtTime(v?.55:0,ctx.currentTime,.04);if(v)unlock();else stop()}
  function layers(speed=0,tool=''){
    if(!ctx||!enabled)return;
    if(speed>0&&!engine)engine=voice('engine',.15,true);
    if(engine){
      engine.gain.gain.setTargetAtTime(speed>0?.15:0,ctx.currentTime,.08);
      engine.source.playbackRate.setTargetAtTime(.85+Math.min(speed,12)*.055,ctx.currentTime,.12);
    }
    const name=['water','brush','foam','sponge'].includes(tool)?tool:'';
    if(name!==toolName){stopLoop(toolLoop);toolLoop=null;toolName=name;if(name)toolLoop=voice(name,.24,true)}
    if(name&&!toolLoop)toolLoop=voice(name,.24,true);
  }
  function play(kind='tap'){
    if(!enabled)return;unlock();
    const map={tap:'sticker',splash:'water',clean:'finish',roll:'jump',siren:'horn'};
    const name=map[kind]||kind;
    if(voice(name,name==='horn'?.36:name==='engine'?.18:.35))return;
    if(!ctx)return;
    // Short fallback while the samples are loading.
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
    o.type='sine';o.frequency.value=kind==='jump'?420:560;g.gain.setValueAtTime(.001,t);
    g.gain.exponentialRampToValueAtTime(.035,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.12);
    o.connect(g);g.connect(master);o.start(t);o.stop(t+.13);o.onended=()=>{o.disconnect();g.disconnect()};
  }
  function stop(){stopLoop(engine);stopLoop(toolLoop);engine=null;toolLoop=null;toolName=''}
  return {unlock,set,layers,play,stop,isEnabled:()=>enabled};
})();
