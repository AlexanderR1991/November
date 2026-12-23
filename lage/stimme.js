// Eingebettete Aufnahmen oder lokale Gerätestimmen. Nur auf Tastendruck.
(()=>{
  const synth=window.SpeechSynthesisUtterance && window.speechSynthesis;
  const studio=typeof Audio==='function' && !!new Audio().canPlayType('audio/mpeg');
  const standard=studio?'studio':'';
  const buttons=[...document.querySelectorAll('#brandTon, .stimmen button')];
  const selectors=[...document.querySelectorAll('.tonwahl select')];
  const status=el('tonstatus'), original=status.textContent, fire=el('brandTonInfo');
  const fallback=t('Nur Text · keine Wiedergabe verfügbar.','Text only · playback unavailable.');
  const failed=t('Wiedergabe fehlgeschlagen. Der Text bleibt lesbar.','Playback failed. You can still read the text.');

  // Das Gerät liefert keine einheitlichen Stimmlabels. Namen sind nur ein Anhaltspunkt.
  const preferred=t(
    ['katja','petra','anna','helena','marlene','vicki','hedda','sandra','marie'],
    ['aria','jenny','samantha','ava','sonia','susan','serena','zira','hazel','karen','moira','nicky']
  );
  const locale=t('de-DE','en-US');
  const lang=v=>v.lang.replaceAll('_','-').toLowerCase();
  const key=v=>JSON.stringify([lang(v),v.voiceURI||v.name]);
  function score(v){
    const words=(v.name||'').toLowerCase().split(/[^a-z]+/);
    const rank=preferred.findIndex(name=>words.includes(name));
    const named=rank>=0?100-rank:words.includes('female')?85:0;
    const quality=words.some(w=>['natural','premium','enhanced','erweitert'].includes(w))?15:0;
    return named+quality+(lang(v)===locale.toLowerCase()?10:0)+(v.default?2:0);
  }

  let voices=[], choice=standard, active=null;
  function refresh(){
    const local=(synth?.getVoices()||[]).filter(v=>v.localService===true&&v.lang&&lang(v).split('-')[0]===t('de','en'));
    voices=[...new Map(local.map(v=>[key(v),v])).values()].sort((a,b)=>score(b)-score(a));
    const available=id=>voices.some(v=>key(v)===id);
    if(active?.voice&&!available(key(active.voice)))stop();
    // Die Gerätewahl bleibt erhalten, solange es eine lokale Alternative gibt.
    if(choice!=='studio'&&!available(choice))choice=voices.length?'':standard;
    for(const select of selectors){
      select.replaceChildren();
      if(studio)select.add(new Option('November','studio'));
      if(voices.length)select.add(new Option(t('Gerät · Automatisch','Device · Automatic'),''));
      for(const v of voices)select.add(new Option(v.name||v.lang,key(v)));
      select.value=choice;
      select.closest('label').hidden=studio ? !voices.length : voices.length<2;
    }
    for(const button of buttons)button.hidden=!studio&&!voices.length;
    status.textContent=studio||voices.length?original:fallback;
    fire.textContent='';
  }
  function stop(){
    if(!active)return;
    const {button,markup,timer,msg,media}=active;
    active=null;
    clearTimeout(timer);
    button.innerHTML=markup;
    delete button.dataset.spielt;
    if(media){
      media.onended=media.onerror=null;
      media.pause();
      media.removeAttribute('src');
      media.load();
    }
    if(msg)synth.cancel();
  }
  for(const select of selectors)select.onchange=()=>{
    stop();
    choice=select.value;
    for(const other of selectors)other.value=choice;
  };

  function play(run,clip){
    const media=run.media=new Audio();
    function error(){
      if(active!==run)return;
      stop();
      run.info.textContent=failed;
    }
    media.onended=()=>{if(active===run)stop()};
    media.onerror=error;
    media.src='data:audio/mpeg;base64,'+clip.mp3;
    try{media.play()?.catch(error)}catch{error()}
  }

  // Erst wenn ein Satz zu Ende ist, folgt die Denkpause. Kein zweiter Satz
  // liegt bei einer Korrektur schon in der Warteschlange des Betriebssystems.
  function speak(run,index){
    if(active!==run)return;
    const {parts,voice,role}=run;
    const last=index===parts.length-1, question=parts[index].endsWith('?');
    const msg=new SpeechSynthesisUtterance(parts[index]);
    run.msg=msg;
    msg.voice=voice;
    msg.lang=voice.lang;
    if(role==='radio'){
      msg.rate=1;msg.pitch=1;
    }else{
      msg.rate=last ? 0.94 : 0.99;msg.pitch=question ? 1.03 : last ? 0.96 : 1;
    }
    function finish(error){
      if(active!==run||run.msg!==msg)return;
      run.msg=null;
      if(error||last){
        stop();
        if(error)run.info.textContent=failed;
        return;
      }
      const pause=role==='radio'?95:parts[index+1].endsWith('?')?230:165;
      run.timer=setTimeout(()=>speak(run,index+1),pause);
    }
    msg.onend=()=>finish(false);
    msg.onerror=()=>finish(true);
    try{synth.speak(msg)}catch{finish(true)}
  }
  for(const button of buttons){
    const panel=button.closest('details'), visor=button.id==='brandTon';
    panel?.addEventListener('toggle',()=>{if(!panel.open&&active?.button===button)stop()});
    button.onclick=()=>{
      const toggle=active?.button===button;
      stop();
      if(toggle||choice!=='studio'&&!voices.length)return;
      const quote=panel?panel.querySelector('blockquote'):el('brandwort');
      const text=quote.textContent.trim().replace(/^[„“]|[“”]$/gu,'');
      // Nach einem Szenenwechsel darf nur der sichtbare Wortlaut erklingen.
      const clip=Object.values(funk).find(item=>item.text===text);
      const info=visor?fire:status;
      if(!clip){info.textContent=failed;return}
      const voice=choice==='studio'?null:voices.find(v=>key(v)===choice)||voices[0];
      const parts=text.match(/[^.!?]+[.!?]?/gu).map(s=>s.trim());
      const role=visor&&el('brand').dataset.bild!=='2'?'radio':'november';
      info.textContent=visor?'':original;
      active={button,voice,role,parts,info,markup:button.innerHTML,timer:null,msg:null};
      button.dataset.spielt='ja';
      button.textContent=t('Wiedergabe stoppen','Stop playback');
      if(voice)speak(active,0);
      else play(active,clip);
    };
  }
  // Alte Direktlinks öffnen die Beispiele, starten aber keinen Ton.
  const examples=el('stimme');
  function openExamples(){
    if(location.hash==='#stimme')examples.open=true;
  }
  openExamples();
  addEventListener('hashchange',openExamples);
  examples.querySelector('a[href="#lage"]').addEventListener('click',stop);
  el('expand').addEventListener('click',stop);
  examples.addEventListener('toggle',()=>{
    if(!examples.open&&active&&examples.contains(active.button))stop();
  });
  refresh();
  synth?.addEventListener('voiceschanged',refresh);
  document.addEventListener('november-stille',stop);
  addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});
})();
