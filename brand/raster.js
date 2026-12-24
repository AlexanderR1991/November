// Die Aufnahme liefert die Messwerte. Welche Ausschnitte im Beispiel
// gezeigt werden, legt das Drehbuch fest. Kein Klassifikator im Browser.
function kantenfeld(rgba,w,h){
  const grau=new Float32Array(w*h), staerke=new Float32Array(w*h);
  for(let i=0;i<grau.length;i++){
    const p=i*4;
    grau[i]=.299*rgba[p]+.587*rgba[p+1]+.114*rgba[p+2];
  }
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    const i=y*w+x;
    const dx=grau[i+1]-grau[i-1],dy=grau[i+w]-grau[i-w];
    staerke[i]=Math.hypot(dx,dy)/2;
  }
  return {grau,staerke};
}

function bildraster(root){
  const anzeige=el('messbild'), schieber=el('minKante'), w=250,h=150;
  const kontext=anzeige.getContext('2d');
  const bilder=[];
  let szene=2, modus='hilfe';
  // Gleicher Ausschnitt wie im SVG. Hof und Drohne liegen übereinander.
  function abtasten(foto,oben){
    const klein=document.createElement('canvas');
    klein.width=w;klein.height=h;
    const c=klein.getContext('2d');
    c.imageSmoothingQuality='high';
    if(oben!==null)c.drawImage(foto,-1,-oben/4,252,302.4);
    else{
      const k=Math.max(w/foto.width,h/foto.height);
      c.drawImage(foto,(w-foto.width*k)/2,(h-foto.height*k)/2,foto.width*k,foto.height*k);
    }
    const pixel=c.getImageData(0,0,w,h).data;
    const start=performance.now();
    const feld=kantenfeld(pixel,w,h);
    feld.ms=performance.now()-start;
    return feld;
  }
  function zeichnen(){
    const raster=modus==='raster', limit=Number(schieber.value);
    const feld=bilder[szene];
    anzeige.hidden=!feld||modus==='original'||modus==='raum'||(szene===2&&!raster);
    root.querySelector('.schwelle').hidden=!raster||!feld;
    if(anzeige.hidden)return;
    const zeit=feld.ms<.1?'< 0.1':feld.ms.toFixed(1);
    root.querySelector('.messwert').textContent='|∇I| ≥ '+(raster?limit:16)+'  ·  '+t('Kanten ','Edges ')+t(zeit.replace('.',','),zeit)+' ms';
    const c=kontext;
    c.setTransform(1.5,0,0,1.5,0,0);
    c.clearRect(0,0,1000,600);
    // Im Pixelmodus misst das Raster nur die aktuelle Aufnahme, ohne
    // Visier-Markierung, Zeitstempel oder fremden Bildausschnitt.
    if(raster){
      c.fillStyle='rgba(2,10,14,.80)';
      c.fillRect(0,0,1000,600);
    }
    let treffer=0;
    for(let i=0;i<feld.staerke.length;i++){
      const v=feld.staerke[i],x=i%w*4,y=Math.floor(i/w)*4;
      if(raster){
        if(v>=limit){
          treffer++;
          c.fillStyle=v>=limit*2?'#ffac62':'#bcf1ff';
        }else{
          c.fillStyle='rgba(154,189,201,'+(feld.grau[i]/450+.045)+')';
        }
        c.fillRect(x+.3,y+.3,3.35,3.35);
      }else if(v>=16){
        const relevant=szene===0?x>424&&x<592&&y>276&&y<462:
          szene===1?x>412&&x<572&&y>208&&y<445:
          szene===4&&x>316&&x<493&&y>215-.4*(x-323)&&y<501;
        // Die Vergrößerung im Hofbild von Hintergrundpunkten freihalten.
        if(szene===0&&x>=107&&x<=350&&y>=173&&y<=446)continue;
        c.fillStyle=relevant?'#b9f4ff':'#c6e8ed';
        c.globalAlpha=relevant ? .70 : Math.min(.38,v/180);
        c.fillRect(x+.5,y+.5,relevant?2.45:2,relevant?2.45:2);
      }
    }
    c.globalAlpha=1;
    if(raster){
      el('punktzahl').value=treffer+t(' Punkte',' points');
      el('formelBrand').textContent='|∇I| ≥ '+limit;
      return;
    }
    // Messpunkte aus derselben Hofaufnahme mit derselben Vergrößerung
    // wie der verknüpfte Ausschnitt in bild.svg.
    if(szene!==0)return;
    const ausschnitt=root.querySelector('#bAusschnitt svg');
    const lupe=root.querySelector('use[href="#bAusschnitt"]');
    const {x:x0,y:y0,width:breite,height:hoehe}=ausschnitt.viewBox.baseVal;
    const bw=ausschnitt.width.baseVal.value,bh=ausschnitt.height.baseVal.value;
    c.save();
    c.translate(lupe.x.baseVal.value,lupe.y.baseVal.value);
    c.beginPath();c.rect(0,0,bw,bh);c.clip();
    c.scale(bw/breite,bh/hoehe);
    c.translate(-x0,-y0);
    for(let y=Math.floor(y0/4);y<(y0+hoehe)/4;y++)for(let x=Math.floor(x0/4);x<(x0+breite)/4;x++){
      const v=bilder[0].staerke[y*w+x];
      c.fillStyle=v>=16?'#bcf1ff':'#b0d7dc';
      c.globalAlpha=v>=16 ? .65 : .13;
      const size=v>=16 ? 1.95 : .85;
      c.fillRect(x*4+2-size/2,y*4+2-size/2,size,size);
    }
    c.restore();
  }
  schieber.addEventListener('input',zeichnen);
  async function laden(selector){
    const foto=new Image();
    foto.src=root.querySelector(selector).getAttribute('href');
    await foto.decode();
    return foto;
  }
  Promise.all([laden('#bAussen'),laden('[data-szene="flur"] image'),laden('#bMast')]).then(([a,b,mast])=>{
    const flur=abtasten(b,null);
    bilder.push(abtasten(a,2),abtasten(a,607.6),flur,flur,abtasten(mast,null));
    el('rasterBrand').hidden=false;
    zeichnen();
  }).catch(()=>{
    // Auch ohne lesbare Bildpixel bleiben Original und Szenen zugänglich.
    el('rasterBrand').hidden=true;
    anzeige.hidden=true;
  });
  return (index,auswahl)=>{szene=index;modus=auswahl;zeichnen()};
}
