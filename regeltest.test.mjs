import test from 'node:test';
import assert from 'node:assert/strict';
import { auswerten, hatAuftrag, pruefen } from './regeltest.mjs';

const person = (stimme, mandat = 'aktiv') => ({ stimme, mandat });
const erteilen = { thema: 'abend', art: 'erteilt', frei: true, ausdruecklich: true };
const widerrufen = { thema: 'abend', art: 'widerrufen' };

test('Keine Ja- oder Nein-Stimme ergibt keinen Prozentwert', () => {
  const r = auswerten(['enthaltung', 'schweigen', 'ausgeschlossen'].map(s => person(s)));
  assert.equal(r.abgegeben, 0);
  assert.equal(r.anteilJa, null);
  assert.equal(r.nurJa, false);
  assert.equal(r.alleJa, false);
  assert.deepEqual(r.anzahl, { ja: 0, nein: 0, enthaltung: 1, schweigen: 1, ausgeschlossen: 1 });
});

test('Enthaltung, Schweigen und Ausschluss bleiben unterscheidbar', () => {
  for (const s of ['enthaltung', 'schweigen', 'ausgeschlossen']) {
    const r = auswerten([person('ja'), person(s)]);
    assert.equal(r.anzahl[s], 1);
    assert.equal(r.anteilJa, 1);
    assert.equal(r.nurJa, true);
    assert.equal(r.alleJa, false);
    assert.equal(r.gemeinsamesJa, false);
  }
  assert.equal(auswerten([person('ja'), person('nein')]).anteilJa, 0.5);
});

test('Dieselbe Abstimmung, andere Reichweite der Vertretung', () => {
  const a = person('ja');
  assert.equal(auswerten([a, a]).gemeinsamesJa, true);
  for (const m of ['fehlt', 'vermutet', 'erzwungen', 'sachfremd', 'widerrufen']) {
    const r = auswerten([a, person('ja', m)]);
    assert.equal(r.alleJa, true);
    assert.deepEqual(r.vertreten, [0]);
    assert.equal(r.gemeinsamesJa, false);
  }
  const dissent = auswerten([person('nein')]);
  assert.equal(dissent.alleVertreten, true);
  assert.equal(dissent.gemeinsamesJa, false);
});

test('Nur ein neuer, freier und ausdrücklicher Auftrag zur selben Frage stellt die Vollmacht wieder her', () => {
  const log = [erteilen, widerrufen];
  assert.equal(hatAuftrag(log, 'abend'), false);
  for (const patch of [{ thema: 'eintritt' }, { frei: false }, { ausdruecklich: false }, { frei: 'ja' }]) {
    assert.equal(hatAuftrag([...log, { ...erteilen, ...patch }], 'abend'), false);
  }
  assert.equal(hatAuftrag([...log, erteilen], 'abend'), true);
  assert.equal(hatAuftrag([erteilen, { ...widerrufen, thema: 'eintritt' }], 'abend'), true);
});

test('Eine offene Gruppe erlaubt nur Aussagen über die erfassten Personen', () => {
  const r = auswerten([person('ja')], false);
  assert.equal(r.anteilJa, 1);
  assert.deepEqual(r.vertreten, [0]);
  assert.equal(r.alleJa || r.alleVertreten || r.gemeinsamesJa, false);
});

test('Leere Gruppen und ungültige Einträge ergeben keine Entscheidung', () => {
  for (const g of [[], [null], [person('vielleicht')], [person('ja', 'toString')], new Array(1)]) {
    assert.throws(() => auswerten(g), TypeError);
  }
  assert.throws(() => auswerten([person('ja')], null), TypeError);
  assert.throws(() => hatAuftrag([{ ...erteilen, art: 'unbekannt' }], 'abend'), TypeError);
});

test('Vollständige Enumeration stimmt mit der kombinatorischen Zählung überein', () => {
  const { gesamt, bericht } = pruefen();
  const summe = fn => [1, 2, 3].reduce((s, n) => s + fn(n), 0);
  assert.equal(gesamt, summe(n => 30 ** n));
  const nurJa = summe(n => (4 ** n - 3 ** n) * 6 ** n);
  const alleJa = summe(n => 6 ** n);
  const mandat = summe(n => 5 ** n);
  const beide = 3;
  assert.deepEqual(bericht.map(b => [b.voraussetzung, b.gegenfaelle, b.erster?.length ?? 0]), [
    [nurJa, nurJa - alleJa, 2], [alleJa, alleJa - beide, 1],
    [mandat, mandat - beide, 1], [beide, 0, 0]
  ]);
});
