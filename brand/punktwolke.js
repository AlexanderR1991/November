// Synthetische Vermessung in Metern. X entlang der Fassade, Y ins Gebäude,
// Z über dem Hof. Maße und Lücken gehören zum Modell, nicht zu den Fotos.
function modellwolke(){
  const xyz=new Float32Array(540000*3), farbe=new Uint32Array(540000);
  let n=0, saat=214;
  const r=()=>((saat=Math.imul(saat,1664525)+1013904223>>>0)/4294967296);
  const ton=v=>Math.max(3,Math.min(255,v|0));
  function punkt(x,y,z,v,w=0){
    const j=3*n;
    xyz[j]=x+(r()-.5)*.021;xyz[j+1]=y+(r()-.5)*.021;xyz[j+2]=z+(r()-.5)*.021;
    const g=v*(.56+.79*r());
    farbe[n++]=ton(.91*g+w)|(ton(g)<<8)|(ton(g*1.04+4-w)<<16)|0xff000000;
  }
  // Nicht regelmäßige Abtastung. Glaskanten, Fensterlaibungen, Gesimse
  // und Aufbauten werden unabhängig voneinander erfasst.
  function kasten(x,y,z,a,b,h,v=175,w=0,d=215){
    function seite(A,B,C,hell){
      for(let i=0;i<A*B*d;i++){
        const s=r()*A,t=r()*B;
        if(C===0)punkt(x+s,y+t,z+h,hell,w);
        if(C===1)punkt(x+s,y,z+t,hell,w);
        if(C===2)punkt(x+s,y+b,z+t,hell,w);
        if(C===3)punkt(x,y+s,z+t,hell,w);
        if(C===4)punkt(x+a,y+s,z+t,hell,w);
      }
    }
    seite(a,b,0,v*1.1);seite(a,h,1,v);seite(a,h,2,v*.8);
    seite(b,h,3,v*.58);seite(b,h,4,v*.83);
  }
  function draht(p,q,v=208,st=1,w=0){
    const anzahl=st*Math.hypot(...p.map((a,i)=>a-q[i]))*76;
    for(let i=0;i<anzahl;i++){
      const s=r();
      punkt(p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s,p[2]+(q[2]-p[2])*s,v,w);
    }
  }
  function wand(x,y,dx,dy,fenster,licht,seite){
    const breite=Math.hypot(dx,dy), nx=dy/breite, ny=-dx/breite;
    function pt(u,z,t=0){return [x+u*dx/breite+nx*t,y+u*dy/breite+ny*t,z]}
    const lin=(a,b,c,d,t,v,s=1)=>draht(pt(a,b,t),pt(c,d,t),v,s);
    for(let i=0;i<breite*10.35*303;i++){
      const u=r()*breite,z=r()*10.35,lage=Math.floor(z/3.3),hz=z-3.3*lage;
      const j=fenster.findIndex(a=>u>a&&u<a+1.62);
      const eingang=seite===0&&lage===0&&j===1;
      const glas=j>=0&&lage<3&&(eingang||hz>.5)&&hz<2.52;
      if(glas){
        if(seite===0&&lage===2&&j===1)continue;
        if(r()<.05||eingang)punkt(...pt(u,z,-.14),eingang?55:82);
        continue;
      }
      const rand=Math.min(u,breite-u);
      let v=licht*(.95+.08*Math.sin(u*4+z*.7)+.035*Math.sin(u*51));
      if(z<.38||hz>3.1||z>9.9)v*=.59;
      if(z>.38&&z<.46||hz<.09||rand<.23)v*=1.24;
      // Ruß oberhalb des rechten Fensters, nach links auslaufend.
      if(seite===0&&z>8.6){
        const t=z-8.6,abstand=u-(10.81-.48*t);
        v*=1-.67*Math.min(1,t)*Math.exp(-abstand*abstand/(1+t));
      }
      if(r()<.2&&Math.cos(6*u+z*.6)>.86)continue;
      punkt(...pt(u,z),v,6);
    }
    for(const z of [.06,.38,3.3,6.6,9.95,10.26,10.36]){
      lin(0,z,breite,z,.074,205,1.4);
      lin(0,z-.06,breite,z-.06,.1,licht*.83);
    }
    for(let j=0;j<fenster.length;j++)for(let etage=0;etage<3;etage++){
      const a=fenster[j],b=a+1.62,f=3.3*etage;
      const tür=seite===0&&etage===0&&j===1;
      const z=tür ? .14:f+.5,oben=f+2.52;
      const offen=seite===0&&etage===2&&j===1;
      const pfosten=[a,b,a+.085,b-.085];
      if(!offen)pfosten.push(a+.81);
      for(const u of pfosten){
        lin(u,z,u,oben,-.025,u===a+.81?123:204,1.5);
        lin(u,z,u,oben,-.085,91);
      }
      for(const h of (offen?[z,oben,oben+.07]:[z,oben-.46,oben,oben+.07]))lin(a,h,b,h,-.025,180,1.6);
      if(!tür)for(let k=0;k<6;k++)lin(a-.13,z-k*.022,b+.13,z-k*.022,.18,228);
      for(let i=0;i<95;i++)punkt(...pt(a+1.62*r(),z,.2*r()),191);
    }
    // Fallrohre und Befestigungen.
    for(const u of [.31,breite-.36]){
      lin(u,.1,u,10.18,.13,177,1.7);lin(u+.075,.1,u+.075,10.18,.13,103);
      for(let i=0;i<6;i++)lin(u-.07,.42+i*1.73,u+.14,.42+i*1.73,.17,207);
    }
  }
  // Drei Fensterachsen wie im Hofbild. P ist (0,0,7.1).
  wand(-6,0,13.4,0,[2,6,10],164,0);
  wand(7.4,0,0,8.6,[1.45,5.6],122,1);
  wand(7.4,8.6,-13.4,0,[1.8,5.8,9.8],140,2);
  wand(-6,8.6,0,-8.6,[1.45,5.6],97,3);
  for(let i=0;i<33000;i++){
    const x=r()*13.4-6,y=r()*8.6;
    punkt(x,y,10.04,(Math.floor(y*1.3)%2?118:107)*(x< -5.6||y<.38 ? .67:1),-2);
  }
  for(const x of [-6.07,7.24])kasten(x,-.06,10.01,.23,8.72,.39,192);
  for(const y of [-.08,8.43])kasten(-6.07,y,10.01,13.54,.23,.39,209);
  for(let y=.8;y<8.5;y+=.8)draht([-5.8,y,10.08],[7.2,y,10.08],148,.85);
  kasten(-4.3,4.6,10.04,3.6,2.4,1.8,156,9);
  kasten(-4.46,4.44,11.84,3.92,2.72,.15,217);
  kasten(-3.9,4.56,10.04,1.2,.06,1.6,63);
  for(const x of [1.25,3,4.75]){
    kasten(x,5.9,10.04,1.28,1.38,.83,202);
    for(let z=10.14;z<10.82;z+=.1)draht([x+.065,5.87,z],[x+1.21,5.87,z],62,1.9);
    for(let i=0;i<380;i++){
      const a=r()*6.283,l=.49*Math.sqrt(r());
      punkt(x+.64+l*Math.cos(a),6.58+l*Math.sin(a),10.90,l>.44?207:55);
    }
  }
  for(const x of [-4,3.65]){
    kasten(x,1.48,10.04,.78,.85,1.39,173,13);
    kasten(x-.1,1.38,11.43,.98,1.05,.14,214);
    for(const a of [.07,.47])kasten(x+a,1.75,11.57,.22,.21,.38,129);
  }
  kasten(-.56,-1.47,2.68,2.78,1.47,.16,192);
  for(let i=0;i<3;i++)kasten(-.42,-.45-i*.29,0,2.51,.45,.18-i*.052,160);
  // Rand der Befliegung. Hoffläche, abgesenkte Bordsteine, Parkstände, Bewuchs.
  for(let i=0;i<111000;i++){
    const x=r()*36-17,y=r()*32-17;
    if(x>-6&&x<7.4&&y>0&&y<8.6)continue;
    const rad=Math.hypot(x/18,y/17);
    if(rad>.98||r()>(1-rad)*1.6+.1*Math.sin(x*2+y*1.23))continue;
    const hof=y< -2.9, nah=x>-7.8&&x<8.8&&y>-2.86&&y<10.5;
    let v=nah?102:hof?64:74;
    if((x< -6||x>7.5)&&y> -10&&y<0)v*=.54;
    punkt(x,y,nah?0:-.11,v*(1+.1*Math.sin(x*y)),0);
  }
  kasten(-8.1,-3,-.13,17.2,.16,.13,153);
  for(const x of [-8.08,8.91])kasten(x,-2.91,-.14,.16,13.5,.14,166);
  for(let x=-13;x<14;x+=2.6)draht([x,-8.9,-.08],[x,-12.1,-.08],145,.6);
  for(let x of [-4.7,-2.64,4.2,6.3])kasten(x,-2.33,0,.115,.115,.85,188,11,490);
  for(const [x,y,h] of [[-10.44,6.8,7.3],[12.6,6.7,6.3],[9.85,9.2,5.8],[-11.3,-1.9,4.2]]){
    kasten(x,y,-.1,.19,.19,h*.8,97,9);
    for(let i=0;i<17;i++){
      const a=r()*Math.PI*2,l=.5+1.45*r(),z=h-r()*2.9;
      const xx=x+Math.sin(a)*l,yy=y+Math.cos(a)*l;
      draht([x,y,h*.44],[xx,yy,z],70,.28);
      for(let j=0;j<370;j++){
        const ang=6.28*r(),v=r()*2-1,w=Math.sqrt(1-v*v)*Math.sqrt(r());
        punkt(xx+Math.cos(ang)*w,yy+Math.sin(ang)*w,z+v*1.08,80+v*48+r()*32,9);
      }
    }
  }
  if(n>farbe.length)throw Error('Modell zu groß');
  return {xyz:xyz.subarray(0,3*n),farbe:farbe.subarray(0,n),n};
}

