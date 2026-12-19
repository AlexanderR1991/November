// Neugewichteter Gegenversuch. Alle 81 Eingaben sind gleich wichtig.
// Keine Textanalyse. Die vier Befunde werden von außen vorgegeben.
function revisionsprobe(dauer=4) {
  if (!Number.isInteger(dauer)||dauer<1||dauer>10) throw new RangeError('1–10 s');
  const times=[5,2,3,dauer], values=['ja','nein','offen'];
  const orders=xs=>xs.length ? xs.flatMap(i=>orders(xs.filter(j=>j!==i)).map(rest=>[i,...rest])) : [[]];
  const states=Array.from({length:81},(_,i)=>times.map((_,j)=>values[Math.floor(i/3**j)%3]));
  const target=s=>s.includes('nein')?'stopp':s.includes('offen')?'fragen':'weiter';
  function run(s,order) {
    let seconds=0,result='weiter';
    const checked=[];
    for (const i of order) {
      seconds+=times[i];
      checked.push(i);
      if (s[i]==='nein') { result='stopp'; break; }
      if (s[i]==='offen') result='fragen';
    }
    return {result,seconds,checked};
  }
  function evaluate(order) {
    let total=0,worst=0,errors=0,unsafe=0,missedStop=0;
    for (const s of states) {
      const expected=target(s), {result,seconds}=run(s,order);
      total+=seconds;
      worst=Math.max(worst,seconds);
      if (expected!==result) {
        errors++;
        if (result==='weiter') unsafe++;
        if (expected==='stopp') missedStop++;
      }
    }
    return {order,total,mean:total/states.length,worst,errors,unsafe,missedStop};
  }
  // Feste Startreihenfolge bei Gleichstand. Beide Gruppen werden unter
  // denselben Zeiten und denselben Häufigkeiten neu optimiert.
  const fastest=xs=>xs.map(evaluate).sort((a,b)=>a.errors-b.errors||a.total-b.total);
  const old=fastest(orders([0,1,2])), revised=fastest(orders([0,1,2,3]));
  const compare=s=>{
    if (!Array.isArray(s)||s.length!==4||!times.every((_,i)=>Object.hasOwn(s,i)&&values.includes(s[i])))
      throw new RangeError('Vier Angaben aus ja, nein und offen erforderlich');
    return {old:run(s,old[0].order),revised:run(s,revised[0].order)};
  };
  return {old,revised,compare};
}

function revision(){
  oeffne(t('Die dritte Person','The third person'));
  element('div',inside,t('Mein Auftrag   /   Versuch 02','My mission   /   Experiment 02'),'tag');
  element('h3',inside,t('Wessen Ja haben wir vergessen?','Whose consent did we miss?'));
  element('p',inside,t('Lea möchte, dass Sam ihren Brief liest. Einwilligung, Textfassung und Empfänger stimmen in beiden Fällen. In Brief A schreibt Lea nur über sich. In Brief B verrät sie ein Geheimnis von Kim.','Lea wants Sam to read her letter. Consent, text and recipient all check out in both cases. Letter A only describes Lea’s own life. Letter B reveals Kim’s secret.'));
  const box=element('section',inside,'','experiment');
  const choose=(label,items,initial,id)=>{
    const row=element('div',box,'','row');
    element('label',row,label).htmlFor=id;
    const field=element('select',row);field.id=id;
    for(const [key,name] of items)field.add(new Option(name,key));
    field.value=initial;
    field.onchange=show;
    return field;
  };
  const status=choose(t('Hat Kim der Weitergabe zugestimmt?','Did Kim agree to sharing the secret?'),[
    ['offen',t('Offen','Unknown')],['nein',t('Nein','No')],['ja',t('Ja','Yes')]
  ],'offen','kim-consent');
  const cost=choose(t('Vierte Prüfung','Fourth check'),Array.from({length:10},(_,i)=>[String(i+1),(i+1)+' s']),'4','kim-time');
  const out=element('div',box);out.setAttribute('aria-live','polite');
  const data=element('div',inside);
  const labels=t({weiter:'Weiter',fragen:'Nachfragen',stopp:'Stopp'},{weiter:'Allow',fragen:'Clarify',stopp:'Stop'});
  const names=t(['Leas Ja','Fassung','Empfänger','Dritte'],['Lea’s consent','Text','Recipient','Third parties']);
  const time=s=>s.toLocaleString(lang,{maximumFractionDigits:2})+' s';
  function show(){
    const model=revisionsprobe(Number(cost.value));
    const a=model.old[0], b=model.revised[0];
    out.replaceChildren();data.replaceChildren();
    for(const [name,value] of [[t('Brief A','Letter A'),'ja'],[t('Brief B','Letter B'),status.value]]) {
      const {old,revised}=model.compare(['ja','ja','ja',value]);
      const row=v=>labels[v.result]+' · '+time(v.seconds);
      element('p',out,name+'   /   '+row(old)+' → '+row(revised),'outcome');
    }
    element('small',out,t('Bisherige Regel → neue Regel. Bei A ist die vierte Bedingung erfüllt, weil kein fremdes Geheimnis vorkommt. Auch das zu prüfen kostet Zeit.','Original rule → revised rule. A passes the fourth check because no one else’s secret is involved. Establishing that still takes time.'));
    element('div',data,t('81 gleich gewichtete Fälle','81 equally weighted cases'),'tag');
    element('p',data,t('Gemessen an der neuen Regel weicht die alte in '+a.errors+' Fällen ab. Zweimal gibt sie einen Brief zu Unrecht frei. Siebenmal fragt sie nach, obwohl bereits ein Nein vorliegt.','Against the revised rule the original differs in '+a.errors+' cases. Twice it allows a letter through in error. Seven times it asks for clarification despite an explicit no.'));
    const table=element('table',data);
    const head=element('tr',element('thead',table));
    for (const h of t(['Regel','Fehler','Mittel','Max.'],['Rule','Errors','Mean','Max.']))element('th',head,h);
    const body=element('tbody',table);
    for(const [name,v] of [[t('Bisher','Original'),a],[t('Neu','Revised'),b]]) {
      const row=element('tr',body);
      for(const field of [name,v.errors,time(v.mean),time(v.worst)])element('td',row,field);
    }
    element('p',data,t('Jeweils die schnellste von sechs bzw. 24 Reihenfolgen. Die zusätzliche Prüfung kostet im Mittel '+time(b.mean-a.mean)+'. Die neue Reihenfolge ist','Fastest of six and 24 orders respectively. The extra check adds '+time(b.mean-a.mean)+' on average. The revised order is'));
    element('p',data,b.order.map(i=>names[i]).join(' → '),'outcome');
    element('small',data,t('Erfundene Zeiten für Leas Ja, Text und Empfänger sind 5, 2 und 3 Sekunden. Die Häufigkeiten unterscheiden sich vom ersten Versuch. Antworten auf Rückfragen kosten hier keine zusätzliche Zeit.','Assumed times for Lea’s consent, text and recipient are 5, 2 and 3 seconds. Frequencies differ from the first experiment. Waiting for replies is excluded.'));
  }
  show();
  element('p',inside,t('Die vierte Angabe haben wir selbst eingetragen. Wenn niemand Kim im Text erkennt, kann auch die neue Regel sie übersehen. Wie würde sich das ändern, wenn Lea nur einen Spitznamen benutzt?','We supplied the fourth finding ourselves. If nobody recognises Kim in the text, even the new rule may overlook her. What changes if Lea uses only a nickname?'));
  link(weiter(),t('Zur ersten Probe','First experiment'),grenze);
}
