// SPDX-License-Identifier: MIT
;(() => {
  const N=12, grenze=7;
  function mandat(antworten,ja){
    if(![antworten,ja].every(Number.isInteger)||ja<0||antworten<ja||antworten>N)
      throw new RangeError('0 ≤ Ja ≤ Antworten ≤ 12');
    const nein=antworten-ja, fehlen=N-antworten, max=ja+fehlen;
    return {antworten,ja,nein,fehlen,min:ja,max,anteil:antworten?ja/antworten:null,
      mehrheit:ja>=grenze?'sicher':max<grenze?'unmoeglich':'offen'};
  }
  if(typeof module!=='undefined')module.exports={mandat};
  if(typeof document==='undefined')return;
  const root=document.getElementById('mandat');
  const el=id=>root.querySelector('#m'+id);
  const prozent=new Intl.NumberFormat(t('de','en'),{style:'percent',maximumFractionDigits:1});
  const befund={
    offen:t('Mehrheit offen','Majority undecided'),
    sicher:t('Mehrheit gesichert','Majority secured'),
    unmoeglich:t('Mehrheit unmöglich','Majority impossible')
  };
  const stand=s=>t(s.ja+' Ja · '+s.nein+' Nein · '+s.fehlen+(s.fehlen===1?' fehlt':' fehlen'),
    s.ja+' yes · '+s.nein+' no · '+s.fehlen+' missing');
  const q=(r,j)=>[240+36*j-18*r,42+28.5*r];
  const netz=[], punkte=[];
  for(let r=0;r<=N;r++){
    // Zeile = Zahl der Antworten. Jeder Schritt nach unten fügt ein Nein oder Ja hinzu.
    netz.push('M'+q(r,0)+'L'+q(r,r),'M'+q(r,0)+'L'+q(N,N-r),'M'+q(r,r)+'L'+q(N,r));
    for(let j=0;j<=r;j++){
      const s=mandat(r,j), p=document.createElementNS('http://www.w3.org/2000/svg','g');
      p.dataset.r=r;
      p.dataset.j=j;
      p.setAttribute('role','radio');
      p.setAttribute('aria-label',stand(s)+' · '+befund[s.mehrheit]);
      p.setAttribute('transform','translate('+q(r,j)+')');
      p.innerHTML='<circle r="17" fill="transparent"/><circle class="mRing" r="13"/>'+
        (s.mehrheit==='unmoeglich'?'<path d="M-5-5L5 5M-5 5L5-5"/>':
          '<circle class="'+s.mehrheit+'" r="5"/>');
      p.addEventListener('click',()=>wahl(r,j));
      p.addEventListener('keydown',e=>{
        let a=r, b=j;
        if(e.key==='ArrowLeft')b--;
        else if(e.key==='ArrowRight')b++;
        else if(e.key==='ArrowDown')a++;
        else if(e.key==='ArrowUp')a--;
        else if(e.key!==' '&&e.key!=='Enter')return;
        e.preventDefault();
        a=Math.min(N,Math.max(0,a));
        wahl(a,Math.max(0,Math.min(a,b)));
        el('Dreieck').querySelector('[aria-checked=true]').focus();
      });
      el('Dreieck').append(p);
      punkte.push({r,j,p});
    }
  }
  el('Netz').setAttribute('d',netz.join(''));
  el('Grafik').textContent=t('Antworten der zwölf Haushalte','Replies from all twelve households');
  el('Hilfe').textContent=t('Links und rechts ändern die Zahl der Ja, oben und unten die Zahl der Antworten.',
    'Left and right change the number of yes votes. Up and down change the number of replies.');
  el('Spitze').textContent=t('12 FEHLEN','12 MISSING');
  el('Links').textContent=t('12 NEIN','12 NO');
  el('Rechts').textContent=t('12 JA','12 YES');
  const antworten=el('Antworten'), ja=el('Ja');
  function wahl(r,j){
    const s=mandat(r,j);
    antworten.value=r;
    ja.max=r;
    ja.value=j;
    ja.disabled=r===0;
    el('Anzahl').textContent=r+' / '+N;
    el('Anteil').textContent=r?j+' / '+r:'–';
    el('PlusJa').disabled=el('PlusNein').disabled=!s.fehlen;
    el('Stand').textContent=stand(s)+(r?'  ·  '+prozent.format(s.anteil)+t(' Ja unter den Antworten',' yes among replies'):'');
    el('Spanne').textContent=s.min+'/12'+(s.fehlen?' – '+s.max+'/12':'');
    el('Prozent').textContent=prozent.format(s.min/N)+(s.fehlen?t(' bis ',' to ')+prozent.format(s.max/N):'');
    el('Befund').textContent=befund[s.mehrheit];
    const rest=grenze-j;
    el('Folge').textContent=s.mehrheit==='sicher'?t('Selbst wenn alle übrigen Nein sagen.','Even if every remaining vote is no.'):
      s.mehrheit==='unmoeglich'?t('Selbst wenn alle übrigen Ja sagen.','Even if every remaining vote is yes.'):
      rest===1?t('Ein einziges weiteres Ja entscheidet.','Just one more yes would decide it.'):
        t('Für die Mehrheit fehlen noch '+rest+' Ja.',rest+' more yes votes would secure a majority.');
    if(!s.fehlen)el('Folge').textContent=t('Alle zwölf haben geantwortet.','All twelve have replied.');
    const basis='M'+q(N,s.min)+'L'+q(N,s.max);
    el('Kegel').setAttribute('d',basis+'L'+q(r,j)+'Z');
    el('Basis').setAttribute('d',basis);
    for(const punkt of punkte){
      const hier=punkt.r===r&&punkt.j===j;
      punkt.p.setAttribute('aria-checked',String(hier));
      punkt.p.setAttribute('tabindex',hier?'0':'-1');
    }
  }
  antworten.addEventListener('input',()=>wahl(+antworten.value,Math.min(+antworten.value,+ja.value)));
  ja.addEventListener('input',()=>wahl(+antworten.value,+ja.value));
  for(const [id,zuwachs] of [['PlusJa',1],['PlusNein',0]]){
    el(id).addEventListener('click',()=>{
      wahl(+antworten.value+1,+ja.value+zuwachs);
      if(el(id).disabled)el('Reset').focus({preventScroll:true});
    });
  }
  el('Reset').addEventListener('click',()=>wahl(7,6));
  wahl(7,6);
  el('Modell').hidden=false;
})();