// Gedrehte orthografische Ansicht mit Tiefenpuffer. Der sichtbare Punkt je
// Pixel bleibt für die Messung adressierbar. Der Zoom ändert keine Maße.
function projektion3D(a,neigung,fokus,k){
  const u=Math.cos(a),v=Math.sin(a),s=Math.sin(neigung),c=Math.cos(neigung);
  const x=500-(fokus[0]*u-fokus[1]*v)*k;
  const y=300+((fokus[0]*v+fokus[1]*u)*s+fokus[2]*c)*k;
  function ort([px,py,pz]){return [x+(px*u-py*v)*k,y-((px*v+py*u)*s+pz*c)*k]}
  return {ort,x,y,u,v,s,c,k};
}
function strecke3D(a,b){
  const plan=Math.hypot(a[0]-b[0],a[1]-b[1]),hoehe=Math.abs(a[2]-b[2]);
  return {plan,hoehe,laenge:Math.hypot(plan,hoehe)};
}
function scanPuffer(wolke,w,h,farbe=wolke.farbe){
  const ebene=document.createElement('canvas');
  ebene.width=w;ebene.height=h;
  const ctx=ebene.getContext('2d',{alpha:false});
  const bild=ctx.createImageData(w,h), pixel=new Uint32Array(bild.data.buffer);
  const index=new Int32Array(w*h), tiefe=new Float32Array(w*h);
  const klein=w<1200;
  const {xyz,n}=wolke;
  function render({x,y,u,v,s,c,k},bewegt,modelle,isoliert=false){
    const sk=w/1000, z=k*sk, tx=x*sk, ty=(y-(klein?50:0))*sk;
    pixel.fill(0xff14100c);tiefe.fill(Infinity);index.fill(-1);
    // Während des Drehens nur eine gleichmäßig verteilte Teilmenge zeichnen.
    const sprung=bewegt?4:1;
    const gross=bewegt||z>47;
    // Sicht vom Betrachter aus, separat von der Aufnahme. Den Kern des
    // Hauses darf auch ein Strahl durch eine Lücke der Punktwolke nicht queren.
    const rx=1/(-v*c||1e-10),ry=1/(-u*c||1e-10),rz=1/(s||1e-10);
    const x0=rx>0?-5.78:7.18,x1=rx>0?7.18:-5.78;
    const y0=ry>0?.22:8.38,y1=ry>0?8.38:.22;
    for(let i=0;i<(isoliert?0:n);i+=sprung){
      const xx=xyz[3*i],yy=xyz[3*i+1],zz=xyz[3*i+2];
      if(zz<9.96){
        const ein=Math.max(0,(x0-xx)*rx,(y0-yy)*ry,(.08-zz)*rz);
        const aus=Math.min((x1-xx)*rx,(y1-yy)*ry,(9.96-zz)*rz);
        if(ein<aus)continue;
      }
      const q=xx*v+yy*u;
      const a=(tx+(xx*u-yy*v)*z)|0,b=(ty-(q*s+zz*c)*z)|0;
      if(a<=1||a>=w-2||b<=1||b>=h-2)continue;
      const d=q*c-zz*s, j=a+b*w;
      if(d>tiefe[j]+.04)continue;
      const m=farbe[i];
      if(d<tiefe[j]){tiefe[j]=d;pixel[j]=m;index[j]=i}
      if(d<tiefe[j+1]){tiefe[j+1]=d;pixel[j+1]=m;index[j+1]=i}
      if(d<tiefe[j+w]){tiefe[j+w]=d;pixel[j+w]=m;index[j+w]=i}
      if(!klein||gross){
        if(d<tiefe[j+w+1]){tiefe[j+w+1]=d;pixel[j+w+1]=m;index[j+w+1]=i}
        if(d<tiefe[j-1]){tiefe[j-1]=d;pixel[j-1]=m;index[j-1]=i}
      }
      if(gross){
        if(d<tiefe[j-w]){tiefe[j-w]=d;pixel[j-w]=m;index[j-w]=i}
        if(d<tiefe[j-w+1]){tiefe[j-w+1]=d;pixel[j-w+1]=m;index[j-w+1]=i}
      }
    }
    // Gleiche Projektion und gleicher Tiefentest wie für die Punktwolke.
    // Die Einsatzmittel selbst sind keine Messpunkte.
    if(modelle)modelle({pixel,tiefe,w,h,tx,ty,z,u,v,s,c});
    ctx.putImageData(bild,0,0);
  }
  function treffen(x,y){
    const sx=Math.round(x*w/1000),sy=Math.round(y*w/1000);
    let id=-1,best=145;
    for(let b=Math.max(0,sy-12);b<=Math.min(h-1,sy+12);b++)
      for(let a=Math.max(0,sx-12);a<=Math.min(w-1,sx+12);a++){
        const i=index[a+b*w],d=(a-sx)**2+(b-sy)**2;
        if(i>=0&&d<best){best=d;id=i}
      }
    return id<0?null:Array.from(xyz.subarray(id*3,id*3+3));
  }
  return {ebene,render,treffen};
}

