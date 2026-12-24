import {test} from 'node:test';
import assert from 'node:assert/strict';
import modell from './lage/mandat.js';
import moment from './moment.js';

const {mandat}=modell;
test('Mandat · alle 91 Verteilungen stimmen mit dem vollständigen Stimmenmodell überein',()=>{
  let anzahl=0;
  for(let antworten=0;antworten<=12;antworten++)for(let ja=0;ja<=antworten;ja++){
    const s=mandat(antworten,ja);
    const alt=moment.spielraum({ja,nein:antworten-ja,unbekannt:12-antworten});
    assert.deepEqual([s.min,s.max],[alt.min,alt.max]);
    assert.equal(s.nein+s.ja+s.fehlen,12);
    assert.equal(s.anteil,antworten?ja/antworten:null);
    const siege=alt.muster.reduce((n,zahl,i)=>n+(ja+i>6?zahl:0),0);
    assert.equal(s.mehrheit,siege===alt.anzahl?'sicher':siege===0?'unmoeglich':'offen');
    anzahl++;
  }
  assert.equal(anzahl,91);
});
test('Mandat · ein Ja kann entscheiden, Schweigen bleibt offen, sechs Ja sind keine Mehrheit',()=>{
  assert.equal(mandat(7,6).mehrheit,'offen');
  assert.equal(mandat(8,7).mehrheit,'sicher');
  assert.equal(mandat(8,6).mehrheit,'offen');
  assert.equal(mandat(11,6).mehrheit,'offen');
  assert.equal(mandat(12,6).mehrheit,'unmoeglich');
  assert.equal(mandat(12,7).mehrheit,'sicher');
  assert.equal(mandat(0,0).anteil,null);
  for(const werte of [[13,1],[5,6],[1.5,0],[1,-1],[0,NaN],[2,'1']])
    assert.throws(()=>mandat(...werte),RangeError);
});
