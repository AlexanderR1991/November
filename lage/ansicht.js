// Ansicht und Bedienung der Übung. Alle Texte kommen aus dem festen Fallkatalog.
const el=id=>document.getElementById(id);
const zeige=(id,text)=>{el(id).textContent=text};
const icon=name=>'<svg aria-hidden="true" class="i"><use href="#nv-'+name+'"/></svg>';
const label=(id,de,en)=>{el(id).title=t(de,en);el(id).setAttribute('aria-label',t(de,en))};
const faelle=beispiele(t);
const phasen=t(['Notruf','Leitstelle','Alarmierung','Vor Ort','Korrektur','Nachbesprechung'],
  ['Call','Dispatch','Mobilisation','On scene','Correction','Debrief']);
const zustaende={
  gemeldet:t('Gemeldet','Reported'), offen:t('Abweichung','Discrepancy'),
  korrigiert:t('Korrigiert','Corrected'), angeboten:t('Angeboten','Offered'),
  angenommen:t('Angenommen','Accepted'), abgelehnt:t('Abgelehnt','Declined'),
  zurueck:t('Zurückgezogen','Withdrawn')
};
const symbole=[['wagen','kreuz'],['wagen','raum'],['wasser','wagen'],['suche','schutz']];
const sitzungen=faelle.map(f=>Lage.start(f));
let aktuelle=0, s=sitzungen[0], timer=null;