// Alle drei entzerrten Kameras blicken parallel nach +Y. Beim LF liegt
// der Bildausschnitt links vom Hauptpunkt. Die Koordinaten von P für den
// Tiefenfit bleiben auf den Hauptpunkt bezogen.
const mastKamera={ort:[20,-12,6.2],mitteU:-600,bildP:[-1000,-45]};
function aufnahmeorte(b){
  return {helm:[-7,-12,1.7],drohne:[-7+.8*b,-12,1.7+.6*b],lf:mastKamera.ort};
}

// Für C=(X,Z) und q=(-u,v) gilt q=(f/Tiefe)·(C-P_XZ).
// Nach Abzug der Mittelwerte fällt P heraus. Die gemeinsame Steigung folgt
// aus allen Blicken nach kleinsten Quadraten, auch bei mehr als zwei Kameras.
function tiefenFit(blicke,f=600){
  const anzahl=blicke.length;
  if(anzahl<2||!(f>0))return null;
  let x=0,z=0,u=0,v=0;
  for(const [[cx,,cz],px,py] of blicke){
    x+=cx;z+=cz;u+=px;v+=py;
  }
  x/=anzahl;z/=anzahl;u/=anzahl;v/=anzahl;
  let quadrat=0,produkt=0;
  for(const [[cx,,cz],px,py] of blicke){
    quadrat+=(cx-x)**2+(cz-z)**2;
    produkt+=(cx-x)*(u-px)+(cz-z)*(py-v);
  }
  if(!(quadrat>0&&produkt>0))return null;
  // Der Faktor 2 liefert für ein Kamerapaar genau dessen Abstand.
  const basis=Math.sqrt(2*quadrat),versatz=basis*produkt/quadrat;
  const tiefe=f*basis/versatz;
  const ort=[x+u*tiefe/f,blicke[0][0][1]+tiefe,z-v*tiefe/f];
  const fehlerCm=versatz>1?100*tiefe/(versatz-1):null;
  return {tiefe,ort,basis,versatz,anzahl,fehlerCm};
}

