import test from 'node:test';
import assert from 'node:assert/strict';
import {hochwasser, pruefstand} from './pruefstand.mjs';

const id = 'NV–249';
const thw = 'Technisches Hilfswerk';

test('Jeder Durchlauf zeigt dieselben sechs Zustände der zwei Geräte', () => {
  const verlauf = hochwasser();
  assert.deepEqual(verlauf, hochwasser());
  assert.deepEqual(verlauf.map(({leitstelle: l, fahrzeug: f}) => [l.fassung, f.fassung, f.status]), [
    ['A', 'A', 'freigegeben'],
    ['A-D', 'A', 'offline · veraltet'],
    ['E-F', 'A', 'offline · veraltet'],
    ['E-F', 'E-F', 'ohne Freigabe'],
    ['E-F', 'E-F', 'freigegeben'],
    ['E-F', 'E-F', 'zurückgezogen']
  ]);
  for (const {fahrzeug} of verlauf) {
    if (fahrzeug.status !== 'freigegeben') assert.equal(fahrzeug.text, null);
  }
  assert.match(verlauf[4].fahrzeug.text, /Straße/);
  assert.match(verlauf[5].leitstelle.text, /Fußgänger/);
});

test('Gleiche Fassung in zwei Einsätzen oder Rollen gibt keine fremde Ansicht frei', () => {
  const {geraet, entscheide} = pruefstand();
  const a = geraet(id, 'Leitstelle');
  const b = geraet('NV–247', 'Leitstelle');
  const c = geraet(id, thw);
  entscheide(id, 'Leitstelle', 'A', 'freigeben');
  assert.equal(a.kopie()(b), false);
  assert.equal(b.ansicht().text, null);
  assert.equal(c.ansicht().text, null);
  assert.throws(() => geraet('NV–000', 'Leitstelle'), /Einsatz/);
  assert.throws(() => entscheide(id, 'Feuerwehr', 'A', 'freigeben'), /Rolle/);
});

test('Doppelte Zustellung, überholte Freigaben und späte Kopien bleiben wirkungslos', () => {
  const {geraet, entscheide, weiter} = pruefstand();
  const tablet = geraet(id, thw);
  entscheide(id, thw, 'A', 'freigeben');
  const alt = tablet.kopie();
  assert.equal(alt(tablet), false);
  weiter(id);
  assert.throws(() => entscheide(id, thw, 'A', 'freigeben'), /überholt/);
  assert.equal(alt(tablet), false);
  assert.equal(tablet.ansicht().text, null);
  assert.equal(tablet.ansicht().fassung, 'A-D');
});

test('Zwei Geräte derselben Rolle verarbeiten Trennung und Stummschaltung unabhängig', () => {
  const {geraet, entscheide} = pruefstand();
  const a = geraet(id, thw);
  const b = geraet(id, thw);
  b.trennen();
  entscheide(id, thw, 'A', 'freigeben');
  assert.ok(a.ansicht().text);
  const kopie = a.kopie();
  assert.equal(kopie(b), false);
  a.hinweiseAn(false);
  assert.equal(a.ansicht().text, null);
  entscheide(id, thw, 'A', 'widerrufen');
  b.abgleichen();
  assert.equal(kopie(b), false);
  a.hinweiseAn(true);
  assert.deepEqual(a.ansicht(), b.ansicht());
  assert.equal(b.ansicht().status, 'zurückgezogen');
  assert.equal(a.ansicht().text, null);
  assert.throws(() => entscheide(id, thw, 'A', 'freigeben'), /Übergang/);
});
