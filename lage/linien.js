// Die Fäden des ursprünglichen Avatars als Tusche auf hellem Grund.
// Dieselbe Kurve faden(u,v,t) aus wirbel.js steuert Linien und Punkte.
function linienring(ctx,zeit){
  const phase=.15+zeit*.145;
  const klein=ctx.canvas.width<700;
  const n=klein?108:168, seg=klein?148:200;
  const tau=Math.PI*2;
  const linie=(v,t)=>{
    ctx.beginPath();
    for(let i=0;i<seg;i++){
      const [x,y]=faden(tau*i/seg,v,t);
      if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.closePath();
    ctx.stroke();
  };
  ctx.save();
  const tinte=ctx.createLinearGradient(98,100,506,499);
  ['#586062','#121517','#111517','#676f71','#0a1012','#22292b'].forEach((farbe,i)=>tinte.addColorStop(i/5,farbe));
  ctx.strokeStyle=tinte;
  for(let i=0;i<n;i++){
    const v=i*2/(n-1)-1;
    const k=v+.044*Math.sin(12*v+phase*1.6)+.019*Math.cos(21*v-phase);
    const st=phase+.065*Math.sin(i*2.399)+.05*Math.cos(23*v);
    ctx.globalAlpha=(.23+.46*Math.cos(v*1.5)**2)*(i%9===0?1.32:1);
    ctx.lineWidth=i%9===0?.97:.56;
    linie(k,st);
  }
  // Mit festen Startwerten bleibt die Verteilung beim Pausieren und Skalieren gleich.
  let seed=814;
  function zufall(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  ctx.fillStyle='#141b20';
  for(let i=0;i<(klein?2000:4100);i++){
    const u=zufall()*tau+zeit*.018, v=(zufall()+zufall()-1)*1.6;
    const [x,y]=faden(u,v,phase+.1*zufall());
    const z=8+87*zufall()**3, size=i%19===0?1.62:.85;
    ctx.globalAlpha=.25+zufall()*.64;
    ctx.fillRect(x+z*(zufall()-.5),y+z*(zufall()-.5),size,size);
  }
  const reflex=ctx.createRadialGradient(372,459,0,372,459,214);
  reflex.addColorStop(0,'#ff5417');
  reflex.addColorStop(.55,'#fb5015ba');
  reflex.addColorStop(1,'#ff521700');
  ctx.strokeStyle=reflex;
  for(let i=0;i<16;i++){
    const v=(i-8)*.063;
    ctx.globalAlpha=i%4===0?1:.62;
    ctx.lineWidth=i%4===0?1.45:.73;
    linie(v,phase+.07*Math.sin(i*2.399)+.05*Math.cos(23*v));
  }
  // Drei benachbarte Punkte derselben Kurvenschar, direkt aus faden().
  // Die kleinen Querschnitte drehen sich gemeinsam mit dem Linienring.
  for(let i=0;i<9;i++){
    const u=tau*i/9+phase*.14;
    const punkte=[faden(u,-.76,phase),faden(u+.08,.08,phase),faden(u,.82,phase)];
    ctx.beginPath();
    for(const [x,y] of punkte)ctx.lineTo(x,y);
    ctx.closePath();ctx.strokeStyle='#25343b';ctx.globalAlpha=.42;ctx.lineWidth=.8;ctx.stroke();
    ctx.fillStyle=i%3===0?'#f44e14':'#1b2428';ctx.globalAlpha=.95;
    const [x,y]=punkte[i%3];ctx.fillRect(x-1.85,y-1.85,3.7,3.7);
  }
  ctx.restore();
}
