// Eine erfundene Flusslandschaft. Nur die zwölf Haussymbole zählen Stimmen.
// Der Funkimpuls ist eine Zeitmarke und enthält keine Abstimmungsdaten.
function fluss(canvas, ms, stimmen, fallIndex=0) {
  const {sin, cos, PI, exp, abs, min, max} = Math;
  const {width, height} = canvas;
  if (!width || !height) return;
  const c = canvas.getContext('2d');
  const h = 280, w = width * h / height, zoom = height / h;
  const t = max(0, min(ms / 800, 1));
  const orange = '#ff6738';
  const mitte = y => w/2 + 37*sin(y*.024 + .65) + 10*sin(y*.052 - 1.8) + 2*sin(y*.14);
  const breite = y => 24 + 4*sin(y*.044) + 3*cos(y*.074) + 1.2*sin(y*.17);
  let seed = 63;
  function zufall() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  // Das Gelände wird nur bei einer Größenänderung neu berechnet.
  const karten = fluss.karten ??= new WeakMap();
  let karte = karten.get(canvas);
  if (!karte || karte.width !== width || karte.height !== height) {
    karte = document.createElement('canvas');
    karte.width = width;
    karte.height = height;
    karten.set(canvas, karte);
    const g = karte.getContext('2d', {alpha:false});
    g.scale(zoom, zoom);

    // Höhenlinien aus einem verzerrten Höhenfeld. Der Fluss liegt auf Höhe null.
    function niveau(x, y) {
      const d = abs(x - mitte(y)) - breite(y);
      let u = x - w/2, v = y;
      for (let k=24; k>1.3; k*=.45) {
        u += .56*k*sin((v+u*.36)/k);
        v += .47*k*cos((u-v*.27)/k);
      }
      const berge = 37*sin(u*.026) - 25*sin(v*.036) + 20*sin((u+v)*.041)
         + 12*cos((u-1.6*v)*.072) + 4*sin(u*.234)*cos(v*.137);
      const sand = 1.7*sin(u*.32) + .9*cos(v*.87) + .65*cos(u*.97 + v*.59);
      return d + min(1,max(0,d/120))*berge + sand;
    }
    // Bilineare Abtastung und die lokale Steigung halten die Strichbreite
    // im steilen und im flachen Gelände annähernd konstant.
    const raster = max(1.95,w/510), nx = Math.ceil(w/raster)+1;
    const feld = new Float32Array(nx*(Math.ceil(h/raster)+1));
    for(let i=0;i<feld.length;i++) feld[i]=niveau(i%nx*raster, Math.floor(i/nx)*raster);
    const bild = g.createImageData(width,height), pixel = bild.data;
    const schritt = 1/(raster*zoom);
    let stelle=0;
    for(let y=0;y<height;y++) {
      const row=y*schritt, j=Math.floor(row), fy=row-j;
      for(let x=0;x<width;x++) {
        const col=x*schritt, i=Math.floor(col), fx=col-i, m=j*nx+i;
        const a=feld[m], b=feld[m+1], d=feld[m+nx], e=feld[m+nx+1];
        const dx=b-a + fy*(e-d-b+a), dy=d-a + fx*(e-b-d+a);
        const z=a+fy*(d-a)+fx*dx;
        const l=max(0,Math.round(z/8));
        const abstand=abs(z-l*8)*raster/Math.sqrt(dx*dx+dy*dy+.01);
        const dicke=l===0 ? .68 : l%5===0 ? .40 : .29;
        const kontrast=l===0?175:l%5===0?112:70;
        const hell=kontrast*min(1,2*dicke*zoom,max(0,.5+(dicke-abstand)*zoom)) + zufall()*7;
        pixel[stelle++]=8+hell;
        pixel[stelle++]=13+1.12*hell;
        pixel[stelle++]=16+1.15*hell;
        pixel[stelle++]=255;
      }
    }
    g.putImageData(bild,0,0);
    g.beginPath();
    for(let y=-1; y<h+2; y++) g.lineTo(mitte(y)-breite(y)+1,y);
    for(let y=h+1; y>=-1; y--) g.lineTo(mitte(y)+breite(y)-1,y);
    g.fillStyle='#243338';
    g.fill();
    for(let i=-22;i<=22;i++) {
      g.strokeStyle=i%5===0?'#abccce66':'#76989c50';
      g.lineWidth=.5;
      g.beginPath();
      for(let y=-1;y<h+2;y++) {
        const r=i/23;
        g.lineTo(mitte(y)+r*breite(y)+(1-r*r)*(4*sin(.09*y+i*.27)+2*cos(.12*y)),y);
      }
      g.stroke();
    }
    const rand = g.createLinearGradient(0,0,w,0);
    for (const [p,f] of [[0,'#05080aa8'],[.35,'#05080a05'],[.65,'#05080a05'],[1,'#05080aa8']]) rand.addColorStop(p,f);
    g.fillStyle=rand;
    g.fillRect(0,0,w,h);
    g.beginPath();
    for (let x=w/2%70; x<w; x+=70){g.moveTo(x,0);g.lineTo(x,h)}
    for (let y=0;y<h;y+=70){g.moveTo(0,y);g.lineTo(w,y)}
    g.lineWidth=.6;
    g.strokeStyle='#c7d7e029';
    g.stroke();
  }
  c.save();
  c.setTransform(1,0,0,1,0,0);
  c.drawImage(karte,0,0);
  c.scale(zoom,zoom);
  seed=82;
  for(let i=0;i<420;i++){
    const r=zufall()*1.92-.96;
    const y=(h*zufall()+t*(22+38*(1-abs(r))))%h, a=zufall()*8;
    c.lineWidth=.45+zufall()*.65;
    c.strokeStyle=i%4===0?'#e1fcffbd':'#efffff40';
    c.beginPath();
    for (let z=y; z<y+a;z++) c.lineTo(mitte(z)+breite(z)*r,z);
    c.stroke();
  }

  // Der Impuls verschwindet in der Mitte. Die Antworten ändern sich dabei nicht.
  const x0=w/2, dist=min(116,w*.185), phase=fallIndex*1.6;
  const y0=136;
  const energie=1-t*.84;
  c.save();
  c.translate(x0,y0);
  c.strokeStyle=orange;
  for(let i=0;i<5;i++){
    const r=dist*((t*1.34+.23*i)%1);
    c.lineWidth=1.1;
    c.globalAlpha=energie*(1-r/dist)*.88;
    c.beginPath();
    c.arc(-dist,0,r,-.83,.83);
    c.stroke();
  }
  c.globalAlpha=.9;
  for(let seite of [-1,1]){
    c.beginPath();
    c.setLineDash([2.5,4]);
    c.lineWidth=1.1;
    c.globalAlpha=seite<0 ? .95 : .65;
    c.moveTo(seite*dist,0);
    c.lineTo(seite*(6+42*t),0);
    c.stroke();
    c.setLineDash([]);
    c.lineWidth=1.5;
    c.beginPath();
    c.arc(seite*dist,0,3.8,0,PI*2);
    c.fillStyle='#101417';
    c.fill();
    c.stroke();
  }
  c.fillStyle=orange;
  c.globalAlpha=1;
  const pos=-dist+dist*min(1,2*t), dispersion=max(0,t-.4)/.6;
  c.beginPath();
  for(let i=-26; i<=26; i+=.5) {
    c.lineTo(pos+i,exp(-i*i/150)*(23*sin(i*1.2+phase-t*27)+9*sin(i*1.8)));
  }
  c.globalAlpha=max(0,1-2*dispersion);
  c.lineWidth=1.2;
  c.stroke();
  for(let i=0;i<210;i++){
    const x=(zufall()-.5)*(45+dist*dispersion);
    const envelope=exp(-x*x/150);
    const y=(.42+zufall()*.58)*envelope*(23*sin(x*1.2+phase-t*27)+9*sin(x*1.8));
    c.globalAlpha=energie;
    c.fillRect(pos+x,y+dispersion*(zufall()-.5)*68,1.55,1.5);
  }
  c.restore();

  // Sieben Haushalte im Westen, fünf im Osten. Ein hohles Haus bleibt offen.
  const haus=[
    [-.76,.29],[-.50,.18],[-.38,.33],[-.62,.50],[-.79,.67],[-.52,.79],[-.92,.47],
    [.39,.23],[.68,.28],[.80,.54],[.38,.69],[.63,.8]
  ];
  const faktor=min(w*.475,380);
  function polygon(punkte,farbe,rand) {
    c.beginPath();
    for (const [x,y] of punkte) c.lineTo(x,y);
    c.closePath();
    c.fillStyle=farbe;
    c.fill();
    if(rand){c.strokeStyle=rand;c.lineWidth=1.25;c.stroke()}
  }
  for(const [i,[u,v]] of haus.entries()){
    const ja=i<stimmen.ja, nein=!ja&&i<stimmen.ja+stimmen.nein;
    const x=x0+u*faktor, y=h*v;
    c.save();
    c.translate(x,y);
    const halo=c.createRadialGradient(0,0,6,0,0,27);
    halo.addColorStop(0,'#070d10');
    halo.addColorStop(1,'#070d1000');
    c.fillStyle=halo;
    c.fillRect(-28,-28,56,56);
    const dach=ja?'#f7ffff':nein?orange:'#0b1014';
    const wand=ja?'#aab8bf':nein?'#b6401b':'#0b1014';
    const kante=ja||nein?null:'#b6c8d0';
    polygon([[-10,-2],[0,3],[0,11],[-10,6]],wand,kante);
    polygon([[0,3],[10,-2],[10,6],[0,11]],ja?'#62747b':nein?'#8a3017':wand,kante);
    polygon([[-10,-2],[0,-8],[10,-2],[0,3]],dach,kante);
    c.restore();
  }
  c.restore();
}
