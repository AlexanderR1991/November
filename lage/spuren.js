// Nur die bis jetzt eingetroffenen Einträge zeichnen. Die Bögen geben eine
// gemeinsame Herkunft wieder, keine Weiterleitungswege zwischen Geräten.
function zeichneSpuren(s,bild){
  const root=el('spuren'), {journal,aktiv,stand}=bild;
  const key=s.fall.id+'/'+s.schritt;
  if(root.dataset.phase===key)return;
  root.dataset.phase=key;
  root.innerHTML=`
    <div class="spur-menge"><span></span><strong></strong><span></span></div>
    <div class="spur-netz" role="toolbar">
      <svg viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true"></svg>
    </div>
    <div class="spur-text"><strong></strong><p></p></div>`;
  const menge=root.querySelector('.spur-menge'), netz=root.querySelector('.spur-netz');
  const text=root.querySelector('.spur-text'), svg=netz.querySelector('svg');
  const a=journal[0].ursprung, vomAnruf=m=>m.ursprung===a;
  const anruf=journal.filter(vomAnruf), kopien=anruf.length-1;
  const belege=aktiv.filter(m=>m.befund);
  menge.firstElementChild.textContent=t('Notruf','Call');
  menge.querySelector('strong').textContent=anruf.length+' × '+a;
  menge.lastElementChild.textContent=kopien+(kopien===1?t(' Kopie',' copy'):t(' Kopien',' copies'));
  netz.setAttribute('aria-label',t('Meldungen prüfen. Bögen verbinden Kopien mit dem Original.','Inspect reports. Arcs link copies to their original.'));

  // Gleiche Eingangszeiten teilen sich eine Spalte. Die Abstände sind
  // ordinal, die tatsächlichen Uhrzeiten stehen jeweils am Beleg.
  const zeiten=[...new Set(journal.map(m=>m.eingang))];
  const x=m=>1000*(zeiten.indexOf(m.eingang)+.5)/zeiten.length;
  const y=m=>m.kopie?25:vomAnruf(m)?40:60;
  const start=x(journal[0]);
  function linie(d,klasse){
    const pfad=document.createElementNS(svg.namespaceURI,'path');
    pfad.setAttribute('d',d);
    pfad.setAttribute('class',klasse);
    svg.append(pfad);
  }
  linie('M0 40H1000','spur-achse');
  linie('M0 40H'+start,'spur-ast');
  for(const [i,m] of anruf.slice(1).entries()){
    const ende=x(m), h=16-i*5;
    linie(`M${start} 40 C${start+40} ${h} ${start+60} ${h} ${(start+ende)/2} ${h} S${ende-15} ${h} ${ende} 25`,'spur-ast');
  }
  netz.classList.toggle('spur-alt',anruf[0].alt);
  const knoepfe=[];
  let offen=-1;
  const kurz=stand==='offen'
    ?t('Die Beobachtung vor Ort weicht vom Notruf ab. Keine Kopie kann den Widerspruch klären.',
       'The on-scene account differs from the call. Copies cannot resolve the conflict.')
    :stand==='korrigiert'
    ?t('E ersetzt A, F ersetzt D. Auch die verspätete Kopie von A bleibt überholt.',
       'E replaces A and F replaces D. The delayed copy of A is still out of date.')
    :kopien
    ?t('Jeder Bogen führt zum selben Anruf. Bisher liegt keine zweite Beobachtung vor.',
       'Each arc leads back to the same call. There is still no second observation.')
    :t('Ein Anruf, eine Quelle. Wähle A, um die ursprüngliche Aussage zu lesen.',
       'One call, one source. Select A to read the original account.');
  const titel=belege.map(m=>m.ursprung).join(stand==='offen'?' ≠ ':' + ')+'  ·  '+
    ({gemeldet:t('Einzelmeldung','Single report'),offen:t('Abweichung','Discrepancy'),korrigiert:t('Korrektur','Correction')})[stand];
  function waehle(i){
    offen=i;
    knoepfe.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    const m=journal[i];
    text.firstElementChild.textContent=m?knoepfe[i].title:titel;
    text.lastElementChild.textContent=m?m.text:kurz;
  }
  journal.forEach((m,i)=>{
    const b=document.createElement('button');
    const name=m.ursprung+(m.kopie?anruf.indexOf(m):'');
    const art=m.kopie?t('Kopie von ','Copy from ')+m.zeit:t('Original','Original');
    b.title=[name,m.eingang,m.quelle,art,...(m.alt?[t('überholt','superseded')]:[])].join(' · ');
    b.setAttribute('aria-label',b.title);
    b.className=vomAnruf(m)?'spur-anruf':m.befund?'spur-befund':'';
    b.classList.toggle('spur-alt',m.alt);
    b.style.left=x(m)/10+'%';
    b.style.top=y(m)+'px';
    const punkt=document.createElement('span');
    punkt.textContent=name;
    b.append(punkt);
    b.tabIndex=i===0?0:-1;
    b.onfocus=()=>{
      pause();
      knoepfe.forEach((n,j)=>n.tabIndex=i===j?0:-1);
    };
    b.onclick=()=>waehle(offen===i?-1:i);
    b.onkeydown=e=>{
      const ende=journal.length-1;
      const ziel={ArrowLeft:Math.max(i-1,0),ArrowRight:Math.min(i+1,ende),Home:0,End:ende}[e.key];
      if(ziel===undefined)return;
      e.preventDefault();
      knoepfe[ziel].focus();
      waehle(ziel);
    };
    knoepfe.push(b);
    netz.append(b);
  });
  waehle(-1);
  text.setAttribute('aria-live','polite');
  text.setAttribute('aria-atomic','true');
}
