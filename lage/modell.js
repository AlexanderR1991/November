'use strict';
// Fiktive, bereits strukturierte Meldungen. Ankunftszeit und Beobachtungszeit
// bleiben getrennt. Nur eine explizite Korrektur ersetzt einen Ursprung.
const Lage = (() => {
  function sicht(fall, schritt) {
    const verlauf = fall.meldungen.filter(m => m.id === fall.id && m.phase <= schritt);
    const ersetzt = new Set(verlauf.flatMap(m => m.ersetzt || []));
    const quellen = new Map();
    const journal = verlauf.map(m => {
      const kopie = quellen.has(m.ursprung);
      if (!kopie) quellen.set(m.ursprung, m);
      return {...m, kopie, alt: ersetzt.has(m.ursprung)};
    });
    const aktiv = [...quellen.values()].filter(m => !ersetzt.has(m.ursprung));
    const befunde = aktiv.filter(m => m.befund);
    const stand = new Set(befunde.map(m => m.befund)).size > 1 ? 'offen'
      : befunde.some(m => m.geklaert) ? 'korrigiert' : 'gemeldet';
    return {journal, aktiv, stand, letzte:journal.at(-1), revision:befunde.map(m=>m.ursprung).join('-')};
  }

  function start(fall) {
    return {fall, schritt:0, rolle:0, hinweise:true, aktionen:[]};
  }

  function status(s, rolle=s.rolle) {
    const {revision} = sicht(s.fall,s.schritt);
    return s.aktionen.findLast(a => a.rolle === rolle && a.revision === revision)?.art || 'lokal';
  }

  function aendere(s, art, wert) {
    if (art === 'schritt' && Number.isInteger(wert) && wert >= 0 && wert <= 5) {
      // Beim Zurückspulen auch die Entscheidungen der späteren Variante verwerfen.
      return {...s, schritt:wert, aktionen:s.aktionen.filter(a => a.schritt <= wert)};
    }
    if (art === 'rolle' && [0,1,2].includes(wert)) return {...s, rolle:wert};
    if (art === 'hinweise') return {...s, hinweise:!s.hinweise};
    if (!s.hinweise || s.schritt === 5 || s.schritt < 2) return s;
    const vorher = status(s);
    const erlaubt = {lokal:['angeboten'], angeboten:['angenommen','abgelehnt','zurueck'], angenommen:['zurueck']};
    if (!erlaubt[vorher]?.includes(art)) return s;
    const {revision} = sicht(s.fall,s.schritt);
    const aktion = {rolle:s.rolle, schritt:s.schritt, revision, art};
    return {...s, aktionen:[...s.aktionen, aktion]};
  }
  // Vier parallele Vorgänge. Das absichtlich hohe Kopienaufkommen ist
  // eine Gegenprobe für den Widerruf, keine Schätzung realer Häufigkeiten.
  function stapel(faelle) {
    const pakete=faelle.map(f=>f.meldungen.filter(m=>m.phase<=4));
    const strom=Array.from({length:1000},(_,i)=>{
      const runde=Math.floor(i/pakete.length);
      const gruppe=pakete[(i+runde*3)%pakete.length];
      return gruppe[runde%gruppe.length];
    });
    return faelle.map(f=>sicht({id:f.id,meldungen:strom},4));
  }
  return {sicht,start,status,aendere,stapel};
})();
if (typeof module !== 'undefined') module.exports = Lage;
