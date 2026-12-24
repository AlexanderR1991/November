// SPDX-License-Identifier: MIT
import {test} from 'node:test';
import assert from 'node:assert/strict';
import modell from './lage/mandat.js';

const {mandat}=modell;
test('Mandat · alle 91 Verteilungen gegen sämtliche Ergänzungen prüfen',()=>{
  let anzahl=0;
  for(let antworten=0;antworten<=12;antworten++)for(let ja=0;ja<=antworten;ja++){
    const s=mandat(antworten,ja);
    const ergebnisse=[];
    // Jede ausstehende Stimme kann Ja oder Nein werden. Alle Antworten durchspielen.
    for(let i=0;i<2**(12-antworten);i++){
      const weitere=i.toString(2).replaceAll('0','').length;
      ergebnisse.push(ja+weitere);
    }
    assert.deepEqual([s.min,s.max],[Math.min(...ergebnisse),Math.max(...ergebnisse)]);
    assert.equal(s.nein+s.ja+s.fehlen,12);
    assert.equal(s.anteil,antworten?ja/antworten:null);
    const siege=ergebnisse.filter(n=>n>6).length;
    assert.equal(s.mehrheit,siege===ergebnisse.length?'sicher':siege===0?'unmoeglich':'offen');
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
