import test from 'node:test';
import assert from 'node:assert/strict';
import spiel from './einsatz/modell.js';
import {readFileSync} from 'node:fs';
const lauf=(s,...a)=>a.reduce(spiel.schritt,s);
const lage=lauf(spiel.start(),...Array(5).fill('next'));
test('Rückmeldung nur auf der richtigen Stufe mit drei erfüllten Bedingungen und genau einmal',()=>{
 for(let step=0;step<7;step++)for(const server of [false,true])for(const link of [false,true])for(const approved of [false,true]){
   const s={...lage,step,server,link,approved};
   const r=lauf(s,'send');
   assert.equal(r.state,step===5&&server&&link&&approved?'sent':'local');
   assert.deepEqual(lauf(r,'send'),r);
   assert.equal(lauf(s,'receipt').state,'local');
 }
});
test('Ausfall entwertet die Freigabe und lässt eine unbestätigte Übergabe offen',()=>{
 for(const fehler of ['server','link']){
  const frei=lauf(lage,'approve');
  assert.equal(lauf(frei,fehler,fehler,'send').state,'local');
  const unklar=lauf(frei,'send',fehler,fehler);
  assert.equal(unklar.state,'uncertain');
  assert.deepEqual(lauf(unklar,'send','approve','receipt'),unklar);
  assert.deepEqual(lauf(unklar,'reset'),spiel.start());
  assert.equal(lauf(frei,'send','receipt',fehler).state,'received');
  assert.equal(lauf(frei,'send','receipt','prev','next').state,'local');
 }
});
test('Abspielen versendet nichts. Die Übung enthält keine Netz- oder Speicheraufrufe.',()=>{
 assert.equal(lauf(spiel.start(),...Array(10).fill('next')).state,'local');
 for(const name of ['modell.js','ablauf.js','vorlage.html','szene.svg']){
  const code=readFileSync(new URL('./einsatz/'+name,import.meta.url),'utf8');
  assert.doesNotMatch(code,/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|localStorage|sessionStorage|indexedDB|getUserMedia|EventSource)\b|<form\b|<iframe\b/);
 }
});
