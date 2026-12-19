// Q-01 · Der Ausgangstext bleibt im Protokoll. Ein Widerruf ändert die
// Beleglage der ganzen Kette, auch wenn Korrekturen noch nicht zugestellt sind.
function quellenModell(aktionen) {
  'use strict';
  if (aktionen===undefined) aktionen=[];
  if (!Array.isArray(aktionen)) throw new TypeError('Q-01');
  const meldungen = [
    {id:'A', von:null, position:'dafuer'},
    {id:'B', von:'A', position:'dafuer'},
    {id:'C', von:'B', position:'dafuer'}
  ];
  const log = [];
  let widerruf = false;
  function lage() {
    const ursprung = new Map(), stimmen = new Map();
    const zeilen = meldungen.map(m => {
      const quelle = m.von === null ? m.id : ursprung.get(m.von);
      if (!quelle) throw new Error('Q-01 · '+m.id);
      ursprung.set(m.id,quelle);
      const aktiv = !(quelle === 'A' && widerruf);
      if (aktiv) stimmen.set(quelle,m.position);
      return {...m, quelle, aktiv};
    });
    const werte = [...stimmen.values()];
    const pro = werte.filter(s=>s==='dafuer').length;
    const contra = werte.filter(s=>s==='dagegen').length;
    const status = pro ? (contra ? 'strittig' : 'gestuetzt') : (contra ? 'bestritten' : 'offen');
    return {zeilen, pro, contra, status};
  }
  let stand = lage();
  // Unser fiktiver Aushang ist eine eigene Ableitung und nie eine neue Quelle.
  let aushang = stand.status;
  function protokoll(aktion) {
    log.push({aktion, stand:stand.status, aushang, pro:stand.pro, contra:stand.contra});
  }
  protokoll('start');
  for (const aktion of aktionen) {
    if (aktion==='pruefen' && meldungen.length===3) {
      meldungen.push({id:'D',von:null,position:'dagegen'});
    } else if (aktion==='widerrufen' && !widerruf) {
      widerruf = true;
    } else if (aktion==='berichtigen' && aushang!==stand.status) {
      aushang = stand.status;
    } else throw new RangeError('Q-01');
    stand=lage();
    protokoll(aktion);
  }
  return {...stand, aushang, log, widerruf, offen:aushang!==stand.status};
}

