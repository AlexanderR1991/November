// Die Schichten sind ein lokales Schaubild. Nur die Quellenlinks verlassen die Seite.
function datenebenen(){
  const schema=el('geoSchema'),liste=[...el('geodaten').querySelectorAll('[data-ebene]')];
  const gruppen=[...schema.querySelectorAll('[data-lage]')];
  function waehlen(nr){
    for(const knopf of liste){
      const aktiv=knopf.dataset.ebene===nr;
      knopf.setAttribute('aria-expanded',String(aktiv));
      el(knopf.getAttribute('aria-controls')).hidden=!aktiv;
    }
    for(const gruppe of gruppen)gruppe.classList.toggle('aktiv',gruppe.dataset.lage===nr);
    zeige('geoNr','0'+nr+' / 04');
  }
  for(const [i,knopf] of liste.entries()){
    knopf.onclick=()=>waehlen(knopf.dataset.ebene);
    knopf.onkeydown=e=>{
      if(!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
      e.preventDefault();
      const j=e.key==='Home'?0:e.key==='End'?3:(i+(e.key==='ArrowDown'?1:3))%4;
      liste[j].focus({preventScroll:true});liste[j].click();
    };
  }
  for(const gruppe of gruppen)gruppe.addEventListener('click',()=>waehlen(gruppe.dataset.lage));
  waehlen('4');
  el('geoDruck').hidden=false;
  el('geoDruck').onclick=()=>{
    document.body.classList.add('kurzvorlage');
    window.print();
  };
  window.addEventListener('afterprint',()=>document.body.classList.remove('kurzvorlage'));
  if(flut>=0){
    el('geoFall').hidden=false;
    el('geoFall').onclick=()=>el('zur-flut').click();
  }
}
datenebenen();