function triangulation(b,mitHelm,mitDrohne,mitLF){
  const {helm,drohne,lf}=aufnahmeorte(b), blicke=[];
  // Synthetische Bildpunkte von P relativ zum Hauptpunkt, nicht aus den Fotos.
  if(mitHelm)blicke.push([helm,350,-270]);
  if(mitDrohne&&b>0)blicke.push([drohne,350-40*b,-270+30*b]);
  if(mitLF)blicke.push([lf,...mastKamera.bildP]);
  return tiefenFit(blicke);
}

// Sichtprüfung aus den Aufnahmeorten, unabhängig von der Mausansicht.
// Pro 4 × 4 Bildpixel speichert der Tiefenpuffer den vordersten Rücklauf.
// Die geschlossene Gebäudehülle verhindert Durchblicke zwischen Abtastpunkten.
function kamerasicht(wolke,cx,cz,mitteU=0){
  // Jedes entzerrte Bildfeld umfasst in der Ausgangslage alle drei Fenster.
  const {xyz,n}=wolke,w=328,h=198,f=150,u0=w/2-mitteU/4;
  const wand=cx< -6?-6:cx>7.4?7.4:null;
  const zbild=new Float32Array(w*h).fill(Infinity);
  const bildort=new Int32Array(n).fill(-1), sichtbar=new Uint8Array(n);
  for(let i=0;i<n;i++){
    const j=3*i,x=xyz[j],y=xyz[j+1],z=xyz[j+2],d=y+12;
    if(d<=.12)continue;
    const u=u0+f*(x-cx)/d,v=h/2+f*(cz-z)/d;
    if(u<0||u>=w||v<0||v>=h)continue;
    if(y>.23){
      // Schnitt mit der vorderen Gebäudekante einschließlich Attika.
      const t=12/d, sx=cx+(x-cx)*t, sz=cz+(z-cz)*t;
      if(sx>=-6.02&&sx<=7.42&&sz>=-.15&&sz<=10.40)continue;
      // Am Eck vorbei, dann durch die West- oder Ostwand? Die ersten
      // 20 cm zählen als Oberflächendetail der jeweiligen Seitenwand.
      if(wand!==null&&(cx<wand?x>wand+.2:x<wand-.2)){
        const r=(wand-cx)/(x-cx), sy=-12+r*d;
        if(sy>=0&&sy<=8.6&&cz+r*(z-cz)<=10.4)continue;
      }
    }
    const a=(u|0)+(v|0)*w;
    bildort[i]=a;
    if(d<zbild[a])zbild[a]=d;
  }
  for(let i=0;i<n;i++){
    const a=bildort[i];if(a<0)continue;
    const j=3*i,x=xyz[j],y=xyz[j+1],z=xyz[j+2];
    if(y+12>zbild[a]+.20)continue;
    // Senkrechte Fläche bei fast streifendem Blick nur schwach abbilden.
    const seite=y>.22&&y<8.6&&z>0&&z<=10.4&&(Math.abs(x+6)<.24||Math.abs(x-7.4)<.24);
    const winkel=seite?Math.min(1,Math.abs(x-cx)/(y+12)):1;
    // Zum äußeren Rand wirkt der Beitrag einer Kamera schwächer.
    const rand=Math.min(a%w+.5,w-a%w-.5,(a/w|0)+.5,h-(a/w|0)-.5);
    sichtbar[i]=Math.max(1,Math.floor(255*winkel*Math.min(1,rand/5)));
  }
  return sichtbar;
}

