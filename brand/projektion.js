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
  const taste=el('fotoFlucht'),bild=new Image();
  let foto=false;
  bild.onload=()=>{if(foto)zeichne()};
  bild.onerror=()=>{foto=false;taste.hidden=true;zeichne()};
  taste.onclick=()=>{
    foto=!foto;
    if(foto&&!bild.src)bild.src=document.querySelector('[data-szene="flur"] image').getAttribute('href');
    zeichne();
  };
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
    taste.setAttribute('aria-pressed',String(foto));
    winkel.closest('.flug').hidden=foto;
    el('planHinweis').hidden=foto;
    el('fotoHinweis').hidden=!foto;
    el('planFormel').hidden=foto;
    el('fluchtWerte').setAttribute('for',foto?'fotoFlucht bezugFehlt':'kopfWinkel bezugFehlt');
    if(foto){
      if(bild.naturalWidth){
        const k=Math.max(1000/bild.naturalWidth,600/bild.naturalHeight);
        const w=k*bild.naturalWidth,h=k*bild.naturalHeight;
        c.drawImage(bild,(1000-w)/2,(600-h)/2,w,h);
        c.fillStyle='#06121955';c.fillRect(0,0,1000,600);
      }
      const cam=flurbild();
      el('fluchtWerte').value=ok?'V₁ ≈ ('+cam.flur.map(Math.round).join(', ')+') · V₂ ≈ ('+cam.quer.map(Math.round).join(', ')+')':t('Plan ausgeblendet','Plan hidden');
      if(!ok)return;
      const {vorn,hinten,links,rechts,hoch}=zimmer214;
      const p=cam.punkt;
      linie(cam.flur,cam.quer,'#ffffff8e',1.45,[6,9]);
      for(const x of [vorn,hinten]){
        for(const z of [0,hoch]){
          const a=p([x,links,z]),b=p([x,rechts,z]);
          linie(cam.flur,a,eis+'b5',1.9,[6,7]);
          linie(a,b,eis,2.4);
        }
        linie(p([x,links,0]),p([x,links,hoch]),weiss,2);
      }
      for(const z of [0,hoch]){
        const a=p([vorn,links,z]),b=p([hinten,links,z]);
        linie(a,b,gold,2.6);linie(b,cam.quer,gold,2,[8,7]);
        ring(a,gold);ring(b,gold);
      }
      ring(cam.flur,eis);
      wort(cam.flur[0]-14,cam.flur[1]-16,'V₁',eis,'right');
      wort(970,387,'V₂ →',gold,'right');
      wort(28,48,t('FLUR · NÄHERUNG','CORRIDOR · ESTIMATE'),weiss);
      return;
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
      // P sitzt vom Hof aus links. Innen ist es der nähere Pfosten.
      for(const z of [.5,2.52])kante([4.7,3.19,z],[4.7,4.81,z],gold,3.2);
      for(const y of [3.19,4.81])kante([4.7,y,.5],[4.7,y,2.52],gold,3);
      const p=punkt([4.7,3.19,.5]);ring(p,gold);wort(p[0]+12,p[1]-14,'P',gold);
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

const zimmer214={vorn:1.46,hinten:3.20,links:4.75,rechts:2.10,hoch:2.7};
function flurbild(gier=0,neigung=0,rollen=0){
  // Näherung fürs Standbild. Der Fluchtpunkt des Gangs liegt bei (158,345).
  // Zwei Koordinaten und die angenommene Brennweite ergeben Nick- und Gierwinkel.
  const f=605,rad=Math.PI/180,r=4.2*rad, dx=158-500,dy=345-300;
  const beta=Math.atan2(dy*Math.cos(r)-dx*Math.sin(r),f);
  const a=Math.atan2(-(dx*Math.cos(r)+dy*Math.sin(r))*Math.cos(beta),f)+gier*rad;
  const s=Math.sin(a),k=Math.cos(a),sb=Math.sin(beta+neigung*rad),cb=Math.cos(beta+neigung*rad);
  const sr=Math.sin(r+rollen*rad),cr=Math.cos(r+rollen*rad);
  function bild(x,y,h){
    const seitlich=x*k-y*s, vor=x*s+y*k;
    const hoch=h*cb+vor*sb, tiefe=vor*cb-h*sb;
    if(tiefe<=1e-6)return null;
    return [500+f*(seitlich*cr-hoch*sr)/tiefe,300+f*(seitlich*sr+hoch*cr)/tiefe];
  }
  return {punkt:([x,y,z])=>bild(x,y,.81-z),flur:bild(0,1,0),quer:bild(1,0,0)};
}

// Proben benachbarter Posen, einmalig berechnet. Kein Flimmern im Standbild.
function raumHinweis(){
  const feld=el('raumKontur'),c=feld.getContext('2d');
  if(!c)return;
  const faktor=feld.width/1000;
  c.setTransform(faktor,0,0,faktor,0,0);
  c.lineCap=c.lineJoin='round';
  const {punkt}=flurbild(),posen=[flurbild(.11,-.06,.08),flurbild(-.09,.1,-.12),flurbild(.03,.08,.04)];
  let saat=214;
  const zufall=()=>((saat=Math.imul(saat,1664525)+1013904223>>>0)/4294967296);
  // Kurze Abschnitte einer Kante teilen sich einen Lagefehler. Der dünne
  // Kern folgt dem Mittel, einzelne Streupunkte den versetzten Projektionen.
  function spur(linie,ton,breite,deckung,licht=0){
    c.save();
    const kern=new Path2D(),staub=new Path2D();
    let laenge=0,stift=false;
    for(let i=1;i<linie.length;i++){
      const a=linie[i-1],b=linie[i],p=punkt(a),q=punkt(b);
      const n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/1.1));
      for(let j=0;j<n;j++,laenge++){
        const ort=a.map((w,k)=>w+(b[k]-w)*j/n);
        const [u,v]=punkt(ort),[x,y]=posen[Math.floor(laenge/9)%3].punkt(ort);
        const w=.23+.19*Math.sin(laenge*.29);
        const px=u+(x-u)*w,py=v+(y-v)*w;
        if(stift)kern.lineTo(px,py);else kern.moveTo(px,py);
        stift=zufall()<deckung;
        if(zufall()<deckung*.72){
          const d=.45+zufall()*.86;
          staub.rect(x+(zufall()-.5)*2.6,y+(zufall()-.5)*2.6,d,d);
        }
      }
    }
    c.fillStyle=ton;c.globalAlpha=.52;c.fill(staub);
    c.strokeStyle=ton;c.lineWidth=breite;c.globalAlpha=1;
    if(licht){
      c.shadowColor=licht;c.shadowBlur=6*faktor;
      c.globalAlpha=.53;c.lineWidth=breite*1.9;c.stroke(kern);
      c.shadowBlur=2.2*faktor;c.globalAlpha=1;c.lineWidth=breite;
    }
    c.stroke(kern);c.restore();
  }
  const {vorn,hinten,links,rechts,hoch}=zimmer214;
  const eis='#cbecff9c',fern='#b8e4ff62',licht='#d2efffc4',gold='#ffdea2';
  const umriss=(x,z)=>[[x,links,z],[x,rechts,z]];
  for(let i=1;i<5;i++){
    const x=vorn+(hinten-vorn)*i/5,y=rechts+(links-rechts)*i/5;
    spur(umriss(x,0),fern,.94,.33);
    spur([[vorn,y,0],[hinten,y,0]],fern,.94,.33);
  }
  for(const z of [0,hoch]){
    spur(umriss(vorn,z),eis,1.35,.61);
    spur(umriss(hinten,z),eis,1.48,.78);
    for(const y of [links,rechts])spur([[vorn,y,z],[hinten,y,z]],eis,1.52,.79);
  }
  for(const x of [vorn,hinten]){
    for(const y of [links,rechts]){
      if(x===vorn&&y===rechts)continue;
      spur([[x,y,0],[x,y,hoch]],eis,1.32,x===vorn?.61:.82);
      for(const z of [0,hoch]){
        spur([[x,y+(y===links?-.11:.11),z],[x,y,z],[x,y,z+(z===0?.1:-.1)]],licht,1.72,.96);
      }
    }
  }
  const fenster=(y,z)=>[hinten,y,z];
  // Offenes Fenster wie im Hofbild. Der Flügel liegt an der nahen Laibung.
  for(const z of [.5,2.52])spur([fenster(4.64,z),fenster(3.02,z)],licht,1.48,.82);
  for(const y of [4.64,3.02])spur([fenster(y,.5),fenster(y,2.52)],licht,1.35,.78);
  spur([[3.12,4.68,.5],[3.12,2.98,.5]],fern,1.25,.68);
  for(const z of [.5,1.84,2.52])spur([fenster(3.02,z),[2.62,3.04,z]],eis,1.22,.64);
  spur([[2.62,3.04,.5],[2.62,3.04,2.52]],fern,1.25,.67);
  // Aufrechter Stellvertreter der früheren Sichtung, keine rekonstruierte Pose.
  const x=2.96,y=3.48;
  const ring=r=>Array.from({length:97},(_,i)=>{
    const a=2*Math.PI*i/96;
    return [x+r*Math.cos(a),y+r*Math.sin(a),.018];
  });
  spur(ring(.34),'#ffce87ac',1.45,.59);
  spur(ring(.27),'#ffce8784',.98,.54);
  // Profil in cm. Die Ebene blickt zur Kamera, ihre Hochachse bleibt lotrecht.
  const figur=[[-18,1],[-18,4],[-14,8],[-15,33],[-14,43],[-19,70],[-17,88],[-17,108],
    [-24,91],[-26,79],[-25,73],[-29,68],[-32,74],[-32,82],[-31,93],[-28,110],
    [-25,127],[-21,132],[-9,137],[-8,142],[-12,151],[-12,160],[-8,166],[-3,168],
    [5,167],[10,164],[12,158],[11,152],[13,149],[10,147],[9,143],[6,140],[7,135],
    [15,133],[24,144],[32,155],[36,174],[35,181],[32,185],[36,184],[38,194],
    [40,188],[43,196],[44,188],[47,193],[46,184],[49,188],[46,177],[44,173],
    [43,156],[40,149],[25,122],[19,111],[16,94],[19,82],[17,64],[16,45],[18,33],
    [16,8],[23,4],[24,1],[9,1],[7,8],[5,32],[3,42],[-1,67],[-4,43],[-5,29],[-6,6],[-8,1],[-18,1]];
  // Gegenblick zum Hofbild. Die dort rechts erhobene Hand erscheint hier links.
  // Das Symbol bleibt im Bild innerhalb der Öffnung. Seine Größe ist keine Messung.
  const profil=figur.map(([a,h])=>[x-a*.0064,y+a*.0048,h*.0086]);
  spur(profil,gold,1.72,.76,'#ffb251');
  // Das Referenzbild bleibt durchgehend sichtbar. Auslauf vor Schlauch,
  // Türrahmen und Atemschutzmaske. Die Gesamtfläche bleibt frei von Füllungen.
  c.globalCompositeOperation='destination-in';
  for(const [x0,y0,x1,y1] of [[365,0,350,0],[633,0,676,0],[0,486,0,535],[0,134,0,74]]){
    const g=c.createLinearGradient(x0,y0,x1,y1);
    g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');
    c.fillStyle=g;c.fillRect(0,0,1000,600);
  }
  c.globalCompositeOperation='source-over';
}
