// Ideale waagerechte Kamera. Der Winkel läuft von +Y (Flur) nach +X (Zimmer).
// Zwei Beispiele mit fiktiven Maßen. Keine Sensoren und keine automatische Registrierung.
function visorKamera(winkel,auge=[0,0,1.15]){
  const a=winkel*Math.PI/180,s=Math.sin(a),c=Math.cos(a),f=520;
  function punkt([x,y,z]){
    x-=auge[0];y-=auge[1];
    const tiefe=x*s+y*c;
    if(tiefe<=1e-6)return null;
    return [500+f*(x*c-y*s)/tiefe,300+f*(auge[2]-z)/tiefe];
  }
  return {punkt,flur:Math.abs(c)>1e-8?500-f*s/c:null,quer:Math.abs(s)>1e-8?500+f*c/s:null};
}

function visierProbe(){
  const feld=el('planProjektion'),c=feld.getContext('2d');
  const winkel=el('kopfWinkel'), verlust=el('bezugFehlt'), weiss='#c4d5da',eis='#9addf5',gold='#ffb270';
  function zeichne(){
    const a=Number(winkel.value),{punkt,flur,quer}=visorKamera(a);
    const ok=!verlust.checked;
    c.setTransform(1.4,0,0,1.4,0,0);
    c.fillStyle='#0a1013';c.fillRect(0,0,1000,600);
    function linie(p,q,ton,breite=1.6,strich=[]){
      if(!p||!q)return;
      c.beginPath();c.setLineDash(strich);c.lineWidth=breite;c.strokeStyle=ton;
      c.moveTo(...p);c.lineTo(...q);c.stroke();
    }
    const kante=(p,q,...stil)=>linie(punkt(p),punkt(q),...stil);
    function ring([x,y],farbe){
      c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.fillStyle=farbe;c.fill();
    }
    function wort(x,y,text,farbe,seite='left'){
      c.fillStyle=farbe;c.textAlign=seite;c.font='500 27px monospace';c.fillText(text,x,y);
    }
    // Graue, vom Plan unabhängige Referenzlinien des Flurs.
    for(const x of [-1.4,1.5]){
      for(const z of [0,.08,2.7])kante([x,1.15,z],[x,25,z],weiss,2);
      for(let y=2;y<25;y+=4)kante([x,y,0],[x,y,2.7],'#667b84');
    }
    for(let y=2;y<24;y++)kante([-1.4,y,0],[1.5,y,0],'#394e56');
    if(ok){
      linie([0,300],[1000,300],'#7b939b',1.25,[8,9]);
      for(const z of [0,2.7]){
        for(const x of [1.5,4.7]){
          kante([x,2,z],[x,6,z],eis,2.5);
          linie(punkt([x,6,z]),[flur,300],eis+'ad',1.3,[7,7]);
        }
        for(const y of [2,6]){
          kante([1.5,y,z],[4.7,y,z],eis,2.5);
          linie(punkt([4.7,y,z]),[quer,300],eis+'ad',1.3,[7,7]);
          kante([4.7,y,0],[4.7,y,2.7],eis,2);
        }
      }
      for(const z of [.85,2.05])kante([4.7,3.2,z],[4.7,4.8,z],gold,3.2);
      for(const y of [3.2,4,4.8])kante([4.7,y,.85],[4.7,y,2.05],gold,3);
      const p=punkt([4.7,4.8,.85]);ring(p,gold);wort(p[0]-12,p[1]-14,'P',gold,'right');
      ring([flur,300],eis);
      wort(flur,273,'V₁',eis,flur<85?'left':'center');
      wort(970,284,'V₂ →',eis,'right');
    }
    wort(28,48,t('FLUR','CORRIDOR')+'  /  '+a+'°',weiss);
    wort(970,566,ok?t('PLANMODELL','PLAN MODEL'):t('BEZUG FEHLT','TRACKING LOST'),ok?weiss:gold,'right');
    el('winkelWert').value=a+'°';
    el('fluchtWerte').value=ok?'V₁ = '+Math.round(flur)+' px   ·   V₂ = '+Math.round(quer)+' px':t('Plan ausgeblendet','Plan hidden');
  }
  el('projektionsWerkzeug').hidden=false;
  winkel.oninput=verlust.onchange=zeichne;
  if(location.hash==='#projektion')el('projektion').open=true;
  addEventListener('hashchange',()=>{if(location.hash==='#projektion')el('projektion').open=true});
  zeichne();
}

