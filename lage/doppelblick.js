'use strict';
// Die horizontale Grundfläche bleibt beim Wechsel von Blick und Höhe gleich.
// Erst die Verdeckung berechnen, dann die Punkte im Zylinder zählen.
function sichtkreis({xyz,n},[x,y],r){
  const maske=new Uint8Array(n),indizes=[];
  for(let i=0;i<n;i++){
    if((xyz[3*i]-x)**2+(xyz[3*i+1]-y)**2<=r*r){
      maske[i]=1;indizes.push(i);
    }
  }
  return {maske,indizes:Uint32Array.from(indizes)};
}
function vergleich(kreis,a,b){
  let nurA=0,nurB=0,beide=0,offen=0;
  for(const i of kreis.indizes){
    if(a[i]){if(b[i])beide++;else nurA++}
    else if(b[i])nurB++;
    else offen++;
  }
  return {nurA,nurB,beide,offen,gesamt:kreis.indizes.length};
}
function kameraB([x,y],winkel,radius,hoehe){
  return [x+radius*Math.cos(winkel),y+radius*Math.sin(winkel),hoehe];
}
if(typeof module!=='undefined')module.exports={sichtkreis,vergleich,kameraB,ausschnitt};

// Modellkameras, keine Flugplanung. Für die Zählung genügen Hindernisse im
// Umkreis beider Kameras plus Rand für die Nachbarpixel des Tiefenpuffers.
function ausschnitt(wolke,ziel){
  const {indizes}=sichtkreis(wolke,ziel,96);
  const n=indizes.length,xyz=new Float32Array(3*n),farbe=new Uint32Array(n);
  for(let i=0;i<n;i++){
    const j=indizes[i];
    for(let k=0;k<3;k++)xyz[3*i+k]=wolke.xyz[3*j+k];
    farbe[i]=wolke.farbe[j];
  }
  return {n,xyz,farbe,indizes};
}

