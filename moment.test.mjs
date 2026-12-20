import {test} from 'node:test';
import assert from 'node:assert/strict';
import moment from './moment.js';
import tisch from './dialog.js';

test('Alle fehlenden Stimmen bleiben offen, Verteilungen stimmen mit vollständiger Aufzählung überein',()=>{
  for(let ja=0;ja<=12;ja++)for(let nein=0;nein<=12-ja;nein++){
    const unbekannt=12-ja-nein;
    const r=moment.spielraum({ja,nein,unbekannt});
    const muster=Array(unbekannt+1).fill(0);
    for(let i=0;i<2**unbekannt;i++)muster[i.toString(2).replaceAll('0','').length]++;
    assert.deepEqual(r,{min:ja,max:12-nein,anzahl:2**unbekannt,muster});
  }
});
test('Die drei Intervalle beschreiben die Fälle unabhängig von jeder Leserantwort',()=>{
  const counts=tisch.faelle.map(f=>moment.spielraum(f.stimmen));
  assert.deepEqual(counts.map(x=>[x.min,x.max,x.anzahl]),[[6,11,32],[8,10,4],[5,8,8]]);
  assert.deepEqual(counts[0].muster,[1,5,10,10,5,1]);
  for(const [ja,nein,unbekannt] of [[11,2,-1],[3,4,0],[4.5,4.5,3],[1,'2',9],[5,2,NaN]])
    assert.throws(()=>moment.spielraum({ja,nein,unbekannt}));
});

import {createRequire as hakenImport} from 'node:module';
import {test as hakenTest} from 'node:test';
import hakenAssert from 'node:assert/strict';
hakenTest('N007 · enger Blick und Zeitdruck verändern die Beleglage nicht',()=>{
 const laden=hakenImport(import.meta.url);
 const {hakenProbe}=laden('./moment.js'), f=laden('./dialog.js').faelle.find(f=>f.id==='N007');
 for(const ms of [0,399,400,799,800]){
   for(const zusatz of [false,true]){
    const a=hakenProbe(f,ms,false,zusatz), b=hakenProbe(f,ms,true,zusatz);
    hakenAssert.equal(a.spuren.length,1+Math.floor(ms/400));
    hakenAssert.deepEqual(b.spuren,[a.spuren.at(-1)]);
    hakenAssert.deepEqual({...a,spuren:b.spuren},b);
    hakenAssert.equal(a.haken,5);
    hakenAssert.equal(a.quellen,ms<400?null:zusatz?2:1);
    hakenAssert.equal(a.belegt,ms<400?null:Number(zusatz));
   }
 }
 hakenAssert.throws(()=>hakenProbe(f,801));
});
