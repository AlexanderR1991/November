// Vier feste Schlüsselszenen desselben fiktiven Vorgangs. Keine Messdaten.
(()=>{
  const root=el('brand'), play=el('ablaufBrand'), next=el('weiterBrand'), hide=el('gegenprobeBrand');
  const keys=[...root.querySelectorAll('[data-akt]')];
  const zitat=id=>t('„','“')+funk[id].text+t('“','”');
  const frames=[
    [0,t('Hof · Außen','Courtyard · Outside'),t('Sichtkontakt · 2. OG','Visual contact · Floor 02'),
     t('Kameradin · Im Hof','Teammate · Courtyard'),
     zitat('hof'),
     t('Eine Hand hält sich am Sims fest. Die andere hebt sich aus dem Rauch. Deine Kameradin funkt, was sie sieht. Mit dieser Sichtung beginnt die Zeitangabe im Visier.','One hand grips the sill. The other rises through the smoke. Your teammate radios what she sees. The visor measures time from this sighting.')],
    [3,t('Drohne · Fassade','Drone · Façade'),t('Sichtkontakt verloren','Visual contact lost'),
     t('Einsatzleitung · Zuordnung','Command · Matching the window'),
     zitat('drohne'),
     t('Rauch zieht vor das mittlere Fenster. Die Einsatzleitung gleicht das Drohnenbild mit dem Gebäudeplan ab. Eine zweite Sichtung der Person gibt es nicht.','Smoke drifts across the middle window. Command matches the drone image to the building plan. Nobody has seen the person a second time.')],
    [8,...['blick','beleg','sprechrolle','brandwort','sichtText'].map(id=>el(id).textContent)],
    [12,t('Visier · Innen','Visor · Inside'),t('Fenster unklar','Window uncertain'),
     t('Kameradin · Korrektur','Teammate · Correction'),
     zitat('korrektur'),
     t('Die Kontur verschwindet. Die Meldung über die Hand bleibt im Bericht, die Zuordnung zu Fenster B ist zurückgezogen. Trupp 2 ist offline. Ob die Korrektur dort ankam, ist offen.','The outline disappears. The report of a raised hand remains on record, but the link to window B has been withdrawn. Crew 2 is offline. We don’t know if they received the correction.')]
  ];
  const distribution=[
    t(['Meldung','Wartet','Wartet'],['Report','Waiting','Waiting']),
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
  function outline(off){
    root.classList.toggle('ohne',off);
    zeige('sichtText',off?t(
      'Du siehst die Tür zu Zimmer 214. Wo das Fenster hinter der Wand liegt, kannst du von hier aus nicht erkennen.',
      'You can see the door to room 214. From here you cannot tell where the window is behind the wall.'
    ):frames[shot][5]);
    hide.textContent=off?t('Kontur einblenden','Show outline'):t('Kontur ausblenden','Hide outline');
    zeige('beleg',off?t('Einblendung aus','Overlay off'):frames[shot][2]);
  }
  function show(i){
    document.dispatchEvent(new Event('november-stille'));
    shot=i;
    const [sec,view,,role,quote]=frames[i];
    root.dataset.bild=String(i);
    const [command,own,other]=distribution[i];
    zeige('leitungBrand',command);zeige('einsBrand',own);zeige('zweiBrand',other);
    for(const key of keys)key.setAttribute('aria-pressed',String(+key.dataset.akt===i));
    zeige('zeitbild',time(sec*1000));zeige('blick',view);zeige('sprechrolle',role);
    zeige('brandwort',quote);
    hide.hidden=i!==2;
    outline(false);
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
  hide.onclick=()=>outline(!root.classList.contains('ohne'));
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
