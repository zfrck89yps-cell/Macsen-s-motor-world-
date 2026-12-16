const GarageVehicles=(()=>{
  const names=['Police car','Ambulance','Helicopter','Aeroplane','Train','Tractor',
    'Fire engine','Supercar','Mini','Campervan','Rally car','Muscle car'];
  function meta(t){
    return {wheels:GarageMetaV17[t]||[],bounds:[15,15,615,365],spots:[]};
  }
  // New road vehicles share the original high-resolution wheel artwork.
  function asset(key){
    const m=key.match(/^(wheel|rim-detail)-(\d+)-(\d+)$/);
    if(m&&+m[2]>=4)return './assets/'+m[1]+'-0-'+m[3]+'.webp';
    if(/^coat-(?:[4-9]|1[0-5])$/.test(key))return './assets/mud-grain-v16.webp';
    return null;
  }
  function preview(t){return './assets/'+('garage-v17-'+t)+'.webp'}
  function loadingMarkup(t){
    const pos=((t%4)*100/3)+'% '+(Math.floor(t/4)*100/3)+'%';
    return '<div class="washLoadingPreview" aria-hidden="true"><i class="garageThumb" style="background-position:'+pos+'"></i></div><span class="loadingLabel">Getting the wash ready…</span>';
  }
  function wheelPreview(t,style){return './assets/'+(style?'rim-detail':'wheel')+'-'+(t<4?t:0)+'-'+(style||0)+'.webp'}
  return {names,meta,asset,preview,wheelPreview,loadingMarkup};
})();
