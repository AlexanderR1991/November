// SPDX-License-Identifier: MIT
import test from 'node:test';
import assert from 'node:assert/strict';
import schicht from './lage/schicht.js';

const de = (a,b) => a;
const en = (a,b) => b;
for (const wort of [de,en]) {
  const name = wort('Schichtwechsel','Changing the guard');
  test(name + ' · 27 Wege, Rücknahme und lokaler Spielverlauf', () => {
    const texte = new Set();
    function pruefe(weg) {
      const szene = schicht(weg, wort);
      if (weg.length < 3) {
        assert.equal(szene.protokoll, null);
        assert.equal(new Set(szene.wahl).size, 3);
        for (const i of szene.wahl.keys()) {
          pruefe([...weg,i]);
          assert.deepEqual(schicht(weg, wort), szene);
        }
        return;
      }
      const [eintrag, nachfrage, bericht] = weg;
      assert.deepEqual(szene.wahl, []);
      assert(texte.size < 27);
      assert(szene.protokoll.includes(name));
      assert.doesNotMatch(szene.protokoll, /undefined|null/);
      assert(szene.protokoll.includes(wort('Korrektur.', 'Correction.')));
      for (let i=0; i<3; i++) {
        const schritt = schicht(weg.slice(0,i), wort);
        assert(szene.protokoll.includes('› ' + schritt.wahl[weg[i]]));
      }
      texte.add(szene.protokoll);
      if (bericht === 0) {
        assert(szene.lage.startsWith('21:40 / '));
        assert.equal(szene.lage.includes(wort('Familie untergebracht.', 'Family housed.')),eintrag===0);
      } else if (bericht === 1) {
        assert(szene.lage.startsWith('22:00 / '));
        assert(!szene.lage.includes('Mira'));
      } else {
        assert(szene.lage.includes(wort('Kein Bericht', 'No report')));
      }
      const aktuell = bericht===1 ? szene.lage : szene.stimme;
      assert.equal(aktuell.includes(wort('Ankunft offen.', 'Arrival unconfirmed.')),nachfrage!==0);
      assert.equal(aktuell.includes(wort('bestätigt ihre Ankunft', 'confirms they have reached')),nachfrage===0);
      assert.equal(aktuell.includes(wort('Zwei Betten', 'Two beds')),nachfrage===1);
    }
    pruefe([]);
    assert.equal(texte.size, 27);
  });
}
test('Schichtwechsel · unbekannte Schritte ablehnen', () => {
  for (const weg of [true, null, [1,0,2,1], [1,3], [-1], [0.2], ['0'], [,1]]) {
    assert.throws(() => schicht(weg, de), RangeError);
  }
});