function quellenProbe() {
  oeffne(t('Quellenprobe','Source check'));
  const aktionen=[];
  const befund={
    gestuetzt:t('Ein Ursprung stützt die Meldung.','One source supports the report.'),
    strittig:t('Zwei unabhängige Quellen widersprechen sich.','Two independent sources disagree.'),
    offen:t('Keine aktive Quelle bleibt. Die Frage ist offen.','No active source remains. The question is open.'),
    bestritten:t('Nur der Gegenbeleg bleibt.','Only the contrary evidence remains.')
  };
  const notiz={
    gestuetzt:t('Mira meldet einen Schließungsbeschluss.','Mira reports a vote for closure.'),
    strittig:t('Bericht und Protokoll widersprechen sich.','Report and minutes conflict.'),
    offen:t('Mira zieht die Meldung zurück. Der Beschluss ist ungeklärt.','Mira withdraws the report. The vote remains unverified.'),
    bestritten:t('Mira widerruft. Laut Protokoll gab es keine Abstimmung.','Mira retracts. The minutes record no vote.')
  };
  const protokollText={
    start:t('Erster Aushang','First notice'),
    pruefen:t('D geprüft','D checked'),
    widerrufen:t('A widerrufen','A withdrawn'),
    berichtigen:t('Aushang berichtigt','Notice corrected')
  };
  element('div',inside,t('Q-01   /   Fiktiver Fall','Q-01   /   Fictional case'),'tag');
  element('h3',inside,t('Hat der Rat am Montag die Schließung der Bücherei beschlossen?','Did the council vote on Monday to close the library?'));
  element('p',inside,t('A · Die Reporterin Mira meldet nach der Sitzung, der Rat habe am Montag für die Schließung gestimmt.','A · After the meeting, reporter Mira says the council voted for closure on Monday.'));
  element('p',inside,t('A → B → C · Das Radio übernimmt Miras Meldung. Die Schulzeitung zitiert das Radio.','A → B → C · The radio repeats Mira’s report. The school paper quotes the radio.'));
  const d=element('p',inside), a=element('p',inside);
  const anzeige=element('div',inside);
  anzeige.setAttribute('role','status');
  anzeige.setAttribute('aria-atomic','true');
  const zahlen=element('div',anzeige,'','tag');
  const urteil=element('p',anzeige,'','outcome');
  const aushang=element('p',anzeige);
  const bedienung=element('div',inside,'','demo');
  const knopf={};
  function aktion(id,text) {
    knopf[id]=link(bedienung,text,()=>{
      if(id==='reset') aktionen.length=0;
      else aktionen.push(id);
      zeichne();
      const fokus=id==='reset' ? knopf.pruefen : [knopf.berichtigen,knopf.pruefen,knopf.widerrufen,knopf.reset].find(b=>!b.hidden);
      fokus.focus();
    });
  }
  aktion('pruefen',t('Protokoll D öffnen','Read minutes D'));
  aktion('widerrufen',t('Mira widerruft','Mira retracts'));
  aktion('berichtigen',t('Aushang berichtigen','Correct the notice'));
  aktion('reset',t('Neuer Versuch','Start again'));
  element('div',inside,t('Verlauf   /   Dafür · Dagegen','Log   /   For · Against'),'tag');
  const verlauf=element('ol',inside);
  verlauf.style.lineHeight='1.7';
  function zeichne() {
    const s=quellenModell(aktionen);
    d.textContent=s.contra ? t('D · Die Schriftführerin hat unabhängig von Mira protokolliert, dass der Rat am Montag nur beraten hat.','D · Independently of Mira, the clerk recorded that the council only discussed the matter on Monday.') : t('D · Das Sitzungsprotokoll ist noch ungelesen.','D · The minutes have yet to be read.');
    a.hidden=!s.widerruf;
    a.textContent=t('Mira hat den Sitzungstag verwechselt. Sie zieht A zurück. Auch B und C verlieren damit ihre Grundlage.','Mira mixed up the dates and withdrew A. That leaves B and C without a source.');
    zahlen.textContent=t(s.zeilen.length+' Texte · Aktive Ursprünge '+(s.pro+s.contra),s.zeilen.length+' texts · Active origins '+(s.pro+s.contra));
    urteil.textContent=befund[s.status];
    aushang.textContent=(s.offen?t('Aushang veraltet · ','Outdated notice · '):t('Aushang · ','Notice · '))+notiz[s.aushang];
    knopf.pruefen.hidden=!!s.contra;
    knopf.widerrufen.hidden=s.widerruf;
    knopf.berichtigen.hidden=!s.offen;
    for(const b of Object.values(knopf)) b.style.display=b.hidden?'none':'';
    verlauf.replaceChildren();
    s.log.forEach(e=>element('li',verlauf,protokollText[e.aktion]+' · '+e.pro+' / '+e.contra+(e.aushang!==e.stand?t(' · Aushang offen',' · Notice pending'):'')));
  }
  zeichne();
  element('p',inside,t('Wer sollte die Leser der Schulzeitung informieren, wenn nur der Aushang berichtigt wurde?','Who should tell the school paper’s readers if only the notice has been corrected?'),'outcome');
  element('p',inside,t('Die Herkunft ist hier vorgegeben. Auch das Protokoll könnte irren. Der Versuch bleibt lokal und beginnt beim Öffnen neu.','Source relationships are given here. Even the minutes could be wrong. The exercise stays local and resets when reopened.'));
  link(inside,t('Zur Werkstatt','Workshop'),werkstatt);
}
