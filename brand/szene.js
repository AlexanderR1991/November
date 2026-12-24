// Fünf feste Schlüsselszenen desselben fiktiven Vorgangs. Keine Messdaten.
(()=>{
  const root=el('brand'), play=el('ablaufBrand'), next=el('weiterBrand');
  const keys=[...root.querySelectorAll('[data-akt]')];
  // Die Reihenfolge der Tasten ist die Zeitachse. Die Bild-IDs bleiben stabil.
  const folge=keys.map(key=>Number(key.dataset.akt));
  const zitat=id=>t('„','“')+funk[id].text+t('“','”');
  const frames=[
    [0,t('Helmkamera · Hof','Helmet cam · Courtyard'),t('2. OG · Fenster offen','Floor 02 · Open window'),
     t('November · KI-Bildanalyse','November · AI image analysis'),
     t('Eine Hand im Rauch. Eine zweite am Sims.','One hand in the smoke. Another on the sill.'),
     t('Die Helmkamera des Feuerwehrmanns zeigt drei Fenster im zweiten Stock. Rechts schlagen Flammen hoch. Rauch zieht nach links. Im offenen Fenster in der Mitte markiert die KI zwei Hände. Ob sie zu einer Person gehören, bleibt offen.','The firefighter’s helmet camera shows three second-floor windows. Flames rise on the right. Smoke drifts left. AI marks two hands at the open middle window. They may belong to one person or two.')],
    [3,t('Drohne · Fassade','Drone · Façade'),t('Sichtkontakt verloren','Visual contact lost'),
     t('November · Meldung der Einsatzleitung','November · Report from command'),
     zitat('drohne'),
     t('Vom rechten Fenster zieht Rauch vor die mittlere Öffnung. Die erhobene Hand ist verdeckt. Auch am Sims ist keine Hand mehr zu sehen. Die linke untere Ecke bleibt sichtbar. Im Plan könnte das Fenster B sein.','Smoke from the right window drifts across the middle opening, hiding the raised hand. No hand is visible on the sill either. The bottom left corner is still in view. This could be window B on the plan.')],
    [8,...['blick','beleg','sprechrolle','brandwort','sichtText'].map(id=>el(id).textContent)],
    [12,t('Standbild · 00:08','Still frame · 00:08'),t('Fenster unklar','Window uncertain'),
     t('November · Korrektur','November · Correction'),
     zitat('korrektur'),
     t('Die Einsatzleitung hat die Zuordnung zu Fenster B zurückgezogen. Im selben Flurbild von 00:08 fehlt jetzt die Markierung. Das Hofbild bleibt im Bericht. Trupp 2 ist offline. Ob die Korrektur dort ankam, weiß ich nicht.','Command has withdrawn the match to window B. The marker is gone from the same 00:08 corridor frame. The courtyard image stays on record. Crew 2 is offline. I can’t confirm they got the correction.')],
    [5,t('LF · Kameramast','Fire engine · Mast camera'),t('Fensterecke sichtbar','Window corner visible'),
     t('November · Bildabgleich','November · Image comparison'),
     t('Dieselbe Ecke. Keine Hand zu sehen.','Same corner. No hand in sight.'),
     t('Der Kameramast des Löschfahrzeugs blickt von rechts auf die Fassade. Am mittleren Fenster erkennst du links unten den Punkt P. Ob noch jemand hinter dem Rauch steht, bleibt offen.','The fire engine’s mast camera looks at the façade from the right. You can pick out point P at the bottom left of the middle window. We still don’t know whether anyone is behind the smoke.')]
  ];
  const distribution=[
    t(['Prüft Bild','Wartet','Wartet'],['Checking image','Waiting','Waiting']),
    t(['Prüft Ort','Wartet','Wartet'],['Checking','Waiting','Waiting']),
    ['leitungBrand','einsBrand','zweiBrand'].map(id=>el(id).textContent),
    t(['Korrigiert','Empfangen','Offline · offen'],['Corrected','Received','Offline · unclear']),
    t(['Gleicht ab','Wartet','Wartet'],['Comparing','Waiting','Waiting'])
  ];
  let shot=2, timer=null, elapsed=8000, start=0;
  const time=ms=>'00:'+String(Math.floor(ms/1000)).padStart(2,'0');
  function button(){
    const running=timer!==null;
    const label=running?t('Pause','Pause'):elapsed>0&&elapsed<8000?t('Fortsetzen','Resume'):t('Bis zum Visier abspielen','Play to visor view');
    play.title=label;play.setAttribute('aria-label',label);
    play.innerHTML=icon(running?'pause':'play');
  }
  function stop(){
    if(timer!==null)clearInterval(timer);
    timer=null;button();
  }
  visierProbe();
  raumHinweis();
  // Der Schalter gilt auch nach Szenenwechsel und im vergrößerten Bild.
  const schalter=el('psaSchalter');
  // Die persönliche Wahl bleibt erhalten. Der Schalter zeigt immer den Istzustand.
  let gewuenscht=true;
  schalter.onclick=()=>{
    gewuenscht=!gewuenscht;
    ansicht('hilfe');
  };
  const ausfall=el('bezugFehlt');
  ausfall.addEventListener('change',()=>{
    if(shot===2&&root.dataset.ansicht==='hilfe')ansicht('hilfe');
  });
  root.querySelector('.psaZeile').hidden=false;
  const messen=bildraster(root), raum=raumbild(root);
  const modi=[...root.querySelectorAll('button[data-modus]')];
  function ansicht(modus){
    const original=modus==='original', raster=modus==='raster';
    root.dataset.ansicht=modus;
    const imVisier=shot===2&&modus==='hilfe', verfuegbar=imVisier&&!ausfall.checked;
    const aktiv=gewuenscht&&verfuegbar;
    root.dataset.psa=aktiv?'an':'aus';
    schalter.disabled=!verfuegbar;
    schalter.setAttribute('aria-checked',String(aktiv));
    zeige('psaStand',aktiv?t('An','On'):t('Aus','Off'));
    const quelle=[
      t('Hofbild','Courtyard'),t('Drohnenbild','Drone view'),
      !imVisier?t('Analyse','Analysis'):ausfall.checked?t('Ortung fehlt','Tracking lost'):
        aktiv?t('Hofbild · vor 8 s','Courtyard · 8 s ago'):t('Nur Flurbild','Corridor only'),
      t('Zurückgezogen','Withdrawn'),t('LF-Mast','Engine mast')
    ];
    zeige('psaQuelle',quelle[shot]);
    for(const taste of modi){
      taste.setAttribute('aria-pressed',String(taste.dataset.modus===modus));
      taste.disabled=shot===3&&taste.dataset.modus==='hilfe';
    }
    let info=frames[shot][5],beleg=frames[shot][2];
    if(raster){
      info=t('Jeder helle Punkt markiert einen Helligkeitssprung. Orange zeigt mindestens die doppelte Schwelle. Verschiebe den Regler und beobachte, welche Kanten übrig bleiben.','Each bright point marks a change in brightness. Orange means at least twice the threshold. Move the slider to see which edges remain.');
      beleg='250 × 150 px';
    }else if(imVisier&&ausfall.checked){
      info=t('Die Ortung ist ausgefallen. Der Plan bleibt ausgeblendet. Die Hand war nur im Hofbild zu sehen.','Tracking lost. The plan stays hidden. Only the courtyard image showed the hand.');
      beleg=t('Bezug fehlt','Tracking lost');
    }else if(imVisier&&!gewuenscht){
      info=t('Raumhinweis ausgeschaltet. Das Hofbild zeigt die Hand vor acht Sekunden. Die aktuelle Position bleibt offen.','Room overlay off. The courtyard image shows the hand eight seconds ago. The current position is unknown.');
      beleg=t('Einblendung aus','Overlay off');
    }else if(original&&shot===4){
      info=t('Vom Mast des Löschfahrzeugs siehst du schräg auf die Fenster. Rechts schlagen Flammen hoch. Rauch zieht über die mittlere Öffnung.','The fire engine’s mast gives you an angled view of the windows. Flames rise on the right. Smoke drifts across the middle opening.');
      beleg=t('Ohne Markierung','No markings');
    }else if(original&&shot!==3){
      info=t(['Rechts brennt es. In der Mitte siehst du eine Hand oben im Rauch und eine zweite unten am Sims. Links bleibt das Fenster dunkel.','Von oben siehst du den Rauch vom rechten Fenster nach links ziehen. Am mittleren Fenster sind noch der offene Flügel und der Sims zu erkennen.','Rechts ist die Tür zu Zimmer 214. Weiter vorn im Flur siehst du Feuer. Unter der Decke steht Rauch. Von hier aus kannst du das Fenster nicht sehen.'],
        ['Flames on the right. In the middle window, one hand is raised in the smoke and another grips the sill. The left window is dark.','From above, smoke drifts left from the burning window on the right. The open casement and sill of the middle window are still visible.','The door to room 214 is on your right. Flames are visible farther down the hall, with smoke below the ceiling. You can’t see the window from here.'])[shot];
      beleg=t('Ohne Markierung','No markings');
    }
    zeige('sichtText',info);
    zeige('beleg',beleg);
    messen(shot,modus);
    raum(shot,modus);
  }
  for(const taste of modi)taste.onclick=()=>{stop();ansicht(taste.dataset.modus)};
  function raumwechsel(modus){
    stop();
    document.dispatchEvent(new Event('november-stille'));
    ansicht(modus);
    const ziel=modus==='raum'?el('raumBild'):root.querySelector('[data-modus="hilfe"]');
    ziel.focus({preventScroll:true});
    root.querySelector(modus==='raum'?'#raumModell':'.sicht').scrollIntoView({block:'center'});
  }
  el('raumStart').onclick=()=>raumwechsel('raum');
  el('raumEnde').onclick=()=>raumwechsel('hilfe');
  el('raumTaste').onclick=()=>raumwechsel('raum');
  el('zumHof').onclick=()=>{
    select(0);
    keys[0].focus({preventScroll:true});
    root.querySelector('.sicht').scrollIntoView({block:'center'});
  };
  root.querySelector('.bildanalyse').hidden=false;
  function show(i){
    document.dispatchEvent(new Event('november-stille'));
    shot=i;
    const [sec,view,,role,quote]=frames[i];
    root.dataset.bild=String(i);
    const [command,own,other]=distribution[i];
    zeige('leitungBrand',command);zeige('einsBrand',own);zeige('zweiBrand',other);
    for(const key of keys)key.setAttribute('aria-pressed',String(+key.dataset.akt===i));
    zeige('zeitbild',time(sec*1000));zeige('blick',view);zeige('sprechrolle',role);
    const wortlaut=el('wortlaut'),meldung=el('kurzmeldung');
    wortlaut.open=false;
    wortlaut.hidden=meldung.hidden=i!==2;
    if(i===2)wortlaut.append(el('brandwort'));
    else meldung.after(el('brandwort'));
    zeige('brandwort',quote);
    root.querySelector('.brandtext .tonzeile').hidden=i===0||i===4;
    el('zumHof').hidden=i!==2;
    ansicht(i===3?'original':'hilfe');
    next.textContent=t(['Zum Drohnenbild','Zum LF-Mast','Korrektur einspielen','Zur ersten Sichtung','Ins Visier'],
      ['See aerial view','See mast view','Show correction','First sighting','See visor'])[i];
    next.insertAdjacentHTML('beforeend',icon(i===3?'zuruecksetzen':'pfeil'));
  }
  function select(i){
    stop();elapsed=frames[i][0]*1000;show(i);button();
  }
  function tick(){
    elapsed=Math.min(8000,performance.now()-start);
    const i=folge.findLast(id=>frames[id][0]*1000<=elapsed);
    if(i!==shot)show(i);
    const clock=time(elapsed);
    if(el('zeitbild').textContent!==clock)zeige('zeitbild',clock);
    if(elapsed>=8000)stop();
  }
  play.onclick=()=>{
    if(timer!==null){stop();return}
    if(elapsed>=8000)select(0);
    document.dispatchEvent(new Event('november-stille'));
    start=performance.now()-elapsed;
    timer=setInterval(tick,80);button();
  };
  keys.forEach((key,i)=>{
    key.onclick=()=>select(folge[i]);
    key.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      const n=folge.length;
      const j=e.key==='Home'?0:e.key==='End'?n-1:(i+(e.key==='ArrowRight'?1:n-1))%n;
      select(folge[j]);keys[j].focus();
    };
  });
  next.onclick=()=>select(folge[(folge.indexOf(shot)+1)%folge.length]);
  // Bild, Sprecher und Zeitpunkt bleiben beim Wechsel in die Großansicht erhalten.
  const gross=el('bildGross'), rahmen=el('visierRahmen'), buehne=root.querySelector('.buehne');
  if(typeof rahmen.showModal==='function'){
    gross.hidden=false;
    gross.onclick=()=>{
      rahmen.append(buehne);
      rahmen.showModal();
      rahmen.scrollTop=0;
    };
    function schliessen(){
      if(!rahmen.open)return;
      stop();
      document.dispatchEvent(new Event('november-stille'));
      // close() gibt den Fokus sofort zurück. Das close-Ereignis käme erst später.
      rahmen.before(buehne);
      rahmen.close();
      gross.focus({preventScroll:true});
    }
    el('bildKlein').onclick=schliessen;
    rahmen.addEventListener('cancel',e=>{e.preventDefault();schliessen()});
  }
  el('brandTon').addEventListener('click',stop);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  addEventListener('pagehide',stop);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting&&!rahmen.open){
      stop();
      if(el('brandTon').dataset.spielt)document.dispatchEvent(new Event('november-stille'));
    }
  }).observe(root);
  root.querySelector('.filmtasten').hidden=false;
  root.querySelector('.bprobe').hidden=false;
  select(2);
})();
