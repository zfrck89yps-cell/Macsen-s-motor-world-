/* Bump VERSION whenever any deployed file changes. */
const VERSION='motor-world-v3.2.0';
const ASSETS=['wash','landscape','soil','preview-wash','preview-track','mud-0','mud-1','mud-2','prop-crate','prop-barrel',
  ...Array.from({length:4},(_,i)=>'body-'+i),
  ...Array.from({length:8},(_,i)=>'wheel-'+Math.floor(i/2)+'-'+i%2),
  ...['sponge','brush','foam','water','dryer','cloth','paint','mud'].map(n=>'icon-'+n)];
const FILES=['./','./index.html','./style.css','./art.js','./audio.js','./sprites.js','./motor.js','./game.js','./vendor/phaser.min.js',
  './manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png',...ASSETS.map(n=>'./assets/'+n+'.webp')];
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
