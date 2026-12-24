// Nachrechenbare Probe zu P. Dieselbe entzerrte Kamerageometrie wie im Hof.
// Die drei Bildpunkte sind Eingaben. Die Sollhöhe kommt im Fit nicht vor.
const fensterProbe=(()=>{
  const f=600;
  function bildpunkte(fall){
    const {helm,drohne,lf}=aufnahmeorte(15);
    const daten=[[helm,350,-270],[drohne,-250,180],[lf,...mastKamera.bildP]];
    if(fall==='helm')return daten.slice(0,1);
    if(fall==='mast')daten[2][2]+=10;
    if(fall==='alle')for(const bild of daten)bild[2]+=10;
    return daten;
  }

  // Für jedes Paar muss |Δq − s·Δc| ≤ 2e auf beiden Achsen gelten.
  // Das ist hier auch hinreichend: Die Intervalle für den gemeinsamen
  // Achsenabschnitt haben dann einen nichtleeren Schnitt. Nur s > 0.
  function tiefenbereich(blicke,e=1){
    if(!Number.isFinite(e)||e<0)throw RangeError('e');
    if(blicke.length<2)return {status:'offen'};
    let unten=0,oben=Infinity;
    for(let i=0;i<blicke.length;i++){
      const [[x,y,z],u,v]=blicke[i];
      if(![x,y,z,u,v].every(Number.isFinite)||y!==blicke[0][0][1])throw RangeError('Kameramodell');
      for(let j=0;j<i;j++){
        const [[a,,b],h,k]=blicke[j];
        for(const [dc,dq] of [[x-a,h-u],[z-b,v-k]]){
          if(dc===0){
            if(Math.abs(dq)>2*e)return {status:'widerspruch'};
            continue;
          }
          const mitte=dq/dc,rand=2*e/Math.abs(dc);
          unten=Math.max(unten,mitte-rand);
          oben=Math.min(oben,mitte+rand);
        }
      }
    }
    // Geschlossene Intervalle können sich exakt in einem Punkt berühren.
    // 10.7 − 6.2 ist binär gerundet. Nur Rundungsabstände zusammenführen.
    if(unten>oben&&unten-oben<=16*Number.EPSILON*Math.max(unten,Math.abs(oben))){
      unten=oben=(unten+oben)/2;
    }
    if(oben<=0||unten>oben)return {status:'widerspruch'};
    if(unten<=0)return {status:'offen'};
    return {status:'passend',min:f/oben,max:f/unten};
  }

  // Kameraachsen rechts, unten, vorwärts. Radien in Metern beschreiben
  // die Form des Splats, keine Messunsicherheit. S = J diag(r²) Jᵀ.
  function projektion([x,y,z],[cx,cy,cz],radien=[.04,.02,.012]){
    const t=y-cy;
    if(!(t>0)||radien.length!==3||!radien.every(r=>Number.isFinite(r)&&r>0))return null;
    const u=f*(x-cx)/t,v=f*(cz-z)/t;
    const [rx,ry,rz]=radien;
    const a=(f*rx/t)**2+(u*rz/t)**2,b=u*v*(rz/t)**2,c=(f*ry/t)**2+(v*rz/t)**2;
    const det=a*c-b*b;
    if(!(det>0)||!Number.isFinite(det))return null;
    return {u,v,t,a,b,c,det};
  }
  function alpha({a,b,c,det},dx,dy){
    return .8*Math.exp(-.5*(c*dx*dx-2*b*dx*dy+a*dy*dy)/det);
  }
  // Ein Farbkanal, in Tiefenreihenfolge von vorn nach hinten.
  function mischen(schichten,grund){
    let rest=1,wert=0;
    for(const [deckung,farbe] of schichten){
      wert+=rest*deckung*farbe;
      rest*=1-deckung;
    }
    return wert+rest*grund;
  }

  function rechnen(fall){
    const daten=bildpunkte(fall),bereich=tiefenbereich(daten);
    const fit=tiefenFit(daten,f);
    if(!fit)return {daten,bereich,fit:null,bilder:[],rms:null};
    const bilder=daten.map(([kamera])=>projektion(fit.ort,kamera));
    const summe=bilder.reduce((s,p,i)=>s+(p.u-daten[i][1])**2+(p.v-daten[i][2])**2,0);
    const rms=Math.sqrt(summe/daten.length);
    // Ein unpassender Fit darf die Bildfehler erklären, aber keine
    // Ortsangabe liefern. Jeder einzelne Rückprojektionsfehler zählt.
    const passt=bereich.status==='passend'&&bilder.every((p,i)=>
      Math.max(Math.abs(p.u-daten[i][1]),Math.abs(p.v-daten[i][2]))<=1+1e-10);
    return {daten,bereich,fit:passt?fit:null,bilder,rms};
  }
  return {bildpunkte,tiefenbereich,projektion,alpha,mischen,rechnen};
})();

