/* Jede fehlende Antwort kann im Gedankenexperiment ein Ja oder Nein werden.
   Die Häufigkeit eines Musters ist keine Wahrscheinlichkeit. */
function spielraum({ja,nein,unbekannt}) {
  if(![ja,nein,unbekannt].every(n=>Number.isSafeInteger(n)&&n>=0)||ja+nein+unbekannt!==12)
    throw new RangeError('Zwölf Haushalte erwartet');
  const muster=[1];
  for(let n=0;n<unbekannt;n++){
    for(let i=n+1;i>0;i--)muster[i]=(muster[i]||0)+muster[i-1];
  }
  return {min:ja,max:ja+unbekannt,muster,anzahl:2**unbekannt};
}
// Nur N007. Zeitdruck verengt die Auswahl der Spuren, nie die Belegprüfung.
function hakenProbe(f,ms,eng=false,zusatz=false){
  if(f.id!=='N007'||!Number.isInteger(ms)||ms<0||ms>800)
    throw new RangeError('N007 und eine Zeit zwischen 0 und 800 ms erwartet');
  const j=Math.floor(ms/400), geprueft=j>0;
  const quellen=new Set(f.verweise);
  const protokolle=geprueft&&zusatz ? ['gespraech-1'] : [];
  for(const id of protokolle)quellen.add(id);
  return {
    spuren:eng?[j]:Array.from({length:j+1},(_,i)=>i),
    haken:f.verweise.length,
    quellen:geprueft?quellen.size:null,
    belegt:geprueft?protokolle.length:null,
    frist:j===2
  };
}
if(typeof module!=='undefined')module.exports={spielraum,hakenProbe};

function hakenAnsicht(parent,f,k){
  const box=element('details',parent,'','fmProbe');
  const titel=element('summary',box,t('Was übersehe ich unter Zeitdruck?','What am I missing under pressure?'));
  element('p',box,t('Fünf Haken. Erwartest du fünf Gespräche?','Five ticks. Would you expect five conversations?'));
  const schalter=element('div',box,'','fmBlick');
  const eng=element('button',schalter,t('Nur die letzte Spur','Latest clue only'));
  const weit=element('button',schalter,t('Alle bisherigen Spuren','All clues so far'));
  const blick=element('div',box);
  blick.setAttribute('aria-live','polite');
  element('p',box,k.einwand,'outcome');
  const probe=element('button',box,'','link');
  const ende=element('button',box,t('Probe beenden','End check'),'link');
  let ms=0,fokus=false,zusatz=false;
  function zeichnen(){
    const r=hakenProbe(f,ms,fokus,zusatz);
    eng.setAttribute('aria-pressed',String(fokus));
    weit.setAttribute('aria-pressed',String(!fokus));
    probe.hidden=r.quellen===null;
    probe.textContent=zusatz?t('Annahme zurücknehmen','Undo assumption'):t('Annahme testen · Ein Gespräch ist dokumentiert','Try an assumption · One interview is documented');
    blick.replaceChildren();
    const liste=element('ol',blick);
    for(const i of r.spuren){
      const zeile=element('li',liste);
      element('b',zeile,fmt(i*400)+' ms');
      zeile.append(k.spuren[i]);
    }
    const werte=element('div',blick,'','fmWerte');
    for(const [zahl,name] of [[r.haken,t('Haken','Ticks')],[r.quellen,t('Quellen','Sources')],[r.belegt,t('Belegte Gespräche','Verified interviews')]]){
      const feld=element('div',werte);
      element('b',feld,zahl??'?');element('span',feld,name);
    }
    if(r.quellen===null){
      element('p',blick,t('Die Verweise sind noch ungeprüft. Gehe auf 400 ms.','The references are still unchecked. Move to 400 ms.'));
      return;
    }
    if(zusatz)element('p',blick,t('Gedankenexperiment · Ein separates Protokoll belegt ein Gespräch. Vier bleiben offen.','What if · A separate record confirms one interview. Four remain unverified.'),'fmAnnahme');
    else element('p',blick,t('Alle fünf Haken führen zu einem Satz über Adressen. Wer tatsächlich gehört wurde, bleibt offen.','All five ticks trace back to one sentence about addresses. Who was heard remains unknown.'));
    if(r.frist)element('p',blick,t('Die Rampe wird dringend gebraucht. Was ändert der Termin an den Belegen?','The ramp is urgently needed. What does the deadline change about the evidence?'));
  }
  eng.onclick=()=>{fokus=true;zeichnen()};
  weit.onclick=()=>{fokus=false;zeichnen()};
  probe.onclick=()=>{zusatz=!zusatz;zeichnen()};
  ende.onclick=()=>{box.open=false;titel.focus()};
  box.ontoggle=()=>{
    fokus=false;zusatz=false;
    if(box.open)zeichnen();else blick.replaceChildren();
  };
  return wert=>{
    const neu=Math.floor(wert/400)!==Math.floor(ms/400);
    ms=wert;
    if(ms<400)zusatz=false;
    if(box.open&&neu)zeichnen();
  };
}