function sichtspiel(planen,fmt){
  const grad=Math.PI/180,r=62,hoeheA=44;
  const versuche=new Map(),pufferA={},pufferB={};
  let fall,zone,ort,teil,kreis,fest,a,b,spiel,schluessel,bild;
  const norm=g=>((Math.round(g)%360)+360)%360;
  function lage(wolke,nr,ziel){
    if(fall!==nr){
      fall=nr;ort=ziel;zone=[32,29,30,32][nr];
      teil=ausschnitt(wolke,ziel);kreis=sichtkreis(teil,ziel,zone);
      fest=[154,218,156,214][nr];
      a=kameraB(ziel,fest*grad,r,hoeheA);
      const anfang={grad:norm(fest+127),z:hoeheA,spuren:new Map()};
      if(!versuche.has(nr))versuche.set(nr,anfang);
      spiel=versuche.get(nr);
      const fix=sichtfeld(teil,a,ziel,el('kameraA').getContext('2d'),pufferA);
      bild={fest:fix.sichtbar,farben:new Uint32Array(wolke.n)};
      schluessel=null;
      zeige('kreiswert','R '+zone+' m');
      zeige('markeA','A · '+fest+'° · '+hoeheA+' m');
    }
    const key=[nr,spiel.grad,spiel.z].join('/');
    if(key===schluessel)return bild;
    schluessel=key;
    b=kameraB(ziel,spiel.grad*grad,r,spiel.z);
    const neu=sichtfeld(teil,b,ziel,el('kameraB').getContext('2d'),pufferB);
    const zahl=vergleich(kreis,bild.fest,neu.sichtbar);
    for(const i of kreis.indizes){
      const j=teil.indizes[i],L=(teil.farbe[i]>>>8)&255;
      const ton=Math.min(255,77+L*1.16);
      bild.farben[j]=bild.fest[i]?
        (neu.sichtbar[i]?(ton|(ton<<8)|(ton<<16)):(ton|((ton*.54)<<8)|((ton*.25)<<16))):
        (neu.sichtbar[i]?((ton*.25)|((ton*.91)<<8)|(Math.min(255,ton+23)<<16)):(0x19120f+((L*.35|0)*0x010101)));
    }
    spiel.spuren.set(spiel.grad,zahl.nurB/zahl.gesamt);
    if(!spiel.best||spiel.best.wert<zahl.nurB)
      spiel.best={wert:zahl.nurB,z:spiel.z,grad:spiel.grad};
    el('bWinkel').value=spiel.grad;el('bHoehe').value=spiel.z;
    zeige('markeB','B · '+spiel.grad+'° · '+spiel.z+' m');
    zeige('bGrad',spiel.grad+'°');zeige('bMeter',spiel.z+' m');
    el('bWinkel').setAttribute('aria-valuetext',spiel.grad+'°');
    el('bHoehe').setAttribute('aria-valuetext',spiel.z+' m');
    for(const name of ['nurA','beide','nurB','offen']){
      zeige(name,fmt(zahl[name]));
      el(name+'Balken').style.width=100*zahl[name]/zahl.gesamt+'%';
    }
    zeige('gewinn','+'+fmt(zahl.nurB));
    zeige('bestwert','+'+fmt(spiel.best.wert));
    zeige('sichtSumme',fmt(zahl.gesamt-zahl.offen)+' / '+fmt(zahl.gesamt));
    return bild;
  }
  function setzen(g,z){
    if(!spiel)return;
    spiel.grad=norm(g);spiel.z=Math.min(82,Math.max(40,Math.round(z)));planen();
  }
  el('bHoehe').oninput=e=>setzen(spiel.grad,+e.target.value);
  el('bWinkel').oninput=e=>setzen(+e.target.value,spiel.z);
  el('deckung').onclick=()=>setzen(fest,hoeheA);
  el('gegenblick').onclick=()=>setzen(fest+180,hoeheA);
  el('bester').onclick=()=>setzen(spiel.best.grad,spiel.best.z);
  function ziehen(x,y,blick){
    if(!spiel||!blick)return;
    const c=blick.ort([ort[0],ort[1],spiel.z]);
    const ux=x-c[0],uy=(c[1]-y)/blick.s;
    if(Math.hypot(ux,uy)>5)setzen((Math.atan2(uy,ux)-Math.atan2(blick.v,blick.u))/grad,spiel.z);
  }
  function taste(x,y){if(spiel)setzen(spiel.grad-4*x,spiel.z-2*y)}
  function zeichne(ctx,blick,linie,kreisPunkt){
    if(!b||fall!==aktuelle)return;
    const {ort:p,k,s}=blick,orange='#ff965c',eis='#81efff';
    const ring=(winkel,abstand,z)=>p(kameraB(ort,winkel*grad,abstand,z));
    const ziel=p(ort),A=p(a),B=p(b);
    const mitte=p([ort[0],ort[1],spiel.z]);
    function ellipse(m,r,farbe,dash=[]){
      ctx.beginPath();ctx.ellipse(...m,r*k,r*k*s,0,0,2*Math.PI);
      ctx.strokeStyle=farbe;ctx.lineWidth=1;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
    }
    ellipse(ziel,zone,'#e1f3fcad',[3,4]);
    ellipse(mitte,r,'#a5e1eb80');
    for(let i=0;i<360;i+=3){
      const lang=i%30===0?3.5:i%15===0?2.3:1.2;
      linie([ring(i,r,spiel.z),ring(i,r+lang,spiel.z)],i%30?'#bce3ee65':'#daf7ffa6');
    }
    for(const [g,anteil] of spiel.spuren){
      linie([ring(g,r,spiel.z),ring(g,r+1+anteil*18,spiel.z)],eis,1.8);
    }
    for(const [punkt,w,f] of [[A,fest,orange],[B,spiel.grad,eis]]){
      const l=ring(w-90,zone*.86,ort[2]),q=ring(w+90,zone*.86,ort[2]);
      const fuellung=ctx.createLinearGradient(...punkt,...ziel);
      fuellung.addColorStop(0,f+'49');fuellung.addColorStop(1,f+'06');
      linie([l,punkt,q],f+'8f',1,[4,4]);ctx.fillStyle=fuellung;ctx.fill();
      linie([ring(w,r,0),punkt],f+'bd',1,[2,3]);linie([punkt,ziel],f+'cc',1.25);
      kreisPunkt(...ring(w,r,0),2.5,f);
    }
    kreisPunkt(...ziel,3.5,'#fff');
    const zusammen=Math.hypot(A[0]-B[0],A[1]-B[1])<35;
    function knopf([x,y],name,f){
      ctx.shadowColor=f;ctx.shadowBlur=14;kreisPunkt(x,y,15,'#0b141a');ctx.shadowBlur=0;
      ctx.strokeStyle=f;ctx.lineWidth=1.6;ctx.stroke();
      ctx.fillStyle=f;ctx.font='bold 13px Consolas, monospace';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(name,x,y+.5);
    }
    if(!zusammen)knopf(A,'A',orange);
    knopf(B,zusammen?'A+B':'B',eis);
    ctx.beginPath();ctx.arc(...B,21,0,Math.PI*2);ctx.strokeStyle=eis+'93';ctx.lineWidth=1;ctx.stroke();
  }
  return {lage,ziehen,taste,zeichne};
}

