// Generate the SVG source intermediates. Rasterization is handled by rasterize.py.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),os=require('node:os');
const root=path.resolve(__dirname,'..'),dir=process.argv[2]||path.join(os.tmpdir(),'motor-world-art');
fs.mkdirSync(dir,{recursive:true});
const ctx=vm.createContext({});vm.runInContext(fs.readFileSync(path.join(root,'art.js'),'utf8')+';globalThis.art=Art',ctx);
const a=ctx.art,write=(n,s)=>fs.writeFileSync(path.join(dir,n+'.svg'),s);
for(let t=0;t<4;t++)for(let c=0;c<6;c++)write('body-'+t+'-'+c,a.vehicle(t,a.colors[c],'body',true));
for(let m=0;m<2;m++)write('wheel-'+m,'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-64 -64 128 128">'+a.wheel(0,0,m?58:37,!!m)+'</svg>');
write('wash',a.washScene().split('<g id="car"')[0]+'</svg>');
const track=a.trackScene().split('<path d="M0 317 Q110')[0];
write('landscape',track+'<path d="M0 317 H1000 V560 H0Z" fill="#e7aa61"/></svg>');
for(const n of ['sponge','brush','foam','water','dryer','cloth','paint','mud','jump','roll','replay','home','sound','mute'])write('icon-'+n,a.icon(n).replace('viewBox="0 0 64 64"','viewBox="0 0 64 64" width="64" height="64"'));
console.log(dir);
