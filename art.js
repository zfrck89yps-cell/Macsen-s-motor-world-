/* Original vector illustrations for Motor World. */
const Art = (() => {
  const colors = ['#f45b46','#2d93ed','#f5b82e','#38b982','#9969e6','#ec65a1'];
  const shade = (hex, amount) => {
    const n = parseInt(hex.slice(1),16);
    return '#' + [n>>16,(n>>8)&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*amount))).toString(16).padStart(2,'0')).join('');
  };
  const wheel = (x,y,r,monster=false) => {
    let tread='', spokes='';
    for(let i=0;i<(monster?12:10);i++){
      const a=i*360/(monster?12:10);
      tread += '<rect x="'+(x-r*.19)+'" y="'+(y-r*1.02)+'" width="'+r*.38+'" height="'+r*.24+'" rx="'+r*.07+'" transform="rotate('+a+' '+x+' '+y+')" fill="#425366" stroke="#1d2b39" stroke-width="2"/>';
    }
    for(let i=0;i<5;i++){
      spokes += '<path d="M '+(x-r*.09)+' '+(y-r*.15)+' L '+(x-r*.18)+' '+(y-r*.54)+' Q '+x+' '+(y-r*.64)+' '+(x+r*.18)+' '+(y-r*.54)+' L '+(x+r*.09)+' '+(y-r*.15)+' Z" fill="#e4f4fa" transform="rotate('+(i*72)+' '+x+' '+y+')"/>';
    }
    return '<g><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#243444" stroke="#162534" stroke-width="5"/>'+tread+
      '<circle cx="'+x+'" cy="'+y+'" r="'+r*.64+'" fill="#708a9e" stroke="#182d3c" stroke-width="4"/>'+spokes+
      '<circle cx="'+x+'" cy="'+y+'" r="'+r*.22+'" fill="#b9d5e3" stroke="#30485c" stroke-width="3"/><circle cx="'+x+'" cy="'+y+'" r="'+r*.07+'" fill="#536e82"/></g>';
  };
  function vehicle(type=0,color=colors[0],id='v',parts=false) {
    const dark=shade(color,.67), light=shade(color,1.2);
    const monster=type===3, rescue=type===2, truck=type===1 || monster;
    let body;
    if(truck){
      body = '<path d="M45 132 L170 132 L203 56 Q210 43 230 43 H352 Q373 43 389 64 L438 115 L552 119 Q588 121 596 146 L602 179 H39 Z" fill="url(#'+id+'paint)" stroke="'+dark+'" stroke-width="7" stroke-linejoin="round"/>'+
      '<path d="M209 109 L230 58 H302 V109 Z M316 58 H349 Q360 58 371 74 L398 109 H316 Z" fill="url(#'+id+'glass)" stroke="#294759" stroke-width="5" stroke-linejoin="round"/>'+
      '<path d="M55 130 V111 H164 L173 130" fill="'+dark+'" stroke="#31485b" stroke-width="5"/>'+
      '<path d="M215 121 H412 L420 174 H207 Z" fill="none" stroke="'+dark+'" stroke-width="4"/>'+
      '<rect x="233" y="128" width="38" height="8" rx="4" fill="#e8f5fc"/>';
    } else {
      body = '<path d="M34 146 Q37 126 67 120 L148 106 L207 48 Q220 36 246 36 H352 Q374 36 390 55 L442 109 L535 120 Q577 126 590 147 L599 175 Q601 187 584 190 H44 Q30 186 34 168 Z" fill="url(#'+id+'paint)" stroke="'+dark+'" stroke-width="7" stroke-linejoin="round"/>'+
        '<path d="M169 105 L220 54 Q227 49 244 49 H291 V105 Z M304 49 H350 Q362 49 376 65 L413 105 H304 Z" fill="url(#'+id+'glass)" stroke="#294759" stroke-width="5" stroke-linejoin="round"/>'+
        '<path d="M157 115 L151 180 M300 112 V181 M423 114 L441 177" fill="none" stroke="'+dark+'" stroke-width="4"/>'+
        '<rect x="246" y="119" width="34" height="8" rx="4" fill="#e8f5fc"/><rect x="366" y="119" width="34" height="8" rx="4" fill="#e8f5fc"/>';
    }
    const wheels=monster ? wheel(145,198,58,true)+wheel(481,198,58,true) : wheel(133,186,37)+wheel(488,186,37);
    const extra= monster ? '<path d="M145 176 L228 201 H410 L481 176" fill="none" stroke="#384c5b" stroke-width="13"/><path d="M183 157 L211 198 M440 157 L416 198" stroke="#f7c545" stroke-width="10"/><path d="M262 129 l-22 26 h41 l-13 23 47-40 h-39 l12-17z" fill="#ffe16a" stroke="#ba781d" stroke-width="3"/>' : '';
    const gloss = truck
      ? '<path d="M211 53 Q222 45 243 46 H347 Q365 46 378 61" fill="none" stroke="#fff" stroke-opacity=".48" stroke-width="5" stroke-linecap="round"/><path d="M439 118 L550 123 Q578 125 587 140 L448 134Z" fill="#fff" opacity=".17"/><path d="M56 119 H157" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/>'
      : '<path d="M211 51 Q224 40 247 41 H350 Q370 41 384 57" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/><path d="M445 113 L535 124 Q564 127 579 141 L451 129Z" fill="#fff" opacity=".2"/>';
    const trim = '<path d="M54 169 H86 M183 169 H440 M531 169 H550" stroke="#fff" stroke-opacity=".22" stroke-width="4" stroke-linecap="round"/><path d="M563 159 l25 1 M564 165 l25 1" stroke="#334e60" stroke-width="3" stroke-linecap="round"/><path d="M225 61 L270 61 L227 96 H193Z M323 60 H345 L379 99 H343Z" fill="#fff" opacity=".16"/>';
    const siren=rescue ? '<rect x="250" y="22" width="91" height="18" rx="7" fill="#f4f7f7" stroke="#345063" stroke-width="4"/><rect x="254" y="17" width="37" height="17" rx="6" fill="#f45b46"/><rect x="299" y="17" width="37" height="17" rx="6" fill="#258ae8"/><path d="M316 132 h25 v-12 h13 v12 h24 v13 h-24 v15 h-13 v-15 h-25z" fill="#fff8df"/>' : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 630 265" aria-hidden="true"><defs>'+
      '<linearGradient id="'+id+'paint" x2=".2" y2="1"><stop stop-color="'+light+'"/><stop offset=".48" stop-color="'+color+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient>'+
      '<linearGradient id="'+id+'glass" x2=".8" y2="1"><stop stop-color="#d7f7ff"/><stop offset=".46" stop-color="#71c0dd"/><stop offset=".48" stop-color="#4d99bd"/><stop offset="1" stop-color="#397596"/></linearGradient></defs>'+
      (parts?'':'<ellipse cx="318" cy="'+(monster?257:225)+'" rx="275" ry="10" fill="#183b59" opacity=".18"/>')+body+
      '<path d="M44 151 l30 1 -4 14 H39z" fill="#ff8c54" stroke="'+dark+'" stroke-width="3"/>'+
      '<path d="M558 137 q25 3 32 18 l-35 -1z" fill="#fff2ac" stroke="#b98d40" stroke-width="3"/>'+
      '<path d="M46 180 H89 M530 180 H595" stroke="#30485c" stroke-width="9" stroke-linecap="round"/>'+gloss+trim+extra+(parts?'':wheels)+siren+'</svg>';
  }
  const cloud=(x,y,s=1)=>'<g transform="translate('+x+' '+y+') scale('+s+')" fill="#fff" opacity=".86"><path d="M0 29 Q0 14 17 14 Q24 -4 43 2 Q57 3 63 17 Q82 12 89 27 Q94 39 77 40 H12 Q0 40 0 29Z"/></g>';
  function washScene(){
    let tiles='';
    for(let x=0;x<1000;x+=68) tiles+='<path d="M'+x+' 170 V424" stroke="#82c9d8" stroke-width="2" opacity=".55"/>';
    for(let y=174;y<425;y+=48) tiles+='<path d="M0 '+y+' H1000" stroke="#82c9d8" stroke-width="2" opacity=".55"/>';
    return '<svg viewBox="0 0 1000 560" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet"><defs>'+
      '<linearGradient id="washwall" x2="0" y2="1"><stop stop-color="#b2eaf5"/><stop offset="1" stop-color="#d6f4f2"/></linearGradient>'+
      '<linearGradient id="washfloor" x2="0" y2="1"><stop stop-color="#90cad8"/><stop offset="1" stop-color="#d1edf0"/></linearGradient></defs>'+
      '<rect width="1000" height="560" fill="url(#washwall)"/>'+tiles+
      '<rect x="0" y="153" width="1000" height="14" fill="#64b6c8"/><path d="M0 424 H1000 V560 H0Z" fill="url(#washfloor)"/>'+
      '<path d="M0 476 H1000 M0 535 H1000 M135 424 L20 560 M350 424 L300 560 M650 424 L700 560 M865 424 L980 560" stroke="#7eb7c7" stroke-width="3" opacity=".65"/>'+
      '<g><rect x="72" y="82" width="856" height="38" rx="18" fill="#368da9" stroke="#24647e" stroke-width="5"/><rect x="88" y="93" width="820" height="8" rx="4" fill="#76d6e9"/>'+
      '<rect x="72" y="109" width="43" height="320" rx="17" fill="#4aa9c3" stroke="#267f9b" stroke-width="5"/><rect x="885" y="109" width="43" height="320" rx="17" fill="#4aa9c3" stroke="#267f9b" stroke-width="5"/>'+
      '<path d="M89 135 V400 M902 135 V400" stroke="#8adbe7" stroke-width="7" stroke-linecap="round"/>'+
      '<rect x="57" y="409" width="72" height="21" rx="8" fill="#347f98"/><rect x="870" y="409" width="72" height="21" rx="8" fill="#347f98"/></g>'+
      '<g fill="#f5b844" stroke="#c58b2f" stroke-width="3"><rect x="137" y="114" width="45" height="20" rx="8"/><rect x="818" y="114" width="45" height="20" rx="8"/></g>'+
      '<path d="M150 140 l-20 34 M166 140 l-10 34 M834 140 l10 34 M850 140 l20 34" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>'+
      '<ellipse cx="500" cy="433" rx="330" ry="18" fill="#5eb5ce" opacity=".35"/>'+
      '<g id="car" transform="translate(156 181) scale(1.09)"></g><g id="dirt"></g><g id="fx" pointer-events="none"></g><g id="cursors" pointer-events="none"></g></svg>';
  }
  function trackScene(){
    let trees='';
    [30,95,175,275,380,670,760,850,950].forEach((x,i)=>{
      const y=275+(i%3)*12;
      trees+='<g transform="translate('+x+' '+y+')"><path d="M-4 0 V-33 H5 V0" fill="#a26e43"/><path d="M-25 -25 L0 -72 L25 -25Z" fill="#3d9a69"/><path d="M-19 -44 L0 -79 L19 -44Z" fill="#58b878"/></g>';
    });
    return '<svg viewBox="0 0 1000 560" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#7ed9f4"/><stop offset="1" stop-color="#d9f5ed"/></linearGradient><linearGradient id="soil" x2="0" y2="1"><stop stop-color="#f0ad57"/><stop offset="1" stop-color="#c87536"/></linearGradient></defs>'+
      '<rect width="1000" height="560" fill="url(#sky)"/><circle cx="838" cy="87" r="45" fill="#ffdb70"/>'+cloud(85,62,1.2)+cloud(470,86,.8)+
      '<path d="M0 270 Q110 130 248 230 Q360 111 500 237 Q660 135 790 222 Q900 151 1000 219 V335 H0Z" fill="#8dd394"/>'+
      '<path d="M0 289 Q130 214 280 277 Q420 190 550 272 Q730 194 850 263 Q930 225 1000 251 V340 H0Z" fill="#61ba7b"/>'+trees+
      '<path d="M0 317 Q110 301 210 322 L330 322 L447 235 Q470 218 495 241 L560 320 Q650 336 720 320 L828 265 L874 265 L942 321 H1000 V560 H0Z" fill="url(#soil)"/>'+
      '<path d="M0 317 Q110 301 210 322 L330 322 L447 235 Q470 218 495 241 L560 320 Q650 336 720 320 L828 265 L874 265 L942 321 H1000" fill="none" stroke="#a96330" stroke-width="8"/>'+
      '<path d="M0 466 Q240 435 460 479 T1000 460" fill="none" stroke="#b66b37" stroke-width="7" opacity=".5"/>'+
      '<g id="truck"></g><g id="fx" pointer-events="none"></g><g id="cursors" pointer-events="none"></g></svg>';
  }
  const icons={
    home:'<path d="M7 29 L32 8 L57 29 V56 H39 V38 H25 V56 H7Z" fill="#55ad85" stroke="#24546a" stroke-width="4" stroke-linejoin="round"/>',
    sound:'<path d="M8 24 H20 L34 12 V52 L20 40 H8Z" fill="#57a9df" stroke="#24546a" stroke-width="4" stroke-linejoin="round"/><path d="M42 22 Q53 32 42 42 M49 13 Q68 32 49 51" fill="none" stroke="#24546a" stroke-width="4" stroke-linecap="round"/>',
    mute:'<path d="M8 24 H20 L34 12 V52 L20 40 H8Z" fill="#9bb6c4" stroke="#24546a" stroke-width="4"/><path d="M43 24 L57 40 M57 24 L43 40" stroke="#a94b45" stroke-width="5" stroke-linecap="round"/>',
    brush:'<path d="M8 22 H48 V34 H8Z" fill="#f3b342" stroke="#94662c" stroke-width="3"/><path d="M45 24 L59 15" stroke="#a36d30" stroke-width="9" stroke-linecap="round"/><path d="M11 35 V50 M19 35 V53 M27 35 V50 M35 35 V53 M43 35 V50" stroke="#4a9fba" stroke-width="5" stroke-linecap="round"/>',
    dryer:'<path d="M7 17 H37 Q46 17 48 28 L39 36 H28 L30 54 H18 L15 35 H7Z" fill="#ec7960" stroke="#884d41" stroke-width="3" stroke-linejoin="round"/><path d="M49 21 L60 16 M50 28 H62 M48 35 L59 40" stroke="#399dc6" stroke-width="4" stroke-linecap="round"/>',
    mud:'<path d="M9 36 Q2 25 17 22 Q19 8 32 14 Q46 7 51 23 Q64 26 57 39 Q59 52 43 50 Q32 60 20 49 Q5 50 9 36Z" fill="#956a43" stroke="#62472e" stroke-width="3"/><g fill="#c19a65"><circle cx="22" cy="29" r="5"/><circle cx="41" cy="37" r="4"/></g>',
    sponge:'<path d="M8 26 Q5 18 17 15 L42 9 Q53 8 56 19 L60 38 Q62 46 49 50 L24 56 Q13 57 10 46Z" fill="#f9d34c" stroke="#a77625" stroke-width="3"/><path d="M11 34 L57 22 L59 38 Q60 46 49 50 L24 56 Q13 57 10 46Z" fill="#edaa28"/><g fill="#d39422"><circle cx="22" cy="26" r="3"/><circle cx="39" cy="20" r="3"/><circle cx="48" cy="32" r="3"/><circle cx="26" cy="43" r="3"/></g>',
    water:'<path d="M8 40 L21 26 L34 31 L23 49Z" fill="#ef9c3f" stroke="#34566b" stroke-width="3"/><path d="M19 28 L32 13 L43 20 L33 33Z" fill="#65b9df" stroke="#34566b" stroke-width="3"/><g stroke="#3296d1" stroke-width="4" stroke-linecap="round"><path d="M45 12 L54 5 M48 21 L60 17 M51 29 L61 29"/></g>',
    foam:'<path d="M21 27 H41 L45 34 V57 H16 V34Z" fill="#ab80e5" stroke="#594c88" stroke-width="3"/><path d="M24 16 H41 V27 H23Z" fill="#d5c0f5" stroke="#594c88" stroke-width="3"/><path d="M28 16 V9 H48 V15 H39 V19" fill="#8c68c9" stroke="#594c88" stroke-width="3"/><circle cx="48" cy="7" r="5" fill="#fff" stroke="#8ecddb" stroke-width="2"/><circle cx="57" cy="14" r="4" fill="#fff" stroke="#8ecddb" stroke-width="2"/><circle cx="31" cy="42" r="8" fill="#f6edff"/>',
    cloth:'<path d="M6 30 L31 12 L58 24 L35 51Z" fill="#f29c4b" stroke="#a96032" stroke-width="3" stroke-linejoin="round"/><path d="M6 30 L35 51 L58 24 L56 38 L35 59 L8 43Z" fill="#e47d36" stroke="#a96032" stroke-width="3"/><path d="M18 28 L36 40 M26 22 L44 33" stroke="#ffd091" stroke-width="3"/>',
    paint:'<path d="M10 12 H43 V27 H10Z" fill="#eb6b5b" stroke="#754846" stroke-width="3"/><path d="M43 18 H53 V36 H32 V43" fill="none" stroke="#34566b" stroke-width="5" stroke-linejoin="round"/><rect x="25" y="39" width="14" height="20" rx="5" fill="#eeb247" stroke="#986727" stroke-width="3"/>',
    jump:'<path d="M10 48 Q21 15 48 13 L42 5 L60 10 L55 27 L49 20 Q28 21 19 52Z" fill="#f5b83e" stroke="#9d6724" stroke-width="3" stroke-linejoin="round"/>',
    roll:'<path d="M12 30 A21 21 0 1 1 29 54" fill="none" stroke="#398fc4" stroke-width="7" stroke-linecap="round"/><path d="M11 17 L9 34 L26 29Z" fill="#398fc4"/>',
    replay:'<path d="M14 29 A21 21 0 1 1 22 51" fill="none" stroke="#3a9c7c" stroke-width="7" stroke-linecap="round"/><path d="M5 16 L12 35 L29 24Z" fill="#3a9c7c"/>'
  };
  function icon(name){return '<svg viewBox="0 0 64 64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+(icons[name]||'')+'</svg>'}
  function badge(){return '<svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="34" fill="#f6ba36" stroke="#b87824" stroke-width="3"/><path d="M10 40 L18 38 L26 24 H45 L54 37 L62 40 V49 H10Z" fill="#f26148" stroke="#873c30" stroke-width="3" stroke-linejoin="round"/><path d="M27 27 H42 L48 37 H22Z" fill="#bdeaf4"/><circle cx="22" cy="49" r="7" fill="#29445a"/><circle cx="51" cy="49" r="7" fill="#29445a"/><circle cx="22" cy="49" r="3" fill="#c8e1ec"/><circle cx="51" cy="49" r="3" fill="#c8e1ec"/></svg>'}
  return {colors,vehicle,wheel,washScene,trackScene,icon,badge};
})();
