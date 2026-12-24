// Der Wechsel bleibt in diesem Tab. Kein automatischer Bildwechsel.
(()=>{
  const start=document.getElementById('start'),wahl=start.querySelector('.dreiklang');
  const motive=[...wahl.querySelectorAll('button')], ring=start.querySelector('.avatar');
  const sprung=start.querySelector('.primary'), beschriftung=sprung.querySelector('span');
  const links={
    math:[sprung.getAttribute('href'),beschriftung.textContent],
    human:['./medizin/'+(en?'?lang=en':''),t('Übergabe','Handover')],
    rescue:['#bergbeispiel',t('Bergrettung','Mountain rescue')]
  };
  function zeigeMotiv(button){
    const id=button.dataset.wahl;
    start.dataset.motiv=id;
    for(const b of motive)b.setAttribute('aria-pressed',String(b===button));
    for(const satz of start.querySelectorAll('[data-satz]'))satz.hidden=satz.dataset.satz!==id;
    const [ziel,text]=links[id];
    sprung.setAttribute('href',ziel);
    beschriftung.textContent=text;
    ring.inert=id!=='math';
    start.dispatchEvent(new Event('motivwechsel'));
  }
  function waehle(button){
    zeigeMotiv(button);
    const hash='#'+button.dataset.wahl;
    if(location.protocol!=='file:'&&location.hash!==hash)history.replaceState(history.state,'',hash);
    sprachlink(hash);
  }
  for(const [i,b] of motive.entries()){
    b.onclick=()=>waehle(b);
    b.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
      e.preventDefault();
      const j=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;
      motive[j].focus();waehle(motive[j]);
    };
  }
  // Vor dem nativen Sprung öffnen, damit genau das Beispiel im Bild liegt.
  function bergrettung(){
    document.getElementById('stimme').open=true;
    document.getElementById('bergbeispiel').open=true;
  }
  if(location.hash==='#bergbeispiel')bergrettung();
  sprung.addEventListener('click',()=>{
    if(start.dataset.motiv==='rescue')bergrettung();
  });
  wahl.setAttribute('aria-label',t('Perspektive wechseln','Switch perspective'));
  function verlinktesMotiv(){
    const ziel=motive.find(b=>'#'+b.dataset.wahl===location.hash);
    if(ziel)zeigeMotiv(ziel);
  }
  window.addEventListener('hashchange',verlinktesMotiv);
  verlinktesMotiv();
  wahl.hidden=false;
})();
