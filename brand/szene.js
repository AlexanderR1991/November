// Vier feste Schlüsselszenen desselben fiktiven Vorgangs. Keine Messdaten.
(()=>{
  const root=el('brand'), play=el('ablaufBrand'), next=el('weiterBrand');
  const keys=[...root.querySelectorAll('[data-akt]')];
  const zitat=id=>t('„','“')+funk[id].text+t('“','”');
  const frames=[
    [0,t('Helmkamera · Hof','Helmet cam · Courtyard'),t('2. OG · Fenster offen','Floor 02 · Open window'),
     t('November · KI-Bildanalyse','November · AI image analysis'),
     t('Eine Hand im Rauch. Eine zweite am Sims.','One hand in the smoke. Another on the sill.'),
     t('Die Helmkamera des Feuerwehrmanns erfasst das mittlere Fenster im zweiten Stock. Die KI markiert die Umrisse beider Hände. Ob sie zu einer oder zwei Personen gehören, bleibt offen.','The firefighter’s helmet camera captures the middle window on the second floor. AI marks the outlines of both hands. It’s unclear whether they belong to one person or two.')],
    [3,t('Drohne · Fassade','Drone · Façade'),t('Sichtkontakt verloren','Visual contact lost'),
     t('November · Meldung der Einsatzleitung','November · Report from command'),
     zitat('drohne'),
     t('Der Rauch verdeckt die Hand. Die untere Fensterecke ist in beiden Bildern sichtbar. Ihre Position im 3D-Modell passt zu Fenster B im Plan.','Smoke hides the hand. Both cameras can still see the bottom corner of the window. Its position in the 3D model matches window B on the plan.')],
    [8,...['blick','beleg','sprechrolle','brandwort','sichtText'].map(id=>el(id).textContent)],
    [12,t('Visier · Innen','Visor · Inside'),t('Fenster unklar','Window uncertain'),
     t('November · Korrektur','November · Correction'),
     zitat('korrektur'),
     t('Ich blende Raum und Hinweis aus. Das Hofbild bleibt mit Uhrzeit im Bericht. Trupp 2 ist offline. Ob die Korrektur dort ankam, weiß ich nicht.','I’ve removed the room and the cue from your visor. The time-stamped courtyard image stays on record. Crew 2 is offline. I can’t confirm they got the correction.')]
  ];
  const distribution=[
    t(['Prüft Bild','Wartet','Wartet'],['Checking image','Waiting','Waiting']),
    t(['Prüft Ort','Wartet','Wartet'],['Checking','Waiting','Waiting']),
    ['leitungBrand','einsBrand','zweiBrand'].map(id=>el(id).textContent),
    t(['Korrigiert','Empfangen','Offline · offen'],['Corrected','Received','Offline · unclear'])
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
  let psa=true;
  schalter.onclick=()=>{
    psa=!psa;
    ansicht(psa&&shot===2?'hilfe':root.dataset.ansicht);
  };
  const ausfall=el('bezugFehlt');
  ausfall.addEventListener('change',()=>ansicht(root.dataset.ansicht));
  root.querySelector('.psaZeile').hidden=false;
  const messen=bildraster(root), raum=raumbild(root);
  const modi=[...root.querySelectorAll('button[data-modus]')];
  function ansicht(modus){
    const original=modus==='original', raster=modus==='raster';
    root.dataset.ansicht=modus;
    root.dataset.psa=psa&&!ausfall.checked?'an':'aus';
    schalter.setAttribute('aria-checked',String(psa));
    zeige('psaStand',psa?t('An','On'):t('Aus','Off'));
    const quelle=[
      t('Hofbild','Courtyard'),t('Drohnenbild','Drone view'),
      modus==='hilfe'?(ausfall.checked?t('Bezug fehlt','Tracking lost'):t('Hofbild · vor 8 s','Courtyard · 8 s ago')):t('Analyse','Analysis'),
      t('Zurückgezogen','Withdrawn')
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
    }else if(shot===2&&modus==='hilfe'&&ausfall.checked){
      info=t('Ortung ausgefallen. Der Raumhinweis bleibt ausgeblendet. In „Wie sitzt der Raum im Visier?“ kannst du den Ausfall beenden.','Tracking lost. The overlay stays hidden. Restore tracking in “How does the room line up in the visor?”.');
      beleg=t('Bezug fehlt','Tracking lost');
    }else if(shot===2&&modus==='hilfe'&&!psa){
      info=t('Raumhinweis ausgeschaltet. Das Hofbild zeigt die Hand vor acht Sekunden. Die aktuelle Position bleibt offen.','Room overlay off. The courtyard image shows the hand eight seconds ago. The current position is unknown.');
      beleg=t('Einblendung aus','Overlay off');
    }else if(original&&shot!==3){
      info=t(['Zwei Hände im mittleren Fenster. Vergleiche die Aufnahme mit den Markierungen der KI.','Die Drohne blickt von oben auf die Fassade. Rauch verdeckt die Hand. Die Fensterecke bleibt sichtbar.','Du siehst die Tür zu Zimmer 214. Die Wand verdeckt das Fenster.'],
        ['Two hands in the middle window. Compare the image with the AI markings.','The drone looks down at the façade. Smoke hides the hand. The window corner is still visible.','You can see the door to room 214. The wall blocks your view of the window.'])[shot];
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
    root.querySelector('.brandtext .tonzeile').hidden=i===0;
    el('zumHof').hidden=i!==2;
    ansicht(i===3?'original':'hilfe');
    next.textContent=t(['Zum Drohnenbild','Ins Visier','Korrektur einspielen','Zur ersten Sichtung'],
      ['See aerial view','See visor','Show correction','First sighting'])[i];
    next.insertAdjacentHTML('beforeend',icon(i===3?'zuruecksetzen':'pfeil'));
  }
  function select(i){
    stop();elapsed=frames[i][0]*1000;show(i);button();
  }
  function tick(){
    elapsed=Math.min(8000,performance.now()-start);
    const i=elapsed>=8000?2:elapsed>=3000?1:0;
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
    key.onclick=()=>select(i);
    key.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      const j=e.key==='Home'?0:e.key==='End'?3:(i+(e.key==='ArrowRight'?1:3))%4;
      select(j);keys[j].focus();
    };
  });
  next.onclick=()=>select((shot+1)%4);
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
