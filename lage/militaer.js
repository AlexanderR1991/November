// SPDX-License-Identifier: MIT
;(()=>{
  const el=id=>document.getElementById(id);
  const buch=filmbuch(document.documentElement.lang);
  const wahl=Array.from(el('wahl3d').querySelectorAll('button'));
  const regler=el('zeit3d'),lauf=el('lauf3d');
  const kontext=el('formstudie').getContext('2d',{alpha:false});
  if(kontext)kontext.scale(1.2,1.2);
  el('wahl3d').setAttribute('aria-label',t('Szene','Scene'));
  const format=n=>String(n).padStart(3,'0');
  let nr=0,aktiv=-1,start=0,frame=0,zuletzt=0;
  const phasen=buch[0].steps.map((_,i)=>{
    const b=document.createElement('button');
    b.type='button';
    b.textContent=format(200*i);
    b.onclick=()=>{pause();zeige(i*200)};
    el('phasen3d').append(b);
    return b;
  });
  function zeige(zeit){
    const {ms,s,step}=zeitschnitt(Math.round(zeit)), szene=buch[nr];
    regler.value=ms;
    regler.setAttribute('aria-valuetext',ms+' ms');
    el('ms3d').textContent=format(ms)+' ms';
    if(aktiv!==step){
      aktiv=step;
      const [art,titel,text]=szene.steps[step];
      el('typ3d').textContent=szene.type;
      el('lativ').textContent='0'+(step+1)+' / '+art;
      el('satz3d').textContent=titel;
      el('text3d').textContent=text;
      phasen.forEach((b,i)=>{
        b.setAttribute('aria-label',i*200+' ms · '+szene.steps[i][0]);
        b.setAttribute('aria-current',String(i===step));
      });
    }
    if(kontext)modellBild(kontext,nr,s);
  }
  function beschriftung(an){
    lauf.querySelector('use').setAttribute('href',an?'#nv-pause':'#nv-play');
    lauf.querySelector('span').textContent=an?'Pause':t('Abspielen','Play');
  }
  function pause(){
    cancelAnimationFrame(frame);
    frame=0;
    beschriftung(false);
  }
  function tick(jetzt){
    const zeit=Math.max(0,(jetzt-start)/20);
    if(jetzt-zuletzt>=1000/30||zeit>=800){
      zeige(zeit);
      zuletzt=jetzt;
    }
    if(zeit>=800)pause();
    else frame=requestAnimationFrame(tick);
  }
  lauf.onclick=()=>{
    if(frame)return pause();
    if(+regler.value===800)zeige(0);
    start=performance.now()-20*regler.value;
    beschriftung(true);
    frame=requestAnimationFrame(tick);
  };
  regler.oninput=()=>{pause();zeige(+regler.value)};
  wahl.forEach((b,i)=>b.onclick=()=>{
    pause();nr=i;aktiv=-1;
    wahl.forEach((knopf,index)=>knopf.setAttribute('aria-pressed',String(index===i)));
    zeige(+regler.value);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches)pause()});
  new IntersectionObserver(([sicht])=>{if(!sicht.isIntersecting)pause()}).observe(el('zeitfeld'));
  el('zeitfeld').hidden=false;
  if(en)el('brief').href='../November-Minister-Brief.pdf';
  beschriftung(false);
  zeige(0);
})();