// Punkte behalten ihre Identität. Die Einzelansichten färben nur das
// synthetische Bestandsmodell. Ein Dreh am Modell erzeugt keine neue Messung.
function belichtung(wolke){
  const {n,farbe}=wolke,orte=aufnahmeorte(0);
  const sicht=([x,,z],mitteU)=>kamerasicht(wolke,x,z,mitteU);
  const helm=sicht(orte.helm),lf=sicht(orte.lf,mastKamera.mitteU);
  const rgb=new Uint32Array(n);
  let drohne,zuletzt;
  function mischen(b,mitHelm,mitDrohne,mitLF=false){
    const flug=mitDrohne&&b>0;
    if(flug&&zuletzt!==b){
      drohne=sicht(aufnahmeorte(b).drohne);
      zuletzt=b;
    }
    let gesehen=0,paar=0,drei=0;
    for(let i=0;i<n;i++){
      const h=mitHelm?helm[i]:0,d=flug?drohne[i]:0,m=mitLF?lf[i]:0;
      const l=(farbe[i]>>>8)&255;
      const anzahl=(h>0)+(d>0)+(m>0);
      if(anzahl)gesehen++;
      if(anzahl>=2)paar++;
      if(anzahl===3)drei++;
      // Dunkles Graphit für reine Planpunkte. Die Farbsättigung trägt
      // die Quelle, die lokale Struktur kommt aus der Originalwolke.
      const grund=9+l*.145,licht=l*Math.max(h,d,m)/255;
      let r=grund,g=grund+4,blau=grund+9;
      if(anzahl>=2){r+=1.04*licht;g+=1.07*licht;blau+=1.07*licht}
      else if(h){r+=.96*licht;g+=.64*licht;blau+=.38*licht}
      else if(d){r+=.53*licht;g+=.81*licht;blau+=.96*licht}
      else if(m){r+=.34*licht;g+=.94*licht;blau+=.66*licht}
      rgb[i]=Math.min(255,r)|(Math.min(255,g)<<8)|(Math.min(255,blau)<<16)|0xff000000;
    }
    return {gesehen,paar,drei};
  }
  return {rgb,mischen};
}
