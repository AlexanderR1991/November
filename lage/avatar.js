// Derselbe Wirbel wie im Ethiklabor, mit der mittleren Stellung des Zeitreglers.
(()=>{
  const canvas=document.getElementById('avatar');
  const zivil=!document.body.classList.contains('mil');
  const kontext=canvas.getContext('2d',{alpha:zivil});
  if(!kontext)return;
  const taste=document.getElementById('bewegung');
  const reduziert=matchMedia('(prefers-reduced-motion: reduce)');
  const farbe=getComputedStyle(document.body).backgroundColor;
  let ruhe=reduziert.matches, sichtbar=true, zeit=0, zuletzt=0, frame=0;
  function zeichnen(){
    if(zivil){
      kontext.clearRect(0,0,640,640);
      linienring(kontext,zeit);
      return;
    }
    kontext.fillStyle=farbe;
    kontext.fillRect(0,0,640,640);
    lichteRing(kontext,zeit,400);
  }
  function groesse(){
    const breite=canvas.getBoundingClientRect().width;
    const pixel=Math.min(1536,Math.round(breite*Math.max(1.6,Math.min(devicePixelRatio,2.4))));
    if(!pixel||pixel===canvas.width)return;
    canvas.height=canvas.width=pixel;
    const faktor=pixel/640;
    kontext.setTransform(faktor,0,0,faktor,0,0);
    zeichnen();
  }
  function bewegen(jetzt){
    if(jetzt-zuletzt>=1000/24){
      zeit+=Math.min(.1,(jetzt-zuletzt)/1000);
      zuletzt=jetzt;
      zeichnen();
    }
    frame=requestAnimationFrame(bewegen);
  }
  function aktualisieren(){
    cancelAnimationFrame(frame);
    if(!ruhe&&sichtbar&&!document.hidden&&!canvas.parentElement.inert){
      zuletzt=performance.now();
      frame=requestAnimationFrame(bewegen);
    }
    taste.title=ruhe?t('Avatar starten','Play animation'):t('Avatar pausieren','Pause animation');
    taste.setAttribute('aria-label',taste.title);
    taste.querySelector('use').setAttribute('href',ruhe?'#nv-play':'#nv-pause');
  }
  if(zivil)document.getElementById('start').addEventListener('motivwechsel',aktualisieren);
  taste.onclick=()=>{ruhe=!ruhe;aktualisieren()};
  reduziert.addEventListener('change',e=>{if(e.matches){ruhe=true;aktualisieren()}});
  document.addEventListener('visibilitychange',aktualisieren);
  new ResizeObserver(groesse).observe(canvas);
  new IntersectionObserver(([eintrag])=>{
    sichtbar=eintrag.isIntersecting;
    aktualisieren();
  }).observe(canvas);
  canvas.setAttribute('aria-label',zivil
    ? t('Novembers Avatar aus feinen, dunklen und orangefarbenen Linien','November’s avatar of fine dark and orange lines')
    : t('Novembers Avatar aus bewegten weißen und orangefarbenen Linien','November’s avatar of moving white and orange lines'));
  groesse();
  aktualisieren();
  taste.hidden=false;
})();
