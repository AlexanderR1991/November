/* Zwei Lesarten einer Behauptung. Diese Funktionen entscheiden nichts für Menschen. */
'use strict';
const WachProbe = (() => {
  const werte = Object.freeze(['nein', 'offen', 'ja']);
  function pruefe(akte, zusatz) {
    if (![akte, zusatz].every(x => werte.includes(x))) throw new TypeError('Unbekannter Beleg');
    const vorher = akte;
    const nachher = werte[Math.min(werte.indexOf(akte), werte.indexOf(zusatz))];
    return {vorher, nachher};
  }
  function neu() {
    return {erst: null, beleg: 'nein', zuletzt: null, einwand: '', widerspruch: false};
  }
  function schritt(z, feld, wert) {
    if (feld === 'erst' && [0,1,2].includes(wert)) return {...neu(), erst: wert};
    if (z.erst === null) throw new Error('Zuerst Stellung beziehen');
    if (feld === 'beleg' && werte.includes(wert)) {
      return wert === z.beleg ? z : {...z, beleg: wert, zuletzt: null};
    }
    if (feld === 'zuletzt' && [0,1,2].includes(wert)) return {...z, zuletzt: wert};
    if (feld === 'widerspruch' && typeof wert === 'boolean') return {...z,widerspruch:wert};
    if (feld === 'einwand' && typeof wert === 'string' && wert.length <= 800) return {...z, einwand: wert};
    throw new TypeError('Unbekannter Schritt');
  }
  function bilanz(akten) {
    const fertig = akten.filter(z => z.zuletzt !== null);
    return {
      gelesen: fertig.length,
      offen: fertig.filter(z => z.zuletzt === 2).length,
      bewegt: fertig.filter(z => z.erst !== z.zuletzt).length,
      luecken: fertig.filter(z => pruefe('ja',z.beleg).nachher !== 'ja').length
    };
  }
  return Object.freeze({werte, pruefe, neu, schritt, bilanz});
})();
if (typeof module !== 'undefined') module.exports = WachProbe;
