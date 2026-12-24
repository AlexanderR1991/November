// Geschlossene Netze in Metern. Lokaler Nullpunkt ist jeweils die Linse.
function einsatzModelle(){
  const anthrazit=0x293744, gummi=0x101924, stahl=0x83969f, chrom=0xd6e5e9;
  const weiss=0xf5fbf7, glas=0x254556, rot=0xe24234, signal=0xe6ef77;
  const mint=0x74ffce, blau=0x45bbff, orange=0xff9948, hell=0xbbf2ff;
  let punkte,flaechen,ort;
  const plus=(a,b)=>a.map((x,i)=>x+b[i]);
  const mal=(a,k)=>a.map(x=>x*k);
  const einheit=a=>mal(a,1/Math.hypot(...a));
  const kreuz=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  function netz(kamera,winkel,bauen){
    punkte=[];flaechen=[];
    const c=Math.cos(winkel),s=Math.sin(winkel);
    ort=([x,y,z])=>punkte.push([c*(x-kamera[0])+s*(y-kamera[1]),c*(y-kamera[1])-s*(x-kamera[0]),z-kamera[2]])-1;
    bauen();
    return {punkte,flaechen};
  }
  function flaeche(ids,ton){
    const [a,b,c]=ids.map(i=>punkte[i]),diff=p=>p.map((x,i)=>x-a[i]);
    const [x,y,z]=einheit(kreuz(diff(b),diff(c)));
    // Kühles Oberlicht, harte Lichtkante auf der Hofseite.
    const l=[mint,blau,signal,orange,hell].includes(ton)?1:
      .58+.48*Math.max(0,-x*.45-y*.52+z*.73)+.25*Math.max(0,x*.77+y*.32+z*.55);
    const kanal=s=>Math.min(255,(ton>>s&255)*l);
    const rgb=ton===null?0:kanal(16)|kanal(8)<<8|kanal(0)<<16|0xff000000;
    for(let i=2;i<ids.length;i++)flaechen.push([ids[0],ids[i-1],ids[i],rgb]);
  }
  function mantel(unten,oben,ton){
    unten.forEach((a,i)=>{
      const j=(i+1)%unten.length;
      flaeche([a,unten[j],oben[j],oben[i]],ton);
    });
  }
  function rumpf(ebenen,ton){
    let vor;
    for(const [x,y,z,b,t] of ebenen){
      const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>ort([x+i*b/2,y+j*t/2,z]));
      if(vor)mantel(vor,ring,ton);
      else flaeche([...ring].reverse(),ton);
      vor=ring;
    }
    flaeche(vor,ton);
  }
  const box=(x,y,z,b,t,h,ton)=>rumpf([[x,y,z-h/2,b,t],[x,y,z+h/2,b,t]],ton);
  function rohr(a,b,r,ton,n=10,r2=r){
    const achse=einheit(b.map((x,i)=>x-a[i]));
    const u=einheit(kreuz(achse,Math.abs(achse[2])>.94?[0,1,0]:[0,0,1])),v=kreuz(achse,u);
    const ring=(p,r)=>Array.from({length:n},(_,i)=>{
      const q=2*Math.PI*i/n;
      return ort(plus(p,plus(mal(u,r*Math.cos(q)),mal(v,r*Math.sin(q)))));
    });
    const lo=ring(a,r),hi=ring(b,r2);
    mantel(lo,hi,ton);flaeche(lo.reverse(),ton);flaeche(hi,ton);
  }
  const senkrecht=(x,y,z,h,r,ton,n=12,r2=r)=>rohr([x,y,z],[x,y,z+h],r,ton,n,r2);
  const seiten=[-1,1];
  function objektiv(linse,richtung,r,ton){
    const punkt=d=>plus(linse,mal(einheit(richtung),d*r));
    rohr(punkt(-2.6),punkt(-.32),r*1.12,anthrazit,14);
    rohr(punkt(-.32),punkt(-.17),r,ton,14);
    rohr(punkt(-.17),punkt(-.025),r*.85,gummi,14);
    rohr(punkt(-.025),linse,r*.63,ton,14);
  }
  // Leicht eingelenkt. Die Optik bleibt unabhängig vom Fahrzeug auf P gerichtet.
  const lenkung=8*Math.PI/180;
  const lf=netz([0,0,6.2],lenkung,()=>{
    // Fahrgestell und Mannschaftskabine, Front lokal Richtung −Y.
    box(0,.15,.68,2.1,7.37,.46,anthrazit);
    box(0,-2.02,1.35,2.38,2.87,1.43,rot);
    box(0,-2.02,1.78,2.40,2.89,.16,weiss);
    rumpf([[0,-2.02,2,2.34,2.86],[0,-1.89,2.86,2.29,2.60]],glas);
    box(0,-1.89,2.92,2.41,2.73,.14,weiss);
    box(0,-1.65,3.02,1.34,.9,.09,stahl);
    box(0,-3.50,.77,2.5,.23,.39,chrom);
    box(0,-3.49,1.31,1.49,.12,.87,gummi);
    for(let i=0;i<5;i++)box(0,-3.564,1.03+.15*i,1.41,.03,.044,stahl);
    box(0,-3.63,.8,.57,.03,.13,weiss);
    box(0,-3.54,1.92,2.24,.06,.12,rot);
    rohr([0,-3.47,2],[0,-3.20,2.88],.028,anthrazit);
    // Aufbau, Rolltore, Gerätefächer und Dachgalerie.
    box(0,1.81,1.93,2.46,4.59,2.19,rot);
    box(0,1.81,3.09,2.50,4.62,.15,chrom);
    box(0,4.12,1.99,2.14,.055,1.75,stahl);
    box(0,4.22,.81,2.46,.26,.18,chrom);
    for(const s of seiten){
      box(s*.94,-3.53,1.13,.37,.11,.25,weiss);
      box(s*.97,-3.54,1.40,.33,.06,.10,orange);
      box(s*.88,-2.91,3.075,.52,.43,.18,blau);
      box(s*1.18,-1.83,2.43,.08,.14,.86,rot);
      box(s*1.18,-.71,2.43,.1,.2,.9,rot);
      rohr([s*1.15,-3.43,2.05],[s*1.13,-3.16,2.86],.065,rot);
      box(s*1.23,-2.03,1.40,.055,2.64,.09,signal);
      box(s*1.34,-3.13,2.32,.2,.19,.51,anthrazit);
      box(s*1.28,-3.14,2.63,.32,.08,.064,stahl);
      for(const y of [-2.04,-.96])box(s*1.208,y,1.9,.046,.23,.07,gummi);
      for(let j=0;j<3;j++){
        const y=.32+1.49*j;
        box(s*1.245,y,2.09,.056,1.34,1.53,stahl);
        for(let i=0;i<12;i++)box(s*1.281,y,1.43+.12*i,.022,1.32,.028,chrom);
        box(s*1.30,y,1.49,.046,.69,.067,anthrazit);
      }
      box(s*1.25,1.8,1.21,.04,4.55,.10,signal);
      box(s*1.2,1.8,3.19,.07,4.58,.11,stahl);
      box(s*1.17,4.15,1.35,.13,.06,.54,orange);
      box(s*1.1,3.92,3.24,.19,.3,.16,blau);
      for(const y of [-2.38,2.46]){
        box(s*1.22,y,1.18,.21,1.42,.18,anthrazit);
        const rad=(a,b,r,ton)=>rohr([s*a,y,.56],[s*b,y,.56],r,ton,24);
        rad(.84,1.29,.57,gummi);rad(1.29,1.31,.40,anthrazit);
        rad(1.31,1.34,.31,chrom);rad(1.34,1.37,.17,stahl);
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4;
          box(s*1.354,y+.237*Math.sin(a),.56+.237*Math.cos(a),.028,.06,.06,anthrazit);
        }
      }
    }
    for(const x of [.28,.93])box(x,1.81,3.32,.074,4.45,.16,stahl);
    for(let j=0;j<14;j++)box(.605,-.25+j*.31,3.33,.63,.055,.07,chrom);
    for(const y of [1.01,2.73])box(-.63,y,3.33,.81,1.43,.32,stahl);
    // Teleskopmast und drehbarer Kamerakopf.
    box(.16,-.21,3.28,.49,.5,.28,anthrazit);
    for(let j=0;j<3;j++){
      senkrecht(.16,-.21,3.38+j*.87,.91,.111-j*.023,chrom);
      senkrecht(.16,-.21,4.19+j*.87,.08,.14-j*.02,anthrazit);
    }
    box(.16,-.21,6.16,.46,.39,.39,stahl);
    box(.16,-.21,6.37,.49,.41,.068,mint);
    const [x,y,z]=mastKamera.ort,c=Math.cos(lenkung),s=Math.sin(lenkung);
    objektiv([0,0,6.2],[-x*c+y*s,-x*s-y*c,7.1-z],.145,mint);
  });
  const helm=netz([-.185,.167,1.70],Math.atan2(7,12),()=>{
    // Stiefel, Schutzanzug mit Reflexstreifen, Handschuhe und Pressluftatmer.
    for(const s of seiten){
      const x=s*.175,y=s*.081;
      box(x,y+.045,.082,.211,.375,.164,gummi);
      rohr([x,y,.12],[s*.14,y,.57],.108,anthrazit,9,.139);
      for(const z of [.26,.33])senkrecht(x*.92,y,z,.044,.127,z===.26?signal:chrom);
      rohr([s*.14,y,.53],[s*.114,0,.92],.14,anthrazit,9,.128);
      rohr([s*.27,.0,1.34],[s*.356,.04,1.03],.115,anthrazit,9,.096);
      rohr([s*.356,.04,1.03],[s*.30,.22,.93],.1,anthrazit);
      rohr([s*.349,.069,1.016],[s*.33,.117,.989],.104,signal);
      rohr([s*.30,.19,.95],[s*.293,.278,.88],.085,gummi);
    }
    rumpf([[0,0,.76,.55,.39],[0,0,1.02,.46,.34],[0,0,1.38,.54,.35],[0,0,1.455,.32,.27]],anthrazit);
    for(const z of [.84,1.214])box(0,0,z,.54,.392,.052,signal);
    box(0,0,1.004,.51,.404,.08,gummi);
    for(const s of seiten){
      box(s*.173,.188,1.233,.065,.044,.387,gummi);
      box(s*.171,.216,1.32,.054,.018,.14,orange);
    }
    box(0,-.213,1.16,.38,.115,.48,gummi);
    senkrecht(0,-.296,.90,.46,.113,stahl);
    senkrecht(0,-.296,1.36,.083,.113,chrom,10,.072);
    for(const z of [.97,1.25])senkrecht(0,-.296,z,.067,.123,gummi);
    senkrecht(0,-.296,1.107,.11,.115,orange);
    // Atemschutzmaske, Visier und gebördelter Helmrand.
    senkrecht(0,0,1.41,.28,.155,gummi);
    box(0,.121,1.59,.247,.131,.178,glas);
    rohr([0,.148,1.52],[0,.247,1.50],.066,stahl);
    rohr([0,.23,1.5],[.178,.234,1.32],.026,gummi);
    senkrecht(0,0,1.67,.047,.224,weiss,16,.20);
    senkrecht(0,0,1.717,.045,.197,orange,16,.192);
    senkrecht(0,0,1.762,.085,.19,weiss,16,.128);
    senkrecht(0,0,1.847,.036,.128,weiss,16,.056);
    box(-.185,.033,1.67,.108,.174,.098,stahl);
    objektiv([-.185,.167,1.70],[0,1,.389],.055,orange);
  });
  const drohne=netz([0,.215,0],0,()=>{
    // Gimbal unter der Zelle, vier Motoren, getrennte Zweiblattrotoren.
    rumpf([[0,0,.17,.43,.54],[0,0,.33,.69,.75],[0,0,.47,.52,.66]],stahl);
    box(0,0,.489,.42,.49,.062,chrom);
    box(0,-.36,.344,.32,.06,.088,hell);
    senkrecht(0,0,.52,.073,.105,anthrazit);
    senkrecht(0,0,0,.23,.096,anthrazit);
    box(0,0,.01,.26,.218,.2,stahl);
    for(const s of seiten){
      rohr([s*.52,-.37,-.16],[s*.52,.37,-.16],.038,stahl);
      for(const t of seiten){
        rohr([s*.21,t*.21,.245],[s*.52,t*.25,-.16],.037,chrom);
        const x=s*.77,y=t*.74;
        rohr([s*.18,t*.2,.326],[x,y,.4],.075,stahl,8,.054);
        senkrecht(x,y,.331,.24,.122,anthrazit);
        senkrecht(x,y,.45,.065,.124,hell);
        senkrecht(x,y,.567,.098,.056,chrom);
        const a=s*1.1+t*.44;
        for(const j of seiten){
          const dx=j*Math.cos(a),dy=j*Math.sin(a);
          rohr([x,y,.60],[x+dx*.53,y+dy*.53,.605],.061,chrom,5,.021);
        }
      }
    }
  });
  // Das Objektiv dreht um seinen optischen Mittelpunkt. Die Zelle bleibt
  // waagerecht, auch wenn der Blickwinkel der Drohne wechselt.
  const gimbal=netz([0,0,0],0,()=>objektiv([0,0,0],[0,1,0],.103,hell));
  const kern=netz([0,0,0],0,()=>box(.7,4.3,5.02,12.96,8.16,9.88,null));
  return {helm,drohne,lf,kern,gimbal};
}

