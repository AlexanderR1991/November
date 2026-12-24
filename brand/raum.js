// Synthetisches, entzerrtes Stereopaar. Zwei virtuelle Kameras blicken
// parallel nach +Y. Pixel relativ zur Bildmitte, V positiv nach unten.
// Die Basis liegt in der XZ-Ebene. Entlang der Basis zählt der Versatz d.
function fensterpunkt(b,d,u=350,v=-270,f=600){
  if(!(b>0&&d>0&&f>0))return null;
  const z=f*b/d;
  return {tiefe:z,ort:[-7+u*z/f,z-12,1.7-v*z/f]};
}

function raumbild(root){
  const ziel=el('raumBild'), klein=el('raumKlein'), regler=el('abstandBrand');
  const vorschau=el('raumStart'), mess=el('massStart'), hinweis=el('messText');
  const helm=[-7,-12,1.7], eis='#c0efff', glut='#ffad69', weiss='#edf6f7';
  const zahl=(x,n=1)=>x.toFixed(n).replace('.',t(',','.'));
  const schalterH=el('sichtHelm'),schalterD=el('sichtDrohne');
  let licht,mitHelm=true,mitDrohne=true;
  const format=new Intl.NumberFormat(t('de-DE','en-US'));
  function deckung(){
    if(!licht)return;
    const {gesehen,paar}=licht.mischen(b,mitHelm,mitDrohne);
    zeige('punktAnzahl',format.format(gesehen)+t(' Punkte',' points'));
    zeige('punktPaar',format.format(paar));
  }
  let wolke, puffer, mini, offen=false, frame=0, b=15, p=null, c;
  let winkel=51, neigung=17, fokus=[1.1,-2,4.8], zoom=1, modus='gesamt';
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
  // Schnittzeichnung der Sensoren, bewusst größer als der Modellmaßstab.
  // Die Linse jedes Symbols sitzt auf dem projizierten Kamerazentrum.
  function sensor(a,f,d,vor,marke=a){
    const ton=d?eis:glut,dx=f[0]-a[0],dy=f[1]-a[1],l=Math.hypot(dx,dy);
    if(l<32)return;
    const nx=-dy/l,ny=dx/l,b=vor?14:19;
    const schein=c.createLinearGradient(...a,...f);
    schein.addColorStop(0,ton+'05');schein.addColorStop(.83,ton+'23');schein.addColorStop(1,ton+'32');
    c.beginPath();c.moveTo(...a);c.lineTo(f[0]+nx*b,f[1]+ny*b);
    c.lineTo(f[0]-nx*b,f[1]-ny*b);c.closePath();c.fillStyle=schein;c.fill();
    linie(a,f,ton+'38',6);linie(a,f,ton,vor?2.45:1.9);
    linie(a,[f[0]+nx*b,f[1]+ny*b],ton+'77',1,[4,6]);
    linie(a,[f[0]-nx*b,f[1]-ny*b],ton+'68',1,[4,6]);
    if(marke!==a){
      kreis(a,5,ton);
      linie(a,marke,ton+'c8',1.6,[5,5]);
      a=marke;
    }
    const rechts=f[0]<a[0]?1:-1,k=vor?1.26:1;
    c.save();c.translate(...a);c.scale(k*rechts,k);c.lineJoin='round';c.lineCap='round';
    function form(pfad,fill='#111d23',w=1.8,f=ton){
      const pf=new Path2D(pfad);c.fillStyle=fill;c.strokeStyle=f;c.lineWidth=w;
      if(fill)c.fill(pf);c.stroke(pf);
    }
    if(d){
      // Vier Ausleger, Rotoren auf zwei Ebenen und das abgesetzte Gimbal.
      form('M19 -24L-7 -40H-18V-36L12 -18 M26 -22L48 -38H56L55 -34L34 -16','#233842',1.45,'#82acbd');
      for(const [x,y] of [[-13,-42],[51,-40],[-24,-27],[68,-27]]){
        c.beginPath();c.ellipse(x,y,18,2,0,0,Math.PI*2);c.strokeStyle=eis;c.lineWidth=1.55;c.stroke();
        c.fillStyle=eis;c.fillRect(x-2.6,y-2,5.2,6);
      }
      form('M13 -14L9 0H20 M29 -14L37 1H46 M39 -17L50 -5H55',null);
      form('M-29 -22L-18 -22L-16 -19L4 -17L11 -26L32 -26L41 -18L62 -19L63 -23H73L70 -15L40 -11L31 -9L10 -10L4 -13L-26 -15Z');
      form('M5 -15L3 -8L-3 -5L-4 3L6 4L11 -2L9 -8L13 -12Z','#15252e');
      form('M13 -25H31L35 -21H10Z','#9cd1df',1);
      linie([16,-16],[28,-16],eis,1.5);
    }else{
      // Helmschale, Visier, Atemschutz und Kameramodul.
      form('M10 6L6 20L9 31L16 38L13 43L-1 48L-6 54H57L51 44L43 38L48 25L47 8Z');
      form('M4 3Q4 -18 25 -19Q46 -20 51 3L55 18L45 22L37 18L35 3L25 -2L11 5Z','#293037');
      form('M7 8L10 22L18 28L27 17L31 7L22 5Z','#37281e',1.5);
      form('M11 24L3 31L7 38L15 37L24 28L19 24Z','#182124',1.7);
      form('M2 -4L21 -6L24 1L4 5L-3 3Z','#091318',1.8);
      form('M23 -11Q42 -11 46 2 M15 43L29 37L47 41 M26 26L37 20L43 28',null,2.6);
      linie([15,12],[13,17],glut,1.5);
    }
    c.shadowColor=ton;c.shadowBlur=9;
    kreis([0,0],4.6,ton);kreis([0,0],2.1,weiss);c.restore();
    if(!vor){
      const anker=a[0]+rechts*26;
      if(anker>72&&anker<922&&a[1]>88&&a[1]<514){
        textmarke(anker,a[1]+(d?34:-32),d?t('DROHNE','DRONE'):t('HELM','HELMET'),ton,'center');
      }
    }
  }
  function zeichne(vor=false,bewegt=false,neu=true){
    if(!wolke){
      wolke=modellwolke();
      licht=belichtung(wolke);
      deckung();
    }
    const canvas=vor?klein:ziel;
    c=canvas.getContext('2d');
    const scan=vor?(mini??=scanPuffer(wolke,klein.width,klein.height,licht.rgb)):(puffer??=scanPuffer(wolke,ziel.width,ziel.height,licht.rgb));
    const rad=Math.PI/180;
    const q=vor?projektion3D(50*rad,16*rad,[.95,-1.7,4.8],26):
      projektion3D(winkel*rad,neigung*rad,fokus,zoom*26.6);
    if(neu)scan.render(q,bewegt);
    const {ort}=q;
    c.setTransform(1,0,0,1,0,0);
    c.drawImage(scan.ebene,0,0);
    const sk=canvas.width/1000;
    c.setTransform(sk,0,0,sk,0,vor?-50:0);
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
    const f=ort([0,0,7.1]),h=ort(helm);
    if(vor||modus!=='fenster'){
      if(mitDrohne&&b>0){
        const d=ort([-7+.8*b,-12,1.7+.6*b]);
        // Bei kurzer Basis die Zeichnung absetzen, nicht den Strahlursprung.
        const nah=mitHelm&&Math.abs(d[0]-h[0])<143&&Math.abs(d[1]-h[1])<137;
        const marke=nah?[begrenze(h[0]+(h[0]<760?173:-173),94,903),begrenze(h[1]-97,130,436)]:d;
        sensor(d,f,true,vor,marke);
      }
      if(mitHelm)sensor(h,f,false,vor);
    }
    // Die Aufnahme zeigt Feuer im Nachbarfenster. Nur im festen
    // Fassadenvergleich, getrennt von den vermessenen Punkten und Maßen.
    if(!vor&&modus==='fenster'&&(mitHelm||mitDrohne&&b>0)){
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
    // Modellwerte bei B = 15 m: Helm (350, −270), Drohne (−250, 180).
    // Gleichförmige Verschiebung der Kamera vor der festen Fassade.
    const u=350-40*b, v=-270+30*b, d=Math.hypot(350-u,-270-v);
    p=mitHelm&&mitDrohne?fensterpunkt(b,d):null;
    deckung();
    schalterH.setAttribute('aria-pressed',String(mitHelm));
    schalterD.setAttribute('aria-pressed',String(mitDrohne&&b>0));
    schalterD.disabled=b===0;
    el('basisWert').value=zahl(b)+' m';
    zeige('versatz',p||!b?Math.round(d)+' px':'—');
    zeige('fensterTiefe',p?zahl(p.tiefe)+' m':t('offen','unknown'));
    zeige('eckenHoehe',p?zahl(p.ort[2])+' m':'—');
    zeige('tiefenFormel',p?'Z = 600 × '+zahl(b)+' / '+Math.round(d)+' = '+zahl(p.tiefe)+' m':'Z = f · B / d');
    regler.setAttribute('aria-valuetext',zahl(b)+' m');
    const cm=p?Math.round((fensterpunkt(b,d-1).tiefe-p.tiefe)*100):0;
    zeige('abweichung',p?
      t('Ein Pixel weniger Versatz verschiebt die berechnete Tiefe um rund '+cm+' cm. '+(b<8?'Vergrößere den Kameraabstand und vergleiche.':'Schieb die Drohne näher zum Helm und vergleiche.'),
        'One pixel less disparity shifts the calculated depth by about '+cm+' cm. '+(b<8?'Move the drone farther from the helmet and compare.':'Move the drone closer to the helmet and compare.')):
      b>0||!mitHelm?t('Für die Tiefe von P braucht es zwei verschiedene Blicke auf dieselbe Ecke. Dunkle Flächen stammen nur aus dem Bestandsmodell.','Depth at P needs two different views of the same corner. Dark surfaces show only the prior model.'):
      t('Beide Kameras am selben Ort. Der Lichtstrahl gibt nur die Richtung vor. Verschiebe die Drohne für einen zweiten Blickwinkel.',
        'Both cameras share a viewpoint. The ray only gives a direction. Move the drone to get a second angle.'));
  }
  function ansicht(name){
    modus=name;
    [winkel,neigung,fokus,zoom]=name==='dach'?[0,90,[.7,4.3,0],1.85]:
      name==='fenster'?[0,4,[.6,0,5.52],1.70]:[51,17,[1.1,-2,4.8],1];
    zeichne();
  }
  function planen(){
    modus='frei';
    if(!frame)frame=requestAnimationFrame(()=>{
      frame=0;if(offen)zeichne(false,finger.size>0);
    });
  }
  function drehen(dx,dy){
    winkel=(winkel+dx)%360;
    neigung=begrenze(neigung+dy,1,90);
    planen();
  }
  function skalieren(faktor){zoom=begrenze(zoom*faktor,.65,3);planen()}
  function messmodus(an){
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
  function neuBelichten(){
    aktualisieren();
    zeichne();
  }
  schalterH.onclick=()=>{mitHelm=!mitHelm;neuBelichten()};
  schalterD.onclick=()=>{mitDrohne=!mitDrohne;neuBelichten()};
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
    regler.value=i===0?'0':'15';aktualisieren();
    if(offen){messmodus(false);ansicht('gesamt')}
    else if(bereit)vorschaubild();
  };
}
