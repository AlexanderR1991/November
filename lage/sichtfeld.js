'use strict';
// Virtuelle Kamera mit 90° Öffnung pro Achse. Die Zählung betrifft nur
// Modellpunkte. Dichte Fassaden wiegen stärker als dünn abgetastete Flächen.
function sichtfeld({xyz,n,farbe}, [ax,ay,az], ziel, vorschau, puffer={}){
  if(puffer.ort?.length!==n){
    puffer.ort=new Uint32Array(n);puffer.sichtbar=new Uint8Array(n);
  }
  const sichtbar=puffer.sichtbar.fill(0);
  const dx=ziel[0]-ax,dy=ziel[1]-ay,dz=ziel[2]-az;
  const plan=Math.hypot(dx,dy),laenge=Math.hypot(plan,dz);
  if(!(laenge>0))return {sichtbar,imBild:0,gesehen:0};
  // Vorwärts, rechts und oben. Bei senkrechtem Blick liegt rechts auf +X.
  const fx=dx/laenge,fy=dy/laenge,fz=dz/laenge;
  const rx=plan?dy/plan:1,ry=plan?-dx/plan:0;
  const ux=ry*fz,uy=-rx*fz,uz=plan/laenge;
  // Ein freier Rand hält die Nachbarschaftsabfrage innerhalb des Puffers.
  // Ungerade Breite, damit die optische Achse durch eine Pixelmitte läuft.
  const w=513,s=w+2;
  const tiefe=(puffer.tiefe??=new Float32Array(s*s)).fill(Infinity),ort=puffer.ort.fill(0);
  let imBild=0,gesehen=0;
  for(let i=0,j=0;i<n;i++,j+=3){
    const x=xyz[j]-ax,y=xyz[j+1]-ay,z=xyz[j+2]-az;
    const d=x*fx+y*fy+z*fz;
    if(!(d>.1))continue;
    const k=(w/2)/d;
    const u=w/2+(x*rx+y*ry)*k,v=w/2-(x*ux+y*uy+z*uz)*k;
    if(!(u>=0&&u<w&&v>=0&&v<w))continue;
    const a=1+(u|0)+s*(1+(v|0));
    ort[i]=a;
    if(d<tiefe[a])tiefe[a]=d;
    imBild++;
  }
  // Ein Loch von einem Pixel nur dann schließen, wenn auf beiden Seiten
  // ein Vordergrundpunkt liegt. Keine Fortsetzung über einzelne Kanten.
  const front=puffer.front??=new Float32Array(s*s);
  for(let y=1;y<=w;y++)for(let a=y*s+1;a<=y*s+w;a++){
    front[a]=Math.min(tiefe[a],
      Math.max(tiefe[a-1],tiefe[a+1]),Math.max(tiefe[a-s],tiefe[a+s]),
      Math.max(tiefe[a-s-1],tiefe[a+s+1]),Math.max(tiefe[a-s+1],tiefe[a+s-1]));
  }
  // Das Vorschaufenster zeigt einen Ausschnitt aus demselben Tiefenbild.
  const bild=vorschau&&(puffer.bild??=vorschau.createImageData(w,w));
  const rgb=bild&&new Uint32Array(bild.data.buffer);
  if(rgb)rgb.fill(0xff14100b);
  for(let i=0,j=0;i<n;i++,j+=3){
    const a=ort[i];
    if(!a)continue;
    const d=(xyz[j]-ax)*fx+(xyz[j+1]-ay)*fy+(xyz[j+2]-az)*fz;
    if(d>front[a]+.30)continue; // Tiefentoleranz in Metern
    const x=a%s,y=(a/s)|0;
    sichtbar[i]=Math.min(255,10*Math.min(x,y,w+1-x,w+1-y));
    if(rgb&&d<=tiefe[a]+.001){
      const L=Math.min(255,48+((farbe[i]>>>8)&255)*1.32);
      rgb[(y-1)*w+x-1]=(L*.68)|(L*.94<<8)|(L<<16)|0xff000000;
    }
    gesehen++;
  }
  if(bild)vorschau.putImageData(bild,0,0);
  return {sichtbar,imBild,gesehen};
}
if(typeof module!=='undefined')module.exports=sichtfeld;
