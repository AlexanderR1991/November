// Ideale waagerechte Kamera. Der Winkel läuft von +Y (Flur) nach +X (Zimmer).
// Unabhängige Planskizze mit fiktiven Maßen, ohne Registrierung am Foto.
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
