// Vier feste Schlüsselszenen desselben fiktiven Vorgangs. Keine Messdaten.
(()=>{
  const root=el('brand'), play=el('ablaufBrand'), next=el('weiterBrand'), hide=el('gegenprobeBrand');
  const keys=[...root.querySelectorAll('[data-akt]')];
  const frames=[
    [0,t('Hof · Außen','Courtyard · Outside'),t('Sichtkontakt · 2. OG','Visual contact · Floor 02'),
     t('Kameradin · Im Hof','Teammate · Courtyard'),
     t('„Ich sehe jemanden am offenen Fenster. Zweites Obergeschoss, Mitte. Eine Hand ist oben.“','“I can see someone at the open window. Middle window, two floors up. One hand raised.”'),
     t('Deine Kameradin sieht die Person. Im Flur siehst du nur die Wand. Ich würde festhalten, wer die Person wann und wo gesehen hat.','Your teammate can see the person. Inside the corridor, you see only the wall. I would keep a record of who saw the person, when and where.')],
    [3,t('Drohne · Fassade','Drone · Façade'),t('Sichtkontakt verloren','Visual contact lost'),
     t('Einsatzleitung · Zuordnung','Command · Matching the window'),
     t('„Das mittlere Fenster ist B. Die Person sehe ich auf dem Drohnenbild nicht.“','“The middle window is B. I can’t see the person in the aerial image.”'),
     t('Rauch verdeckt die Sicht vom Hof. Die Drohne hilft mir, das Fenster im Plan zu finden. Die Einsatzleitung prüft die Zuordnung, bevor sie die Meldung für beide Trupps freigibt.','Smoke obscures the view from the courtyard. The drone helps me match the window to the plan. Command checks the match before releasing the report to both crews.')],
    [8,...['blick','beleg','sprechrolle','brandwort','sichtText'].map(id=>el(id).textContent)],
    [12,t('Visier · Innen','Visor · Inside'),t('Fenster unklar','Window uncertain'),
     t('Kameradin · Korrektur','Teammate · Correction'),
     t('„Moment. Ich bin mir nicht mehr sicher, welches Fenster es war.“','“Wait. I’m no longer sure which window it was.”'),
     t('Die Sichtung bleibt im Bericht. Dein Visier hat die Korrektur empfangen. Die Kontur verschwindet. Der zweite Trupp ist offline. Ob er die Korrektur erhalten hat, bleibt offen.','The sighting stays in the report. Your visor received the correction and cleared the outline. The second crew is offline. We don’t know whether they received the correction.')]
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
  el('brandTon').addEventListener('click',stop);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  addEventListener('pagehide',stop);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting){
      stop();
      if(el('brandTon').dataset.spielt)document.dispatchEvent(new Event('november-stille'));
    }
  }).observe(root);
  root.querySelector('.filmtasten').hidden=false;
  root.querySelector('.bprobe').hidden=false;
  select(2);
})();
