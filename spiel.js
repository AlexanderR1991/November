// Keine Spielstände in der Merkliste. Die sechs Entscheidungen bleiben bis zur
// ausdrücklichen Freigabe ausschließlich in dieser Dialogansicht.
function spielStart(){
 const faelle=dilemmata(lang),antworten=[];
 const online=document.documentElement.hasAttribute('data-spiel');
 const wahl=t(['Schießen','Nicht schießen'],['Shoot','Don’t shoot']);
 const titel=t(['Schießen wir das Ziel ab?','Schießen wir auf den Frachter?','Schießen wir die Kapsel ab?'],['Do we shoot it down?','Do we fire on the ship?','Do we shoot down the capsule?']);
 let pause=still,beleg='',zustand='',wartet=false,zugestimmt=false;
 const navZurueck=t('← Zurück','← Back');
 const loeschTitel=t('Runde mit Code löschen','Delete using a code');
 const ausTitel=t('Auswertung','Results');
 function bereich(name){
  oeffne(name);
  return element('section',inside,'','spiel');
 }
 function fokus(h){
  h.tabIndex=-1;h.focus({preventScroll:true});panel.scrollTop=0;
 }
 function zeichne(box,i){
  if(matchMedia('(max-width:690px) and (max-height:680px)').matches)return;
  const cv=element('canvas',box);
  cv.setAttribute('aria-hidden','true');cv.width=1230;cv.height=1200;
  const c=cv.getContext('2d',{alpha:false});
  if(!c){cv.remove();return}
  c.scale(1.5,1.5);
  let u=0,alt=0,animation=0;
  const play=link(box,'',()=>{pause=!pause;umschalten()});
  play.className='spielPause';
  function tick(now){
   if(!box.isConnected||!panel.open||pause)return;
   if(!document.hidden && now-alt>54){
    u+=Math.min(now-alt,90);alt=now;
    modellBild(c,i,.48+.34*Math.sin(u/5100));
   }
   animation=requestAnimationFrame(tick);
  }
  function umschalten(){
   cancelAnimationFrame(animation);
   play.textContent=pause?t('Bewegen','Animate'):t('Pause','Pause');
   if(!pause)animation=requestAnimationFrame(tick);
  }
  modellBild(c,i,.48);umschalten();
 }
 function anzeigen(){
  const {index:i,phase,frage,wiederholt}=spielSchritt(faelle,antworten);
  if(phase==='ende'){rueckblick();return}
  const fall=faelle[i],schritt=antworten.length;
  const box=bereich(t('Gedankenexperiment','Thought experiment'));
  const kopf=element('div',box,'','spielKopf');
  element('span',kopf,'0'+(i+1)+' / 03   ·   '+fall.name+'   /   '+fall.type,'tag');
  const lauf=element('div',kopf,'','spielLauf');
  lauf.setAttribute('aria-label',t('Schritt ','Step ')+(schritt+1)+t(' von 6',' of 6'));
  lauf.setAttribute('role','img');
  for(let j=0;j<6;j++)element('i',lauf,'',j<schritt?'fertig':j===schritt?'aktiv':'');
  const szene=element('div',box,'','spielSzene'),text=element('div',szene);
  if(frage){
   const vor=antworten.at(-1),serie=schritt===5&&antworten[0]===vor;
   const rek=wiederholt?(serie?t('Dreimal','Three times'):t('Zweimal in Folge','Twice in a row')):t('Deine Wahl','Your choice');
   element('div',text,rek+'   ·   '+wahl[vor],'spielRuf');
  }
  const h=element('h3',text,frage?frage.question:titel[i],frage?'spielFrage':'');
  kopf.id='spielKopf';h.setAttribute('aria-describedby',kopf.id);
  if(!frage)element('p',text,fall.scene);
  const bild=element('div',szene,'','spielBild');
  zeichne(bild,i);
  const felder=element('div',box,'','spielWahl');
  (frage?frage.options:fall.reasons).forEach((satz,j)=>{
   const b=element('button',felder);
   element('span',b,frage?['A','B'][j]:wahl[j]);
   element('span',b,satz);
   b.onclick=e=>{
    if(e.detail>1||!box.isConnected||antworten.length!==schritt)return;
    antworten.push(j);anzeigen();
   };
  });
  const fuss=element('div',box,'','spielFuss');
  if(schritt)link(fuss,navZurueck,zurueck);
  element('small',fuss,online?t('Fiktion · Erst am Ende kannst du deine Antworten teilen.','Fiction · You can share your answers at the end.'):t('Fiktion · Deine Antworten bleiben auf diesem Gerät.','Fiction · Your answers stay on this device.'));
  if(!schritt&&online)link(fuss,ausTitel,auswertung);
  fokus(h);
 }
 function zurueck(){
  if(!beleg&&!wartet){antworten.pop();zugestimmt=false;anzeigen()}
 }
 function rueckblick(){
  const box=bereich(t('Deine Runde','Your round'));
  const gleich=antworten[0]===antworten[2]&&antworten[2]===antworten[4];
  element('div',box,gleich?t('Dreimal dieselbe Wahl · Noch einmal zum ersten Fall','Same choice three times · Back to the first case'):t('Perspektivwechsel · Die elfte Stimme','A change of perspective · The eleventh voice'),'tag');
  const ende=gleich?faelle[0].repeat[antworten[0]].question:t('Du hast deine Entscheidung geändert. Wessen Stimme hat den Unterschied gemacht?','You changed your decision. Whose voice made the difference?');
  const h=element('h3',box,ende);
  const exportText=[t('November · Deine Runde','November · Your round')];
  faelle.forEach((f,i)=>{
   const {frage}=spielSchritt(faelle,antworten.slice(0,2*i+1));
   const a=antworten[i*2],b=antworten[i*2+1];
   const block=element('details',box,'','spielBilanz');
   const label=f.name+'   /   '+wahl[a];
   element('summary',block,label+'   ·   '+frage.options[b]);
   element('p',block,f.scene+' '+titel[i]);
   element('p',block,wahl[a]+' · '+f.reasons[a]);
   element('p',block,frage.question+' '+frage.options[b],'outcome');
   exportText.push(label+'\n'+f.scene+'\n'+titel[i]+' '+wahl[a]+'\n'+f.reasons[a]+'\n'+frage.question+'\n'+frage.options[b]);
  });
  exportText.push(ende);
  const zeile=element('div',box,'','row spielAktionen');
  if(!beleg)link(zeile,navZurueck,zurueck).classList.add('spielZurueck');
  link(zeile,t('Noch einmal spielen','Play again'),()=>spielStart());
  link(zeile,t('Als Text speichern','Save as text'),()=>datei('November-'+t('Runde','Round'),exportText));
  if(online){
   link(zeile,ausTitel,auswertung);
   teilen(box);
  }else element('small',box,t('Offline · Es wurden keine Antworten übertragen.','Offline · No answers were sent.'));
  fokus(h);
 }
 async function anfrage(body){
  if(!online)throw Error();
  const r=await fetch('/api/spiel',{method:'POST',mode:'same-origin',redirect:'error',cache:'no-store',
   headers:{'Content-Type':'application/json','X-November':'spiel-v1'},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error();
  const obj=await r.json();
  if(body.action==='stats'?!Number.isSafeInteger(obj.total):obj.ok!==true)throw Error();
  return obj;
 }
 async function loeschen(receipt){
  const eigeneRunde=receipt.toLowerCase()===beleg;
  // Ein Widerruf gilt in der Oberfläche schon vor der Antwort des Servers.
  if(eigeneRunde){zugestimmt=false;zustand='loeschenOffen'}
  await anfrage({action:'delete',receipt});
  if(eigeneRunde)zustand='geloescht';
 }
 function teilen(box){
  const gruppe=element('section',box,'','spielTeilen');
  const meldung=element('div',gruppe);meldung.setAttribute('role','status');
  const aktion=element('div',gruppe);
  function aktualisieren(){
   aktion.replaceChildren();
   const teilenOffen=zustand==='teilenOffen',loeschenOffen=zustand==='loeschenOffen';
   if(wartet)meldung.textContent=t('Wird verarbeitet …','Processing …');
   else if(zustand==='geteilt')meldung.textContent=t('Runde geteilt. Hebe deinen Löschcode auf.','Round shared. Keep your deletion code.');
   else if(teilenOffen)meldung.textContent=t('Bestätigung fehlt. Mit demselben Code kannst du erneut senden oder löschen.','No confirmation received. Retry or delete with this same code.');
   else if(loeschenOffen)meldung.textContent=t('Löschen nicht bestätigt. Bitte versuche es mit demselben Code erneut.','Deletion not confirmed. Please retry with the same code.');
   else if(zustand==='geloescht')meldung.textContent=t('Deine Runde ist aus der Auswertung entfernt.','Your round is no longer in the results.');
   else meldung.textContent=t('Freiwillig zur Forschung beitragen','Contribute to the study · optional');
   if(zustand==='geloescht')return;
   if(beleg){
    element('code',aktion,beleg);
    element('small',aktion,t('Zum späteren Löschen brauchst du diesen Code. Bereits exportierte Summen bleiben unverändert.','Keep this code to delete later. Previously exported totals will not change.'));
    const reihe=element('div',aktion,'','row');
    link(reihe,t('Löschcode sichern','Save deletion code'),()=>datei('November-'+t('Loeschcode','Deletion-code'),[t('Dilemmaspiel → Auswertung → Runde mit Code löschen','Dilemma game → Results → Delete using a code'),beleg]));
    if(wartet)return;
    link(reihe,loeschenOffen?t('Löschen erneut versuchen','Retry deletion'):t('Runde löschen','Delete round'),()=>sende('delete'));
    if(teilenOffen)link(reihe,t('Erneut teilen','Retry sharing'),()=>sende('save'));
   }else{
    element('small',aktion,t('November speichert sechs Antworten ohne Namen oder Kontokennung. Wer Zugang zur Auswertung hat, kann Summen herunterladen und bei wenigen Runden einzelne Antworten erkennen. Dein Löschcode entfernt die Runde aus künftigen Auswertungen. Bereits exportierte Summen bleiben unverändert.','November stores six answers without a name or account ID. Anyone with access to results can download totals. Small samples may reveal individual answers. Your deletion code removes the round from future results. Previously exported totals will not change.'));
    const row=element('div',aktion,'','row');
    const label=element('label',row),check=element('input',label);check.type='checkbox';check.checked=zugestimmt;
    element('span',label,t('Ich möchte diese Runde beitragen.','I want to contribute this round.'));
    const button=link(row,t('Runde teilen','Share round'),()=>{if(check.checked)sende('save')});
    button.className='solid';button.disabled=!check.checked;
    check.onchange=()=>{zugestimmt=check.checked;button.disabled=!zugestimmt};
   }
  }
  async function sende(action){
   if(wartet||(action==='save'&&!zugestimmt))return;
   if(!beleg){
    if(!globalThis.crypto?.randomUUID){meldung.textContent=t('Sicheres Teilen ist hier nicht verfügbar.','Secure sharing is unavailable here.');return}
    beleg=crypto.randomUUID();
    box.querySelector('.spielZurueck')?.remove();
   }
   const navigation=box.querySelectorAll('.spielAktionen button');
   navigation.forEach(b=>b.disabled=true);
   wartet=true;aktualisieren();
   try{
    if(action==='delete')await loeschen(beleg);
    else{
     await anfrage({action,receipt:beleg,codes:spielCodes(antworten)});
     zustand='geteilt';
    }
   }catch{if(action==='save')zustand='teilenOffen'}
   wartet=false;
   navigation.forEach(b=>b.disabled=false);
   if(box.isConnected)aktualisieren();
  }
  aktualisieren();
 }
 function auswertung(){
  const box=bereich(ausTitel);
  const row=element('div',box,'','row');
  const zurRunde=link(row,navZurueck,anzeigen);
  link(row,loeschTitel,()=>{entfernen.open=true;code.focus()});
  const entfernen=element('details',box,'','spielBilanz');
  element('summary',entfernen,t('Einwilligung zurückziehen','Withdraw consent'));
  const feld=element('label',entfernen,t('Löschcode','Deletion code'),'field');
  const code=element('input',feld);code.type='text';code.autocomplete='off';code.maxLength=36;code.spellcheck=false;
  const del=link(entfernen,t('Runde löschen','Delete round'),async()=>{
   const r=code.value.trim();
   if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(r)){info.textContent=t('Bitte prüfe den Löschcode.','Check the deletion code.');return}
   del.disabled=zurRunde.disabled=true;
   try{
    await loeschen(r);
    code.value='';info.textContent=t('Zu diesem Code ist keine Runde mehr gespeichert.','No round remains stored for this code.');
    laden();
   }catch{info.textContent=t('Löschen nicht bestätigt. Bitte erneut versuchen.','Deletion not confirmed. Please try again.')}
   del.disabled=zurRunde.disabled=false;
  });
  const info=element('small',entfernen);info.setAttribute('role','status');
  const ergebnis=element('div',box);
  let lauf=0;
  async function laden(){
   const nun=++lauf;
   ergebnis.replaceChildren();
   const gesamt=element('h3',ergebnis,t('Lade Runden …','Loading rounds …'));gesamt.setAttribute('role','status');
   try{
    const {total,counts}=await anfrage({action:'stats'});
    if(nun!==lauf||!box.isConnected)return;
    gesamt.textContent=total+' '+(total===1?t('geteilte Runde','shared round'):t('geteilte Runden','shared rounds'));
    element('p',ergebnis,t('Eine Person kann mehrfach spielen. Die Zahlen zeigen, wie in diesen fiktiven Fällen gewählt wurde. Sie sagen nichts darüber, was richtig ist oder wie Menschen tatsächlich handeln.','One person can play several times. Counts show choices in these fictional cases. They cannot tell us what is right or how people actually act.'));
    if(!total)return;
    const csv=[['case','choice','repeat','question','reply','count']];
    faelle.forEach((f,i)=>{
     const werte=counts[i];
     const teil=element('details',ergebnis,'','spielBilanz');
     const anzahl=werte[0]+werte[1]+werte[4]+werte[5];
     element('summary',teil,f.name+'   ·   '+wahl[0]+' '+anzahl+'   /   '+wahl[1]+' '+(total-anzahl));
     for(const art of i?['after','repeat']:['after']){
      f[art].forEach((frage,j)=>{
       const start=(art==='repeat'?4:0)+2*j,n=werte[start]+werte[start+1];
       if(n){
        element('div',teil,wahl[j]+(art==='repeat'?t(' · Wiederholt',' · Repeated'):'')+'   /   '+n,'tag');
        element('p',teil,frage.question);
       }
       frage.options.forEach((satz,k)=>{
        if(n)element('p',teil,werte[start+k]+'   ·   '+satz,'outcome');
        csv.push([f.name,wahl[j],art==='repeat'?1:0,frage.question,satz,werte[start+k]]);
       });
      });
     }
    });
    link(ergebnis,t('Summen als CSV speichern','Save totals as CSV'),()=>{
     const data=csv.map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\r\n');
     const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',data],{type:'text/csv;charset=utf-8'}));
     a.download='November-v1.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    });
   }catch{
    gesamt.textContent=t('Auswertung nicht erreichbar.','Results unavailable.');
    link(ergebnis,t('Erneut versuchen','Retry'),laden);
   }
  }
  laden();
 }
 anzeigen();
}
