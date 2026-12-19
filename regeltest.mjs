// Endliches Gedankenexperiment. Jede Position im Array bezeichnet eine eigene Person.
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

const stimmen = ['ja', 'nein', 'enthaltung', 'schweigen', 'ausgeschlossen'];
const auftrag = { thema: 'abend', art: 'erteilt', frei: true, ausdruecklich: true };
const widerruf = { thema: 'abend', art: 'widerrufen' };
const verlauf = {
  fehlt: [],
  vermutet: [{ ...auftrag, ausdruecklich: false }],
  erzwungen: [{ ...auftrag, frei: false }],
  sachfremd: [{ ...auftrag, thema: 'eintritt' }],
  widerrufen: [auftrag, widerruf],
  aktiv: [auftrag]
};

// Ein Auftrag gilt für eine bestimmte Sachfrage. Ereignisse sind zeitlich geordnet.
export function hatAuftrag(ereignisse, thema) {
  if (!Array.isArray(ereignisse) || !['abend', 'eintritt'].includes(thema)) {
    throw new TypeError('Erwartet werden eine Ereignisliste und ein bekanntes Thema.');
  }
  let gilt = false;
  for (const e of ereignisse) {
    if (!e || !['abend', 'eintritt'].includes(e.thema) ||
        !['erteilt', 'widerrufen'].includes(e.art)) {
      throw new TypeError('Unbekanntes Ereignis.');
    }
    if (e.thema !== thema) continue;
    if (e.art === 'widerrufen') gilt = false;
    else if (e.frei === true && e.ausdruecklich === true) gilt = true;
  }
  return gilt;
}

export function auswerten(gruppe, vollstaendig = true) {
  if (!Array.isArray(gruppe) || !gruppe.length || typeof vollstaendig !== 'boolean') {
    throw new TypeError('Eine nichtleere Gruppe und ein bekannter Prüfrahmen sind nötig.');
  }
  const anzahl = Object.fromEntries(stimmen.map(s => [s, 0]));
  const vertreten = [];
  for (const [i, person] of gruppe.entries()) {
    if (!person || !stimmen.includes(person.stimme) ||
        typeof person.mandat !== 'string' || !Object.hasOwn(verlauf, person.mandat)) {
      throw new TypeError('Unbekannte Stimme oder Vollmacht.');
    }
    anzahl[person.stimme]++;
    if (hatAuftrag(verlauf[person.mandat], 'abend')) vertreten.push(i);
  }
  const abgegeben = anzahl.ja + anzahl.nein;
  const alleJa = vollstaendig && anzahl.ja === gruppe.length;
  const alleVertreten = vollstaendig && vertreten.length === gruppe.length;
  return {
    anzahl, vertreten, abgegeben,
    anteilJa: abgegeben ? anzahl.ja / abgegeben : null,
    nurJa: abgegeben > 0 && anzahl.nein === 0,
    alleJa, alleVertreten,
    gemeinsamesJa: alleJa && alleVertreten
  };
}

function* gruppen(n) {
  if (n === 0) {
    yield [];
    return;
  }
  for (const rest of gruppen(n - 1)) {
    for (const stimme of stimmen) {
      for (const mandat of Object.keys(verlauf)) yield [...rest, { stimme, mandat }];
    }
  }
}

export function pruefen() {
  const regeln = [
    ['Nur Ja-Stimmen ⇒ alle haben zugestimmt', r => r.nurJa, r => r.alleJa],
    ['Alle haben zugestimmt ⇒ alle haben mich beauftragt', r => r.alleJa, r => r.alleVertreten],
    ['Alle haben mich beauftragt ⇒ alle haben zugestimmt', r => r.alleVertreten, r => r.alleJa],
    ['Gemeinsames Ja ⇒ keine abweichende Stimme und keine fehlende Vollmacht',
      r => r.gemeinsamesJa, (_, g) => g.every(p => p.stimme === 'ja' && p.mandat === 'aktiv')]
  ];
  const bericht = regeln.map(([satz]) => ({ satz, voraussetzung: 0, gegenfaelle: 0, erster: null }));
  let gesamt = 0;
  for (let n = 1; n <= 3; n++) {
    for (const g of gruppen(n)) {
      gesamt++;
      const r = auswerten(g);
      // Unabhängige Kontrolle am benannten Verlauf, ohne den Ereigniscode zu wiederholen.
      assert.deepEqual(r.vertreten, g.flatMap((p, i) => p.mandat === 'aktiv' ? [i] : []));
      assert.equal(r.gemeinsamesJa, g.every(p => p.stimme === 'ja' && p.mandat === 'aktiv'));
      // Sobald die Liste unvollständig sein kann, entfällt jeder Gesamtanspruch.
      const offen = auswerten(g, false);
      assert.equal(offen.alleJa || offen.alleVertreten || offen.gemeinsamesJa, false);
      for (const [i, [, wenn, dann]] of regeln.entries()) {
        if (!wenn(r, g)) continue;
        const b = bericht[i];
        b.voraussetzung++;
        if (dann(r, g)) continue;
        b.gegenfaelle++;
        b.erster ??= g;
      }
    }
  }
  return { gesamt, bericht };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { gesamt, bericht } = pruefen();
  console.log(`November · ${gesamt} fiktive Gruppenbelegungen mit je 1 bis 3 Personen`);
  for (const b of bericht) {
    console.log(`\n${b.satz}\n  ${b.gegenfaelle} Gegenfälle bei ${b.voraussetzung} erfüllten Voraussetzungen.`);
    if (b.erster) console.log('  Kleinster Fall · ' + b.erster.map((p, i) =>
      `${'ABC'[i]} (${p.stimme}, Vollmacht ${p.mandat})`).join(' · '));
  }
  console.log('\nBei offener Gruppengrenze wurde kein Gesamtanspruch abgeleitet.');
  console.log('Die Fallzahlen sind keine Umfrageergebnisse.');
}
