import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';

const code = readFileSync(new URL('./quellen.js', import.meta.url),'utf8');
const modell = runInNewContext(code+'\nquellenModell');
const D='pruefen', W='widerrufen', B='berichtigen';

test('Drei Texte zählen als ein Ursprung, auch über zwei Abschriften',()=>{
  const s=modell();
  assert.equal(s.zeilen.map(m=>m.quelle).join(''),'AAA');
  assert.equal(s.zeilen[2].von,'B');
  assert.equal(s.pro,1);
  assert.equal(s.contra,0);
  assert.equal(s.offen,false);
});
test('Ein Gegenbeleg lässt die Behauptung strittig, auch bei drei Meldungen dafür',()=>{
  const s=modell([D]);
  assert.equal(s.zeilen.length,4);
  assert.equal(s.pro,1);
  assert.equal(s.contra,1);
  assert.equal(s.status,'strittig');
  assert.equal(s.aushang,'gestuetzt');
  assert.ok(s.offen);
});
test('Ein Widerruf entzieht auch den Abschriften ihre Belegkraft',()=>{
  const s=modell([W]);
  assert.ok(s.zeilen.every(m=>!m.aktiv));
  assert.equal(s.zeilen.length,3);
  assert.equal(s.pro+s.contra,0);
  assert.equal(s.status,'offen');
  assert.ok(s.offen);
});
test('Beide Reihenfolgen mit sofortiger oder später Berichtigung',()=>{
  for (const [erste,zweite] of [[D,W],[W,D]]) {
    for(const sofort of [false,true]) {
      const folge=Object.freeze([erste,...(sofort?[B]:[]),zweite]);
      const s=modell(folge);
      assert.equal(s.status,'bestritten');
      assert.equal(s.pro,0);
      assert.equal(s.contra,1);
      assert.equal(s.zeilen.filter(m=>m.aktiv).map(m=>m.id).join(''),'D');
      assert.equal(s.aushang,sofort?modell([erste]).status:'gestuetzt');
      assert.ok(s.offen);
      const fertig=modell([...folge,B]);
      assert.equal(fertig.offen,false);
      assert.equal(fertig.aushang,'bestritten');
      assert.deepEqual(fertig.log.slice(0,-1),s.log);
      assert.deepEqual(fertig.zeilen,s.zeilen);
      assert.equal(fertig.log.at(-1).aktion,B);
      assert.equal(fertig.log.length,folge.length+2);
    }
  }
});
test('Kein stilles Überschreiben und keine Berichtigung ohne Änderung',()=>{
  for(const folge of [[B],[W,W],[D,D],[W,B,B],[D,B,B],['freigeben']])
    assert.throws(()=>modell(folge),{name:'RangeError'});
  for(const falsch of [null,1,'',{}]) assert.throws(()=>modell(falsch),{name:'TypeError'});
  const s=modell();s.log[0].stand='falsch';s.zeilen[0].aktiv=false;
  assert.equal(modell().log[0].stand,'gestuetzt');
  assert.equal(modell().zeilen[0].aktiv,true);
});
