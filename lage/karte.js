// Orthografische Projektion wie bei der Helmkamera, eigene Bildgröße und Maßstab.
// Ein größerer Tiefenwert liegt näher am Betrachter.
function stadtblick(w,h,fokus,winkel,neigung,k,dx,dy){
  const u=Math.cos(winkel),v=Math.sin(winkel),s=Math.sin(neigung),c=Math.cos(neigung);
  const x=w/2+dx-k*(fokus[0]*u-fokus[1]*v);
  const y=h*.53+dy+k*((fokus[0]*v+fokus[1]*u)*s+fokus[2]*c);
  function ort([a,b,z=0]){return [x+k*(a*u-b*v),y-k*((a*v+b*u)*s+z*c)]}
  return {x,y,u,v,s,c,k,ort};
}

function stadtpuffer(canvas,w,h){
  canvas.width=w;canvas.height=h;
  const ctx=canvas.getContext('2d',{alpha:false}),bild=ctx.createImageData(w,h);
  const pixel=new Uint32Array(bild.data.buffer),tiefe=new Float32Array(w*h),index=new Int32Array(w*h);
  function render({xyz,n,farbe},blick,ratio,sicht,bewegt){
    const {u,v,c,s}=blick,k=blick.k*ratio,x=blick.x*ratio,y=blick.y*ratio;
    pixel.fill(0xff14100c);tiefe.fill(-Infinity);index.fill(-1);
    const sprung=bewegt?4:1,gross=k>4||bewegt,klein=k<2.1&&!bewegt;
    for(let i=0;i<n;i+=sprung){
      const j=i*3, X=xyz[j],Y=xyz[j+1],Z=xyz[j+2];
      const a=(x+(X*u-Y*v)*k)|0;
      if(a<=1||a>=w-2)continue;
      const q=X*v+Y*u,b=(y-(q*s+Z*c)*k)|0;
      if(b<=1||b>=h-2)continue;
      const d=Z*s-q*c,l=b*w+a;
      if(tiefe[l]>d+.1)continue;
      let m=farbe[i];
      if(sicht){
        const f=sicht.sichtbar[i]/255,L=(m>>>8)&255;
        const g=8+L*.235;
        m=(g+L*.44*f)|((Math.min(255,g+4+L*.99*f+24*f))<<8)
          |(Math.min(255,g+7+L*1.14*f+28*f)<<16)|0xff000000;
      }
      if(d>tiefe[l]){pixel[l]=m;tiefe[l]=d;index[l]=i}
      if(d>tiefe[l+1]){pixel[l+1]=m;tiefe[l+1]=d;index[l+1]=i}
      if(d>tiefe[l+w]){pixel[l+w]=m;tiefe[l+w]=d;index[l+w]=i}
      if(!klein&&d>tiefe[l+w+1]){pixel[l+w+1]=m;tiefe[l+w+1]=d;index[l+w+1]=i}
      if(gross){
        if(d>tiefe[l-1]){pixel[l-1]=m;tiefe[l-1]=d;index[l-1]=i}
        if(d>tiefe[l-w]){pixel[l-w]=m;tiefe[l-w]=d;index[l-w]=i}
      }
    }
    ctx.putImageData(bild,0,0);
  }
  function treffer(x,y,xyz){
    let best=101,id=-1;
    for(let b=Math.max(0,y-10);b<=Math.min(h-1,y+10);b++){
      for(let a=Math.max(0,x-10);a<=Math.min(w-1,x+10);a++){
        const i=index[b*w+a],d=(a-x)**2+(b-y)**2;
        if(i>=0&&d<best){best=d;id=i}
      }
    }
    return id<0?null:Array.from(xyz.subarray(id*3,id*3+3));
  }
  // Auf demselben Tiefenbild ändern sich beim Versetzen einer Kamera nur
  // die Sichtklassen. Die Stadt muss dafür nicht neu projiziert werden.
  function toenen(farben,grund){
    for(let i=0;i<index.length;i++){
      const j=index[i];
      if(j<0)continue;
      const v=farben[j],g=(((grund[j]>>>8)&255)*.48)|0;
      pixel[i]=v?0xff000000|v:0xff100c09+g*0x010101;
    }
    ctx.putImageData(bild,0,0);
  }
  return {render,treffer,toenen};
}

