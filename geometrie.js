/* Zwei geschlossene Kurvenscharen. Eine Folie besteht aus Schnitten
   eines verdrillten Bandes. Die Farbe bezeichnet eine Perspektive.
   Die Form hat keine Skala und berechnet keinerlei moralisches Gewicht. */
function skulptur(zeit, index, linie, feineSchritte=true) {
  const {sin,cos,PI}=Math, tau=2*PI;
  const phase=zeit*.20+index*2.39996323;
  const n=feineSchritte?100:68;
  const kurven=[];
  let xMin=Infinity,xMax=-Infinity,yMin=Infinity,yMax=-Infinity;
  const segmente=feineSchritte?192:143;
  for(let seite=0;seite<2;seite++){
    const s=seite?1:-1;
    for(let i=0;i<n;i++){
      const v=i/(n-1),k=2*v-1,phi=k*1.04+.08*sin(phase);
      const points=[];
      for(let j=0;j<=segmente;j++){
        const a=tau*j/segmente;
        const w=a+.42*sin(a+.35*s+phase*.6)+.06*sin(phase*1.8);
        const d=1.35*sin(2*a+.42*s+phase*.5)+.78*k;
        const radius=175+42*cos(2*a+.86*s+.22*sin(phase))+16*sin(3*a+phase)+.8*k;
        const r=radius+67*k*cos(w+.63*s)+13*cos(phi);
        const x=r*cos(a)+s*(54+11*sin(phase*.62));
        const y=r*sin(a)*.712+34*sin(2*a-.9*s+phase*.28);
        const z=71*sin(a+.97*s)+89*k*sin(w+1.23*s)+27*sin(d+phase);
        const rx=.48*s+.11*sin(phase*.7);
        const yy=y*cos(rx)+z*sin(rx);
        const zz=z*cos(rx)-y*sin(rx);
        const x1=x*.90+zz*.36, scale=1+zz*.00081;
        const az=-.71+.077*sin(phase);
        const px=(x1*cos(az)-yy*sin(az))*scale,py=(yy*cos(az)+x1*sin(az))*scale;
        xMin=Math.min(xMin,px);xMax=Math.max(xMax,px);
        yMin=Math.min(yMin,py);yMax=Math.max(yMax,py);
        points.push([px,py]);
      }
      const alpha=.21+.23*Math.pow(Math.cos(k*PI*.52),2);
      kurven.push([points,seite,(i%14===0?.97:.64)*(feineSchritte?1:1.33),alpha*(i%14===0?1.64:1)]);
    }
  }
  // Alle Ansichten bleiben unabhängig von der Phase innerhalb der feinen Skala.
  const cx=(xMin+xMax)/2,cy=(yMin+yMax)/2;
  let m=0;
  for(const [punkte] of kurven)for(const p of punkte){
    p[0]-=cx;p[1]-=cy;m=Math.max(m,p[0]*p[0]+p[1]*p[1]);
  }
  const f=276/Math.sqrt(m);
  for(const [punkte,farbe,breite,kraft] of kurven){
    for(const p of punkte){p[0]=320+f*p[0];p[1]=320+f*p[1]}
    linie(punkte,farbe,breite,kraft);
  }
}
