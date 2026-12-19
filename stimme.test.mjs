import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const {trainiere,perspektive}=runInNewContext(read('modell.js')+'\n'+read('stimme.js')+'\n({trainiere,perspektive})');
const rows=lang=>read(lang==='en'?'fragen.en.tsv':'fragen.tsv').trim().split(/\r?\n/).slice(1).map(l=>l.split('\t'));
const en=rows('en'),de=rows('de'),model=trainiere(en,'en');
test('Die elfte Stimme folgt aus der aktuellen Suche in beiden Ansichten',()=>{
 for(const [text,first,other] of [['What is belonging?','N024','N015'],['Who should decide about my life?','N022','N018']]){
  const list=model.suche(text,en.length);
  for(const rows of [de,en]){
   const p=perspektive(list,rows);
   assert.equal(p.place,11);assert.equal(p.first[0],first);assert.equal(p.other[0],other);
   assert.equal(perspektive(list.slice(0,5),rows),null);
  }
  assert(model.rueckfrage(text).includes(perspektive(list,en).other[1]));
 }
});
test('Bei einer anderen Reihenfolge verschiebt sich der Rang, bei leeren Listen bleibt er offen',()=>{
 assert.equal(perspektive([],de),null);
 assert.equal(perspektive([{id:'N024'},{id:'N015'}],de).place,2);
});
test('Die englische Rückfrage kann ein Thema jenseits der Vorschau benennen',()=>{
 const response=model.antwort('What is belonging?');
 assert.deepEqual(response.treffer.slice(0,5),model.suche('What is belonging?'));
 assert.match(response.frage,/Displacement and belonging/);
 assert.equal(response.treffer[10].id,'N015');
 assert.equal(model.antwort('N015').frage,null);
 assert.equal(model.antwort('').treffer.length,0);
});
