// MED-01. Vorgegebene Dokumente. Die Regel hat keinen Zugriff auf die Fallauflösung.
// "beginn" ist eine Behauptung in einem Formular, keine berechnete Diagnose.
const eingang = {
  A1:    {quelle:'A', fassung:1, beginn:'08:10'},
  A2:    {quelle:'A', fassung:2, beginn:null},
  Kopie: {quelle:'A', fassung:1, beginn:'08:10'},
  B1:    {quelle:'B', fassung:1, beginn:'08:02'},
  C1:    {quelle:'C', fassung:1, beginn:'08:05'}
};

export const faelle = [
  {id:'kopie', folge:['A1','A2','Kopie'], ziel:'offen'},
  {id:'zeuge', folge:['A1','A2','B1','Kopie'], ziel:'08:02'},
  {id:'fehlt', folge:['A1','Kopie'], ziel:'offen'},
  {id:'konflikt', folge:['A1','B1','Kopie','C1','A2'], ziel:'konflikt'}
];

// Beide Regeln bewahren getrennte Ursprünge. Nur die Ersetzung unterscheidet sich.
// Eine Berichtigung hebt ausschließlich die Aussage ihres eigenen Ursprungs auf.
export function uebergabe(folge, regel) {
  if (!['eingang','fassung'].includes(regel)) throw Error('Regel fehlt');
  const aktuell = new Map();
  let verworfen = 0;
  for (const id of folge) {
    if (!Object.hasOwn(eingang, id)) throw Error('Unbekannte Meldung');
    const neu = eingang[id], alt = aktuell.get(neu.quelle);
    if (regel === 'fassung' && alt && alt.fassung >= neu.fassung) {
      verworfen++;
      continue;
    }
    aktuell.set(neu.quelle, neu);
  }
  const zeiten = [...new Set([...aktuell.values()].map(m=>m.beginn).filter(Boolean))].sort();
  const status = zeiten.length > 1 ? 'konflikt' : zeiten[0] ?? 'offen';
  return {status, zeiten, verworfen};
}

export function* folgen(ids) {
  if (!ids.length) { yield []; return; }
  for (const id of ids) {
    for (const rest of folgen(ids.filter(s=>s!==id))) yield [id,...rest];
  }
}

// Keine Häufigkeiten aus dem Einsatzalltag. Die Zielwerte stammen aus den
// ausformulierten Geschichten, auch wenn die Korrektur im Datenstrom fehlt.
export function pruefe(fall, regel) {
  let total=0, passt=0, falsch=0, offen=0, konflikt=0, maxSchritte=0, summe=0;
  for (const reihe of folgen(fall.folge)) {
    const {status} = uebergabe(reihe,regel);
    total++;
    if (status===fall.ziel) passt++;
    else if (status==='konflikt') konflikt++;
    else if (status==='offen') offen++;
    else falsch++;
    summe+=reihe.length;
    maxSchritte=Math.max(maxSchritte,reihe.length);
  }
  return {total,passt,falsch,offen,konflikt,maxSchritte,summe};
}
