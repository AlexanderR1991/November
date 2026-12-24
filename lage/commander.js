// Archiv und Kartenmaterial sind im Dokument eingebettet. Keine Geräteverbindung.
;(()=>{
  const $=name=>document.getElementById('cm'+name);
  const write=(id,value)=>{$(id).textContent=value};
  const val=id=>Number($(id).value);
  const fmt=(v,n=1)=>v.toLocaleString(t('de-DE','en-GB'),{maximumFractionDigits:n});
  const press=(node,on)=>node.setAttribute('aria-pressed',String(on));
  const titel=(id,name)=>{$(id).title=name;$(id).setAttribute('aria-label',name)};
  const mod=muldeModell(),clamp=mod.begrenze,canvas=$('Map'),ctx=canvas.getContext('2d');
  const buttons=[...$('Modes').children];
  const desk=$('Desk');
  let ready=false,begun=false,visible=false,req=0,timer=0,large=false;
  let terrain,hydro,engine,frame,snapshot,profile,stand,ab;
  let mode=0,layer=0,valley=true,wire=true,answer=false,lock='',drag=null,moved=false,probe=null;
  let zoom=1,lon,lat,yaw,tilt;
  function home(){
    const narrow=canvas.clientWidth<590;
    zoom=1;lon=valley?12.68:13.49;lat=valley?51.422:50.93;
    yaw=valley?(narrow?24:71):0;tilt=valley?(narrow?49:41):40;
    lock='';schedule();
  }
  function schedule(){
    if(!ready||!visible||req)return;
    req=requestAnimationFrame(()=>{req=0;draw()});
  }
  function stop(){
    clearInterval(timer);timer=0;
    $('Run').innerHTML=icon('play');titel('Run',t('Welle abspielen','Play wave'));
  }
  function day(){
    const d=val('Date'),r=val('Weight')/100;
    const {g,b,q,ist,fehler,naiv}=mod.probe(d,r,answer);
    write('Day',t(d+'. Dez.',d+' Dec'));write('Percent',val('Weight')+' %');
    write('Cut',t('Stand '+d+'. Dezember 2023','Through '+d+' December 2023'));
    write('Inputs','Golzern '+fmt(g)+' · Bad Düben '+fmt(b)+' m³/s');
    write('Prediction','≈ '+fmt(q,2)+' m³/s');
    const next=t('Bad Düben am '+(d+1)+'. Dezember','Bad Düben on '+(d+1)+' December');
    write('Outcome',answer?next+' · '+fmt(ist)+' m³/s. '+t('Abweichung im Modell ','Model error ')+fmt(fehler,2)+t(', bei unverändertem Wert ', ', holding steady ')+fmt(naiv,2)+' m³/s.':
      next+t(' · Schätzung aus beiden Tagesmitteln. Unabhängig von der räumlichen Welle.',' · Estimate using both daily means. Independent of the spatial wave.'));
    write('Reveal',answer?t('Messwert ausblenden','Hide observation'):t('Folgetag aufdecken','Reveal next day'));
    const graph=$('Graph'),c=graph.getContext('2d'),n=d-21;
    c.clearRect(0,0,700,184);
    const dot=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
    const X=i=>22+i*64,Y=q=>148-q*.15;
    for(let i=0;i<11;i++){
      c.fillStyle=i<=n?'#384d5b':'#233038';c.fillRect(X(i),10,1,140);
      c.fillStyle=i===n?'#fff':'#9db0ba';c.font='21px monospace';c.fillText(String(i+21),X(i)-12,178);
    }
    for(const [list,color] of [[mod.oben,'#9bdefb'],[mod.unten,'#ffb380']]){
      c.strokeStyle=color;c.fillStyle=color;c.lineWidth=4;c.beginPath();
      for(let i=0;i<=n;i++)c.lineTo(X(i),Y(list[i]));
      c.stroke();for(let i=0;i<=n;i++)dot(X(i),Y(list[i]),6);
    }
    c.setLineDash([6,6]);c.beginPath();c.moveTo(X(n),Y(b));c.lineTo(X(n+1),Y(q));c.strokeStyle='#fff';c.stroke();c.setLineDash([]);
    c.strokeRect(X(n+1)-7,Y(q)-7,14,14);
    if(answer)dot(X(n+1),Y(ist),7);
    graph.setAttribute('aria-label',$('Inputs').textContent+'. '+$('Prediction').textContent+'. '+$('Outcome').textContent);
  }
  function tab(i){
    mode=i;
    if(i===1)stop();
    if(i===2&&!valley){valley=true;home()}
    if(i!==2&&lock)home();
    for(const [j,node] of buttons.entries()){
      press(node,j===i);
      document.getElementById(node.getAttribute('aria-controls')).hidden=j!==i;
    }
    schedule();
  }
  function camera(name){
    const target=engine.welt(terrain[1],...stand.kamm);
    // Kompasswinkel im Uhrzeigersinn, im Geländeraster dreht die Blickrichtung gegenläufig.
    const bearing=name==='A'?280:val('Yaw');
    return {lon:target[0],lat:target[1],yaw:(360-bearing)%360,tilt:name==='A'?32:val('Tilt'),span:name==='A'?14:val('Span'),
      valley:true,exag:34,layer,count:true,hub:val('Rise'),time:val('Time'),lag:val('Lag')};
  }
  function cameras(){
    const [a,b]=['A','B'].map(name=>{
      const c=$(name).getContext('2d'),opt=camera(name),shot=engine.raster(c,opt);
      shot.wasser(stand.maske);engine.marken(c,shot,opt,stand,.68,true);
      return shot.seen;
    });
    let gain=0;
    ab.fill(0);
    for(const i of a)ab[i]=1;
    for(const i of b){if(!ab[i])gain++;ab[i]|=2}
    write('Gain','+ '+fmt(gain));
    write('Deg',val('Yaw')+'°');write('Ang',val('Tilt')+'°');write('Km',val('Span')+' km');
  }
  function draw(){
    const cw=canvas.clientWidth,ch=canvas.clientHeight;
    if(!cw||!ch)return;
    const ratio=Math.min(devicePixelRatio||1.25,2,Math.sqrt(1500000/(cw*ch)));
    const w=Math.round(cw*ratio),h=Math.round(ch*ratio);
    const time=val('Time'),hub=val('Rise'),lag=val('Lag');
    stand=hydro.stand(time,hub,lag);
    if(mode===2)cameras();
    const narrow=cw<590;
    const span=(valley?(narrow?Math.max(31,46*w/h):Math.max(59,25*w/h)):Math.max(280,157*w/h))/zoom;
    const opt=lock?camera(lock):{lon,lat,yaw,tilt,span,valley,exag:valley?34:24,layer};
    if(lock){opt.count=false;opt.span/=zoom}
    Object.assign(opt,{hub,time,lag,profile,wire});
    const key=[w,h,opt.lon,opt.lat,opt.yaw,opt.tilt,opt.span,valley,layer].join('/');
    if(key!==snapshot){
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
      frame=engine.raster(ctx,opt);snapshot=key;probe=null;$('Cursor').hidden=true;write('Probe','');
    }
    frame.wasser(stand.maske,mode===2&&!lock?ab:null);
    engine.marken(ctx,frame,opt,stand,ratio,!!lock);
    const where=time>lag?t('Hinter Bad Düben','Beyond Bad Düben'):fmt(stand.anteil*60.3)+t(' km ab Golzern',' km from Golzern');
    write('Where',hub?where:t('Kein Anstieg','No rise'));
    write('Metres','+ '+fmt(hub,2)+' m');write('Hours',lag+' h');
    write('Clock','+'+Math.floor(time)+' h '+String(Math.round(time%1*60)).padStart(2,'0')+' min');
    write('Extent','≈ '+fmt(stand.flaeche)+' km²');
    write('Stamp',(lock?'CAM '+lock:valley?'MULDE':t('SACHSEN','SAXONY'))+' / '+(opt.tilt===90?'2D':'3D'));
    write('Grid',(valley?'97 × 93 m':'464 × 463 m')+' · '+(opt.tilt===90?'2D':t('Höhe ×','Height ×')+opt.exag));
    press($('Sax'),!valley);press($('Val'),valley);press($('Wire'),wire);
    ['Sat','Dem','Pts'].forEach((id,i)=>press($(id),layer===i));
    write('Top',opt.tilt===90?'3D':'2D');
    canvas.setAttribute('aria-label',t('Geländemodell, ','Terrain model, ')+$('Stamp').textContent+', '+$('Where').textContent+', '+$('Extent').textContent);
    canvas.dataset.state=key;
    $('Loading').hidden=true;
  }
  function setScale(v){if(mode===2&&!v)tab(0);valley=v;home()}
  function expand(){
    large=!large;
    desk.classList.toggle('cmMax',large);
    document.querySelectorAll('body > header, body > footer,body > .skip,main > :not(.demo),.demo > :not(#commander),#commander > :not(#cmDesk)').forEach(n=>n.inert=large);
    document.body.classList.toggle('big',large);
    $('Full').innerHTML=icon(large?'zu':'gross');
    titel('Full',large?t('Große Ansicht schließen','Close expanded view'):t('Große Ansicht','Expand view'));
    $('Full').focus();desk.scrollTop=0;schedule();
  }
  function changeZoom(factor){zoom=clamp(zoom*factor,.65,6);schedule()}
  function releaseCamera(){
    if(!lock)return;
    const p=camera(lock);lock='';yaw=p.yaw;tilt=p.tilt;lon=p.lon;lat=p.lat;zoom=3;
  }
  $('Full').onclick=expand;
  window.addEventListener('keydown',e=>{if(large&&e.key==='Escape')expand()});
  $('SourceLink').onclick=()=>{if(large)expand();$('Sources').open=true};
  $('Sax').onclick=()=>setScale(false);
  $('Val').onclick=()=>setScale(true);
  $('Wire').onclick=()=>{wire=!wire;schedule()};
  $('Plus').onclick=()=>changeZoom(1.3);
  $('Minus').onclick=()=>changeZoom(1/1.3);
  $('Top').onclick=()=>{releaseCamera();tilt=tilt===90?40:90;schedule()};
  $('Reset').onclick=home;
  $('Run').onclick=()=>{
    if(timer){stop();return}
    if(val('Time')>=36)$('Time').value=0;
    $('Run').innerHTML=icon('pause');titel('Run',t('Welle anhalten','Pause wave'));
    timer=setInterval(()=>{
      $('Time').value=val('Time')+.25;
      schedule();if(val('Time')>=36)stop();
    },matchMedia('(prefers-reduced-motion: reduce)').matches?210:112);
    schedule();
  };
  $('Time').oninput=()=>{stop();schedule()};
  for(const name of ['Rise','Lag','Yaw','Tilt','Span'])$(name).oninput=schedule;
  for(const name of ['Date','Weight'])$(name).oninput=()=>{answer=false;day()};
  $('Reveal').onclick=()=>{answer=!answer;day()};
  $('Check').onclick=()=>{tab(1);buttons[1].focus()};
  buttons.forEach((b,i)=>b.onclick=()=>tab(i));
  ['Sat','Dem','Pts'].forEach((id,i)=>$(id).onclick=()=>{layer=i;schedule()});
  for(const letter of ['A','B'])$('Fly'+letter).onclick=()=>{
    if(lock===letter)home();else{lock=letter;zoom=1;schedule()}
    if(canvas.clientWidth<900)canvas.scrollIntoView({block:'center'});
  };
  $('Both').onclick=home;
  $('Same').onclick=()=>{$('Yaw').value=280;$('Tilt').value=32;$('Span').value=14;schedule()};
  $('Opp').onclick=()=>{$('Yaw').value=100;$('Tilt').value=32;$('Span').value=14;schedule()};
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||!ready)return;
    moved=false;canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY};
  };
  canvas.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    if(!moved){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;
      moved=true;releaseCamera();Object.assign(drag,{yaw,tilt});
    }
    yaw=drag.yaw+(e.clientX-drag.x)*.34;tilt=clamp(drag.tilt+(e.clientY-drag.y)*.24,15,90);schedule();
  };
  canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=()=>{drag=null};
  function messen(x,y){
    if(!frame)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    x=clamp(x,0,w-1);y=clamp(y,0,h-1);
    const p=frame.an(x*canvas.width/w,y*canvas.height/h);
    probe={x,y,p};
    const cursor=$('Cursor');
    cursor.style.left=x+'px';cursor.style.top=y+'px';cursor.hidden=false;
    if(!p){write('Probe',t('Außerhalb des Geländes','Outside the terrain'));return}
    const d=frame.cam.d,z=engine.hoehe(d,...engine.xy(d,...p));
    write('Probe',fmt(p[1],3)+'° N · '+fmt(p[0],3)+'° E · ≈ '+fmt(z,0)+' m');
  }
  function zentrieren(){
    if(!probe?.p)return;
    releaseCamera();[lon,lat]=probe.p;changeZoom(1.4);
  }
  canvas.onclick=e=>{if(!moved&&e.detail===1)messen(e.offsetX,e.offsetY)};
  canvas.ondblclick=e=>{if(!moved){messen(e.offsetX,e.offsetY);zentrieren()}};
  canvas.onkeydown=e=>{
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(e.shiftKey&&dir){
      e.preventDefault();stop();
      const step=e.altKey?1:10;
      messen((probe?.x??canvas.clientWidth/2)+dir[0]*step,(probe?.y??canvas.clientHeight/2)+dir[1]*step);
      return;
    }
    if(e.key==='Enter'){
      e.preventDefault();
      if(probe)zentrieren();else messen(canvas.clientWidth/2,canvas.clientHeight/2);
      return;
    }
    const f={ArrowRight:()=>yaw+=8,ArrowLeft:()=>yaw-=8,ArrowUp:()=>tilt=clamp(tilt+5,15,90),
      ArrowDown:()=>tilt=clamp(tilt-5,15,90),Home:home,'+':()=>changeZoom(1.25),'-':()=>changeZoom(.8)};
    if(Object.hasOwn(f,e.key)){e.preventDefault();releaseCamera();f[e.key]();schedule()}
  };
  async function init(){
    if(begun)return;begun=true;
    try{
      const data=JSON.parse($('Data').textContent);
      const sat=await Promise.all(data.sat.map(async s=>{
        const img=new Image();
        await new Promise((resolve,reject)=>{
          img.onload=resolve;
          img.onerror=()=>reject(new Error('Sentinel-2 JPEG'));
          img.src='data:image/jpeg;base64,'+s.jpg;
        });
        const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
        const g=c.getContext('2d');g.drawImage(img,0,0);
        return {...s,width:img.width,height:img.height,data:g.getImageData(0,0,img.width,img.height).data};
      }));
      terrain=data.relief;
      for(const d of terrain){
        const bytes=Uint8Array.from(atob(d.metres),v=>v.charCodeAt(0));
        const raw=new DataView(bytes.buffer);
        d.z=Uint16Array.from({length:d.width*d.height},(_,i)=>raw.getUint16(2*i,true));
      }
      hydro=mod.tal(terrain[1],data.geo.reach);
      ab=new Uint8Array(terrain[1].z.length);
      engine=muldeBild(terrain,data.geo,data.grenze,sat,t);
      let dist=0;
      profile=data.geo.reach.map(([x,y],i,points)=>{
        if(i)dist+=Math.hypot((x-points[i-1][0])*69.6,(y-points[i-1][1])*111.2);
        return dist;
      }).map(d=>d/dist);
      ready=true;draw();
    }catch(error){
      write('Loading',t('Gelände konnte nicht geladen werden. Die Tagesrechnung bleibt verfügbar.','Terrain unavailable. The daily comparison still works.'));
      stop();console.error(error);
    }
  }
  for(const [id,de,en] of [['Plus','Vergrößern','Zoom in'],['Minus','Verkleinern','Zoom out'],['Reset','Ansicht zurücksetzen','Reset view'],['Full','Große Ansicht','Expand view']])titel(id,t(de,en));
  stop();day();home();
  // Ein Direktlink und der Sprachwechsel sollen auch bei verzögerter
  // Sichtbarkeitsmeldung schon das erste vollständige Bild liefern.
  function direkt(){if(location.hash==='#commander')init()}
  window.addEventListener('hashchange',direkt);
  direkt();
  new ResizeObserver(schedule).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if(visible){init();schedule()}else stop();
  },{rootMargin:'240px'}).observe(desk);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
})();
