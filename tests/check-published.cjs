const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const site=path.resolve(process.argv[2]||'_site');
const sandbox=vm.createContext({self:{addEventListener(){}}});
vm.runInContext(fs.readFileSync(path.join(site,'sw.js'),'utf8')+';globalThis.files=FILES',sandbox);
const html=fs.readFileSync(path.join(site,'index.html'),'utf8');
const scripts=[...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map(m=>m[1]);
for(const url of [...sandbox.files,...scripts]){
  const file=path.join(site,url.split('?')[0]);
  assert.ok(fs.existsSync(file),'Published file missing: '+url);
}
console.log('Published site contains all '+sandbox.files.length+' offline files and page references');