// Festes Standbild. Die Linien werden in derselben 1000 × 600-Bildebene
// wie das Foto berechnet. Der Ausschnitt hält Gang und Tür frei.
function raumHinweis(){
  const feld=el('raumKontur'),c=feld.getContext('2d');
  if(!c)return;
  const {punkt}=visorKamera(37.5,[0,0,1.16]);
  c.setTransform(feld.width/1000,0,0,feld.height/600,0,0);
  c.lineCap=c.lineJoin='round';
  function zug(punkte,farbe,breite,muster=[]){
    c.beginPath();c.setLineDash(muster);c.lineWidth=breite;c.strokeStyle=farbe;
    punkte.map(punkt).forEach(([u,v],i)=>i?c.lineTo(u,v):c.moveTo(u,v));
    c.stroke();
  }
  const vorn=1.65,hinten=3.65,links=4.05,rechts=1.34,hoch=2.34;
  const eis='#bceaffb0',fern='#c4eeff8a',licht='#d5f3ffd5',gold='#ffd598';
  const umriss=(x,z)=>[[x,links,z],[x,rechts,z]];
  // Schmale Außenkanten, sparsame Bodenlinien und der Fensterrahmen.
  for(let i=1;i<5;i++){
    const x=vorn+(hinten-vorn)*i/5,y=rechts+(links-rechts)*i/5;
    zug(umriss(x,0),'#caefff68',1.25,[1,5]);
    zug([[vorn,y,0],[hinten,y,0]],'#caefff68',1.25,[1,5]);
  }
  for(const z of [0,hoch]){
    zug(umriss(vorn,z),eis,1.6,[9,5]);
    zug(umriss(hinten,z),eis,1.65);
    for(const y of [links,rechts])zug([[vorn,y,z],[hinten,y,z]],eis,1.8);
  }
  for(const x of [vorn,hinten]){
    for(const y of [links,rechts]){
      // Die vordere rechte Kante würde mitten durch das Fenster laufen.
      if(x===vorn&&y===rechts)continue;
      zug([[x,y,0],[x,y,hoch]],fern,1.55,x===vorn?[8,6]:[]);
      for(const z of [0,hoch]){
        zug([[x,y+(y===links?-.11:.11),z],[x,y,z],[x,y,z+(z===0?.1:-.1)]],licht,2);
      }
    }
  }
  const fenster=(y,z)=>[hinten,y,z];
  for(const z of [.85,1.77,2.07])zug([fenster(3.76,z),fenster(2.56,z)],licht,1.8);
  for(const y of [3.76,3.16,2.56])zug([fenster(y,.85),fenster(y,y===3.16?1.77:2.07)],licht,1.7);
  zug([[3.57,3.8,.85],[3.57,2.52,.85]],fern,1.6);
  // Symbol am angenommenen Fenster. Der Ring ist keine Fehlerschranke.
  const x=3.15,y=3.04;
  const ring=r=>Array.from({length:97},(_,i)=>{
    const a=2*Math.PI*i/96;
    return [x+r*Math.cos(a),y+r*Math.sin(a),.015];
  });
  zug(ring(.45),'#ffce87cf',2,[5,6]);
  zug(ring(.35),'#ffce878a',1.4);
  // Die gestrichelte Silhouette ist ein aufrechtes Piktogramm.
  // Nur Lage und Maßstab folgen aus der Projektion des Fußpunkts.
  const [u,v]=punkt([x,y,0]),h=v-punkt([x,y,1.68])[1];
  c.save();
  c.translate(u,v);c.scale(h/168,h/168);
  const figur=new Path2D('M-16 -1 L-11 -7 -12 -42 Q-17 -69 -14 -86 L-15 -106 -24 -87 -24 -69 -30 -68 -32 -90 -25 -121 Q-24 -133 -9 -137 L-7 -143 Q-14 -149 -12 -160 Q-10 -170 1 -168 Q13 -167 11 -154 L9 -146 6 -142 8 -136 18 -133 32 -153 38 -177 38 -186 43 -194 48 -189 48 -177 44 -148 24 -114 18 -89 Q23 -75 16 -45 L16 -8 24 -3 24 0 7 0 5 -40 0 -66 -2 -39 -3 0 Z');
  c.setLineDash([1.2,3.1]);c.lineWidth=2;c.strokeStyle=gold;
  c.shadowBlur=3;c.shadowColor='#492207';c.stroke(figur);
  c.fillStyle='#ffae5012';c.fill(figur);
  c.restore();
  // Weicher Anschnitt am Türrahmen und am unteren Maskenrand.
  c.globalCompositeOperation='destination-in';
  for(const [x0,y0,x1,y1] of [[626,0,676,0],[0,470,0,536],[0,120,0,54]]){
    const g=c.createLinearGradient(x0,y0,x1,y1);
    g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');
    c.fillStyle=g;c.fillRect(0,0,1000,600);
  }
}
