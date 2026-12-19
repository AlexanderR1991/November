import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const {werte, pruefe, neu, schritt, bilanz} = require('./kern.js');
const belege = ['nein', 'offen', 'ja'];
const wahlen = [0, 1, 2];

test('Neun Belegpaare nach eigener Solltabelle, auch bei offener Akte', () => {
  // Zeilen = Akte, Spalten = Zusatz. Ein Nein widerspricht der Behauptung.
  const soll = {
    nein:  {nein: 'nein', offen: 'nein',  ja: 'nein'},
    offen: {nein: 'nein', offen: 'offen', ja: 'offen'},
    ja:    {nein: 'nein', offen: 'offen', ja: 'ja'}
  };
  assert.deepEqual(werte, belege);
  for (const akte of belege) for (const zusatz of belege) {
    assert.deepEqual(pruefe(akte, zusatz), {vorher: akte, nachher: soll[akte][zusatz]});
  }
});

test('Leere und unbekannte Belege, falsche Schritte und ungültige Zuordnungen ablehnen', () => {
  const leer = Object.freeze(neu());
  assert.deepEqual(leer, {erst: null, beleg: 'nein', zuletzt: null, einwand: '', widerspruch: false});
  for (const [feld, wert] of [['beleg', 'ja'], ['zuletzt', 0], ['einwand', 'Warum?']]) {
    assert.throws(() => schritt(leer, feld, wert), /Zuerst/);
  }
  const stand = Object.freeze(schritt(leer, 'erst', 1));
  for (const wert of [undefined, null, false, 0, '', 'Ja', ' ja', 'unbekannt', ['ja'], {}]) {
    assert.throws(() => pruefe(wert, 'ja'), TypeError);
    assert.throws(() => pruefe('ja', wert), TypeError);
    assert.throws(() => schritt(stand, 'beleg', wert), TypeError);
  }
  for (const feld of ['erst', 'zuletzt']) {
    for (const wert of [-1, 3, 0.5, NaN, '0', false, null, undefined]) {
      assert.throws(() => schritt(stand, feld, wert), TypeError);
    }
  }
  assert.throws(() => schritt(stand, 'anderes', 1), TypeError);
});

test('Einwand bleibt beim Wechsel des Belegs erhalten, die Schlusswahl wird neu geöffnet', () => {
  const initial = Object.freeze(schritt(neu(), 'erst', 2));
  const wortlaut = 'ä'.repeat(800);
  const notiert = Object.freeze(schritt(initial, 'einwand', wortlaut));
  for (const wert of [wortlaut + '!', null, 5, {}]) {
    assert.throws(() => schritt(notiert, 'einwand', wert), TypeError);
  }
  for (const alt of belege) for (const beleg of belege) {
    const erledigt = Object.freeze(schritt(schritt(notiert, 'beleg', alt), 'zuletzt', 0));
    const stand = Object.freeze(schritt(erledigt, 'beleg', beleg));
    assert.deepEqual(stand, {erst: 2, beleg, zuletzt: alt === beleg ? 0 : null, einwand: wortlaut, widerspruch:false});
    assert.equal(bilanz([stand]).gelesen, alt === beleg ? 1 : 0);
    assert.deepEqual(schritt(stand, 'einwand', ''), {...stand, einwand: '', widerspruch: false});
    assert.deepEqual(schritt(stand, 'erst', 1), {...neu(), erst: 1});
    assert.deepEqual(erledigt, {erst: 2, beleg: alt, zuletzt: 0, einwand: wortlaut, widerspruch:false});
  }
  assert.equal(initial.einwand, '');
});

