// Endliches Gedankenexperiment. Nur fiktive Eingangswege, keine Akten oder Befugnisse.
export const achsen = {
  konto: 'Stadtkonto', netz: 'Internet', telefon: 'Telefonnetz',
  stimme: 'Möglichkeit zu sprechen', weg: 'Weg zum Rathaus'
};
export const basis = ['portal', 'app', 'hotline'];
export const optionen = ['text', 'anruf', 'kasten'];
export const wege = {
  portal: {name: 'Portal', braucht: ['konto', 'netz']},
  app: {name: 'App', braucht: ['konto', 'netz']},
  hotline: {name: 'Hotline mit Konto', braucht: ['konto', 'telefon', 'stimme']},
  text: {name: 'Textannahme', braucht: ['netz']},
  anruf: {name: 'Telefonannahme', braucht: ['telefon', 'stimme']},
  kasten: {name: 'Fristenbriefkasten', braucht: ['weg']}
};

function teilmengen(ids) {
  return ids.reduce((bisher, id) => [...bisher, ...bisher.map(s => [...s, id])], [[]]);
}
export const faelle = teilmengen(Object.keys(achsen));

export function offen(id, fehlt) {
  if (!Object.hasOwn(wege, id) || !Array.isArray(fehlt) ||
      !fehlt.every(k => Object.hasOwn(achsen, k))) throw new TypeError('Unbekannter Weg oder Umstand');
  return wege[id].braucht.every(k => !fehlt.includes(k));
}

export function luecken(plus, k) {
  if (!Number.isInteger(k) || k < 0 || k > Object.keys(achsen).length ||
      !Array.isArray(plus) || !plus.every(id => optionen.includes(id))) throw new RangeError('Ungültiger Versuch');
  return faelle.filter(fehlt => fehlt.length <= k &&
    ![...basis, ...plus].some(id => offen(id, fehlt)));
}

// Gleichstand bewahren. Ein leerer Plan [[]] und Unmöglichkeit [] sind verschieden.
export function plaene(k) {
  const passend = teilmengen(optionen).filter(plan => !luecken(plan, k).length);
  const anzahl = Math.min(...passend.map(p => p.length));
  return passend.filter(plan => plan.length === anzahl);
}
