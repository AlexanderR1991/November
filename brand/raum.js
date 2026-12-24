// Synthetisches, entzerrtes Stereopaar. Zwei virtuelle Kameras blicken
// parallel nach +Y. Pixel relativ zur Bildmitte, V positiv nach unten.
// Die Basis liegt in der XZ-Ebene. Entlang der Basis zählt der Versatz d.
function fensterpunkt(b,d,u=350,v=-270,f=600){
  if(!(b>0&&d>0&&f>0))return null;
  const z=f*b/d;
  return {tiefe:z,ort:[-7+u*z/f,z-12,1.7-v*z/f]};
}

function raumbild(root){
  const ziel=el('raumBild'), c=ziel.getContext('2d');
  const klein=el('raumKlein').getContext('2d');
  const regler=el('abstandBrand'), vorschau=el('raumStart');
  const helm=[-7,-12,1.7], ecke=[0,0,7.1];
  const eis='#b1e6f4', glut='#ff9555', weiss='#edf6f7';
  const zahl=(x,n=1)=>x.toFixed(n).replace('.',t(',','.'));
  // Orthografische Projektion für das Schaubild, getrennt vom Kameramodell.
  const a=17*Math.PI/180, cos=Math.cos(a),sin=Math.sin(a);
  function ort([x,y,z]){
    return [427+33*(x*cos-y*sin),361-33*((x*sin+y*cos)*.37+z*Math.sqrt(1-.37**2))];
  }
  function linie(p,q,farbe,breite=1,strich=[]){
    c.beginPath();c.setLineDash(strich);c.moveTo(...p);c.lineTo(...q);
    c.strokeStyle=farbe;c.lineWidth=breite;c.stroke();c.setLineDash([]);
  }
  function flaeche(punkte,farbe,rand,breite=1){
    const p=punkte.map(ort);
    c.beginPath();c.moveTo(...p[0]);for(const x of p.slice(1))c.lineTo(...x);
    c.closePath();c.fillStyle=farbe;c.fill();c.strokeStyle=rand;c.lineWidth=breite;c.stroke();
  }
  function kreis([x,y],r,farbe,breite=0){
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);
    if(breite){c.strokeStyle=farbe;c.lineWidth=breite;c.stroke()}
    else{c.fillStyle=farbe;c.fill()}
  }
  // Ein Gebäude aus Linien und Abtastpunkten. Keine Messung am Foto.
  const hintergrund=document.createElement('canvas');
  hintergrund.width=ziel.width;hintergrund.height=ziel.height;
  function fassade(){
    const schwach='#829ba652',kante='#9bb7c07d';
    const licht=c.createRadialGradient(390,260,40,400,270,500);
    licht.addColorStop(0,'#1a2a2f');licht.addColorStop(1,'#0b1114');
    c.fillStyle=licht;c.fillRect(0,0,1000,600);
    for(let i=-21;i<=21;i++){
      const farbe=i%5?'#83afc11b':'#83afc133';
      linie(ort([i,-24,0]),ort([i,22,0]),farbe);
      linie(ort([-23,i,0]),ort([22,i,0]),farbe);
    }
    for(let x=-15;x<=18;x+=3)for(let y=-18;y<=14;y+=3){
      const [u,v]=ort([x,y,0]);
      linie([u-4,v],[u+4,v],'#87a8b97c');linie([u,v-4],[u,v+4],'#87a8b97c');
    }
    const l=-6.1,r=6.9,h=10.05;
    flaeche([[l,0,0],[l,6,0],[l,6,h],[l,0,h]],'#132027dd',kante);
    flaeche([[l,0,h],[l,6,h],[r,6,h],[r,0,h]],'#233137c4',kante);
    flaeche([[l,0,0],[r,0,0],[r,0,h],[l,0,h]],'#142127ed',kante);
    for(let z of [0,.24,3.3,3.45,6.6,6.75,9.85,10.05]){
      linie(ort([l,6,z]),ort([l,0,z]),kante);
      linie(ort([l,0,z]),ort([r,0,z]),kante);
    }
    for(let i=0;i<3;i++){
      const z=.5+3.3*i;
      for(let x of [-4,0,4]){
        const f=x===0&&i===2, w=1.62;
        flaeche([[x,0,z],[x+w,0,z],[x+w,0,z+2.02],[x,0,z+2.02]],f?'#fe803833':'#091114',f?glut:kante,f?2.8:1.6);
        for(let dx of [.12,.8,1.5])linie(ort([x+dx,0,z]),ort([x+dx,0,z+2]),f?'#ffbf8480':schwach);
        linie(ort([x-.12,-.1,z]),ort([x+w+.12,-.1,z]),f?glut:kante,3);
      }
      for(let y of [1.2,3.8])flaeche([[l,y,z],[l,y+1.2,z],[l,y+1.2,z+2],[l,y,z+2]],'#0c1519',schwach);
    }
    let seed=421;
    const zufall=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<9600;i++){
      const x=l+13*zufall(),y=6*zufall(),z=h*zufall(),seite=i%5===0;
      const fenster=[-4,0,4].some(u=>x>u&&x<u+1.63)&&z%3.3>.5&&z%3.3<2.53;
      if(!seite&&fenster)continue;
      const [u,v]=ort(seite?[l,y,z]:[x,0,z]);
      const s=.45+1.55*zufall();
      c.fillStyle=seite?'#bedce53a':(i%4?'#b9dbe04a':'#d7f0f3a8');
      c.fillRect(u,v,s,s);
    }
    const schatten=c.createLinearGradient(0,0,0,595);
    schatten.addColorStop(0,'#0b1114ec');schatten.addColorStop(.14,'#0b111400');
    schatten.addColorStop(.77,'#0b111400');schatten.addColorStop(1,'#0b1114ee');
    c.fillStyle=schatten;c.fillRect(0,0,1000,600);
    hintergrund.getContext('2d').drawImage(ziel,0,0);
  }
  c.setTransform(1.6,0,0,1.6,0,0);
  fassade();
  function textmarke(x,y,name,farbe=weiss,align='left'){
    c.font='600 27px ui-monospace, monospace';c.textAlign=align;
    c.lineWidth=7;c.strokeStyle='#0b1114';c.strokeText(name,x,y);
    c.fillStyle=farbe;c.fillText(name,x,y);
  }
  function strahl(p,q,farbe){
    linie(p,q,farbe+'15',15);linie(p,q,farbe+'48',6);linie(p,q,farbe,2.4);
    kreis(p,11,'#081012');kreis(p,11,farbe,2);kreis(p,4.2,farbe);
  }
  function zeichne(b,p,kompakt){
    c.drawImage(hintergrund,0,0,1000,600);
    const drohne=[-7+.8*b,-12,1.7+.6*b];
    const h=ort(helm), d=ort(drohne), f=ort(p?p.ort:ecke);
    const boden=ort([drohne[0],drohne[1],0]);
    if(p){
      linie(d,boden,'#c7dee68f',1.5,[5,6]);
      kreis(boden,6,'#a8c0c78a',1.5);
      linie(h,d,'#c3d6e697',1.8,[7,7]);
      flaeche([helm,drohne,p.ort],'#cde9ff0e','#0000');
      strahl(d,f,eis);
      textmarke(d[0]+22,d[1]+7,t('DROHNE','DRONE'),eis);
      if(!kompakt&&b>=6)textmarke((h[0]+d[0])/2+18,(h[1]+d[1])/2+29,'B '+zahl(b)+' m');
      strahl(h,f,glut);
      kreis(f,18,'#ffb47855',2);kreis(f,8,'#fff0c8');kreis(f,4,'#ff7227');
      linie([f[0]-15,f[1]],[f[0]-132,f[1]],'#ffa967',1.8);
      textmarke(f[0]-144,f[1]+8,kompakt?'P':'P · '+zahl(p.ort[2])+' m',glut,'right');
    }else{
      strahl(h,[h[0]+(f[0]-h[0])*1.34,h[1]+(f[1]-h[1])*1.34],glut);
      textmarke(650,225,t('TIEFE OFFEN','DEPTH UNKNOWN'),weiss);
    }
    textmarke(h[0]-22,h[1]+7,t('HELM','HELMET'),glut,'right');
    if(kompakt)klein.drawImage(ziel,0,50,1600,800,0,0,1000,500);
  }
  function aktualisieren(){
    const b=Number(regler.value);
    // Modellwerte bei B = 15 m: Helm (350, −270), Drohne (−250, 180).
    // Gleichförmige Verschiebung der Kamera vor der festen Fassade.
    const u=350-40*b, v=-270+30*b, d=Math.hypot(350-u,-270-v);
    const p=fensterpunkt(b,d);
    zeichne(b,p,false);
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
  regler.addEventListener('input',aktualisieren);
  return (i,modus)=>{
    const offen=modus==='raum';
    el('raumModell').hidden=!offen;
    el('raumText').hidden=!offen;
    vorschau.hidden=modus!=='hilfe'||i===3;
    el('raumTaste').disabled=i===3;
    if(offen){
      regler.value=i===0?'0':'15';
      aktualisieren();
    }else if(!vorschau.hidden)zeichne(i===0?0:15,i===0?null:fensterpunkt(15,750),true);
  };
}
