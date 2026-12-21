// Lokale Modellprobe mit den vier fiktiven Fällen der Lagekarte.
// Alle Beteiligten laufen im selben Prozess. Keine Geräte, Uhren oder Netze.
import beispiele from '../lage/faelle.js';
import Lage from '../lage/modell.js';

export function pruefstand() {
  const empfaenger = new WeakMap();
  const faelle = new Map(beispiele(de => de).map(fall => [
    fall.id, {fall, phase: 2, folge: 1, freigaben: new Map(), geraete: new Set()}
  ]));

  function suche(id, rolle) {
    const fall = faelle.get(id);
    if (!fall) throw new Error('Unbekannter Einsatz');
    if (!fall.fall.rollen.includes(rolle)) throw new Error('Unbekannte Rolle');
    return fall;
  }

  // Ein vollständiger Stand pro Rolle. Eine Rücknahme muss auch ohne
  // neuen Meldungstext eine höhere Folgenummer erhalten.
  function paket(z, rolle) {
    const {fall, phase, folge, freigaben} = z;
    const fassung = Lage.sicht(fall, phase).revision;
    const status = freigaben.get(rolle) ?? 'ohne Freigabe';
    const text = status === 'freigegeben'
      ? fall.hinweise[phase - 2][fall.rollen.indexOf(rolle)] : null;
    return Object.freeze({id: fall.id, rolle, fassung, folge, status, text});
  }

  function melde(z) {
    z.folge++;
    for (const empfang of z.geraete) empfang();
  }

  function weiter(id) {
    const z = faelle.get(id);
    if (!z || z.phase >= 4) throw new Error('Kein weiterer Meldungsstand');
    z.phase++;
    z.freigaben.clear();
    melde(z);
  }

  function entscheide(id, rolle, fassung, aktion) {
    const z = suche(id, rolle);
    const stand = paket(z, rolle);
    if (stand.fassung !== fassung) throw new Error('Fassung überholt');
    if (aktion === 'freigeben' && stand.status === 'ohne Freigabe') {
      z.freigaben.set(rolle, 'freigegeben');
    } else if (aktion === 'widerrufen' && stand.status === 'freigegeben') {
      z.freigaben.set(rolle, 'zurückgezogen');
    } else {
      throw new Error('Ungültiger Übergang');
    }
    melde(z);
  }

  function geraet(id, rolle) {
    const z = suche(id, rolle);
    let lokal = paket(z, rolle);
    let online = true;
    let hinweise = true;
    function empfange(p) {
      if (!online || p.id !== id || p.rolle !== rolle || p.folge <= lokal.folge) return false;
      lokal = p;
      return true;
    }
    z.geraete.add(() => empfange(paket(z, rolle)));
    const client = Object.freeze({
      trennen() { online = false; },
      abgleichen() {
        // Erst den aktuellen Gesamtstand übernehmen, dann Kopien zulassen.
        lokal = paket(z, rolle);
        online = true;
      },
      hinweiseAn(an) { hinweise = an === true; },
      ansicht() {
        const status = online ? lokal.status : 'offline · veraltet';
        return {...lokal, status, text: online && hinweise ? lokal.text : null};
      },
      // Für die Gegenprobe eine alte, bereits erzeugte Kopie verzögert zustellen.
      kopie() {
        const alt = lokal;
        return ziel => empfaenger.get(ziel)?.(alt) ?? false;
      }
    });
    empfaenger.set(client, empfange);
    return client;
  }
  return {geraet, entscheide, weiter};
}

export function hochwasser() {
  const {geraet, entscheide, weiter} = pruefstand();
  const id = 'NV–249';
  const leitstelle = geraet(id, 'Leitstelle');
  const fahrzeug = geraet(id, 'Technisches Hilfswerk');
  const protokoll = [];
  function notiere(schritt) {
    protokoll.push({schritt, leitstelle: leitstelle.ansicht(), fahrzeug: fahrzeug.ansicht()});
  }
  function freigeben(rolle) {
    entscheide(id, rolle, leitstelle.ansicht().fassung, 'freigeben');
  }
  freigeben('Leitstelle');
  freigeben('Technisches Hilfswerk');
  notiere('Getrennte Freigaben');
  fahrzeug.trennen();
  weiter(id);
  freigeben('Leitstelle');
  notiere('Neue Beobachtung während der Unterbrechung');
  weiter(id);
  freigeben('Leitstelle');
  notiere('Korrektur am Steg');
  fahrzeug.abgleichen();
  notiere('Abgleich ohne neue Freigabe für das Fahrzeug');
  freigeben('Technisches Hilfswerk');
  notiere('Korrektur für das Fahrzeug freigegeben');
  const verspaetet = fahrzeug.kopie();
  fahrzeug.trennen();
  entscheide(id, 'Technisches Hilfswerk', leitstelle.ansicht().fassung, 'widerrufen');
  fahrzeug.abgleichen();
  verspaetet(fahrzeug);
  notiere('Nach Widerruf, erneutem Abgleich und verspäteter Kopie');
  return protokoll;
}

if (import.meta.main) {
  console.log('NV–249 · Fiktives Hochwasser · Lokaler Prüfstand');
  for (const [i, {schritt, leitstelle, fahrzeug}] of hochwasser().entries()) {
    console.log(`\n${i + 1} · ${schritt}`);
    for (const p of [leitstelle, fahrzeug]) {
      console.log(`  ${p.rolle} · ${p.fassung} · ${p.text ?? p.status}`);
    }
  }
}