function zeigeFensterProbe(){
  const feld=el('mathematik'),tasten=[...feld.querySelectorAll('button[data-probe]')];
  const nullpunkte=fensterProbe.bildpunkte('ideal');
  const zahl=(x,n)=>x.toFixed(n).replace('.',t(',','.'));
  function lupe(canvas,i,resultat){
    const bild=resultat.daten[i],p=resultat.bilder[i];
    const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    const x0=w/2,y0=h/2-5*6,schritt=6; // Vergrößerung um Faktor sechs
    const [,u,v]=nullpunkte[i];
    c.clearRect(0,0,w,h);
    canvas.parentElement.querySelector('output').textContent=bild?bild[1]+' / '+bild[2]:'—';
    if(!bild)return;
    const pixel=c.createImageData(w,h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=p?fensterProbe.alpha(p,(x-x0)/schritt+u-p.u,(y-y0)/schritt+v-p.v):0;
      const j=4*(y*w+x);
      pixel.data[j]=fensterProbe.mischen([[a,177]],12);
      pixel.data[j+1]=fensterProbe.mischen([[a,232]],19);
      pixel.data[j+2]=fensterProbe.mischen([[a,255]],23);
      pixel.data[j+3]=255;
    }
    c.putImageData(pixel,0,0);
    c.strokeStyle='#ffae72';c.lineWidth=2;
    c.beginPath();
    for(const d of [-1,1]){
      c.moveTo(x0+d*10,y0);c.lineTo(x0+d*23,y0);
      c.moveTo(x0,y0+d*10);c.lineTo(x0,y0+d*23);
    }
    c.stroke();c.strokeStyle='#fff';c.beginPath();
    c.arc(x0+(bild[1]-u)*schritt,y0+(bild[2]-v)*schritt,7,0,2*Math.PI);c.stroke();
  }
  function wahl(fall){
    const r=fensterProbe.rechnen(fall);
    for(const b of tasten)b.setAttribute('aria-pressed',String(b.dataset.probe===fall));
    for(const info of feld.querySelectorAll('[data-befund]'))info.hidden=info.dataset.befund!==fall;
    feld.querySelectorAll('canvas').forEach((canvas,i)=>lupe(canvas,i,r));
    zeige('probeHoehe',r.fit?zahl(r.fit.ort[2],2)+' m':t('offen','unknown'));
    zeige('probeRms',r.rms===null?'—':zahl(r.rms,2)+' px');
    zeige('probeBand',r.bereich.status==='passend'?zahl(r.bereich.min,3)+' – '+zahl(r.bereich.max,3)+' m':
      r.bereich.status==='offen'?t('offen','unknown'):t('kein Schnitt','no overlap'));
  }
  for(const taste of tasten)taste.onclick=()=>wahl(taste.dataset.probe);
  // Erst beim Öffnen zeichnen. Der Direktlink kann das Element selbst öffnen.
  const nachweis=el('matheNachweis');
  function starten(){
    if(!nachweis.open||!el('probeBedienung').hidden)return;
    wahl('ideal');
    el('probeBedienung').hidden=false;
  }
  nachweis.addEventListener('toggle',starten);
  starten();
}
