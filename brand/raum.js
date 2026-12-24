function raumbild(root){
  const ziel=el('raumBild'), klein=el('raumKlein'), regler=el('abstandBrand');
  const vorschau=el('raumStart'), mess=el('massStart'), hinweis=el('messText');
  const mint='#73e9bb', eis='#c0efff', glut='#ffad69', weiss='#edf6f7';
  const zahl=(x,n=1)=>x.toFixed(n).replace('.',t(',','.'));
  const schalterH=el('sichtHelm'),schalterD=el('sichtDrohne'),schalterLF=el('sichtLF');
  const details=[...root.querySelectorAll('[data-detail]')];
  let licht,modelle,detail=null,mitHelm=true,mitDrohne=true,mitLF=true;
  const format=new Intl.NumberFormat(t('de-DE','en-US'));
  function deckung(){
    if(!licht)return;
    const {gesehen,paar,drei}=licht.mischen(b,mitHelm,mitDrohne,mitLF);
    zeige('punktAnzahl',format.format(gesehen)+t(' Punkte',' points'));
    zeige('punktPaar',format.format(paar));
    zeige('punktDrei',format.format(drei));
  }
  let wolke, puffer, mini, offen=false, frame=0, b=15, p=null, c;
  // Blick von rechts vorn auf die Ostwand und den Mast.
  const hof=[-37,12,[2.5,-2.8,5.25],1];
  let [winkel,neigung,fokus,zoom]=hof, modus='gesamt';
  let messen=false, enden=[], kreuz=[500,300], tastatur=false;
  const finger=new Map();
  const begrenze=(v,min,max)=>Math.max(min,Math.min(v,max));
  function linie(p,q,farbe,breite=1,strich=[]){
    c.beginPath();c.setLineDash(strich);c.moveTo(...p);c.lineTo(...q);
    c.strokeStyle=farbe;c.lineWidth=breite;c.stroke();c.setLineDash([]);
  }
  function kreis([x,y],r,farbe,breite=0){
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);
    if(breite){c.strokeStyle=farbe;c.lineWidth=breite;c.stroke()}
    else{c.fillStyle=farbe;c.fill()}
  }
  function textmarke(x,y,name,farbe=weiss,align='left'){
    c.font='600 27px ui-monospace, monospace';c.textAlign=align;
    c.lineWidth=7;c.strokeStyle='#0b1114';c.strokeText(name,x,y);
    c.fillStyle=farbe;c.fillText(name,x,y);
  }
  // Der Sehstrahl verbindet das optische Zentrum direkt mit P.
  function strahl(a,f,ton,vor){
    const dx=f[0]-a[0],dy=f[1]-a[1],l=Math.hypot(dx,dy);
    if(l<1)return;
    const nx=-dy/l,ny=dx/l,b=vor?14:17;
    const schein=c.createLinearGradient(...a,...f);
    schein.addColorStop(0,ton+'05');schein.addColorStop(1,ton+'2b');
    c.beginPath();c.moveTo(...a);c.lineTo(f[0]+nx*b,f[1]+ny*b);
    c.lineTo(f[0]-nx*b,f[1]-ny*b);c.closePath();c.fillStyle=schein;c.fill();
    linie(a,f,ton+'2b',6);linie(a,f,ton,vor?2.45:1.9);
    for(const s of [-1,1])linie(a,[f[0]+s*nx*b,f[1]+s*ny*b],ton+'77',1,[4,6]);
    c.save();c.shadowColor=ton;c.shadowBlur=10;
    kreis(a,4.2,ton);kreis(a,1.9,weiss);c.restore();
  }
  function zeichne(vor=false,bewegt=false,neu=true){
    if(!wolke){
      wolke=modellwolke();
      licht=belichtung(wolke);
      modelle=einsatzModelle();
      deckung();
    }
    const canvas=vor?klein:ziel;
    c=canvas.getContext('2d');
    const scan=vor?(mini??=scanPuffer(wolke,klein.width,klein.height,licht.rgb)):(puffer??=scanPuffer(wolke,ziel.width,ziel.height,licht.rgb));
    const rad=Math.PI/180;
    const nah=!vor&&detail;
    const massstab=nah?Math.min(26.6,detailMassstab(modelle[nah],fokus,winkel*rad,neigung*rad)/detailZoom):26.6;
    const q=vor?projektion3D(hof[0]*rad,hof[1]*rad,hof[2],25):
      projektion3D(winkel*rad,neigung*rad,fokus,zoom*massstab);
    const pos=aufnahmeorte(b), aktiv={};
    if(mitHelm)aktiv.helm=pos.helm;
    if(mitDrohne&&b>0)aktiv.drohne=pos.drohne;
    if(mitLF)aktiv.lf=pos.lf;
    if(neu){
      const modell=nah?{[nah]:pos[nah]}:aktiv;
      const zeigen=vor||(!messen&&modus!=='dach'&&modus!=='fenster');
      scan.render(q,bewegt,zeigen?bild=>zeichneModelle(bild,modelle,modell,nah):null,!!nah);
    }
    const {ort}=q;
    c.setTransform(1,0,0,1,0,0);
    c.drawImage(scan.ebene,0,0);
    const sk=canvas.width/1000;
    c.setTransform(sk,0,0,sk,0,vor?-50:0);
    if(nah){
      const [titel,ton]={
        helm:[t('HELMKAMERA','HELMET CAMERA'),glut],
        drohne:[t('DROHNE','DRONE'),eis],
        lf:[t('LF · KAMERAMAST','ENGINE · MAST CAMERA'),mint]
      }[nah];
      textmarke(30,46,titel+'  /  '+zahl(pos[nah][2])+' m',ton);
      return;
    }
    function mass(a,b,wert,farbe=weiss){
      const x=ort(a),y=ort(b);
      linie(x,y,'#0b1115cc',5);linie(x,y,farbe,2);
      kreis(x,7,farbe);kreis(y,7,farbe);
      textmarke((x[0]+y[0])/2,(x[1]+y[1])/2-14,wert,farbe,'center');
    }
    if(!vor&&messen){
      if(enden.length===1)kreis(ort(enden[0]),9,glut);
      if(enden.length===2)mass(enden[0],enden[1],zahl(strecke3D(...enden).laenge)+' m',glut);
      if(tastatur){
        const [x,y]=kreuz;
        linie([x-15,y],[x+15,y],weiss,2);linie([x,y-15],[x,y+15],weiss,2);
      }
      return;
    }
    if(!vor&&modus==='dach'){
      mass([-6,-.65,10.36],[7.4,-.65,10.36],zahl(13.4)+' m');
      mass([8,0,10.36],[8,8.6,10.36],zahl(8.6)+' m');
      return;
    }
    if(!vor&&(Math.cos(winkel*rad)<.2||neigung>68))return;
    const f=ort([0,0,7.1]);
    if(vor||modus!=='fenster'){
      const h=ort(pos.helm),d=ort(pos.drohne),m=ort(pos.lf);
      if(aktiv.drohne)strahl(d,f,eis,vor);
      if(aktiv.lf)strahl(m,f,mint,vor);
      if(aktiv.helm)strahl(h,f,glut,vor);
      if(!vor&&zoom<1.6){
        const label=([x,y],dx,dy,name,ton)=>{
          if(x+dx>66&&x+dx<934&&y+dy>75&&y+dy<535)
            textmarke(x+dx,y+dy,name,ton,'center');
        };
        if(aktiv.helm)label(h,62,34,t('HELM','HELMET'),glut);
        if(aktiv.drohne)label(d,d[0]>135?-64:0,-30,t('DROHNE','DRONE'),eis);
        if(aktiv.lf)label(m,61,24,t('LF','ENGINE'),mint);
      }
    }
    // Die Aufnahme zeigt Feuer im Nachbarfenster. Nur im festen
    // Fassadenvergleich, getrennt von den vermessenen Punkten und Maßen.
    if(!vor&&modus==='fenster'&&Object.keys(aktiv).length){
      const [x,y]=ort([5.62,0,8.11]),farbe='#ff9461';
      linie([x+4,y-15],[x+4,y+15],farbe,3);
      linie([x+4,y],[x+36,y],farbe,2);
      textmarke(x+46,y+8,t('Flammen','Flames'),farbe);
    }
    if(!p)return;
    const fuss=ort([0,0,0]);
    if(vor||modus==='fenster'||(neigung<44&&zoom<1.6)){
      linie(f,fuss,glut,2,[5,6]);
      linie([fuss[0]-12,fuss[1]],[fuss[0]+12,fuss[1]],glut,2);
      textmarke(f[0]+16,(f[1]+fuss[1])/2+7,zahl(p.ort[2])+' m',glut);
    }
    kreis(f,11,'#081012');kreis(f,11,glut,2);kreis(f,5,glut);
    textmarke(f[0]-16,f[1]-12,'P',glut,'right');
  }
  function aktualisieren(){
    b=Number(regler.value);
    p=triangulation(b,mitHelm,mitDrohne,mitLF);
    deckung();
    schalterH.setAttribute('aria-pressed',String(mitHelm));
    schalterLF.setAttribute('aria-pressed',String(mitLF));
    schalterD.setAttribute('aria-pressed',String(mitDrohne&&b>0));
    schalterD.disabled=b===0;
    el('basisWert').value=zahl(b)+' m';
    regler.setAttribute('aria-valuetext',zahl(b)+' m');
    const d=p?zahl(p.versatz,1).replace(/[.,]0$/,''):'—';
    zeige('versatz',p?d+' px':'—');
    zeige('fensterTiefe',p?zahl(p.tiefe)+' m':t('offen','unknown'));
    zeige('eckenHoehe',p?zahl(p.ort[2])+' m':'—');
    zeige('tiefenFormel',p?'Z ≈ 600 × '+zahl(p.basis,2)+' / '+d+' ≈ '+zahl(p.tiefe)+' m':'Z = f · B / d');
    const info=p?.anzahl===3?t('Ausgleich aus drei Blicken. ','Fit from three views. '):
      mitLF?t('Der Mast liefert den zweiten Blick. ','The mast provides a second view. '):'';
    const cm=p?Math.round(p.fehlerCm):0;
    zeige('abweichung',p?info+t(
      'Ein Pixel weniger Versatz verschiebt die berechnete Tiefe um rund '+cm+' cm.',
      'One pixel less disparity shifts the calculated depth by about '+cm+' cm.'):
      t('Für die Tiefe von P müssen zwei Kameras die Ecke von verschiedenen Orten sehen. Schalte eine weitere Kamera ein oder verschiebe die Drohne.',
        'Two distinct viewpoints are needed to find the depth of P. Switch on another camera or move the drone.'));
  }
  let detailZoom=1;
  function nahansicht(id){
    detail=id;
    el('raumModell').classList.toggle('imDetail',!!id);
    for(const btn of details)btn.setAttribute('aria-pressed',String(btn.dataset.detail===id));
    if(!id)return;
    modus='detail';
    [winkel,neigung,fokus,zoom]={
      helm:[171,12,[.08,-.24,-.76],9.2],
      drohne:[152,25,[0,-.21,.23],8.4],
      lf:[55,15,[0,.2,-3.15],2.55]
    }[id];
    detailZoom=zoom;
    zeichne();
  }
  function ansicht(name){
    nahansicht(null);
    modus=name;
    [winkel,neigung,fokus,zoom]=name==='dach'?[0,90,[.7,4.3,0],1.85]:
      name==='fenster'?[0,4,[.6,0,5.52],1.70]:hof;
    zeichne();
  }
  function planen(){
    if(!detail)modus='frei';
    if(!frame)frame=requestAnimationFrame(()=>{
      frame=0;if(offen)zeichne(false,finger.size>0);
    });
  }
  function drehen(dx,dy){
    winkel=(winkel+dx)%360;
    neigung=begrenze(neigung+dy,1,90);
    planen();
  }
  function skalieren(faktor){zoom=begrenze(zoom*faktor,.65,detail?17:3);planen()}
  function messmodus(an){
    if(an&&detail)ansicht('gesamt');
    el('nahsicht').hidden=an;
    messen=an;enden=[];tastatur=false;kreuz=[500,300];
    mess.setAttribute('aria-pressed',String(an));
    el('raumModell').classList.toggle('misst',an);
    el('tiefenFormel').hidden=an;el('flugBrand').hidden=an;
    hinweis.hidden=!an;el('abmessung').hidden=!an;el('stereoText').hidden=an;
    zeige('messText',t('Ersten Punkt wählen','Select the first point'));
    zeige('streckeWert','—');zeige('deltaHoehe','—');zeige('horizontalWert','—');
  }
  function waehlen(x,y){
    const pos=puffer.treffen(x,y);
    if(!pos){zeige('messText',t('Hier fehlen Punkte. Wähle eine Oberfläche.','No points here. Pick a surface.'));return}
    if(enden.length===2)messmodus(true);
    enden.push(pos);
    if(enden.length===1)zeige('messText',t('Zweiten Punkt wählen','Select the second point'));
    else{
      const m=strecke3D(...enden);
      zeige('streckeWert',zahl(m.laenge)+' m');zeige('deltaHoehe',zahl(m.hoehe)+' m');
      zeige('horizontalWert',zahl(m.plan)+' m');
      zeige('messText',t('Strecke ','Distance ')+zahl(m.laenge)+' m · '+t('Tippen für neue Messung','Tap to measure again'));
    }
    zeichne(false,false,false);
  }
  function relativ(e){
    const r=ziel.getBoundingClientRect();
    return [(e.clientX-r.left)*1000/r.width,(e.clientY-r.top)*600/r.height];
  }
  function spannweite(){
    const [a,b]=finger.values();
    return Math.max(5,Math.hypot(a[0]-b[0],a[1]-b[1]));
  }
  let start=null;
  ziel.onpointerdown=e=>{
    if(e.button!==0)return;
    ziel.focus({preventScroll:true});ziel.setPointerCapture(e.pointerId);
    finger.set(e.pointerId,relativ(e));tastatur=false;
    start=finger.size===1?[e.clientX,e.clientY]:null;
  };
  ziel.onpointermove=e=>{
    const alt=finger.get(e.pointerId);
    if(!alt)return;
    if(start&&Math.hypot(start[0]-e.clientX,start[1]-e.clientY)<4)return;
    start=null;
    const abstand=finger.size===2?spannweite():null;
    const pos=relativ(e);finger.set(e.pointerId,pos);
    if(abstand)skalieren(spannweite()/abstand);
    else if(finger.size===1)drehen((pos[0]-alt[0])*.32,(pos[1]-alt[1])*.19);
  };
  ziel.onpointerup=ziel.onpointercancel=ziel.onlostpointercapture=e=>{
    if(!finger.delete(e.pointerId))return;
    if(e.type==='pointerup'&&start&&messen)waehlen(...relativ(e));
    else if(!finger.size)zeichne();
    start=null;
  };
  ziel.addEventListener('wheel',e=>{
    if(e.ctrlKey||document.activeElement!==ziel)return;
    e.preventDefault();skalieren(Math.exp(-Math.sign(e.deltaY)*.13));
  },{passive:false});
  ziel.onkeydown=e=>{
    const schritt={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(schritt){
      const [x,y]=schritt;
      if(messen){
        tastatur=true;
        const s=e.shiftKey?2:14;
        kreuz=[begrenze(kreuz[0]+x*s,0,999),begrenze(kreuz[1]+y*s,0,599)];
        zeichne(false,false,false);
      }else drehen(12*x,8*y);
    }else if(e.key==='Home')ansicht('gesamt');
    else if(e.key==='+'||e.key==='=')skalieren(1.2);
    else if(e.key==='-')skalieren(1/1.2);
    else if(messen&&['Enter',' '].includes(e.key))waehlen(...kreuz);
    else return;
    e.preventDefault();
  };
  mess.onclick=()=>{
    messmodus(!messen);tastatur=messen&&mess.matches(':focus-visible');
    ziel.focus({preventScroll:true});zeichne();
  };
  for(const taste of root.querySelectorAll('[data-kamera]')){
    taste.onclick=()=>{
      const k=taste.dataset.kamera;
      if(k==='plus'||k==='minus')skalieren(k==='plus'?1.25:.8);
      else ansicht(k);
    };
  }
  for(const taste of details){
    taste.onclick=()=>{
      const id=taste.dataset.detail;
      if(id===detail)ansicht('gesamt');else nahansicht(id);
      ziel.focus({preventScroll:true});
    };
  }
  function neuBelichten(){
    aktualisieren();
    zeichne();
  }
  schalterH.onclick=()=>{mitHelm=!mitHelm;neuBelichten()};
  schalterD.onclick=()=>{mitDrohne=!mitDrohne;neuBelichten()};
  schalterLF.onclick=()=>{mitLF=!mitLF;neuBelichten()};
  regler.oninput=neuBelichten;
  const vorschaubild=()=>{
    if(!offen&&!vorschau.hidden)zeichne(true);
  };
  let bereit=false;
  if('IntersectionObserver' in window){
    const beobachten=new IntersectionObserver(([e])=>{
      if(e.isIntersecting){bereit=true;beobachten.disconnect();vorschaubild()}
    },{rootMargin:'480px'});
    beobachten.observe(root);
  }else bereit=true;
  return (i,modusBild)=>{
    offen=modusBild==='raum';
    el('raumModell').hidden=!offen;el('raumText').hidden=!offen;
    vorschau.hidden=modusBild!=='hilfe'||i===3;
    el('raumTaste').disabled=i===3;
    finger.clear();start=null;
    mitHelm=mitDrohne=true;
    mitLF=i===4||i===2;
    regler.value=i===0?'0':'15';aktualisieren();
    if(offen){messmodus(false);ansicht('gesamt')}
    else if(bereit)vorschaubild();
  };
}
