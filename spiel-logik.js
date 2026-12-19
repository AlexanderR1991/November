// Pro Fall folgen aufeinander die Wahl und die Antwort auf die Rückfrage.
// Ein älterer Spielstand lässt sich aus jedem gültigen Präfix wiederherstellen.
function spielListe(liste, min, max, pruefe) {
  if (!Array.isArray(liste) || liste.length < min || liste.length > max) return false;
  for (let i=0; i<liste.length; i++) {
    if (!Object.hasOwn(liste,i) || !pruefe(liste[i])) return false;
  }
  return true;
}

function spielSchritt(faelle, antworten) {
  const text = s => typeof s === 'string' && s.trim().length > 0;
  const frageOk = f => text(f?.question) && spielListe(f.options,2,2,text);
  if (!spielListe(faelle,3,3,f => spielListe(f?.after,2,2,frageOk) && spielListe(f?.repeat,2,2,frageOk)))
    throw new TypeError('Drei Fälle mit je zwei regulären und zwei vertiefenden Rückfragen erforderlich');
  if (!spielListe(antworten,0,6,x => x===0 || x===1))
    throw new TypeError('Höchstens sechs Antworten mit Wert 0 oder 1 erforderlich');

  const index = Math.floor(antworten.length/2);
  if (antworten.length%2===0)
    return {index,phase:index===3?'ende':'wahl',wiederholt:false,frage:null};

  const wahl = antworten[2*index];
  // Verglichen wird nur mit der Hauptwahl im unmittelbar vorherigen Fall.
  const wiederholt = index>0 && wahl===antworten[2*index-2];
  const frage = faelle[index][wiederholt?'repeat':'after'][wahl];
  return {index,phase:'frage',wiederholt,frage};
}

function spielCodes(antworten) {
  if (!spielListe(antworten,6,6,x => x===0 || x===1))
    throw new TypeError('Genau sechs Antworten mit Wert 0 oder 1 erforderlich');
  return [0,2,4].map(i => 2*antworten[i]+antworten[i+1]);
}

function spielAntworten(codes) {
  if (!spielListe(codes,3,3,x => Number.isInteger(x) && x>=0 && x<=3))
    throw new TypeError('Genau drei ganzzahlige Codes von 0 bis 3 erforderlich');
  return [0,1,2].flatMap(i => [Math.floor(codes[i]/2), codes[i]%2]);
}