// In der Nahansicht müssen Mast und Rotoren auch bei senkrechter
// Draufsicht ins Bild passen. Den Platz für die Kopfzeile freihalten.
function detailMassstab(netz,fokus,winkel,neigung){
  const u=Math.cos(winkel),v=Math.sin(winkel),s=Math.sin(neigung),c=Math.cos(neigung);
  let k=Infinity;
  for(const [x,y,z] of netz.punkte){
    const dx=x-fokus[0],dy=y-fokus[1],dz=z-fokus[2];
    const oben=(dx*v+dy*u)*s+dz*c;
    k=Math.min(k,464/Math.abs(dx*u-dy*v),(oben>0?237:275)/Math.abs(oben));
  }
  return k;
}

// Orthografische Projektion, baryzentrischer Tiefentest je Bildpunkt.
// Der unsichtbare Gebäudekern sperrt den Blick durch die Rückwand.
function zeichneModelle({pixel,tiefe,w,h,tx,ty,z,u,v,s,c},netze,orte,detail=null){
  function zeichne({punkte,flaechen},[dx,dy,dz]){
    const p=punkte.map(([x,y,a])=>{
      x+=dx;y+=dy;a+=dz;
      const q=x*v+y*u;
      return [tx+(x*u-y*v)*z,ty-(q*s+a*c)*z,q*c-a*s];
    });
    for(const [i,j,k,rgb] of flaechen){
      const [x,y,d]=p[i],[bx,by,bd]=p[j],[cx,cy,cd]=p[k];
      const links=Math.max(0,Math.ceil(Math.min(x,bx,cx))),rechts=Math.min(w-1,Math.floor(Math.max(x,bx,cx)));
      const oben=Math.max(0,Math.ceil(Math.min(y,by,cy))),unten=Math.min(h-1,Math.floor(Math.max(y,by,cy)));
      if(links>rechts||oben>unten)continue;
      const a=bx-x,b=by-y,e=cx-x,f=cy-y,det=a*f-b*e;
      if(Math.abs(det)<1e-7)continue;
      const du=f/det,dv=-b/det;
      for(let r=oben;r<=unten;r++){
        let m=((links-x)*f-(r-y)*e)/det,n=((r-y)*a-(links-x)*b)/det;
        for(let l=links;l<=rechts;l++,m+=du,n+=dv){
          if(m< -1e-7||n< -1e-7||m+n>1.0000001)continue;
          const id=l+r*w,t=d+(bd-d)*m+(cd-d)*n;
          if(t<tiefe[id]){tiefe[id]=t;if(rgb)pixel[id]=rgb}
        }
      }
    }
  }
  if(!detail&&u<0)zeichne(netze.kern,[0,0,0]);
  for(const [id,ort] of Object.entries(orte)){
    const position=detail?[0,0,0]:ort;
    zeichne(netze[id],position);
    if(id==='drohne'){
      const [x,y,z]=ort,alpha=Math.atan2(-x,-y),beta=Math.atan2(7.1-z,Math.hypot(x,y));
      const ca=Math.cos(alpha),sa=Math.sin(alpha),cb=Math.cos(beta),sb=Math.sin(beta);
      const punkte=netze.gimbal.punkte.map(([a,b,h])=>{
        const q=b*cb-h*sb;
        return [a*ca+q*sa,q*ca-a*sa,b*sb+h*cb];
      });
      zeichne({punkte,flaechen:netze.gimbal.flaechen},position);
    }
  }
}
