// Locally synthesised Web Audio layers. No network or recorded audio required.
const MotorAudio = (() => {
  let ctx, master, engine, engineGain, noise, noiseGain, filter, enabled=true;
  function unlock(){
    if(!enabled)return;
    try{
      if(!ctx){
        const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
        ctx=new AC();master=ctx.createGain();master.gain.value=.45;master.connect(ctx.destination);
        engine=ctx.createOscillator();engine.type='triangle';engine.frequency.value=55;
        engineGain=ctx.createGain();engineGain.gain.value=0;engine.connect(engineGain);engineGain.connect(master);engine.start();
        const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),d=b.getChannelData(0);
        for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*.6;
        noise=ctx.createBufferSource();noise.buffer=b;noise.loop=true;
        filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=900;
        noiseGain=ctx.createGain();noiseGain.gain.value=0;
        noise.connect(filter);filter.connect(noiseGain);noiseGain.connect(master);noise.start();
      }
      if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    }catch(_){}
  }
  function set(enabledValue){enabled=enabledValue;if(master)master.gain.setTargetAtTime(enabled ? .45 : 0,ctx.currentTime,.04);if(enabled)unlock()}
  function layers(speed=0,tool=''){
    if(!ctx)return;
    const t=ctx.currentTime;
    engine.frequency.setTargetAtTime(48+Math.min(85,Math.abs(speed)*9),t,.12);
    engineGain.gain.setTargetAtTime(speed ? .055 : 0,t,.1);
    const active=['water','foam','dryer','brush','sponge'].includes(tool);
    filter.frequency.setTargetAtTime(tool==='dryer'?450:tool==='water'?2200:900,t,.08);
    noiseGain.gain.setTargetAtTime(active ? .055 : 0,t,.06);
  }
  function play(kind='tap'){
    if(!enabled)return;unlock();if(!ctx)return;
    const notes={tap:[560],jump:[280,460,650],crush:[140,85],siren:[620,830,620],clean:[523,659,784,1047],splash:[420,620],roll:[330,520,740]}[kind]||[560];
    notes.forEach((hz,i)=>{
      const t=ctx.currentTime+i*.075,o=ctx.createOscillator(),g=ctx.createGain();
      o.type=kind==='crush'?'sawtooth':'triangle';o.frequency.setValueAtTime(hz,t);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(kind==='crush' ? .065 : .085,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.14);
      o.connect(g);g.connect(master);o.start(t);o.stop(t+.15);
    });
  }
  return {unlock,set,layers,play,isEnabled:()=>enabled,stop:()=>layers()};
})();
