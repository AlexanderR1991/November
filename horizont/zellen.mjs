// Reine Simulation mit fiktiven Rollen. Keine Netzwerk-, Speicher- oder Git-Rechte.
export const rollen = {
  vera: 'Vera', november: 'November', politik: 'Politik', gast: 'Externe KI'
};
export const fragen = {
  still: 'Seit 90 Tagen kein Einspruch. Ist die Aufgabe der Wache erfüllt?',
  gehoert: 'Seit 90 Tagen kein Einspruch. Konnte jede betroffene Person widersprechen?'
};
const hat = (obj, key) => typeof key === 'string' && Object.hasOwn(obj, key);
const leer = () => ({zustand:'frei', runde:0});
export function beginn() {
  return {frage:'still', version:1, zellen:Object.fromEntries(Object.keys(rollen).map(id => [id, leer()]))};
}

// Die Einladung transportiert nur die Kennung einer lokal lesbaren Frage.
// Keine freie Nutzlast und keine Autorisierung durch eine Nachricht.
export function anbieten(s, an) {
  if (!hat(rollen, an) || an === 'vera' || s.zellen.vera.zustand === 'aus' ||
      s.zellen[an].zustand !== 'frei') throw new Error('Keine Einladung möglich');
  return JSON.stringify({format:'frage/1', von:'vera', an, frage:s.frage,
    version:s.version, runde:s.zellen[an].runde + 1});
}

export function empfangen(s, an, text) {
  const erwartet = anbieten(s, an);
  // Exakte, kanonische Darstellung. Auch doppelte Schlüssel werden verworfen.
  if (typeof text !== 'string' || text !== erwartet) throw new Error('Fremdes Format oder veralteter Vorschlag');
  const kopie = structuredClone(s);
  kopie.zellen[an] = {zustand:'gefragt', runde:s.zellen[an].runde + 1};
  return kopie;
}

// Nur lokale Handlungen. Ein Paket kann keine dieser Handlungen auslösen.
export function lokal(s, id, handlung) {
  if (!hat(rollen, id)) throw new Error('Unbekannte Zelle');
  const neu = structuredClone(s);
  const z = neu.zellen[id];
  const ende = () => {
    for (const partner of Object.values(neu.zellen)) {
      if (['verbunden','gefragt'].includes(partner.zustand)) partner.zustand = 'frei';
    }
  };
  if (handlung === 'stoppen' && z.zustand !== 'aus') {
    z.zustand = 'aus';
    if (id === 'vera') ende();
  } else if (handlung === 'aendern' && id === 'vera' && z.zustand !== 'aus') {
    ende();
    neu.frage = s.frage === 'still' ? 'gehoert' : 'still';
    neu.version++;
  } else if (handlung === 'ja' && z.zustand === 'gefragt') z.zustand = 'verbunden';
  else if (handlung === 'nein' && z.zustand === 'gefragt') z.zustand = 'abgelehnt';
  else if (handlung === 'gehen' && z.zustand === 'verbunden') z.zustand = 'ausgetreten';
  else if (handlung === 'oeffnen' && ['abgelehnt','ausgetreten'].includes(z.zustand)) z.zustand = 'frei';
  else throw new Error('Handlung nicht möglich');
  return neu;
}

// Ein fiktiver Aushang und eine einzelne Beobachtung. Was folgt aus beidem?
export function schnitt(s) {
  const aktiv = id => s.zellen[id].zustand === 'verbunden';
  if (s.zellen.vera.zustand === 'aus') return null;
  const person = aktiv('november') ? ['telefon'] : null;
  const amt = aktiv('politik') ? ['portal','app'] : null;
  const frage = aktiv('gast') ? 'Gab es außerdem eine Annahme auf Papier?' : null;
  return {person, amt, frage,
    gemeinsam: person && amt ? person.filter(x => amt.includes(x)) : null};
}