label('zoomIn','Vergrößern','Zoom in');
label('zoomOut','Verkleinern','Zoom out');
label('resetView','Karte zentrieren','Centre map');
label('schieben','Karte verschieben','Pan map');
label('messen','Abstand zwischen zwei Punkten messen','Measure between two points');
label('stadtbild','Drehbares Stadtmodell','Rotatable city model');
label('sondenbild','Ausschnitt aus Sicht der virtuellen Kamera','View from the virtual camera, cropped');
label('back','Voriger Schritt','Previous step');
label('expand','Große Ansicht','Expand view');
function knopf(parent,html,fn){
  const b=document.createElement('button');
  b.innerHTML=html;
  b.onclick=fn;
  el(parent).append(b);
  return b;
}
const schalter=faelle.map((f,i)=>knopf('cases',icon(f.symbol)+f.name,()=>wechsel(i)));
const schritte=phasen.map((p,i)=>{
  const titel=i===5?'<span class="long">'+p+'</span><span class="short">'+t('Rückblick','Debrief')+'</span>':p;
  return knopf('steps',titel,()=>aktion('schritt',i));
});
const einheiten=[0,1,2].map(i=>{
  const b=knopf('units','',()=>{
    aktion('rolle',i);
    if(!s.hinweise) el('tips').focus();
    else el('role').focus();
  });
  b.className='unit team'+i;
  return b;
});
const tafel=kommandokarte();
function gross(){
  const app=el('app'), expanded=app.classList.toggle('expanded');
  document.body.classList.toggle('big',expanded);
  document.querySelectorAll('body > header,body > footer,body > .skip,main > :not(.demo),.demo > :not(#app)').forEach(n=>n.inert=expanded);
  el('expand').innerHTML=icon(expanded?'zu':'gross');
  label('expand',expanded?'Große Ansicht schließen':'Große Ansicht',expanded?'Close expanded view':'Expand view');
  app.scrollTop=0;el('expand').focus();
}
el('expand').onclick=gross;
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&el('app').classList.contains('expanded'))gross()});
function wechsel(i, neu=false){
  pause();
  const weiterSpielen=!neu&&el('map').dataset.modus==='spiel';
  sitzungen[aktuelle]=s;
  aktuelle=i;
  s={...(neu?Lage.start(faelle[i]):sitzungen[i]),hinweise:s.hinweise};
  schalter.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
  el('role').replaceChildren();
  s.fall.rollen.forEach((r,k)=>{
    el('role').add(new Option(r,k));
    const b=einheiten[k];
    b.title=r;
    b.setAttribute('aria-label',r);
    b.innerHTML=icon(k?symbole[i][k-1]:'funkturm')+'<b>'+r+'</b>';
  });
  el('history').open=false;
  tafel.neu();zeichnen();
  if(weiterSpielen)el('modusSpiel').click();
}
function aktion(art,wert){
  pause();
  s=Lage.aendere(s,art,wert);
  zeichnen();
}
function pause(){
  clearInterval(timer);timer=null;
  el('play').innerHTML=icon(s.schritt===5?'zuruecksetzen':'play');
  label('play',s.schritt===5?'Von vorn':'Abspielen',s.schritt===5?'Restart':'Play');
}
el('play').onclick=()=>{
  if(timer){pause();return}
  if(s.schritt===5){wechsel(aktuelle,true);return}
  el('play').innerHTML=icon('pause');
  label('play','Pause','Pause');
  timer=setInterval(()=>{
    s=Lage.aendere(s,'schritt',s.schritt+1);
    // Bei widersprüchlichen Meldungen vor der Auflösung Zeit lassen.
    if(s.schritt===3||s.schritt===5)pause();
    zeichnen();
  },4200);
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
el('role').onchange=e=>aktion('rolle',Number(e.target.value));
el('tips').onchange=()=>aktion('hinweise');
el('next').onclick=()=>aktion('schritt',s.schritt+1);
el('back').onclick=()=>aktion('schritt',s.schritt-1);

function verlauf(bild){
  const rows=bild.journal.map(m=>{
    const herkunft=m.zeit!==m.eingang?t(' · von ',' · from ')+m.zeit:'';
    const kopie=m.kopie?t(' · Kopie',' · copy'):'';
    const alt=m.alt?t(' · überholt',' · superseded'):'';
    return {phase:m.phase, titel:m.eingang+' / '+m.ursprung+' · '+m.quelle+herkunft+kopie+alt, text:m.text};
  });
  for (const a of s.aktionen){
    const v=Lage.sicht(s.fall,a.schritt);
    const alt=v.revision!==bild.revision?t(' · frühere Fassung',' · earlier version'):'';
    rows.push({phase:a.schritt, titel:s.fall.zeiten[a.schritt]+' / '+s.fall.rollen[a.rolle]+' · '+zustaende[a.art]+alt,
      text:hinweis(v,a.rolle)});
  }
  rows.sort((a,b)=>a.phase-b.phase);
  el('log').replaceChildren();
  for(const r of rows){
    const li=document.createElement('li'),head=document.createElement('strong');
    head.textContent=r.titel;li.append(head,document.createTextNode(r.text));el('log').append(li);
  }
  zeige('count',rows.length);
}
el('save').onclick=()=>{
  const text=[t('November · Fiktive Übung','November · Fictional exercise'),s.fall.id+' / '+s.fall.name+' / '+s.fall.ort,
    el('review').innerText,...[...el('log').children].map(li=>li.firstChild.textContent+'\n'+li.lastChild.textContent)].join('\n\n');
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;link.download='November-'+s.fall.id+'.txt';link.click();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
};
function hinweis(bild,rolle){
  return s.fall.hinweise[{gemeldet:0,offen:1,korrigiert:2}[bild.stand]][rolle];
}
function freigabe(bild){
  const {schritt,rolle,hinweise}=s;
  el('tips').checked=hinweise;
  el('detail').hidden=!hinweise;
  el('muted').hidden=hinweise;
  el('role').value=rolle;
  el('role').disabled=schritt===0;
  const vorschau=schritt===0?t('Die Leitstelle hält die Aussage fest. Eine unabhängige Bestätigung fehlt.','Dispatch records the caller’s account. No independent confirmation yet.'):hinweis(bild,rolle);
  zeige('suggestion',hinweise?vorschau:'');
  const ziel=el('delivery');
  ziel.replaceChildren();
  if(!hinweise||schritt===5)return;
  if(schritt<2){ziel.textContent=t('Vorschau · ab Alarmierung teilbar','Preview · available after mobilisation');return}
  const status=Lage.status(s);
  function option(de,en,art){
    const b=knopf('delivery',t(de,en),()=>{
      aktion(art);
      (ziel.querySelector('button')||el('role')).focus({preventScroll:true});
    });
    b.className='line';
  }
  if(status==='lokal'){
    option('Hinweis anbieten','Offer update','angeboten');
    if(s.aktionen.some(a=>a.rolle===rolle&&a.revision!==bild.revision)){
      ziel.append(t('Geändert · erneut freigeben','Changed · new approval needed'));
    }
  }else if(status==='angeboten'){
    const wer=document.createElement('span');
    wer.textContent=t('Als Empfänger reagieren','Respond as recipient');
    ziel.append(wer);
    option('Annehmen','Accept','angenommen');option('Ablehnen','Decline','abgelehnt');
    option('Zurückziehen','Withdraw','zurueck');
  }else{
    ziel.append(zustaende[status]);
    if(status==='angenommen')option('Zurückziehen','Withdraw','zurueck');
  }
}
function hatAlteFassung(s,bild,i){
  const letzte=s.aktionen.findLast(a=>a.rolle===i&&a.art==='angenommen');
  return !!letzte&&letzte.revision!==bild.revision&&
    s.aktionen.findLast(a=>a.rolle===i&&a.revision===letzte.revision).art==='angenommen';
}
function zeichnen(){
  const {fall,schritt,rolle}=s;
  zeige('vorgang',String(schritt+1).padStart(2,'0')+' / 06   ·   '+phasen[schritt]);
  const bild=Lage.sicht(fall,schritt);
  const ende=schritt===5;
  const neu=bild.journal.filter(m=>m.phase===schritt&&!m.kopie);
  zeige('caseID',fall.id);zeige('place',fall.ort);zeige('clock',fall.zeiten[schritt]);
  zeige('source',neu.map(m=>m.quelle).join(' + '));
  zeige('message',neu.map(m=>m.text).join(' '));
  const vorher=s.fall.rollen.filter((r,i)=>hatAlteFassung(s,bild,i));
  const vergleich=schritt===3?t('Erster Anruf · ','First call · ')+bild.journal[0].text
    : schritt===4&&vorher.length?t('Frühere Fassung angenommen · ','Earlier version accepted · ')+vorher.join(', '):'';
  el('compare').hidden=!vergleich;
  zeige('compare',vergleich);
  zeige('state',ende?t('Rückblick','Review'):zustaende[bild.stand]);
  el('state').dataset.stand=bild.stand;
  const kopien=bild.journal.filter(m=>m.kopie).length;
  zeige('stats',bild.journal.length+(bild.journal.length===1?t(' Eingang · ',' entry · '):t(' Eingänge · ',' entries · '))+
    kopien+(kopien===1?t(' Kopie',' copy'):t(' Kopien',' copies')));
  el('optional').hidden=ende;
  el('after').hidden=!ende;
  el('back').disabled=schritt===0;el('next').disabled=ende;
  if(!timer)pause();
  einheiten.forEach((b,i)=>{
    b.hidden=ende||(i>0&&schritt<2);
    b.disabled=schritt===0;
    b.setAttribute('aria-pressed',String(i===rolle&&s.hinweise));
  });
  schritte.forEach((b,i)=>{
    b.classList.toggle('done',i<schritt);
    if(i===schritt)b.setAttribute('aria-current','step');
    else b.removeAttribute('aria-current');
  });
  tafel.zeige(bild);
  zeichneSpuren(s,bild);
  freigabe(bild);
  verlauf(bild);
  if(ende){
    const empfang=fall.rollen.map((r,i)=>{
      const status=Lage.status(s,i);
      return r+' · '+(status==='lokal'?t('nicht angeboten','not offered'):zustaende[status]);
    });
    const text=t('Letzte Korrektur','Latest correction');
    zeige('review',text+'\n'+empfang.join('\n'));
  }
}
el('burst').onclick=()=>{
  const beginn=performance.now();
  const bilder=Lage.stapel(faelle);
  const dauer=performance.now()-beginn;
  const ms=dauer<.1?t('unter 0,1','under 0.1'):dauer.toLocaleString(t('de','en'),{maximumFractionDigits:1});
  const journal=bilder.flatMap(b=>b.journal);
  const kopien=journal.filter(m=>m.kopie).length;
  const titel=document.createElement('h3');
  titel.textContent=(journal.length-kopien)+t(' Originale · ',' originals · ')+kopien+t(' Kopien',' copies');
  const liste=document.createElement('ul');
  bilder.forEach((b,i)=>{
    const li=document.createElement('li');
    li.textContent=faelle[i].id+' · '+b.aktiv.find(m=>m.ursprung==='F').text;
    liste.append(li);
  });
  const messung=document.createElement('p');
  messung.textContent=t('Der Browser sortierte den Stapel in ','The browser sorted the batch in ')+ms+t(' ms. Ohne KI, Netz und Bildschirmaufbau. Das 500-ms-Ziel muss separat geprüft werden.',' ms. Excludes AI, network and rendering. The 500 ms target requires a separate test.');
  el('result').replaceChildren(titel,liste,messung);
};
wechsel(0);

function direktZumSpiel(){
  if(location.hash==='#sichtspiel')el('modusSpiel').click();
}
direktZumSpiel();
window.addEventListener('hashchange',direktZumSpiel);

const flut=faelle.findIndex(f=>f.id==='NV–249');
if(flut>=0){
  const uebung=el('zur-flut');
  uebung.hidden=false;
  uebung.onclick=()=>{
    if(el('map').dataset.modus==='spiel')el('spielEnde').click();
    wechsel(flut);
    location.hash='lage';
    schalter[flut].focus({preventScroll:true});
  };
}
