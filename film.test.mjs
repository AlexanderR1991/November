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

const renderer=runInNewContext(source+'\n'+['wirbel','film'].map(n=>readFileSync(new URL(n+'.js',import.meta.url),'utf8')).join('\n')+'\n({filmZeichner,filmPartitur})');
test('Film · zwei Sprachen, zwölf Schnitte, Vor- und Abspann ohne Hauptcanvas',()=>{
 const cv={width:1536,height:864};
 const gradient=()=>({addColorStop(){}});
 const ctx=new Proxy({
  canvas:cv,createLinearGradient:gradient,createRadialGradient:gradient,
  measureText(s){return {width:s.length*parseFloat(this.font)*.53}},
  fillText(s,x,y){
   assert(!s.includes('undefined'));assert(x>=0&&x<1920&&y>=0&&y<1080);
  }
 },{get(o,k){return o[k]??(()=>{})}});
 cv.getContext=()=>ctx;
 for(const lang of ['de','en']){
  const draw=renderer.filmZeichner(cv,lang),book=filmbuch(lang);
  assert.match(draw(0,true),lang==='de'?/Millisekunden/:/milliseconds/);
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){
   const at=5+j*16+i*4;
   const name=book[j].name+' · '+book[j].steps[i].slice(1).join(' ');
   assert.equal(draw(at,true),name);
   assert.equal(draw(at+3.99),name);
  }
  assert.equal(draw(53,true),draw(58));
  assert.match(draw(58),lang==='de'?/Verantwortung/:/responsible/);
 }
});
test('Partitur · ein später Einstieg verlängert den Film nicht',()=>{
 for(const position of [0,4.99,13,35.6,52.9,57.95,58]){
  let count=0;
  const audio={
   currentTime:10,
   createGain(){return {connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}}}},
   createOscillator(){return {connect(){},frequency:{},start(t){this.startTime=t;count++},stop(t){
    if(this.checked)return;
    this.checked=true;
    assert(this.startTime>=audio.currentTime&&this.startTime<t);
    assert(t<=audio.currentTime+.021+58-position);
   }}}
  };
  const cancel=renderer.filmPartitur(audio,position);
  assert.equal(count>0,position<57.95);
  cancel();
 }
});
