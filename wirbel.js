// Ein Bündel geschlossener Fäden. Die Öffnung bleibt frei, jeder Umlauf
// bekommt durch die Phasenverschiebung einen etwas anderen Querschnitt.
function faden(u, v, t) {
  const {sin,cos}=Math;
  const w=u*3+v*.85+t, a=u+v*.14*sin(2*u-t);
  const r=177+v*73+19*cos(2*u+1.6*v+t*.4)+20*sin(w)+14*sin(5*u+.8*v-t*.5);
  const h=35*cos(2*u-v+t)+31*sin(u+v*2.7+t)+8*sin(4*u+v-.5*t);
  const x=r*cos(a), y=.79*r*sin(a)+h;
  return [320+x*.866+y*.5,320-x*.5+y*.866];
}
function lichteRing(ctx,time,ms,stimme){
  const phase=time*.145+ms*.0014-.41;
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  const licht=ctx.createLinearGradient(158,71,509,540);
  ['#374047','#d6e5ec','#69757e','#30363c','#b9c9d0','#333b41'].forEach((col,i)=>licht.addColorStop(i/5,col));
  ctx.strokeStyle=licht;
  // Dünne Einzelfasern und größere, locker gebündelte Partien.
  const n=ctx.canvas.width<660?122:204, seg=192;
  for(let i=0;i<n;i++){
    const v=i/(n-1)*2-1;
    const k=v+.044*Math.sin(12*v+phase*1.6)+.019*Math.cos(21*v-phase);
    const st=phase+.07*Math.sin(i*2.399)+.05*Math.cos(23*v);
    ctx.globalAlpha=(.16+.42*Math.cos(v*1.5)**2)*(i%8===0?1.52:1);
    ctx.lineWidth=i%8===0?.85:.48;
    ctx.beginPath();
    for(let j=0;j<seg;j++){
      const [x,y]=faden(j*Math.PI*2/seg,k,st);
      if(!j)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.closePath();ctx.stroke();
  }
  ctx.fillStyle='#c2dae8';
  let seed=814;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  for(let i=0;i<3300;i++){
    const u=random()*6.283185+time*.018, v=(random()+random()-1)*1.6;
    const [x,y]=faden(u,v,phase+.1*random());
    const z=5+50*random()**3, size=i%19===0?1.4:.75;
    ctx.globalAlpha=.16+random()*.62;
    ctx.fillRect(x+z*(random()-.5),y+z*(random()-.5),size,size);
  }
  // Die Leseseite bestimmt, wo das warme Licht auf den Faden trifft.
  const west=stimme==='west', ost=stimme==='ost';
  const lichtX=west?124:ost?514:385;
  const lichtY=west?370:ost?259:468;
  const waerme=ctx.createRadialGradient(lichtX,lichtY,0,lichtX,lichtY,west||ost?265:205);
  waerme.addColorStop(0,'#ff693b');
  waerme.addColorStop(.52,'#ea491b97');
  waerme.addColorStop(1,'#ff521700');
  ctx.strokeStyle=waerme;
  for(let i=0;i<21;i++){
    const v=(i-10)*.065, s=phase+.07*Math.sin(i*2.399)+.05*Math.cos(23*v);
    ctx.globalAlpha=i%5===0?.97:.50;
    ctx.lineWidth=i%5===0?1.18:.64;
    ctx.beginPath();
    for(let j=0;j<seg;j++){
      const [x,y]=faden(j*Math.PI*2/seg,v,s);
      if(!j)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.closePath();ctx.stroke();
  }
  ctx.restore();
}
