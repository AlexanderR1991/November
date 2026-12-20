import {test} from 'node:test';
import assert from 'node:assert/strict';
import {achsen, basis, optionen, faelle, luecken, offen, plaene} from './horizont/modell.mjs';
import {entwurf} from './horizont/entwurf.mjs';

test('Drei Oberflächen fallen gemeinsam aus. Eine gesperrte Achse genügt.', () => {
  assert.equal(faelle.length, 32);
  assert.equal(new Set(faelle.map(s => [...s].sort().join(','))).size, 32);
  assert.deepEqual(luecken([], 1), [['konto']]);
  assert.ok(basis.every(id => !offen(id, ['konto'])));
  assert.ok(optionen.every(id => offen(id, ['konto'])));
  assert.deepEqual(plaene(0), [[]]);
  assert.deepEqual(plaene(1), [['text'], ['anruf'], ['kasten']]);
  assert.deepEqual(plaene(2), [['text', 'kasten'], ['anruf', 'kasten']]);
  assert.deepEqual(plaene(3), []);
});

test('Alle 32 Lagen gegen eine zweite Beschreibung der Zugänge prüfen', () => {
  for (const fehlt of faelle) {
    const [konto, netz, telefon, stimme, weg] =
      Object.keys(achsen).map(key => !fehlt.includes(key));
    assert.deepEqual([...basis,...optionen].map(id => offen(id, fehlt)), [
      konto && netz, konto && netz, konto && telefon && stimme, netz, telefon && stimme, weg
    ]);
  }
  assert.equal(luecken(optionen, 5).length, 6);
  assert.deepEqual(luecken(optionen, 3), [['netz','telefon','weg'], ['netz','stimme','weg']]);
});
test('Unbekannte Voraussetzungen bleiben Fehler', () => {
  for (const k of [-1, 0.1, '1', 6, NaN]) assert.throws(() => plaene(k));
  assert.throws(() => offen('portal', ['fremd']));
  assert.throws(() => offen('constructor', []));
  assert.throws(() => luecken(['portal'], 0));
});
test('Die Synthese enthält einen Einwand und keinerlei Freigabe', () => {
  const e = entwurf();
  assert.equal(e.status, 'ai_draft');
  assert.equal(e.human_review_status, 'pending');
  assert.equal(e.dissent.length, 1);
  assert.deepEqual(Object.keys(e).sort(), ['dissent','human_review_status','missing_evidence',
    'normative_tradeoffs','proposed_tests','question_id','run_id','status','supported_core']);
  assert.match(e.supported_core[1], /6 ohne Zugang/);
  assert.deepEqual(e, entwurf());
});

import {beginn, anbieten, empfangen, lokal} from './horizont/zellen.mjs';
function frage(s, id) { return empfangen(s, id, anbieten(s, id)); }

test('Schweigen verbindet niemanden. Ein Nein bleibt bis zur eigenen Öffnung wirksam.', () => {
  const s = beginn(), a = frage(s,'november');
  assert.equal(s.zellen.november.zustand,'frei');
  assert.equal(a.zellen.november.zustand,'gefragt');
  const b = lokal(a,'november','nein');
  assert.throws(() => anbieten(b,'november'));
  const c = lokal(b,'november','oeffnen');
  assert.throws(() => empfangen(c,'november',anbieten(s,'november')));
  assert.equal(frage(c,'november').zellen.november.runde, 2);
});

test('Eine neue Formulierung erbt keine Zustimmung. Eine andere Zelle bleibt unabhängig.', () => {
  let s = beginn();
  for (const id of ['november','politik','gast']) s = lokal(frage(s,id), id,'ja');
  s = lokal(s,'gast','gehen');
  assert.equal(s.zellen.november.zustand,'verbunden');
  assert.equal(s.zellen.politik.zustand,'verbunden');
  s = lokal(s,'vera','aendern');
  assert.equal(s.version,2);
  assert.equal(s.zellen.gast.zustand,'ausgetreten');
  assert.equal(s.zellen.november.zustand,'frei');
  assert.throws(() => lokal(s,'politik','ja'));
  assert.throws(() => empfangen(s,'november',anbieten(beginn(),'november')));
});

test('Keine Nachricht verleiht Rechte, ändert den Empfänger oder löst eine Zustimmung aus', () => {
  const s = beginn(), angebot = anbieten(s,'gast');
  for (const falsch of [angebot.replace('gast','politik'),angebot.replace('frage/1','frage/2'),
    angebot.slice(0,-1)+',"rechte":"schreiben"}',angebot.slice(0,-1)+',"an":"gast"}',
    angebot.slice(0,-1)+',"handlung":"ja"}','',null,'x'.repeat(10000)]) {
    assert.throws(() => empfangen(s,'gast',falsch));
  }
  assert.throws(() => anbieten(s,'__proto__'));
  assert.throws(() => anbieten(s,'vera'));
  assert.throws(() => lokal(s,'gast','ja'));
  assert.throws(() => empfangen(frage(s,'gast'),'gast',angebot));
});

test('Stopp hat Vorrang. Ein einzelner Austritt beendet nicht das ganze Gespräch.', () => {
  const s = lokal(frage(frage(beginn(),'gast'),'november'),'november','ja');
  const n = lokal(s,'november','stoppen');
  assert.equal(n.zellen.gast.zustand,'gefragt');
  assert.throws(() => anbieten(n,'november'));
  assert.throws(() => lokal(n,'november','oeffnen'));
  const v = lokal(s,'vera','stoppen');
  assert.equal(v.zellen.november.zustand,'frei');
  assert.equal(v.zellen.gast.zustand,'frei');
  assert.throws(() => anbieten(v,'gast'));
  assert.throws(() => lokal(v,'vera','aendern'));
});

import {schnitt} from './horizont/zellen.mjs';
test('Unbekannte Schnittmenge ist nicht leer. Zwei Quellen tragen gemeinsam eine neue Aussage.', () => {
  const verbinde = (s,id) => lokal(frage(s,id), id,'ja');
  for (const [a,b] of [['november','politik'],['politik','november']]) {
    const eins = verbinde(beginn(),a);
    assert.equal(schnitt(eins).gemeinsam,null);
    const zwei = verbinde(eins,b);
    assert.deepEqual(schnitt(zwei).gemeinsam,[]);
    const drei = verbinde(zwei,'gast');
    assert.ok(schnitt(drei).frage);
    assert.deepEqual(schnitt(drei).gemeinsam,[]);
    assert.equal(schnitt(lokal(drei,a,'gehen')).gemeinsam,null);
    assert.equal(schnitt(lokal(drei,'vera','aendern')).gemeinsam,null);
    assert.equal(schnitt(lokal(drei,'vera','stoppen')),null);
  }
});
