import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const engine=readFileSync(new URL('../reborn-engine.js',import.meta.url),'utf8');
const ui=readFileSync(new URL('../reborn-ui.js',import.meta.url),'utf8');
function harness(mobile=false){
 class Element{
  constructor(tag='div'){this.tagName=tag.toUpperCase();this.children=[];this.attrs={};this.style={setProperty(){}};this.dataset={};this.hidden=false;this.value='';this.checked=true;this.open=false;this.disabled=false;this._text='';this.classes=new Set();this.classList={add:(...c)=>c.forEach(k=>this.classes.add(k)),remove:(...c)=>c.forEach(k=>this.classes.delete(k)),toggle:(c,on)=>{const next=on??!this.classes.has(c);next?this.classes.add(c):this.classes.delete(c);return next},contains:c=>this.classes.has(c)}}
  set textContent(s){this._text=String(s);this.children=[]}get textContent(){return this._text+this.children.map(e=>e.textContent||'').join('')}
  append(...e){this.children.push(...e)}replaceChildren(...e){this._text='';this.children=e}
  setAttribute(k,v){this.attrs[k]=String(v)}getAttribute(k){return this.attrs[k]}
  addEventListener(){}focus(){}blur(){}getContext(){return {}}showModal(){this.open=true}close(){this.open=false}
 }
 const nodes=new Map([...html.matchAll(/<([a-z]+)[^>]*\bid="([^"]+)"[^>]*>/g)].map(m=>[m[2],new Element(m[1])]));
 const get=id=>nodes.get(id),listeners={},saved=new Map(),frames=[];
 const document={getElementById:get,querySelector:()=>get('app'),createElement:t=>new Element(t),addEventListener:(t,f)=>listeners[t]=f};
 const context=vm.createContext({document,window:{matchMedia:()=>({matches:mobile}),addEventListener(){}},localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},requestAnimationFrame:f=>frames.push(f),confirm:()=>true,ChaosVFX:{draw(){}}});
 vm.runInContext(engine,context);
 let E,run;const factory=context.ChaosEngine;context.ChaosEngine=()=>{E=factory(()=>.23);for(const name of ['prepareRun','unlockOmnipotent']){const orig=E[name];E[name]=(...args)=>{const value=orig(...args);if(value)run=value;return value}}return E};
 vm.runInContext(ui,context);let t=0;
 return {get,saved,listeners,frame(){frames.shift()(t+=50)},get run(){return run},get E(){return E}};
}
test('desktop and mobile UI handles code, isolated god run, three cards, reroll and keyboard',()=>{
 for(const mobile of [false,true]){
  const h=harness(mobile),$=h.get; if(mobile){$('mobileCamp').onclick();$('dungeons').children[1].onclick();assert.ok($('app').classList.contains('show-camp'))}
  $('godToggle').onclick();assert.equal($('godDialog').open,true);$('godCode').value='1234';$('godForm').onsubmit({preventDefault(){}});assert.match($('godError').textContent,/올바르지/);$('godCode').value='0726';$('godForm').onsubmit({preventDefault(){}});assert.equal($('godToggle').getAttribute('aria-pressed'),'true');$('action').onclick();assert.ok(h.run.omnipotent);assert.equal(Object.keys(h.run.build).length,55);assert.match($('activeBuffs').textContent,/무적/);$('restart').onclick();assert.equal(h.saved.has('chaos-eden-dungeon-records-v1'),false);
  $('godToggle').onclick();$('action').onclick();assert.equal(h.run.omnipotent,undefined);h.run.xp=h.E.need(h.run);h.frame();h.frame();assert.equal(h.run.mode,'choice');const cards=()=>$('choices').children.filter(c=>c.className==='choice skill-pick');assert.equal(cards().length,3);assert.equal($('choices').children.length,4);assert.ok($('tree').children.every(b=>b.children.every(c=>c.tagName!=='BUTTON')));$('choices').children[3].onclick();assert.equal(cards().length,3);const choice=h.run.offers[2];h.listeners.keydown({key:'3',repeat:false,preventDefault(){}});assert.ok(h.run.build[choice]||h.run.mastery[choice]);assert.equal(h.run.mode,'playing');assert.equal($('overlay').hidden,true);
 }
});
