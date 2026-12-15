/* Audio is unlocked by a touch/click. Vehicle sounds are synthesized locally
   so they work on the first tap without waiting for any downloads. */
const MotorAudio=(()=>{
  let ctx,master,enabled=true,engine,toolLoop,toolName='',noiseBuffer;
  const buffers={},loads={};
  function unlock(){
    if(!enabled)return Promise.resolve(false);
    try{
      if(!ctx){
        const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return Promise.resolve(false);
        ctx=new AC();master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);
      }
      if(ctx.state!=='running')return ctx.resume().then(()=>ctx.state==='running').catch(()=>false);
      return Promise.resolve(true);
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
  function tone(freq,end,duration,volume,type='sine'){
    const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
    g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(volume,t+.018);
    g.gain.exponentialRampToValueAtTime(.001,t+duration);
    o.connect(g);g.connect(master);o.start(t);o.stop(t+duration+.01);o.onended=()=>{o.disconnect();g.disconnect()};
  }
  function noise(duration,volume,cutoff){
    if(!noiseBuffer){
      noiseBuffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
      const a=noiseBuffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
    }
    const t=ctx.currentTime,src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();
    src.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.value=cutoff;
    g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(volume,t+.025);
    g.gain.exponentialRampToValueAtTime(.001,t+duration);
    src.connect(filter);filter.connect(g);g.connect(master);src.start(t);src.stop(t+duration);
    src.onended=()=>{src.disconnect();filter.disconnect();g.disconnect()};
  }
  function synth(name){
    if(name==='horn'){tone(440,440,.38,.16,'triangle');tone(554,554,.38,.12,'triangle')}
    else if(name==='engine'){tone(65,125,.65,.19,'sawtooth');tone(130,245,.6,.08,'triangle');noise(.5,.09,450)}
    else if(name==='exhaust'){noise(.48,.24,650);tone(115,48,.42,.14,'triangle')}
  }
  function play(kind='tap'){
    if(!enabled)return;
    const map={tap:'sticker',splash:'water',clean:'finish',roll:'jump',siren:'horn'},name=map[kind]||kind;
    unlock().then(ok=>{
      if(!ok||!enabled)return;
      if(['horn','engine','exhaust'].includes(name)){synth(name);return}
      sample(name).then(b=>{if(b&&enabled)voice(b,.32)});
    });
  }
  function set(v){enabled=v;if(master)master.gain.setTargetAtTime(v?.5:0,ctx.currentTime,.04);if(v)unlock();else stop()}
  function layers(speed=0,tool=''){
    if(!ctx||!enabled||ctx.state!=='running')return;
    if(speed>0&&!engine&&buffers.engine)engine=voice(buffers.engine,.13,true);
    if(speed>0&&!buffers.engine&&!loads.engine)sample('engine').then(()=>{});
    if(engine){engine.gain.gain.setTargetAtTime(speed>0?.13:0,ctx.currentTime,.08);engine.source.playbackRate.setTargetAtTime(.85+Math.min(speed,12)*.055,ctx.currentTime,.12)}
    const name=['water','brush','foam','sponge'].includes(tool)?tool:'';
    if(name!==toolName){stopLoop(toolLoop);toolLoop=null;toolName=name;if(name)sample(name).then(()=>{})}
    if(name&&!toolLoop&&buffers[name])toolLoop=voice(buffers[name],.20,true);
  }
  function stop(){stopLoop(engine);stopLoop(toolLoop);engine=null;toolLoop=null;toolName=''}
  return {unlock,set,layers,play,stop,isEnabled:()=>enabled};
})();
