// Tagesmittel Q in m³/s, 21.–31.12.2023. Quelle: LfULG, Jahreslisten 560021/560051.
// Dieser Kern berechnet zwei getrennte Versuche. Kein Wasserstand aus Durchfluss.
function muldeModell(){
  const oben=[98.2,158,203,555,772,569,412,300,236,200,180];
  const unten=[87.2,107,161,216,498,595,473,374,271,218,191];
  const begrenze=(v,a,b)=>Math.max(a,Math.min(v,b));
  // Kennt nur zwei bereits abgeschlossene Tagesmittel. Ergebnis für den Folgetag.
  function morgen(g,b,r){
    if(![g,b,r].every(Number.isFinite)||g<0||b<0||r<0||r>1)throw RangeError('Q / r');
    return (1-r)*g+r*b;
  }
  function probe(tag,r,zeigen){
    if(!Number.isInteger(tag)||tag<21||tag>30)throw RangeError('Tag');
    const i=tag-21,g=oben[i],b=unten[i],q=morgen(g,b,r);
    if(!zeigen)return {g,b,q};
    const ist=unten[i+1];
    return {g,b,q,ist,fehler:Math.abs(q-ist),naiv:Math.abs(b-ist)};
  }
  // 4er-Nachbarschaft. Nur Zellen mit durchgehendem Weg zur nassen Flussachse.
  function verbunden(w,h,quellen,pegel,maske,schlange){
    let n=0;
    maske.fill(0);
    function probe(k){
      if(!maske[k]&&pegel[k]>0){maske[k]=1;schlange[n++]=k}
    }
    for(const k of quellen)probe(k);
    for(let i=0;i<n;i++){
      const k=schlange[i],x=k%w;
      if(x)probe(k-1);
      if(x<w-1)probe(k+1);
      if(k>=w)probe(k-w);
      if(k<w*(h-1))probe(k+w);
    }
    return n;
  }
  function tal(d,fluss){
    const {width:w,height:h,west,north,dx,dy,z}=d;
    const W=w*h, px=dx*69.6,py=dy*111.2, spur=[], km=[];
    let dist=0;
    for(const [lon,lat] of fluss){
      const x=(lon-west)/dx,y=(north-lat)/dy,p=spur.at(-1);
      const len=p?Math.hypot((x-p[0])*px,(y-p[1])*py):0;
      const n=Math.max(1,Math.ceil(len/.035));
      for(let j=1;j<=n;j++){
        const a=p?p[0]+(x-p[0])*j/n:x,b=p?p[1]+(y-p[1])*j/n:y;
        if(a<0||b<0||a>=w-1||b>=h-1)throw RangeError('Ausschnitt');
        spur.push([a,b]);km.push(dist+len*j/n);
      }
      dist+=len;
    }
    const achse=new Set(),linie=new Float32Array(spur.length);
    // Robuster Talboden aus dem unteren Viertel der Zellen am Fluss, geglättet
    // über ca. 2 km. Er ist kein Pegelnullpunkt und keine vermessene Sohle.
    for(let i=0;i<spur.length;i++){
      const [x,y]=spur[i].map(Math.round),k=x+y*w;
      achse.add(k);
      if(i){
        const [u,v]=spur[i-1].map(Math.round);
        if(u!==x&&v!==y)achse.add(x+v*w);
      }
      const a=[];
      for(let r=-1;r<=1;r++)for(let c=-1;c<=1;c++)a.push(z[k+r*w+c]);
      linie[i]=a.sort((a,b)=>a-b)[2];
    }
    const boden=linie.map((_,i)=>{
      let sum=0,n=0;
      for(let j=i;j<km.length&&km[j]-km[i]<1;j++){sum+=linie[j];n++}
      for(let j=i-1;j>=0&&km[i]-km[j]<1;j--){sum+=linie[j];n++}
      return sum/n;
    });
    const weg=new Float32Array(W).fill(Infinity),station=new Int32Array(W).fill(-1);
    // Nächster Punkt der Flussachse im regionalen ebenen Koordinatensystem.
    for(let i=0;i<spur.length;i++){
      const [x,y]=spur[i];
      for(let r=Math.max(0,Math.floor(y-6/py));r<=Math.min(h-1,y+6/py);r++){
        const v=((r-y)*py)**2;
        for(let c=Math.max(0,Math.floor(x-6/px));c<=Math.min(w-1,x+6/px);c++){
          const k=r*w+c,a=v+((c-x)*px)**2;
          if(a<36&&a<weg[k]){weg[k]=a;station[k]=i}
        }
      }
    }
    const delta=new Float32Array(W),werte=new Float32Array(W),maske=new Uint8Array(W),liste=new Uint32Array(W);
    const basis=new Uint8Array(W),zeiten=km.map(s=>s/dist);
    for(let k=0;k<W;k++)if(station[k]>=0)delta[k]=z[k]-boden[station[k]];
    for(const k of achse)delta[k]=Math.min(-.01,delta[k]);
    function lauf(stunde,hub,dauer){
      const welle=zeiten.map(s=>hub*Math.exp(-.5*((stunde-s*dauer)/5)**2));
      for(let k=0;k<W;k++){
        const j=station[k];
        werte[k]=j<0?0:welle[j]-delta[k];
      }
      const n=verbunden(w,h,achse,werte,maske,liste);
      return n;
    }
    lauf(0,0,24);basis.set(maske);
    // Die Basisfläche verschwindet aus der Bilanz. Die Linie bleibt separat sichtbar.
    function stand(t,hub,dauer=24){
      const n=lauf(t,hub,dauer);
      let neu=0;
      for(let i=0;i<n;i++){
        const k=liste[i];
        if(basis[k])maske[k]=0;else neu++;
      }
      let j=0;
      while(j<zeiten.length-1&&zeiten[j]<t/dauer)j++;
      return {maske,neu,flaeche:neu*px*py,kamm:spur[j],anteil:begrenze(t/dauer,0,1)};
    }
    return {stand,spur,zeiten};
  }
  return {morgen,probe,tal,verbunden,oben,unten,begrenze};
}
if(typeof module!=='undefined')module.exports=muldeModell;
