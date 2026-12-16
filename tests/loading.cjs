const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),scope='https://example.test/game/';
const stores=new Map(),handlers={};let requests=0;
const key=u=>new URL(typeof u==='string'?u:u.url,scope).href;
const caches={
  async keys(){return [...stores.keys()]},
  async open(name){
    if(!stores.has(name))stores.set(name,new Map());
    const data=stores.get(name);
    return {async match(u){return data.get(key(u))?.clone()},async put(u,r){data.set(key(u),r.clone())}};
  }
};
const self={registration:{scope},location:{origin:'https://example.test'},addEventListener:(n,f)=>handlers[n]=f};
const context=vm.createContext({self,caches,URL,Response,Map,fetch:async()=>{requests++;return new Response('network')}});
vm.runInContext(fs.readFileSync(path.join(root,'sw.js'),'utf8')+';globalThis.shell=SHELL;globalThis.files=FILES',context);
async function serve(url){
 let result;handlers.fetch({request:{url:key(url),method:'GET',mode:'cors'},respondWith:p=>result=p});
 return result;
}
(async()=>{
 assert.ok(context.shell.length<40,'Startup shell stays small');
 assert.ok(!context.shell.some(s=>s.includes('phaser')||s.includes('approved-decal')),'Game assets load on demand');
 assert.ok(context.files.includes('./assets/garage-atlas-v27.webp'),'Atlas works offline');
 const old=await caches.open('motor-world-v11.0.26');
 await old.put('./assets/wash-lift.webp',new Response('offline art'));
 await old.put('./game.js',new Response('old code'));
 assert.equal(await (await serve('./assets/wash-lift.webp')).text(),'offline art');
 assert.equal(requests,0,'Previously downloaded art is reused');
 assert.equal(await (await serve('./game.js')).text(),'network','Old code is never reused');
 const pair=await Promise.all([serve('./assets/new.webp'),serve('./assets/new.webp')]);
 assert.deepEqual(await Promise.all(pair.map(r=>r.text())),['network','network']);
 assert.equal(requests,2,'Concurrent requests share one network transfer');
 assert.ok(fs.statSync(path.join(root,'assets/garage-atlas-v27.webp')).size <
   Array.from({length:16},(_,i)=>fs.statSync(path.join(root,'assets/garage-v17-'+i+'.webp')).size).reduce((a,b)=>a+b,0)*.4);
 console.log('Loading, offline reuse, request deduplication and atlas size passed');
})().catch(e=>{console.error(e);process.exitCode=1});
