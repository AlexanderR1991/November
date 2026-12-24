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
  let wolke, puffer, mini, offen=false, frame=0, b=15, p=null, c;
  let winkel=24, neigung=21, fokus=[.65,.5,4.2], zoom=1, modus='gesamt';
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
  function strahl(p,q,farbe){
    linie(p,q,farbe+'15',15);linie(p,q,farbe+'48',6);linie(p,q,farbe,2.4);
    kreis(p,11,'#081012');kreis(p,11,farbe,2);kreis(p,4.2,farbe);
  }
  function zeichne(vor=false,bewegt=false,neu=true){
    if(!wolke){
      wolke=modellwolke();
      zeige('punktAnzahl',wolke.n.toLocaleString(t('de-DE','en-US'))+t(' Punkte',' points'));
    }
    const canvas=vor?klein:ziel;
    c=canvas.getContext('2d');
    const scan=vor?(mini??=scanPuffer(wolke,klein.width,klein.height)):(puffer??=scanPuffer(wolke,ziel.width,ziel.height));
    const rad=Math.PI/180;
    const q=vor?projektion3D(29*rad,24*rad,[.6,2.1,5],28.3):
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
    if(!p){
      if(!vor){linie(h,f,glut,2,[7,6]);kreis(h,8,glut);textmarke(h[0]-19,h[1]+8,t('HELM','HELMET'),glut,'right')}
      return;
    }
    if(!vor&&modus!=='fenster'){
      const d=ort([-7+.8*b,-12,1.7+.6*b]);
      linie(h,d,'#d7e8efae',1.8,[7,7]);
      strahl(d,f,eis);strahl(h,f,glut);
      textmarke(h[0]-17,h[1]+6,t('HELM','HELMET'),glut,'right');
      textmarke(d[0]+17,d[1]+7,t('DROHNE','DRONE'),eis);
    }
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
    p=fensterpunkt(b,d);
    el('basisWert').value=zahl(b)+' m';
    zeige('versatz',Math.round(d)+' px');
    zeige('fensterTiefe',p?zahl(p.tiefe)+' m':t('offen','unknown'));
    zeige('eckenHoehe',p?zahl(p.ort[2])+' m':'—');
    zeige('tiefenFormel',p?'Z = 600 × '+zahl(b)+' / '+Math.round(d)+' = '+zahl(p.tiefe)+' m':'Z = f · B / d');
    regler.setAttribute('aria-valuetext',zahl(b)+' m');
    const cm=p?Math.round((fensterpunkt(b,d-1).tiefe-p.tiefe)*100):0;
    zeige('abweichung',p?
      t('Ein Pixel weniger Versatz verschiebt die berechnete Tiefe um rund '+cm+' cm. '+(b<8?'Vergrößere den Kameraabstand und vergleiche.':'Schieb die Drohne näher zum Helm und vergleiche.'),
        'One pixel less disparity shifts the calculated depth by about '+cm+' cm. '+(b<8?'Move the drone farther from the helmet and compare.':'Move the drone closer to the helmet and compare.')):
      t('Beide Kameras am selben Ort. Der Lichtstrahl gibt nur die Richtung vor. Verschiebe die Drohne für einen zweiten Blickwinkel.',
        'Both cameras share a viewpoint. The ray only gives a direction. Move the drone to get a second angle.'));
  }
  function ansicht(name){
    modus=name;
    [winkel,neigung,fokus,zoom]=name==='dach'?[0,90,[.7,4.3,0],1.85]:
      name==='fenster'?[0,4,[.6,0,4.1],1.98]:[24,21,[.65,.5,4.2],1];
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
  regler.oninput=()=>{
    aktualisieren();
    if(modus!=='gesamt')ansicht('gesamt');else zeichne(false,false,false);
  };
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
    regler.value=i===0?'0':'15';aktualisieren();
    if(offen){messmodus(false);ansicht('gesamt')}
    else if(bereit)vorschaubild();
  };
}
