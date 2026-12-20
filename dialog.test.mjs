import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import tisch from './dialog.js';

const {faelle, dialog, quelle} = tisch;
const sprachen = ['de', 'en'];
const wahlen = ['ja', 'nein', 'offen'];
const lesen = name => readFileSync(new URL(name, import.meta.url), 'utf8');

test('Die Fälle verweisen in beiden Sprachen auf dieselben Katalogfragen', () => {
  assert.deepEqual(faelle.map(f => f.id), ['N001', 'N002', 'N007']);
  for (const sprache of sprachen) {
    const ids = new Set(lesen(sprache === 'de' ? 'fragen.tsv' : 'fragen.en.tsv')
      .split('\n').map(zeile => zeile.split('\t')[0]));
    for (const fall of faelle) {
      assert(ids.has(fall.id));
      const {titel, lage, spuren, frage, einwand} = fall[sprache];
      assert.equal(spuren.length, 3);
      assert.equal(new Set(spuren).size, 3);
      for (const text of [titel, lage, ...spuren, frage, einwand]) {
        assert.equal(typeof text, 'string');
        assert(text.trim().length > 0);
      }
      assert(frage.endsWith('?'));
      assert.notEqual(fall.de.frage, fall.en.frage);
      assert.notEqual(fall.de.einwand, fall.en.einwand);
    }
  }
});

test('Zwölf Haushalte je Abstimmung, die Leserantwort ist keine dreizehnte Stimme', () => {
  const vorher = structuredClone(faelle);
  assert.deepEqual(faelle.map(f => f.stimmen), [
    {ja: 6, nein: 1, unbekannt: 5},
    {ja: 8, nein: 2, unbekannt: 2},
    {ja: 5, nein: 4, unbekannt: 3}
  ]);
  for (const {id, stimmen} of faelle) {
    assert.equal(stimmen.ja + stimmen.nein + stimmen.unbekannt, 12);
    for (const wahl of wahlen) dialog(id, wahl, 'de');
  }
  assert.deepEqual(faelle, vorher);
});

test('18 eigene Antwortpfade mit zwei Wechseln und je einer offenen Schlussfrage', () => {
  const anfaenge = new Set(), schluesse = new Set();
  for (const {id} of faelle) for (const wahl of wahlen) for (const sprache of sprachen) {
    const zeilen = dialog(id, wahl, sprache);
    assert.deepEqual(zeilen.map(z => z.rolle), ['Vera', 'November', 'Vera', 'November']);
    for (const z of zeilen) assert(z.text.trim().length > 0);
    assert(zeilen[3].text.endsWith('?'));
    anfaenge.add(zeilen[0].text);
    schluesse.add(zeilen[3].text);
    zeilen[0].text = 'Private Notiz';
    assert.notEqual(dialog(id, wahl, sprache)[0].text, 'Private Notiz');
  }
  assert.equal(anfaenge.size, 18);
  assert.equal(schluesse.size, 18);
});

test('Unklare Eingaben werden nie als Entscheidung gewertet', () => {
  for (const argumente of [
    [], ['N480', 'ja', 'de'], ['N001', 'ja', 'fr'], ['N001', '', 'de'],
    ['N001', true, 'de'], ['__proto__', 'nein', 'en'], ['N007', 'constructor', 'de']
  ]) assert.throws(() => dialog(...argumente), RangeError);
});

test('Mit festem Quellenstand auch ohne Browser, Netz und Node-Modulzugriff lesbar', () => {
  assert.equal(quelle.repo, 'AlexanderR1991/Vera');
  assert.match(quelle.sha, /^[a-f0-9]{40}$/);
  assert.equal(new Set(quelle.pfade).size, 5);
  for (const pfad of quelle.pfade) assert.match(pfad, /^docs\/[a-z-]+\.md$/);
  const api = runInNewContext(lesen('dialog.js') + '\nTisch', {});
  for (const {id} of faelle) for (const wahl of wahlen) for (const sprache of sprachen) {
    assert.deepEqual(structuredClone(api.dialog(id, wahl, sprache)), dialog(id, wahl, sprache));
  }
});
