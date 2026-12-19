import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=['dramaturgie','szene','motte','gezeit','halo'].map(n=>readFileSync(new URL(n+'.js',import.meta.url),'utf8')).join('\n');
const {filmbuch,zeitschnitt,models,material,modellBild}=runInNewContext(source+'\n({filmbuch,zeitschnitt,models:[motte,gezeit,halo].map(skizze),material,modellBild})');
test('800 ms sind vier Kapitel, einschließlich sauberer Endpunkte',()=>{
 for(let i=0;i<800;i++)assert.equal(zeitschnitt(i).step,Math.floor(i/200));
 assert.equal(zeitschnitt(-1).s,0);assert.equal(zeitschnitt(800).step,3);assert.equal(zeitschnitt(801).s,1);
 for(const x of [NaN,Infinity,'0'])assert.throws(()=>zeitschnitt(x));
});
test('Beide Sprachen zeigen dieselben drei Szenen und vorhandene Anschlussfragen',()=>{
 const de=filmbuch('de'),en=filmbuch('en');
 assert.equal(de.length,3);assert.equal(en.length,3);
 const lines=readFileSync(new URL('fragen.tsv',import.meta.url),'utf8').split('\n').map(l=>l.split('\t')[0]);
 for(const [i,s] of de.entries()){
  assert.equal(s.name,en[i].name);assert.equal(s.chapter,en[i].chapter);
  assert(lines.includes(s.chapter));
  for(const entry of [s,en[i]]){
   assert.equal(entry.steps.length,4);for(const step of entry.steps)assert(step.length===3&&step.every(v=>v.trim().length));
  }
 }
});
test('Alle drei Skulpturen haben endliche 3D-Koordinaten und bekannte Materialien',()=>{
 for(const obj of models){
  assert(obj.length>300);
  for(const p of obj){
   assert(Object.hasOwn(material,p.farbe));
   assert(p.p.length>=(p.w?2:3));
   for(const v of p.p)assert(v.length===3&&v.every(Number.isFinite));
  }
 }
});
test('Die gezeichneten Flächen bleiben im Bild',()=>{
 const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}}},moveTo(x,y){assert(x>0&&x<820&&y>0&&y<800)},lineTo(x,y){this.moveTo(x,y)}},{get(o,k){return o[k]??(()=>{})}});
 for(let n=0;n<3;n++)for(let i=0;i<=40;i++)modellBild(ctx,n,i/40);
});
