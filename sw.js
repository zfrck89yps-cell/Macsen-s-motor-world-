/* Bump VERSION whenever any deployed file changes. */
const VERSION='motor-world-v5.0.0';
const ASSETS=['wash-open','course-jungle','course-city','course-space',
  ...Array.from({length:6},(_,i)=>'racer-'+i),...Array.from({length:6},(_,i)=>['racewheel-'+i+'-0','racewheel-'+i+'-1']).flat(),...Array.from({length:6},(_,i)=>'preview-course-'+i),
  ...['flag','number','flame','stripe','wing','rally'].map(n=>'decal-'+n),
  ...Array.from({length:4},(_,t)=>Array.from({length:5},(_,k)=>'tread-'+t+'-'+(k+1))).flat(),'course-desert','course-snow','wash-brush-left','wash-brush-right',...Array.from({length:4},(_,i)=>'coat-'+i),...Array.from({length:4},(_,i)=>'panels-'+i),...['star','bolt','heart','smile','dino'].map(n=>'sticker-'+n),...Array.from({length:4},(_,t)=>Array.from({length:7},(_,k)=>'rim-'+t+'-'+(k+1))).flat(),'wash','landscape','soil','preview-wash','preview-track','mud-0','mud-1','mud-2','prop-crate','prop-barrel',
  ...Array.from({length:4},(_,i)=>'body-'+i),
  ...Array.from({length:8},(_,i)=>'wheel-'+Math.floor(i/2)+'-'+i%2),
  ...['sponge','brush','foam','water','dryer','cloth','paint','mud'].map(n=>'icon-'+n)];
const FILES=['./','./index.html','./style.css','./art.js','./audio.js','./sprites.js','./courses.js','./motor.js','./game.js','./vendor/phaser.min.js',
  './manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png',...ASSETS.map(n=>'./assets/'+n+'.webp'),...['engine','exhaust','horn','water','brush','foam','sponge','wheel','sticker','jump','land','finish','crush','steam'].map(n=>'./sounds/'+n+'.wav')];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(Promise.all([
  caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('motor-world-')&&k!==VERSION).map(k=>caches.delete(k)))),
  self.clients.claim()
])));
self.addEventListener('message',e=>{if(e.data==='ACTIVATE_UPDATE')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(VERSION).then(async c=>{
    const saved=await c.match(e.request,{ignoreSearch:true});if(saved)return saved;
    try{return await fetch(e.request)}catch(_){return e.request.mode==='navigate'?(await c.match('./index.html'))||Response.error():Response.error()}
  }));
});
