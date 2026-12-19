import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { erkunde } from './erkunden.mjs';

const rows=[
  ['N001','Schule','Würde','Geduld','Wer spricht für das Kind?'],
  ['N002','Schule','Würde','Mut','Wer fragt nach dem Zeugnis?'],
  ['N003','Bühne','Mut','WU\u0308RDE','Wer entscheidet über den Applaus?'],
  ['N004','Bahnhof','Geduld','Würde','Wer wartet auf den letzten Zug?'],
  ['N005','Schule','Freiheit','Treue','Wer fehlt beim Ausflug?'],
  ['N006','Schule','Freiheit','Neugier','Wie frei ist Forschung?']
];
const run = (...args) => spawnSync(process.execPath,[fileURLToPath(new URL('erkunden.mjs',import.meta.url)),...args],{encoding:'utf8'});

test('Querverweise zeigen gemeinsame Werte in anderen Themen und zählen jede Frage nur einmal',()=>{
  const r=erkunde(['quer','n001'],rows);
  assert.equal(r.total,2);
  assert.deepEqual(r.results.map(q=>[q.id,q.shared]),[['N004',['Würde','Geduld']],['N003',['Würde']]]);
  assert.match(r.prompt,/Würde.*Geduld/);
  assert.deepEqual(erkunde(['quer','N005'],rows).results,[]);
});

test('Ein Thema kann denselben Wert mehrfach nennen',()=>{
  const r=erkunde(['bestand','--json'],rows);
  assert.deepEqual([r.questions,r.topics,r.values,r.oneTopic,r.singletons],[6,3,6,3,2]);
  assert.deepEqual(r.results.find(x=>x.value==='Freiheit').ids,['N005','N006']);
  const brief=erkunde(['bestand','--limit','1'],rows);
  assert.equal(brief.results.length,1);
  assert.equal(brief.oneTopic,r.oneTopic);
});

test('Die englische Suche liefert Wortbelege, unbekannte Anfragen liefern eine Rückfrage',()=>{
  const en=[['N001','Stage','Trust','Privacy','May we share these stories?']];
  const r=erkunde(['--en','search','story'],en);
  assert.equal(r.results[0].terms[0],'stories');
  assert.match(erkunde(['links','N001','--en'],en).prompt,/Trust.*Privacy/);
  const none=erkunde(['--en','search','???'],en);
  assert.equal(none.total,0);
  assert.match(none.prompt,/^Who/);
});

test('Ungültige Eingaben und Steuerzeichen werden abgewiesen',()=>{
  for(const args of [['quer','N000'],['suche'],['suche','Zug','--limit','0'],['bestand','--limit','1.5'],['bestand','Text'],['--x']])
    assert.throws(()=>erkunde(args,rows));
  assert.throws(()=>erkunde(['bestand'],rows.concat([rows[0]])));
  assert.throws(()=>erkunde(['bestand'],[['N001','A','B','C','\x1b[32mText?']]));
});

test('Echte CLI lädt ihren Katalog unabhängig vom Aufrufordner und trennt Fehler von Daten',()=>{
  const search=run('suche','N001','--json');
  assert.equal(search.status,0,search.stderr);
  assert.equal(JSON.parse(search.stdout).results[0].id,'N001');
  const error=run('quer','INVALID','--json');
  assert.equal(error.status,2);
  assert.equal(error.stdout,'');
  assert.equal(typeof JSON.parse(error.stderr).error,'string');
});

test('Beide mitgelieferten Kataloge erlauben Suche, Verweise und vollständige Auszählung',()=>{
  for (const flags of [[],['--en']]) {
    const result=erkunde(['search','N001',...flags]);
    const links=erkunde(['links','N001','--limit','99999',...flags]);
    assert.equal(result.results[0].question,links.source.question);
    assert.ok(links.results.some(q=>q.id==='N262'));
    for (const q of links.results) {
      assert.notEqual(q.topic,links.source.topic);
      assert.ok(q.shared.length>0);
    }
    const audit=erkunde(['audit','--json',...flags]);
    assert.ok(audit.questions>=480 && audit.topics>=48);
    assert.equal(audit.results.length,audit.oneTopic);
    assert.equal(audit.results.filter(v=>v.ids.length===1).length,audit.singletons);
  }
  const en=run('search','trust','--en','--json','--limit','1');
  assert.equal(en.status,0,en.stderr);
  assert.equal(JSON.parse(en.stdout).lang,'en');
  assert.equal(JSON.parse(en.stdout).results.length,1);
});