function kommandokarte(){
  const map=el('map'),canvas=el('stadtbild'), overlay=el('lagefilm'), ctx=overlay.getContext('2d');
  const klein=()=>map.clientWidth<530;
  const cm=t('de-DE','en-GB');
  const fmt=(v,n=0)=>v.toLocaleString(cm,{maximumFractionDigits:n});
  const tau=Math.PI*2;
  const start=[.49,-.41,.4,-.54],breite=[323,239,274,282];
  // Repräsentative Standorte der drei Rollen im Planspiel. Keine Positionsdaten.
  const rollen=[
    [[-79,96,16],[-104,-37,2],[97,-61,2]],
    [[-112,141,16],[-210,53,2],[-115,60,2]],
    [[-140,-19,16],[-4,-78,0],[-122,-154,2]],
    [[86,172,12],[92,57,2],[196,61,2]]
  ];
  const texte=t([
    ['Zwei im Wagen?','Eine Person sichtbar','Eine Person im Wagen'],
    ['Dachwohnung?','Welches Haus?','Bewohnerin am Sammelplatz'],
    ['Zugang offen?','Wasser auf der Straße','Zufahrt ungeklärt'],
    ['Foto am Waldrand','Bildzeit fehlt','Foto von gestern']
  ],[
    ['Two in the car?','One person visible','One occupant'],
    ['Attic flat?','Which building?','Resident accounted for'],
    ['Access open?','Water on the road','Access unconfirmed'],
    ['Photo by the woods','Time unknown','Yesterday’s photo']
  ]);
  let wolke,puffer,ratio,blick,sicht,auge,phase,schluessel='',frame=0,aktiv=false;
  const sensorPuffer={};
  const spiel=sichtspiel(planen,fmt);
  let reise=null,spur,schwung=null;
  let grundbild;
  const ruhig=matchMedia('(prefers-reduced-motion: reduce)');
  let impuls,lichtFrame=0;
  let winkel,neigung,zoom,dx,dy,drag,modus='raum',messen=false,schieben=false,punkte=[],faden=[.5,.53];
  const ziel=()=>s.fall.punkt;
  const begrenze=(x,a,b)=>Math.max(a,Math.min(x,b));
  const pressed=(id,b)=>el(id).setAttribute('aria-pressed',String(b));
  const punkt=(b,[x,y])=>{b.style.left=x+'px';b.style.top=y+'px'};
  function neu(){
    reise=schwung=null;
    winkel=start[aktuelle];neigung=.65;zoom=1;dx=dy=0;
    faden=[.5,.53];punkte=[];drag=null;schieben=messen=false;
    modus='raum';el('flug').value=0;sicht=null;
    aktualisiere();
  }
  function planen(){
    if(!aktiv||frame)return;
    frame=requestAnimationFrame(()=>{frame=0;malen()});
  }
  function aktualisiere(){
    const test=modus==='sicht',plan=modus==='plan';
    const doppelt=modus==='spiel';
    pressed('modusSpiel',doppelt);
    el('blickspiel').hidden=el('plusB').hidden=!doppelt;
    pressed('modusRaum',modus==='raum');pressed('modusPlan',plan);pressed('modusSicht',test);
    pressed('messen',messen);pressed('schieben',schieben);
    el('sichtprobe').hidden=!test;el('messprobe').hidden=!messen;
    el('zoomIn').disabled=zoom>=3.5;el('zoomOut').disabled=zoom<=.7;
    map.dataset.modus=modus;
    map.classList.toggle('misst',messen);
    const status=s.schritt>=4?2:s.schritt===3?1:0;
    const alt=aktuelle===3&&status===2;
    el('spot').classList.toggle('past',alt);
    el('spot').classList.toggle('neu',!alt&&status===2);
    el('ortText').textContent=texte[aktuelle][status];
    el('ortIcon').innerHTML=icon(s.fall.symbol);
    el('spot').setAttribute('aria-label',s.fall.ort+' · '+texte[aktuelle][status]+t(' · Meldungen ansehen',' · View reports'));
    el('bildhilfe').textContent=schieben||plan?t('Ziehen zum Verschieben','Drag to pan'):doppelt?t('B am Ring bewegen','Move B around the ring'):t('Ziehen zum Drehen','Drag to rotate');
    zeige('stadtinfo',s.fall.ort+' · '+texte[aktuelle][status]+' · '+el('bildhilfe').textContent+
      t('. Pfeiltasten bewegen die Ansicht. Mit Umschalt verschieben, mit Pos1 zurücksetzen. Beim Messen Fadenkreuz mit Pfeiltasten verschieben und mit Eingabe setzen.',
      '. Arrow keys adjust the view. Shift to pan, Home to reset. When measuring, move the crosshair with the arrows and press Enter to set a point.'));
    if(doppelt)zeige('stadtinfo',t('Sichtspiel. Links und rechts ändern den Winkel von Kamera B. Oben und unten ändern ihre Höhe.','View challenge. Left and right change the angle of camera B. Up and down change its height.'));
    if(messen)massText();
    planen();
  }
  function massText(){
    const aus=el('strecke');
    if(punkte.length===2){
      const d=strecke3D(...punkte);
      aus.textContent='3D  '+fmt(d.laenge,1)+' m   ·   Δz  '+fmt(d.hoehe,1)+' m   ·   XY  '+fmt(d.plan,1)+' m';
    }else aus.textContent=punkte.length?t('Zweiten Modellpunkt wählen','Select a second model point'):t('Zwei Modellpunkte wählen','Pick two model points');
  }
  function setzen(x,y){
    if(!puffer)return;
    const p=puffer.treffer(Math.round(x*ratio),Math.round(y*ratio),wolke.xyz);
    if(!p){zeige('strecke',t('Hier fehlt ein Modellpunkt.','No model point here.'));return}
    if(punkte.length===2)punkte=[];
    punkte.push(p);massText();film();
  }
  function sensor(){
    if(modus!=='sicht')return;
    const k=Number(el('flug').value)/100;
    const key=aktuelle+'/'+k;
    if(sicht&&schluessel===key)return;
    const [x,y,z]=ziel(),radius=[79,64,68,70][aktuelle];
    const a=[Math.PI,Math.PI*1.5+.49,Math.PI,-2][aktuelle]+k*Math.PI*.85;
    const h=1.7+92*k;
    auge=[x+radius*Math.cos(a),y+radius*Math.sin(a),h];
    sicht=sichtfeld(wolke,auge,[x,y,z],el('sondenbild').getContext('2d'),sensorPuffer);schluessel=key;
    zeige('sichtzahl',t('Sichtbare Punkte','Visible points'));
    zeige('flughoehe',fmt(h,1)+' m');
    el('flug').setAttribute('aria-valuetext',fmt(h,1)+t(' Meter Höhe',' metres high'));
    zeige('sichtmeter',fmt(sicht.gesehen)+' / '+fmt(sicht.imBild));
    el('sichtanteil').style.width=(sicht.imBild?100*sicht.gesehen/sicht.imBild:0)+'%';
  }
  function malen(){
    const w=map.clientWidth,h=map.clientHeight;
    if(!w||!h)return;
    // Nach einer schnellen Wischbewegung läuft nur die Ansicht kurz aus.
    // Messpunkte und Modellkameras bleiben ortsfest.
    if(schwung){
      const u=Math.min(1,(performance.now()-schwung.start)/330);
      if(u>=1||ruhig.matches){winkel=schwung.ziel;schwung=null}
      else{
        const rest=(1-u)**3;
        winkel=schwung.ziel-schwung.bogen*rest;
        planen();
      }
    }
    if(!wolke)wolke=stadtmodell();
    // Breite Karten möglichst in nativer Auflösung zeichnen. Das Pixelbudget
    // begrenzt den Speicher für Farb-, Tiefen- und Trefferpuffer gemeinsam.
    ratio=Math.min(2,Math.max(1.33,devicePixelRatio),Math.max(1,1540/w),1100/h,Math.sqrt(2300000/(w*h)));
    const W=Math.round(w*ratio),H=Math.round(h*ratio);
    if(!puffer||canvas.width!==W||canvas.height!==H){
      puffer=stadtpuffer(canvas,W,H);overlay.width=W;overlay.height=H;
    }
    sensor();
    const doppelt=modus==='spiel';
    const farbbild=doppelt?spiel.lage(wolke,aktuelle,ziel()):null;
    const skala=doppelt?Math.min((w-92)/138,(h-125)/132):Math.min(w/(breite[aktuelle]*(klein()?.91:1)),h/158);
    const k=skala*zoom;
    dx=begrenze(dx,-w*.44,w*.44);dy=begrenze(dy,-h*.43,h*.37);
    const plan=modus==='plan';
    let dreh=plan?0:winkel,kipp=plan?Math.PI/2:neigung;
    if(reise){
      const u=Math.min(1,(performance.now()-reise.start)/480);
      if(u>=1||ruhig.matches)reise=null;
      else{
        const rest=1-u*u*(3-2*u);
        dreh+=Math.atan2(Math.sin(reise.w-dreh),Math.cos(reise.w-dreh))*rest;
        kipp+=(reise.n-kipp)*rest;planen();
      }
    }
    blick=stadtblick(w,h,ziel(),dreh,kipp,k,dx,dy+(doppelt?(48-ziel()[2])*k*Math.cos(kipp):0));
    el('nord').style.transform='rotate('+-Math.atan2(blick.v,blick.u*blick.s)+'rad)';
    const m=[1,2,5,10,20,50,100].filter(i=>k*i<(klein()?55:89)).pop()||1;
    el('massstab').style.width=k*m+'px';zeige('massstab',m+' m');
    const grob=!!reise||!!schwung||!!drag?.bewegt&&!doppelt;
    const key=[W,H,blick.x,blick.y,k,blick.u,blick.v,blick.s,modus==='sicht'?schluessel:modus,grob].join('/');
    if(key!==grundbild){
      puffer.render(wolke,blick,ratio,modus==='sicht'?sicht:null,grob);
      grundbild=key;
    }
    if(doppelt)puffer.toenen(farbbild.farben,wolke.farbe);
    film();
  }
  function film(){
    if(!blick)return;
    const {ort,k,s:sin}=blick,w=map.clientWidth,h=map.clientHeight;
    const [x,y,z]=ziel(),[X,Y]=ort(ziel());
    const test=modus==='sicht',alt=aktuelle===3&&s.schritt>=4;
    const orange='#ff955e',eis='#9feef6',farbe=alt?'#c3cad0':s.schritt>=4?eis:orange;
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
    function linie(liste,farbe,breite=1,strich=[]){
      ctx.beginPath();ctx.setLineDash(strich);
      for(const q of liste)ctx.lineTo(...q);
      ctx.lineWidth=breite;ctx.strokeStyle=farbe;ctx.stroke();ctx.setLineDash([]);
    }
    function kreis(a,b,r,ton){
      ctx.beginPath();ctx.arc(a,b,r,0,tau);ctx.fillStyle=ton;ctx.fill();
    }
    function schild(p,titel,ton){
      const [a,b]=p;
      ctx.font='600 11px Consolas, monospace';ctx.textAlign='center';
      const L=ctx.measureText(titel).width;
      ctx.fillStyle='#080e13e8';ctx.fillRect(a-L/2-5,b-12,L+10,18);
      ctx.fillStyle=ton;ctx.fillText(titel,a,b+1);
    }
    ctx.save();
    // Ein feines 25-m-Kreuzraster liegt auf der Nullebene.
    for(let i=-700;i<=700;i+=25)for(let j=-700;j<=700;j+=25){
      const [a,b]=ort([i,j,0]);
      if(a>0&&a<w&&b>0&&b<h){
        ctx.fillStyle='#c9e6f34d';ctx.fillRect(a-2,b,5,.75);ctx.fillRect(a,b-2,.75,5);
      }
    }
    const frei=!messen&&!test&&modus!=='spiel';
    if(modus==='spiel')spiel.zeichne(ctx,blick,linie,kreis);
    // Ein kurzer Impuls pro Eingang bzw. Angebot. Die Dauer ist rein visuell.
    const lauf=impuls&&!ruhig.matches?(performance.now()-impuls.start)/1450:1;
    el('spot').hidden=!frei;
    el('units').hidden=!frei;
    if(frei){
      // Die Verbindungen beschreiben Nachrichten, keine Anfahrtswege.
      const abstand=klein()?76:Math.min(122,Math.max(92,k*32));
      const oben=Y>abstand+65;
      const cy=Y+(oben?-abstand:abstand);
      const spot=el('spot'),halb=spot.offsetWidth/2;
      const cx=begrenze(X,halb+(cy<210?53:9),w-halb-9);
      punkt(spot,[cx,cy]);
      linie([[X,Y],[X,cy],[cx,cy]],farbe,1.1);
      const r=begrenze(k*[25,16,24,21][aktuelle],30,130);
      const punkteDerRollen=rollen[aktuelle].map(q=>ort(q));
      // Freie Positionen um jede Einheit suchen. Der Anker bleibt ortsfest.
      const belegt=[[cx,cy,halb+3,spot.offsetHeight/2+3],[X,Y,22,18],
        [25,95,25,100],[w/2,24,106,28],[w-20,24,20,28]];
      if(aktuelle===2)for(const y of [-88,-111])belegt.push([...ort([-134,y,1]),30,9]);
      if(aktuelle===0&&!klein()){
        const [u,v]=ort([-79,0,1.7]);belegt.push([u,v+20,36,9]);
      }
      function platz(u,v){
        const x=begrenze(u,23,w-23),y=begrenze(v,35,h-56);
        for(let d=0;d<Math.max(w,h);d+=18){
          for(let j=0;j<16;j++){
            const a=begrenze(x+d*Math.sin(j*tau/16),23,w-23);
            const b=begrenze(y+d*Math.cos(j*tau/16),35,h-56);
            if(!belegt.some(([x,y,rx,ry])=>Math.abs(a-x)<rx+19&&Math.abs(b-y)<ry+19)){
              belegt.push([a,b,20,20]);return [a,b];
            }
          }
        }
        return [x,y];
      }
      einheiten.forEach((b,i)=>{
        if(b.hidden)return;
        const [u,v]=punkteDerRollen[i],auswahl=s.hinweise&&i===s.rolle;
        const [px,py]=platz(u,v);
        const ton=auswahl?eis:'#e1eaef';
        punkt(b,[px,py]);
        b.classList.toggle('rand',px<88||px>w-88||klein()||Math.abs(py+32-cy)<34&&Math.abs(px-cx)<halb+82);
        const empfang=Lage.status(s,i);
        const hatAlt=hatAlteFassung(s,phase,i);
        const warnung=hatAlt&&empfang!=='angenommen';
        b.classList.toggle('veraltet',warnung);
        const status=empfang==='lokal'?'':zustaende[empfang];
        const text=[s.fall.rollen[i],status,warnung?t('Frühere Fassung angenommen','Earlier version accepted'):''].filter(Boolean).join(' · ');
        b.title=text;b.setAttribute('aria-label',text);
        b.querySelector('b').textContent=s.fall.rollen[i]+(warnung?' !':empfang==='angenommen'?' ✓':'');
        const biegung=Math.min(82,Math.hypot(u-X,v-Y)*.3);
        ctx.beginPath();ctx.moveTo(X,Y);ctx.quadraticCurveTo((X+u)*.5,(Y+v)*.5-biegung,u,v);
        ctx.setLineDash(empfang==='angenommen'?[]:[4,4]);
        ctx.strokeStyle=warnung?orange:ton+(auswahl?'db':'7a');ctx.lineWidth=auswahl?1.35:1;ctx.stroke();ctx.setLineDash([]);
        if(lauf<1&&impuls.rolle===i){
          const a=impuls.eingang?1-lauf:lauf;
          const xx=X+(u-X)*a,yy=Y+(v-Y)*a-2*a*(1-a)*biegung;
          ctx.shadowColor=ton;ctx.shadowBlur=12;kreis(xx,yy,3.3,ton);ctx.shadowBlur=0;
        }
        if(px!==u||py!==v){
          linie([[u,v],[px,py]],ton+'92',1,[1,4]);kreis(u,v,2,ton);
        }
      });
      // Maßstäbliche Hilfsringe, keine geschätzte Gefahrenzone.
      if(!alt){
        const halo=ctx.createRadialGradient(X,Y,0,X,Y,r*1.25);
        halo.addColorStop(0,farbe+'68');halo.addColorStop(1,farbe+'00');
        ctx.fillStyle=halo;ctx.fillRect(X-2*r,Y-2*r,4*r,4*r);
        for(const a of [.44,1,1.12]){
          ctx.beginPath();ctx.ellipse(X,Y,a*r,a*r*sin,0,0,tau);
          ctx.strokeStyle=farbe+(a===1?'fa':'99');ctx.lineWidth=a===1?1.3:1;
          ctx.setLineDash(a>1?[1,4]:[]);ctx.stroke();ctx.setLineDash([]);
        }
        for(let i=0;i<60;i++){
          const a=i/60*tau,u=Math.cos(a),v=Math.sin(a)*sin,m=i%5?2.5:7;
          linie([[X+u*r,Y+v*r],[X+u*(r+m),Y+v*(r+m)]],farbe+'ce',.9);
        }
        if(s.schritt===3){
          ctx.beginPath();ctx.ellipse(X,Y,r,r*sin,0,Math.PI*.2,Math.PI*1.2);
          ctx.strokeStyle=eis;ctx.lineWidth=3;ctx.stroke();
        }
      }
      ctx.shadowColor=farbe;ctx.shadowBlur=14;kreis(X,Y,5,farbe);ctx.shadowBlur=0;kreis(X,Y,2,'white');
      if(aktuelle===0&&s.schritt>0){
        const A=ort([-79,0,1.7]);
        linie([A,[X,Y]],orange,1.7);
        kreis(...A,3,orange);
        if(!klein())schild([A[0],A[1]+20],t('WESTUFER','WEST BANK'),orange);
      }
      if(aktuelle===1&&s.schritt>0){
        for(const [a,b,d,e,h] of [[-183,71,32,12,16],[-180,97,26,14,18]]){
          const q=[[a,b],[a+d,b],[a+d,b+e],[a,b+e],[a,b]];
          const ton=s.schritt>=4&&b===71?'#afbcc6':farbe;
          linie(q.map(v=>ort([...v,h])),ton,1.6);
          for(const pt of q.slice(1))linie([ort(pt),ort([...pt,h])],ton,.85,[3,3]);
          schild(ort([a+d,b+e,h+2]),'8',ton);
        }
      }
      if(aktuelle===2&&s.schritt>0){
        for(const [i,b] of [-88,-111].entries()){
          const a=ort([-134,b,1]),c=ort([-60,b,1]),ton=i&&s.schritt>=3?eis:orange;
          linie([a,c],ton,2,i&&s.schritt>=3?[]:[4,4]);
          schild(a,i?t('STRASSE','ROAD'):t('STEG','WALKWAY'),ton);
        }
      }
      if(alt)linie([[X-7,Y-7],[X+7,Y+7]],farbe,2);
      if(lauf<1&&!lichtFrame&&aktiv){
        lichtFrame=requestAnimationFrame(()=>{lichtFrame=0;film()});
      }
    }
    if(test){
      const A=ort(auge);
      const unten=ort([auge[0],auge[1],0]);
      linie([unten,A],eis+'a0',1,[2,3]);linie([A,[X,Y]],eis,1.2);
      const a=Math.atan2(auge[1]-y,auge[0]-x);
      const tiefe=Math.hypot(auge[0]-x,auge[1]-y,auge[2]-z);
      const rand=i=>ort([x-tiefe*i*Math.sin(a),y+tiefe*i*Math.cos(a),z]);
      linie([rand(-1),A,rand(1)],eis+'84',1,[3,4]);
      ctx.fillStyle='#8feaff1a';ctx.fill();
      kreis(...A,9,'#0e2429');kreis(...A,5,eis);kreis(X,Y,4,orange);
      const name=aktuelle===0&&Number(el('flug').value)===0?t('WESTUFER','WEST BANK'):t('KAMERA','CAMERA');
      schild([begrenze(A[0],42,w-42),begrenze(A[1]-18,58,h-62)],name,eis);
    }
    if(messen){
      if(punkte.length===2)linie(punkte.map(ort),orange,1.8);
      punkte.forEach((p,i)=>{
        const [a,b]=ort(p);
        kreis(a,b,5,orange);kreis(a,b,2,'#fff');schild([a,b-15],i?'B':'A',orange);
      });
      if(canvas.matches(':focus-visible')){
        const [a,b]=[faden[0]*w,faden[1]*h];
        linie([[a-10,b],[a+10,b]],'#fff',1.5);linie([[a,b-10],[a,b+10]],'#fff',1.5);
      }
    }
    ctx.restore();
  }
  function setZoom(f,x=0,y=0){
    schwung=null;
    const alt=zoom;zoom=begrenze(zoom*f,.7,3.5);
    dx=x+(dx-x)*zoom/alt;dy=y+(dy-y)*zoom/alt;
    aktualisiere();
  }
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||!el('app').classList.contains('expanded')&&document.activeElement!==canvas)return;
    e.preventDefault();
    const rect=canvas.getBoundingClientRect();
    setZoom(Math.exp(-begrenze(e.deltaY*(e.deltaMode?18:1),-120,120)*.002),
      e.clientX-rect.left-rect.width*.5,e.clientY-rect.top-rect.height*.53);
  },{passive:false});
  canvas.ondblclick=e=>{
    if(messen||modus==='spiel')return;
    const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left-rect.width*.5,y=e.clientY-rect.top-rect.height*.53;
    dx-=x;dy-=y;setZoom(1.45);
  };
  function bewege(ux,uy,pan){
    reise=schwung=null;
    if(pan||schieben||modus==='plan'){dx+=ux;dy+=uy}
    else{winkel-=ux*.008;neigung=begrenze(neigung+uy*.006,.19,1.48)}
    planen();
  }
  el('zoomIn').onclick=()=>setZoom(1.25);
  el('zoomOut').onclick=()=>setZoom(.8);
  el('resetView').onclick=neu;
  el('spot').onclick=()=>{el('history').open=true;el('history').querySelector('summary').focus()};
  for(const [id,art] of [['modusRaum','raum'],['modusPlan','plan'],['modusSicht','sicht'],['modusSpiel','spiel']]){
    el(id).onclick=()=>{
      schwung=null;
      if(art==='spiel'&&modus!=='spiel'){
        spur={winkel,neigung,dx,dy,zoom};
        winkel=start[aktuelle];neigung=.86;dx=dy=0;zoom=1;
      }else if(modus==='spiel'&&art!=='spiel')({winkel,neigung,dx,dy,zoom}=spur);
      reise=blick&&!ruhig.matches&&art!==modus?{start:performance.now(),w:Math.atan2(blick.v,blick.u),n:Math.asin(blick.s)}:null;
      modus=art;schieben=false;
      if(art==='sicht'||art==='spiel'){pause();messen=false}
      el('sichtprobe').parentNode.scrollTop=0;aktualisiere();
    };
  }
  el('flug').oninput=planen;
  el('zurLage').onclick=()=>{el('modusRaum').click();el('modusRaum').focus({preventScroll:true})};
  el('spielEnde').onclick=el('zurLage').onclick;
  el('messen').onclick=()=>{
    schwung=null;
    if(modus==='spiel')el('modusRaum').click();
    pause();messen=!messen;punkte=[];faden=[.5,.53];schieben=false;
    if(messen&&modus==='sicht')modus='raum';
    aktualisiere();
    if(messen)canvas.focus({preventScroll:true});
  };
  el('schieben').onclick=()=>{schwung=null;schieben=!schieben;aktualisiere()};
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Home')neu();
    else if(e.key==='+'||e.key==='=')setZoom(1.25);
    else if(e.key==='-')setZoom(.8);
    else if(messen&&e.key==='Enter')setzen(faden[0]*map.clientWidth,faden[1]*map.clientHeight);
    else if(e.key.startsWith('Arrow')){
      const x=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
      const y=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
      if(modus==='spiel'&&!e.shiftKey&&!schieben)spiel.taste(x,y);
      else if(messen&&!e.shiftKey){
        faden=[begrenze(faden[0]+x*8/map.clientWidth,0,1),begrenze(faden[1]+y*8/map.clientHeight,0,1)];film();
      }else bewege(x*18,y*18,e.shiftKey);
    }else return;
    e.preventDefault();
  });
  canvas.onfocus=canvas.onblur=()=>{if(messen)planen()};
  function versetzen(e){
    const rect=canvas.getBoundingClientRect();
    spiel.ziehen(e.clientX-rect.left,e.clientY-rect.top,blick);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.button||drag)return;
    schwung=null;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,zeit:e.timeStamp,bewegt:false,spiel:modus==='spiel'&&!schieben&&!e.shiftKey};canvas.setPointerCapture(e.pointerId);
    if(drag.spiel)versetzen(e);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(!drag.bewegt&&Math.hypot(x,y)<4)return;
    drag.tempo=x/Math.max(8,e.timeStamp-drag.zeit);
    drag.zeit=e.timeStamp;drag.bewegt=true;drag.x=e.clientX;drag.y=e.clientY;
    if(drag.spiel)versetzen(e);
    else bewege(x,y,e.shiftKey);
  });
  canvas.addEventListener('pointerup',e=>{
    if(drag?.id===e.pointerId&&drag.bewegt&&modus==='raum'&&!messen&&!schieben&&!e.shiftKey&&
       !ruhig.matches&&e.timeStamp-drag.zeit<65&&Math.abs(drag.tempo)>.22){
      const bogen=begrenze(-drag.tempo*.45,-.66,.66);
      schwung={start:performance.now(),bogen,ziel:winkel+bogen};planen();
    }
    if(drag?.id===e.pointerId&&!drag.bewegt&&messen){
      const rect=canvas.getBoundingClientRect();setzen(e.clientX-rect.left,e.clientY-rect.top);
    }
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;planen()});
  new ResizeObserver(planen).observe(map);
  new IntersectionObserver(e=>{aktiv=e.at(-1).isIntersecting;planen()},{rootMargin:'480px'}).observe(map);
  let letzteAktion;
  return {neu,zeige(bild){
    const aktion=s.aktionen.at(-1);
    impuls=null;
    if(aktion&&aktion!==letzteAktion&&aktion.art==='angeboten'&&aktion.schritt===s.schritt)
      impuls={rolle:aktion.rolle,start:performance.now()};
    else if(s.schritt===0||s.schritt===3||s.schritt===4){
      if(!phase||bild.letzte.id!==phase.letzte.id||bild.journal.length>phase.journal.length){
        impuls={rolle:[0,0,0,1,2][s.schritt],eingang:s.schritt>0,start:performance.now()};
      }
    }
    letzteAktion=aktion;
    if(phase?.journal.length!==bild.journal.length){
      if(modus==='spiel')el('modusRaum').click();
      if(modus==='sicht')modus='raum';
      el('sichtprobe').parentNode.scrollTop=0;
    }
    phase=bild;aktualisiere();
  }};
}

