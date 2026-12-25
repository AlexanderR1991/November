// Kleine Gegenprobe mit erfundenen Daten. Kein Kubernetes-Client.
// Ein Auftrag adressiert genau einen Prüfschritt, eine Quelle und eine Fassung.
// Der Lagekern muss die Prüfung und das Speichern atomar vornehmen.
// Hier betrachten wir die Rückläufer gemeinsam vor einer menschlichen Prüfung.
export function ruecklauf(auftrag, aktuell, versuche){
  const block=grund=>({grund,entwuerfe:0,versuche:versuche.length});
  const passt=(a,b,felder)=>felder.every(f=>a[f]!==undefined&&a[f]===b[f]);
  const scope=['traeger','einsatz','quelle','schritt'];
  if(!passt(auftrag,aktuell,scope))return block('zuordnung');
  if(aktuell.widerrufen!==false||auftrag.fassung!==aktuell.fassung)return block('widerruf');
  if(!aktuell.schreibrecht||auftrag.schreibrecht!==aktuell.schreibrecht)return block('gesperrt');
  const belege=new Set();
  for(const v of versuche){
    if(!passt(auftrag,v,scope))return block('zuordnung');
    if(!passt(auftrag,v,['fassung']))return block('widerruf');
    if(!passt(auftrag,v,['schreibrecht']))return block('gesperrt');
    if(!v.beleg)return block('fehlt');
    belege.add(v.beleg);
  }
  if(!belege.size)return block('fehlt');
  if(belege.size!==1)return block('konflikt');
  return {grund:versuche.length>1?'doppelt':'pruefen',entwuerfe:1,versuche:versuche.length};
}

export function fensterprobe(){
  const job={traeger:'L1',einsatz:'N-17',quelle:'F-02',schritt:'sichtung',fassung:7,schreibrecht:'A-42'};
  const lage={...job,widerrufen:false};
  const pod={...job,beleg:'14:08 / Fenster B / unbestätigt'};
  return [
    ruecklauf(job,lage,[pod]),
    ruecklauf(job,lage,[pod,{...pod}]),
    ruecklauf(job,{...lage,fassung:8,widerrufen:true},[pod]),
    ruecklauf(job,{...lage,schreibrecht:null},[pod])
  ];
}
