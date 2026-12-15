// Lightweight DOM smoke test using Node's built-in modules.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname,'..');
const ids = new Map();
let nextFrame = 0;
const frames = new Map();
class Element {
  constructor(){this.listeners={};this.attrs={};this.dataset={};this.children=[];this._html='';this.isConnected=true}
  set innerHTML(s){
    this._html=s;
    this.children=[];
    for(const m of s.matchAll(/<([a-z]+)\b([^>]*\bid="([^"]+)"[^>]*)>/gi)){
      const el=new Element();ids.set(m[3],el);
    }
    for(const m of s.matchAll(/<button\b([^>]*)>/gi)){
      const el=new Element();
      for(const a of m[1].matchAll(/(data-[\w-]+|aria-pressed)="([^"]*)"/g)){
        el.attrs[a[1]]=a[2];
        if(a[1].startsWith('data-'))el.dataset[a[1].slice(5).replace(/-([a-z])/g,(_,c)=>c.toUpperCase())]=a[2];
      }
      this.children.push(el);
    }
  }
  get innerHTML(){return this._html}
  querySelectorAll(sel){
    const key=sel.slice(1,-1);
    return this.children.filter(e=>key in e.attrs);
  }
  addEventListener(n,fn){this.listeners[n]=fn}
  setAttribute(k,v){this.attrs[k]=v}
  getScreenCTM(){return {inverse(){return {}}}}
  setPointerCapture(){}
  appendChild(){}
  remove(){}
}
const app=new Element();ids.set('app',app);
const document={
  getElementById:id=>ids.get(id),
  addEventListener(){},
  createElementNS(){return new Element()}
};
const context=vm.createContext({
  document,window:{addEventListener(){}},navigator:{},location:{protocol:'file:'},
  requestAnimationFrame:fn=>{frames.set(++nextFrame,fn);return nextFrame},
  cancelAnimationFrame:id=>frames.delete(id),
  performance:{now:()=>0},Date,Math,Map,console
});
const sceneSvg={createSVGPoint(){return {x:0,y:0,matrixTransform(){return {x:this.x,y:this.y}}}}};
Object.defineProperty(Element.prototype,'ownerSVGElement',{get(){return sceneSvg}});
for(const file of ['art.js','game.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
const get=id=>{assert.ok(ids.has(id),id+' exists');return ids.get(id)};
get('washTile').onclick();
assert.ok(get('car').innerHTML.includes('<svg'));
assert.ok(get('dirt').innerHTML.includes('#85613d'));
const scene=get('scene');
const touch={pointerId:1,clientX:200,clientY:150,preventDefault(){}};
scene.listeners.pointerdown(touch);
assert.ok(frames.size);
scene.listeners.pointerup(touch);
get('homeBtn').onclick();
get('trackTile').onclick();
get('jumpBtn').onclick();
get('rollBtn').onclick();
get('resetBtn').onclick();
get('homeBtn').onclick();
get('soundBtn').onclick();
console.log('Motor World smoke test passed');