function charta() {
  oeffne(t('Gründungscharta','Founding charter'));
  element('div',inside,'November   /   Vera','tag');
  element('h3',inside,t('Wer schützt dich vor mir?','Who protects you from me?'));
  const saetze=t([
    ['Leben','Wer den Saal öffnet, muss auch fragen, wie alle wieder nach Hause kommen.'],
    ['Wahrheit','Halte fest, was du gehört hast. Zeige, ab welchem Wort du rätst.'],
    ['Spannung','Die Mehrheit darf den Einwand der einen Person nicht aus dem Protokoll streichen.'],
    ['Wachstum','Ändere eine Annahme. Prüfe dieselben Fälle noch einmal. Wer hat jetzt mehr Arbeit?'],
    ['Verantwortung','Menschen prüfen jede Änderung und können den Versuch stoppen. Die Fälle sind erfunden. Es gibt keine Verbindung zu Waffensystemen.']
  ],[
    ['Life','Anyone opening the hall should also ask how everyone will get home.'],
    ['Truth','Record what you heard. Show the first word you had to guess.'],
    ['Disagreement','A majority cannot erase one person’s objection from the record.'],
    ['Growth','Change one assumption. Check the same cases again. Who has more work now?'],
    ['Responsibility','People review changes and can stop the experiment. Each case is fictional. There is no connection to weapons systems.']
  ]);
  for(const [name,text] of saetze){
    const p=element('p',inside);element('strong',p,name+'  ');p.append(text);
  }
  element('p',inside,t('Vera fragt nach dem Beleg. November fragt, wer die Folgen trägt. Beide Stimmen sind vorab geschrieben. Deine Wahl führt zu einem von drei Gesprächen je Fall.','Vera asks for evidence. November asks who bears the consequences. Both voices are scripted. Your choice selects one of three conversations per case.'),'outcome');
  const d=element('details',inside);
  element('summary',d,t('Wie Vera hier zu Wort kommt','How Vera is represented here'));
  element('p',d,t('Die Dialoge beruhen auf fünf Texten. Der lokale Forschungskreis wählt für jedes Datum ein Fragenpaar. Der private GitHub-Lauf ist hier inaktiv. Menschen prüfen neue Fassungen.','Five texts inform the dialogue. The local research loop selects a pair of questions by date. The private GitHub job is inactive in this public project. People review new versions.'));
  element('pre',d,Tisch.quelle.repo+'\n'+Tisch.quelle.sha+'\n\n'+Tisch.quelle.pfade.join('\n'),'fmSources');
  const row=element('div',inside,'','jump');
  link(row,t('Experiment starten','Start experiment'),()=>momentOeffnen(0,0));
  link(row,t('Widerspruchsarchiv','Dissent archive'),widersprueche);
  link(row,t('Auftrag und frühere Versuche','Mission and earlier work'),grenze);
}
function widersprueche() {
  oeffne(t('Widerspruchsarchiv','Dissent archive'));
  element('p',inside,t('Drei Stimmen aus dem fiktiven Tal. Wähle einen Einwand und geh zu dem Moment zurück, in dem er entstand.','Three voices from the fictional valley. Pick an objection to revisit the moment it arose.'));
  Tisch.faelle.forEach((f,i)=>item(inside,f.id,f[lang].titel,f[lang].einwand,()=>momentOeffnen(i,800)));
  const row=element('div',inside,'','jump');
  link(row,t('Gründungscharta','Founding charter'),charta);
  link(row,t('Zu zweit lesen','Read together'),()=>dialogZuZweit(0));
}
function stimmenProbe(parent,f){
  const {min,max,muster,anzahl}=spielraum(f.stimmen);
  const box=element('details',parent,'','fmMath');
  element('summary',box,t('Wie viel Zustimmung ist möglich?','How much support is possible?'));
  element('p',box,t('Wenn jeder fehlende Haushalt genau einmal mit Ja oder Nein antwortet, sind '+min+' bis '+max+' Ja-Stimmen möglich.','If each missing household answers yes or no exactly once, between '+min+' and '+max+' yes votes are possible.'));
  const line=element('div',box,'','fmBars');
  for(const [i,n] of muster.entries()){
    const bar=element('div',line);
    element('b',bar,String(n));
    const col=element('i',bar);
    col.style.height=Math.round(n*64/Math.max(...muster))+'px';
    element('span',bar,(min+i)+t(' Ja',' yes'));
  }
  element('p',box,'2'+'⁰¹²³⁴⁵⁶⁷⁸⁹'[f.stimmen.unbekannt]+' = '+anzahl+t(' mögliche Antwortmuster. Die Balken zählen, wie viele Muster zur jeweiligen Summe führen. Über ihre Wahrscheinlichkeit wissen wir nichts.',' possible patterns. Bars count how many give each total. We know nothing about how likely they are.'));
  const prompt=t(['Selbst bei elf Ja-Stimmen bleibt die letzte Fähre weg.','Wessen Einwilligung fehlt selbst bei zehn Ja-Stimmen?','Wie viele unabhängige Belege bleiben hinter fünf Haken?'],['Even eleven yes votes cannot bring back the last ferry.','Whose consent is still missing at ten yes votes?','How many independent sources are behind five ticks?']);
  element('p',box,prompt[Tisch.faelle.indexOf(f)],'outcome');
}
function momentOeffnen(start=0,zeitpunkt=0){
  oeffne('The Frozen Moment');
  const root=element('section',inside,'','fm');
  const deck=element('div',root,'','fmDeck');
  const tabellen=Tisch.faelle.map(()=>({weg:[],notiz:''}));
  const knoepfe=Tisch.faelle.map((f,i)=>{
    const b=element('button',deck,f[lang].titel);
    b.onclick=()=>fallZeigen(i,0,true);return b;
  });
  const raum=element('div',root);
  const antworten={ja:t('Ja','Yes'),nein:t('Nein','No'),offen:t('Offenlassen','Leave open')};
  function exportieren(){
    const teile=['NOVEMBER   /   THE FROZEN MOMENT',t('Fiktive Anhörung · Privates Protokoll','Fictional hearing · Private record'),
      t('Der Zeitwert bezeichnet den Stand der Spur bei der Antwort. Welche Hinweise du davor gesehen hast und was dich überzeugt hat, bleibt offen.',
        'Each time marks the position of the clue when you answered. It does not show what you saw earlier or why you chose that answer.')];
    Tisch.faelle.forEach((f,i)=>{
      const s=tabellen[i], k=f[lang];
      if(!s.weg.length)return;
      teile.push(f.id+'   '+k.titel,k.lage,k.frage);
      for(const {ms,wahl} of s.weg){
        teile.push(fmt(ms)+' ms   /   '+k.spuren[Math.floor(ms/400)]+'\n'+t('Meine Antwort','My answer')+' · '+antworten[wahl]);
        for(const z of Tisch.dialog(f.id,wahl,lang))teile.push(z.rolle+'   '+z.text);
      }
      teile.push(k.einwand);
      if(s.notiz.trim())teile.push(t('Mein Einwand','My objection')+'\n'+s.notiz.trim());
    });
    datei('November-Frozen-Moment',teile);
  }
  function fallZeigen(i,ms,focus=false){
    const f=Tisch.faelle[i], k=f[lang], s=tabellen[i];
    raum.replaceChildren();
    knoepfe.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    element('p',raum,k.lage,'fmSetup');
    const bild=element('canvas',raum,'','fmBild');
    bild.role='img';
    bild.setAttribute('aria-label',t('Der Fluss trennt die beiden Ufer. Das Funksignal reißt ab. Zwölf Häuser zeigen den Stimmenstand.','The river separates the banks. The radio signal cuts out. Twelve houses show the votes.'));
    const legende=element('div',raum,'','fmKey');
    for(const [name,l] of [['ja',t('Ja','Yes')],['nein',t('Nein','No')],['unbekannt',t('fehlen','missing')]])
      element('span',legende,f.stimmen[name]+' '+l,name);
    const zeile=element('div',raum,'','fmZeit');
    const uhr=element('output',zeile);
    const slider=element('input',zeile,'','fmTime');
    Object.assign(slider,{type:'range',min:0,max:800,value:ms,step:1});
    slider.setAttribute('aria-label',t('Zeit im fiktiven Fall','Time in this fictional case'));
    const abschnitte=element('div',raum,'','fmStops');
    const beleg=element('p',raum,'','fmBeleg');
    beleg.setAttribute('aria-live','polite');
    const marken=[0,400,800].map(wert=>{
      const b=element('button',abschnitte,fmt(wert)+' ms');
      b.onclick=()=>wechsel(wert);return b;
    });
    const pruefeHaken=f.id==='N007'?hakenAnsicht(raum,f,k):null;
    const frage=element('h3',raum,k.frage);
    frage.tabIndex=-1;
    const auswahl=element('div',raum,'','fmChoice');
    const ausgabe=element('div',raum);
    const waehle=Object.keys(antworten).map(wahl=>{
      const b=element('button',auswahl,antworten[wahl]);
      b.onclick=()=>{
        const vorher=s.weg.at(-1);
        if(!vorher||vorher.ms!==ms||vorher.wahl!==wahl)s.weg.push({ms,wahl});
        gespraech(true);
      };
      return b;
    });
    function zeichneKarte(){
      const d=Math.min(2,window.devicePixelRatio||1);
      const w=Math.round(bild.clientWidth*d),h=Math.round(bild.clientHeight*d);
      if(!w||!h)return;
      if(w!==bild.width||h!==bild.height){bild.width=w;bild.height=h}
      fluss(bild,ms,f.stimmen,i);
    }
    function wechsel(wert){
      ms=wert;slider.value=wert;uhr.textContent=fmt(ms)+' ms';
      slider.style.setProperty('--at',ms/8+'%');
      slider.setAttribute('aria-valuetext',ms+' ms');
      const j=Math.floor(ms/400);
      marken.forEach((b,index)=>b.setAttribute('aria-pressed',String(j===index)));
      if(beleg.textContent!==k.spuren[j])beleg.textContent=k.spuren[j];
      pruefeHaken?.(ms);
      zeichneKarte();
    }
    slider.oninput=()=>wechsel(+slider.value);
    const observer=new ResizeObserver(()=>{if(bild.isConnected)zeichneKarte();else observer.disconnect()});
    observer.observe(bild);
    function gespraech(aktiv){
      ausgabe.replaceChildren();
      const aktuell=s.weg.at(-1);
      waehle.forEach((b,j)=>b.setAttribute('aria-pressed',String(aktuell?.wahl===Object.keys(antworten)[j])));
      if(!aktuell)return;
      const titel=element('h3',ausgabe,'Vera × November','fmTitel');
      titel.tabIndex=-1;
      element('p',ausgabe,t('Geschriebener Dialog zu deiner Wahl bei ','Scripted dialogue for your choice at ')+fmt(aktuell.ms)+' ms.');
      const verlauf=element('div',ausgabe,'','fmRoute');
      s.weg.forEach(({ms,wahl})=>element('span',verlauf,fmt(ms)+' ms · '+antworten[wahl]));
      if(s.weg.length>1){
        const art=s.weg[0].wahl===aktuell.wahl;
        element('p',ausgabe,art?t('Dein erster und dein letzter Standpunkt stimmen überein. Welcher Einwand hält trotzdem stand?','Your first and latest answers agree. Which objection still stands?'):t('Deine Antwort hat sich geändert. Welche Annahme würdest du jetzt zurücknehmen?','Your answer changed. Which assumption would you now withdraw?'),'outcome');
      }
      for(const z of Tisch.dialog(f.id,aktuell.wahl,lang)){
        const zug=element('div',ausgabe,'','fmZug '+z.rolle.toLowerCase());
        element('b',zug,z.rolle);element('p',zug,z.text);
      }
      element('p',ausgabe,k.einwand,'outcome');
      const notiz=feld(ausgabe,t('Dein Einwand','Your objection'),t('Wer fehlt noch am Tisch?','Who else is missing at the table?'));
      notiz.value=s.notiz;notiz.oninput=()=>s.notiz=notiz.value;
      const row=element('div',ausgabe,'','fmWeiter');
      const probe=element('button',row,t('Mit anderer Spur prüfen','Try another frame'));
      probe.onclick=()=>{wechsel(aktuell.ms===800?0:800);beleg.tabIndex=-1;beleg.focus();beleg.scrollIntoView({block:'center'})};
      link(row,t('Protokoll sichern','Save record'),exportieren);
      const weiter=element('button',row,i===2?t('Rückblick','Review'):t('Nächster Fall','Next case'),'fmHaupt');
      weiter.onclick=()=>i===2?rueckblick():fallZeigen(i+1,0,true);
      if(aktiv){titel.focus({preventScroll:true});titel.scrollIntoView({block:'start'})}
    }
    wechsel(ms);gespraech(false);
    stimmenProbe(raum,f);
    const hinweis=element('p',raum,t('Fiktion · Die 800 ms ordnen drei Spuren. Du hast unbegrenzt Zeit. Deine Einträge verschwinden beim Schließen.','Fiction · 800 ms arrange three clues. Take as long as you like. Closing clears your entries.'),'fmHint');
    hinweis.lang=lang;
    panel.scrollTop=0;
    if(focus)knoepfe[i].focus({preventScroll:true});
  }
  function rueckblick(){
    raum.replaceChildren();
    knoepfe.forEach(b=>b.setAttribute('aria-pressed','false'));
    const h=element('h3',raum,t('Was bleibt offen?','What remains unresolved?'));
    h.tabIndex=-1;
    Tisch.faelle.forEach((f,i)=>{
      const s=tabellen[i],k=f[lang];
      const pfad=s.weg.map(v=>fmt(v.ms)+' ms · '+antworten[v.wahl]).join(' / ');
      item(raum,f.id,k.titel+'   ·   '+(pfad||t('Unbeantwortet','Unanswered')),k.einwand,()=>fallZeigen(i,s.weg.at(-1)?.ms??0,true));
      if(s.notiz.trim())element('p',raum,s.notiz,'outcome');
    });
    const row=element('div',raum,'','jump');
    link(row,t('Protokoll sichern','Save record'),exportieren);
    link(row,t('Einträge löschen und neu beginnen','Erase entries and restart'),()=>momentOeffnen(0,0));
    h.focus({preventScroll:true});panel.scrollTop=0;
  }
  fallZeigen(start,zeitpunkt);
}
