import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {runInNewContext} from 'node:vm';
const text=path=>read(new URL(path,import.meta.url),'utf8');
const {forschungsWerte:werte,forschungsVergleich:vergleich,trainiere}=runInNewContext(
  text('modell.js')+'\n'+text('forschungsbuch.js')+'\n;({forschungsWerte,forschungsVergleich,trainiere})'
);
test('Seltene Werte zählen die Fälle beider Spalten, nicht bloß die Nennungen',()=>{
  const rows=[['A','T','X','Y'],['B','T','Z','X'],['C','T','X','Y'],['D','T','W','W']];
  const m=new Map(werte(rows,'de'));
  assert.equal(m.size,3);
  assert.equal(m.has('X'),false);
  assert.equal(m.get('Y').length,2);
  assert.equal(m.get('W').length,1);
  assert.equal(m.get('Z')[0][0],'B');
});
test('Direkter Wortlautvergleich funktioniert unabhängig von der Rangliste',()=>{
  const rows=[['N001','A','B','C','Wofür?']];
  const q=' WOFU\u0308R  !';
  const treffer=vergleich(q,rows,{suche(text,k){assert.equal(text,q);assert.equal(k,3);return []}});
  assert.equal(treffer.identisch,'N001');
  assert.equal(treffer.treffer.length,0);
});
for(const [lang,pfad] of [['de','fragen.tsv'],['en','fragen.en.tsv']]){
  test('Archiv und lokale Suche · '+lang,()=>{
    const rows=text(pfad).trimEnd().split(/\r?\n/).slice(1).map(z=>Object.freeze(z.split('\t')));
    const selten=werte(rows,lang);
    assert.ok(selten.length>0);
    for(const [wort,faelle] of selten){
      assert.ok(faelle.length>0&&faelle.length<=2);
      assert.equal(faelle.length,rows.filter(r=>r.slice(2,4).includes(wort)).length);
    }
    const engine=trainiere(rows,lang);
    const match=vergleich(rows[22][4],rows,engine);
    assert.equal(match.identisch,'N023');
    assert.ok(match.treffer.length>=1&&match.treffer.length<=3);
    for(const {id,terms} of match.treffer)assert.ok(rows.some(r=>r[0]===id)&&terms.length);
    const unbekannt=vergleich('zzzzqqqq?',rows,engine);
    assert.equal(unbekannt.identisch,null);
    assert.equal(unbekannt.treffer.length,0);
  });
}