test('Bilanz trennt unvollständige Fälle, offene Positionen und Beleglücken', () => {
  const leer = {gelesen: 0, offen: 0, bewegt: 0, luecken: 0};
  assert.deepEqual(bilanz([]), leer);
  const akten = Object.freeze([
    neu(), schritt(neu(), 'erst', 1),
    {erst: 0, beleg: 'ja', zuletzt: 2, einwand: 'Noch eine Frage'},
    {erst: 1, beleg: 'nein', zuletzt: 1, einwand: ''},
    {erst: 2, beleg: 'offen', zuletzt: 0, einwand: ''}
  ].map(Object.freeze));
  const vorher = structuredClone(akten);
  assert.deepEqual(bilanz(akten.slice(0, 2)), leer);
  assert.deepEqual(bilanz(akten), {gelesen: 3, offen: 1, bewegt: 2, luecken: 2});
  assert.deepEqual(akten, vorher);
});

test('Vier vollständige, deckungsgleiche Fälle auf Deutsch und Englisch', () => {
  const WachFaelle = require('./faelle.js');
  const katalog = ['de', 'en'].map(sprache => WachFaelle(sprache));
  for (const faelle of katalog) {
    assert.ok(Array.isArray(faelle));
    assert.equal(faelle.length, 4);
    assert.equal(new Set(faelle.map(f => f.id)).size, 4);
    for (const f of faelle) {
      function text(s, feld) {
        assert.ok(typeof s === 'string' && s.trim().length > 0, f.id + ' / ' + feld);
      }
      for (const feld of ['id', 'name', 'ort', 'frage', 'lage', 'stimme', 'zitat', 'akte',
        'behauptung', 'kriterium', 'last', 'grenze']) text(f[feld], feld);
      for (const [feld, anzahl] of [['wahl', 2], ['kosten', 3], ['zustand', 3]]) {
        assert.ok(Array.isArray(f[feld]));
        assert.equal(f[feld].length, anzahl);
        for (const s of f[feld]) text(s, feld);
      }
      assert.equal(new Set(f.wahl).size, 2);
      assert.deepEqual(Object.keys(f.belege).sort(), [...belege].sort());
      for (const b of belege) text(f.belege[b], b);
    }
  }
  const [de, en] = katalog;
  assert.deepEqual(de.map(f => f.id), en.map(f => f.id));
  de.forEach((f, i) => assert.notEqual(f.frage, en[i].frage, f.id));
});

test('27 Wege pro Fall und Sprache, ohne Veränderung der bisherigen Antworten', () => {
  const WachFaelle = require('./faelle.js');
  for (const sprache of ['de', 'en']) for (const f of WachFaelle(sprache)) {
    const vorher = structuredClone(f);
    const wege = [];
    for (const erst of wahlen) for (const beleg of belege) for (const zuletzt of wahlen) {
      const beginn = Object.freeze(schritt(neu(), 'erst', erst));
      const probe = Object.freeze(schritt(beginn, 'beleg', beleg));
      const ergebnis = Object.freeze(schritt(probe, 'zuletzt', zuletzt));
      assert.ok(f.kosten[erst] && f.belege[beleg] && f.zustand[zuletzt], f.id);
      assert.deepEqual(beginn, {...neu(), erst});
      assert.deepEqual(probe, {...neu(), erst, beleg});
      assert.deepEqual(ergebnis, {erst, beleg, zuletzt, einwand: '', widerspruch: false});
      assert.deepEqual(bilanz([ergebnis]), {
        gelesen: 1, offen: Number(zuletzt === 2), bewegt: Number(erst !== zuletzt),
        luecken: Number(beleg !== 'ja')
      });
      wege.push(ergebnis);
    }
    assert.deepEqual(bilanz(Object.freeze(wege)), {gelesen: 27, offen: 9, bewegt: 18, luecken: 18});
    assert.deepEqual(f, vorher);
  }
});

test('Der Einwand gegen die Regel übersteht Wechsel und Gegenprobe, ohne Personen zu bewerten',()=>{
  const z = schritt(neu(),'erst',1);
  assert.throws(()=>schritt(z,'widerspruch',1),TypeError);
  const a = schritt(schritt(z,'widerspruch',true),'beleg','ja');
  const b = schritt(a,'zuletzt',1);
  assert.equal(b.widerspruch,true);
  assert.equal(pruefe('ja',b.beleg).nachher,'ja');
  assert.deepEqual(bilanz([b]),bilanz([schritt(b,'widerspruch',false)]));
});
