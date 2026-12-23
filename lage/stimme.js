// Nur lokale Stimmen der Seitensprache, nur nach Tastendruck. Keine Aufnahme.
(()=>{
  const synth=window.speechSynthesis;
  const buttons=[...document.querySelectorAll('#brandTon, #stimmprobe, .stimmen button')];
  const selectors=[...document.querySelectorAll('.tonwahl select')];
  const status=el('tonstatus'), original=status.textContent, fire=el('brandTonInfo');
  const fallback=t('Nur Text · keine passende lokale Stimme verfügbar.','Text only · no matching local voice available.');
  const failed=t('Wiedergabe fehlgeschlagen. Der Text bleibt lesbar.','Playback failed. You can still read the text.');
  if(!synth||!window.SpeechSynthesisUtterance){status.textContent=fallback;return}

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

  let voices=[], choice='', active=null;
  function refresh(){
    const local=synth.getVoices().filter(v=>v.localService===true&&v.lang&&lang(v).split('-')[0]===t('de','en'));
    voices=[...new Map(local.map(v=>[key(v),v])).values()].sort((a,b)=>score(b)-score(a));
    const available=id=>voices.some(v=>key(v)===id);
    if(active&&!available(key(active.voice)))stop();
    if(choice&&!available(choice))choice='';
    for(const select of selectors){
      select.replaceChildren(new Option(t('Automatisch','Automatic'),''));
      for(const v of voices)select.add(new Option(v.name||v.lang,key(v)));
      select.value=choice;
      select.closest('label').hidden=voices.length<2;
    }
    for(const button of buttons)button.hidden=!voices.length;
    status.textContent=voices.length?original:fallback;
    fire.textContent='';
  }
  function stop(){
    if(!active)return;
    const {button,markup,timer,msg}=active;
    active=null;
    clearTimeout(timer);
    button.innerHTML=markup;
    delete button.dataset.spielt;
    if(msg)synth.cancel();
  }
  for(const select of selectors)select.onchange=()=>{
    stop();
    choice=select.value;
    for(const other of selectors)other.value=choice;
  };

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
    }else if(role==='hello'){
      msg.rate=last ? 0.91 : 0.95;msg.pitch=last ? 0.96 : 1.02;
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
      const pause=role==='radio'?95:role==='hello'?260:parts[index+1].endsWith('?')?230:165;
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
      if(toggle||!voices.length)return;
      const voice=voices.find(v=>key(v)===choice)||voices[0];
      const quote=panel?panel.querySelector('blockquote'):el(visor?'brandwort':'stimmgruss');
      const text=quote.textContent.trim().replace(/^[„“]|[“”]$/gu,'');
      const parts=text.match(/[^.!?]+[.!?]?/gu).map(s=>s.trim());
      const role=button.id==='stimmprobe'?'hello':visor&&el('brand').dataset.bild!=='2'?'radio':'november';
      const info=visor?fire:status;
      info.textContent=visor?'':original;
      active={button,voice,role,parts,info,markup:button.innerHTML,timer:null,msg:null};
      button.dataset.spielt='ja';
      button.textContent=t('Wiedergabe stoppen','Stop playback');
      speak(active,0);
    };
  }
  refresh();
  synth.addEventListener('voiceschanged',refresh);
  document.addEventListener('november-stille',stop);
  addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});
})();
