/* Keep update checks independent of the game and its cached menus. */
const MotorUpdates=(()=>{
  let registration, pending, requested=false, reloading=false, lastCheck=0;
  const supported='serviceWorker' in navigator&&location.protocol!=='file:';
  const reload=()=>{
    if(reloading)return;
    reloading=true;location.reload();
  };
  function observe(reg){
    const watch=worker=>{
      if(!worker)return;
      const changed=()=>{
        if(worker.state==='installed'&&navigator.serviceWorker.controller){
          if(reg.waiting)reg.waiting.postMessage('ACTIVATE_UPDATE');
        }
      };
      worker.addEventListener('statechange',changed);changed();
    };
    reg.addEventListener('updatefound',()=>watch(reg.installing));
    if(reg.installing)watch(reg.installing);
    if(reg.waiting)reg.waiting.postMessage('ACTIVATE_UPDATE');
  }
  async function register(){
    if(!supported)throw Error('Updates unavailable');
    if(!pending)pending=navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
      .then(reg=>{registration=reg;observe(reg);return reg})
      .catch(error=>{pending=null;throw error});
    return pending;
  }
  const bounded=p=>new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Timed out')),20000);p.then(v=>{clearTimeout(t);resolve(v)},e=>{clearTimeout(t);reject(e)})});
  async function check(label,manual=false){
    if(label)label.textContent='Checking for updates…';
    if(manual)requested=true;
    try{
      const reg=await bounded(register());
      lastCheck=Date.now();
      if(reg.waiting)reg.waiting.postMessage('ACTIVATE_UPDATE');
      await bounded(reg.update());
      // An installed worker may activate before update() resolves.
      if(reloading)return;
      if(reg.waiting||reg.installing){
        if(label)label.textContent='Installing update…';
        if(manual)setTimeout(()=>{if(!reloading&&label)label.textContent='Update still pending. Try again on Wi-Fi.'},30000);
      }else if(label)label.textContent='Up to date';
    }catch(_){
      if(label)label.textContent='Could not check. Connect to Wi-Fi and try again.';
    }finally{
      if(!registration?.installing&&!registration?.waiting)requested=false;
    }
  }
  if(supported){
    const hadController=!!navigator.serviceWorker.controller;
    let controlled=hadController;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(controlled){
        if(requested||document.querySelector('.homeScreen'))reload();
        else{
          // Keep the current game running until the player returns home.
          window.addEventListener('motor-home',reload,{once:true});
        }
      }
      controlled=true;
    });
    window.addEventListener('load',()=>{register().then(()=>check(null)).catch(()=>{})});
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden&&Date.now()-lastCheck>60000)check(null);
    });
    window.addEventListener('online',()=>check(null));
  }
  return {check};
})();
