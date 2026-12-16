/* Bump VERSION whenever a deployed file changes. */
const VERSION='motor-world-v11.0.26';
const SHELL=['./','./index.html','./style.css','./art.js','./audio.js','./garage-meta-v17.js','./wash-art.js','./garage.js','./sprites.js','./courses.js','./track-art.js','./track-canvas.js?v=11.0.26','./game.js','./updates.js','./update.html',
  './assets/motor-world-logo-v12.svg','./assets/menu-backdrop.svg','./assets/racing-celebration-v25.svg','./assets/gold-trophy-v25.svg','./assets/menu-wash-v10.webp','./assets/menu-track-v10.webp','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png',
  ...['button-sponge','button-brush','button-foam','button-mud','button-paint','button-water','button-stickers','button-wheels','button-again','button-accelerate','button-brake','button-jump','button-roll','button-boost','button-horn','button-courses','button-race-again','nav-mute','nav-sound','nav-home','nav-settings','nav-garage','preview-wash','preview-track',...Array.from({length:6},(_,i)=>'preview-course-'+i)].map(n=>'./assets/'+n+'.webp')];
const WASH=['wash-lift','brush-spin-0','brush-spin-1',
  ...['number','flame','bolt','wing','flag','turbo','trail','helmet','stars','shark','shield','eagle'].map(n=>'approved-decal-'+n),
  ...['sponge','brush','foam','water','paint','mud'].map(n=>'icon-'+n),
  ...Array.from({length:4},(_,t)=>['wash-body-'+t,'panel-v8-'+t,'coat-'+t,'wheel-'+t+'-0','wheel-'+t+'-1',
    ...Array.from({length:5},(_,k)=>'rim-detail-'+t+'-'+(k+1))]).flat()];
const GARAGE=['mud-grain-v16',...Array.from({length:4},(_,i)=>'garage-v17-'+i),...Array.from({length:12},(_,i)=>['wash-body-'+(i+4),'panel-v8-'+(i+4),'garage-v17-'+(i+4)]).flat()];
const TRACK=['landscape','course-desert','course-snow','course-jungle','course-city','course-space','sticker-star',
  ...Array.from({length:6},(_,i)=>['track-road-'+i,'track-earth-'+i,'racer-'+i,'racewheel-'+i+'-0','racewheel-'+i+'-1']).flat()];
const FILES=[...SHELL,'./motor.js?v=11.0.26','./vendor/phaser.min.js',...[...WASH,...GARAGE,...TRACK].map(n=>'./assets/'+n+'.webp'),
  ...['wash-engine','wash-exhaust','wash-horn','wash-steam','wash-water','wash-brush','wash-sponge','wash-foam','engine','exhaust','horn','water','brush','foam','sponge','wheel','sticker','jump','land','finish','crush','steam'].map(n=>'./sounds/'+n+'.wav')];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(VERSION);
  try{
    await cache.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})));
    await self.skipWaiting();
  }catch(error){
    await caches.delete(VERSION);
    throw error;
  }
})()));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('motor-world-')&&k!==VERSION).map(k=>caches.delete(k)))),
  self.clients.claim()
])));
self.addEventListener('message',e=>{
  if(e.data==='ACTIVATE_UPDATE'){self.skipWaiting();return}
  if(e.data==='CACHE_ALL'&&e.ports[0])e.waitUntil((async()=>{
    const c=await caches.open(VERSION),port=e.ports[0];let count=0,failed=0,next=0;
    async function worker(){
      while(next<FILES.length){
        const url=FILES[next++];
        try{if(!await c.match(url)){const r=await fetch(url,{cache:'reload'});if(!r.ok)throw Error();await c.put(url,r)}}catch(_){failed++}
        port.postMessage({count:++count,total:FILES.length});
      }
    }
    await Promise.all([worker(),worker(),worker()]);port.postMessage({done:true,failed});
  })());
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(VERSION).then(async c=>{
    const saved=await c.match(e.request);if(saved)return saved;
    try{const r=await fetch(e.request);if(r.ok){try{await c.put(e.request,r.clone())}catch(_){}}return r}
    catch(_){return e.request.mode==='navigate'?(await c.match('./index.html'))||Response.error():Response.error()}
  }));
});


