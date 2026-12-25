import test from 'node:test';
import assert from 'node:assert/strict';
import {ruecklauf,fensterprobe} from './einsatz.mjs';
test('Ein fachlicher Prüfschritt bleibt bei gleichem Rücklauf eindeutig',()=>{
  assert.deepEqual(fensterprobe().map(x=>[x.grund,x.versuche,x.entwuerfe]),[
    ['pruefen',1,1],['doppelt',2,1],['widerruf',1,0],['gesperrt',1,0]]);
});
test('Identität, aktuelle Fassung und Schreibrecht gelten auch für späte Rückläufer',()=>{
  const job={traeger:'L1',einsatz:'E',quelle:'Q',schritt:'S',fassung:1,schreibrecht:'A-1'};
  const lage={...job,widerrufen:false},pod={...job,beleg:'x'};
  for(const change of [{traeger:'L2'},{einsatz:'F'},{quelle:'B'},{schritt:'T'},{fassung:2},{schreibrecht:'B-2'}]){
    assert.equal(ruecklauf(job,{...lage,...change},[pod]).entwuerfe,0);
    assert.equal(ruecklauf(job,lage,[pod,{...pod,...change}]).entwuerfe,0);
  }
  assert.equal(ruecklauf(job,{...lage,widerrufen:true},[pod]).entwuerfe,0);
  assert.equal(ruecklauf(job,lage,[]).entwuerfe,0);
  assert.equal(ruecklauf(job,lage,[pod,{...pod,beleg:'y'}]).grund,'konflikt');
});
