import test from 'node:test';
import assert from 'node:assert/strict';
import {stufen,kosten,vorgabe} from './kosten.mjs';

test('Sieben eigenständige Budgets, keine Aufsummierung der Vorversuche',()=>{
  const results=stufen.map(([id])=>kosten(vorgabe(id)));
  assert.deepEqual(results.map(x=>x.first),[200,805,5700,550000,5587500,11950000,351662500]);
  assert.deepEqual(results.map(x=>x.total),[200,805,5700,550000,14188025,30763030,1164656268]);
  assert.equal(results[1].total-results[1].work,5);
  assert.equal(results[2].total-results[2].work,1700);
  assert.equal(results[3].build,500*800+40000);
  assert.equal(results[4].build,4100*800+1190000);
  assert.equal(results[6].groups,48);
  assert.equal(results[6].ramp,3*results[6].year);
  assert.equal(results[6].aiTotal,65305016);
});
test('Mehrkosten des Modellbetriebs, Schichten und Übersetzung',()=>{
  for(const key of ['netz','labor','stelle','region','bund']){
    for(const strom of [0.25,0.31,0.46]){
      const p={...vorgabe(key),strom};
      const a=kosten(p),b=kosten({...p,ki:false});
      assert.equal(a.total-b.total,a.aiTotal);
      assert.equal(a.first-b.first,a.aiFirst);
      assert.equal(a.year-b.year,a.aiYear);
      assert.equal(a.total,kosten(p,'en').total);
      assert.equal(a.total,a.first+a.ramp+5*a.year);
      assert.equal(b.rows.some(r=>r.ai),false);
    }
  }
  const p=vorgabe('bund');
  assert.equal(kosten({...p,dienst:true}).year-kosten(p).year,48*(6.5*130000-180000));
});
test('Standortgrenzen, Abweichungen und Eingabefehler',()=>{
  const p=vorgabe('region');
  assert.equal(kosten({...p,zentren:6}).groups,2);
  assert.equal(kosten({...p,wagen:151}).year-kosten(p).year,12*60+700);
  for(const bad of [{wagen:-1},{zentren:0},{zentren:2.5},{satz:NaN},{strom:Infinity},{reserve:70},{key:'fehlt'}]){
    assert.throws(()=>kosten({...p,...bad}));
  }
});
