/* Die Ansichten teilen sich drei Modelle und dieselbe Dramaturgie mit der Filmfassung. */
function kino(index=0,auto=true){
 const book=filmbuch(lang),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const scene=book[index];
 oeffne(t('800 Millisekunden','800 milliseconds'));
 const frame=element('section',inside,'','cinema');
 const heads=element('div',frame,'','filmNav');
 book.forEach((o,i)=>{
  const button=link(heads,'0'+(i+1)+'   '+o.name,()=>kino(i));
  button.setAttribute('aria-pressed',String(index===i));
 });
 if(document.documentElement.hasAttribute('data-film')){
  const full=link(heads,t('Film mit Ton · 58 s','Film with music · DE · 58 s'),()=>{
   oeffne(t('800 Millisekunden','800 milliseconds'));
   const container=element('section',inside,'','cinema player');
   const clip=element('video',container);
   clip.controls=true;clip.playsInline=true;clip.src='./November-800ms.mp4';
   clip.setAttribute('aria-label',t('Drei fiktive Szenen mit Musik und deutschen Texten.','Three fictional scenes with music and German text.'));
   clip.play().catch(()=>{});
   link(container,t('Zur interaktiven Ansicht','Back to interactive mode'),()=>{clip.pause();kino(index,false)});
   element('small',container,t('800 ms pro Szene in 20-facher Zeitlupe. Die Zeit ist inszeniert.','Each scene depicts 800 ms in 20× slow motion. Times are fictional.'));
  });
  full.className='screening';
 }else{
  const full=link(heads,t('Film mit Ton · 58 s','Film with music · 58 s'),()=>filmLokal(index,reduce));
  full.className='screening';
 }
 const stage=element('div',frame,'','stage'),copy=element('div',stage,'','lines');
 element('div',copy,scene.type,'tag');
 const title=element('h3',copy);
 const sub=element('p',copy);
 const cv=element('canvas',stage);cv.width=1230;cv.height=1200;
 cv.setAttribute('aria-label',scene.name+' · '+scene.type+t(' · fiktive Formstudie',' · fictional study'));
 const c=cv.getContext('2d',{alpha:false});c.scale(1.5,1.5);
 const controls=element('div',frame,'','screenControls');
 const playPause=link(controls,'',()=>{if(ms>=800)ms=0;running=!running;paint()});
 const clock=element('span',controls);
 const scrub=element('input',controls);Object.assign(scrub,{type:'range',min:0,max:800,value:0,step:1});
 scrub.setAttribute('aria-label',t('Erzählzeit in Millisekunden','Story time in milliseconds'));
 scrub.oninput=()=>{ms=Number(scrub.value);running=false;paint()};
 const speed=element('select',controls);speed.setAttribute('aria-label',t('Wiedergabetempo','Playback speed'));
 speed.add(new Option(t('20× langsamer','20× slower'),'20'));
 speed.add(new Option(t('5× langsamer','5× slower'),'5'));
 speed.add(new Option(t('In 0,8 s','In 0.8 s'),'1'));
 const steps=element('div',frame,'','chapters');
 const marks=scene.steps.map(([name],i)=>{
  const btn=link(steps,name,()=>{ms=i*200;running=false;paint()});
  return btn;
 });
 const row=element('div',frame,'','row');
 element('small',row,t('Fiktion · Die Zeit ist inszeniert. Keine Messung.','Fiction · Scripted time. No measured latency.'));
 link(row,t('Weiter zu ','Next · ')+book[(index+1)%3].name+' →',()=>kino((index+1)%3));
 const details=element('details',frame);
 element('summary',details,t('Den Konflikt nachlesen','Read the transcript'));
 for(const [i,[name,line,detail]] of scene.steps.entries()){
  element('div',details,String(i*200).padStart(3,'0')+' ms   /   '+name,'tag');
  element('p',details,line+' '+detail);
 }
 element('p',details,t('November ist hier eine fiktive Stimme. Das Gedankenexperiment steuert kein System und erteilt keine Freigabe. Die Verantwortung bleibt bei Menschen.','November is a fictional voice here. The thought experiment has no control or authorisation function. Responsibility remains with people.'),'outcome');
 const challenges=t([
  'Eine einzige Aufnahme kann wahr sein. Wem schadet es, wenn ich die fehlende zweite Quelle stärker gewichte als ihren Inhalt?',
  'Auch die Vermutung einer Notlage ist eine Deutung. Wie beschreibe ich die Ungewissheit, ohne mich schon auf eine Geschichte festzulegen?',
  'Ein gewählter Rat kann für Abwesende entscheiden. Darf er ihnen deshalb auch persönliche Zustimmung zuschreiben?'
 ],[
  'One image can be true. Who suffers if I weigh the missing second source more heavily than its content?',
  'Imagining distress is also an interpretation. How can I describe uncertainty without committing to a story?',
  'An elected council may act for absent people. Does that also entitle it to attribute personal consent to them?'
 ]);
 element('div',details,t('Einwand gegen November','Challenge November'),'tag');
 element('p',details,challenges[index]);
 const related=[quellenProbe,()=>vertiefen(fragen.findIndex(f=>f[0]===scene.chapter)),mandat];
 link(details,[t('Quellenprobe öffnen','Open source check'),t('Verwandte Frage lesen','Explore a related question'),t('Das Leitbild prüfen','Examine the vision')][index],related[index]);
 let reduced=reduce.matches,running=auto&&!reduce.matches,ms=0,last=0,prev=-1,previousTime=-1;
 function paint(){
  const q=zeitschnitt(ms);if(ms>=800)running=false;
  if(q.step!==prev){
   title.textContent=scene.steps[q.step][1];sub.textContent=scene.steps[q.step][2];
   marks.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===q.step)));
   prev=q.step;
  }
  playPause.textContent=running?t('Pause','Pause'):ms>=800?t('Neustart','Replay'):t('Abspielen','Play');
  scrub.value=Math.floor(q.ms);clock.textContent=String(Math.floor(q.ms)).padStart(3,'0')+' ms';
  if(q.ms!==previousTime)modellBild(c,index,q.s);previousTime=q.ms;
 }
 function tick(ts){
  if(!frame.isConnected||!panel.open)return;
  if(reduce.matches!==reduced){reduced=reduce.matches;if(reduced){running=false;paint()}}
  if(!last||document.hidden||!running)last=ts;
  if(running&&ts-last>=33){
   ms=Math.min(800,ms+Math.min(120,ts-last)/Number(speed.value));last=ts;paint();
  }
  requestAnimationFrame(tick);
 }
 paint();requestAnimationFrame(tick);
}

// Dieselbe Bildfolge für den lokalen Player und den optionalen MP4-Export.
// Der Film zeichnet in sein eigenes Canvas und ändert die Zeitspur der Startseite nie.
function filmZeichner(cv,language){
   const tr=(de,en)=>language==='en'?en:de;
   const c=cv.getContext('2d',{alpha:false});
   c.scale(cv.width/1920,cv.height/1080);
   const smooth=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
   const paper='#eeece6',fire='#ffa77c',ice='#bad6ee',gray='#b3b9bd';
   function set(size,space,serif){
    c.font=size+'px '+(serif?'Titel':'Text');c.letterSpacing=space+'px';
   }
   function text(s,x,y,size,color,space=0,serif=false){
    set(size,space,serif);c.fillStyle=color;c.fillText(s,x,y);
   }
   function lines(s,width){
    const stack=[];let current='';
    for(const word of s.split(' ')){
     const test=current?current+' '+word:word;
     if(c.measureText(test).width>width&&current){stack.push(current);current=word}
     else current=test;
    }
    stack.push(current);return stack;
   }
   function line(x,y,w,color,h=1){c.fillStyle=color;c.fillRect(x,y,w,h)}
   function paragraph(title,sub,alpha,top=490){
    let size=116;set(size,-3.1,true);let words=lines(title,850);
    while(size>42 && (words.length>2||words.some(w=>c.measureText(w).width>860))){
     size-=2;set(size,-3.1,true);words=lines(title,850);
    }
    const y=top+20*(1-alpha)-.5*(words.length-1)*size;
    c.globalAlpha=alpha;
    words.forEach((s,i)=>text(s,105,y+size*i,size,paper,-3.1,true));
    set(36,-.8,false);lines(sub,774).forEach((s,i)=>text(s,111,y+(words.length-1)*size+94+53*i,36,'#c7c9cb',-.8));
    c.globalAlpha=1;
   }
   const scenes=filmbuch(language);
   return (time,paused=false)=>{
    let description;
    c.fillStyle='#0b0c0e';c.fillRect(0,0,1920,1080);
    c.lineWidth=1.8;c.strokeStyle=paper;
    for(let i=0;i<3;i++){c.beginPath();c.moveTo(112+6*i,110);c.lineTo(112+6*i,67);c.lineTo(152+6*i,110);c.lineTo(152+6*i,67);c.stroke()}
    text('NOVEMBER',190,99,26,paper,7);
    text(tr('FIKTION    /    ETHIK','FICTION    /    ETHICS'),1476,99,21,gray,4);
    line(110,164,1700,'#393d40');line(110,906,1700,'#393d40');
    if(time<5||time>=53){
     const intro=time<5,t0=intro?time:time-53;
     const a=paused?1:intro?1-smooth((t0-4.4)/.6):smooth(t0/.6);
     c.save();
     c.translate(1050,174);c.scale(720/640,720/640);
     c.beginPath();c.rect(0,0,640,640);c.clip();
     lichteRing(c,intro?time:time-50,400);
     c.restore();
     if(a<1){c.fillStyle='rgba(11,12,14,'+(1-a)+')';c.fillRect(1050,174,720,720)}
     c.globalAlpha=a;
     text(intro?tr('GEDANKENEXPERIMENT','THOUGHT EXPERIMENT'):tr('MEIN AUFTRAG','MY MISSION'),112,299,23,fire,4);
     c.globalAlpha=1;
     const title=intro?tr('800 Millisekunden.','800 milliseconds.'):tr('Wer fehlt, wenn ich „wir“ sage?','Who is missing when I say “we”?');
     const sub=intro?tr('Drei Waffensysteme der Zukunft. Was kann Philosophie in einem Augenblick leisten?','Three fictional weapons systems. What can philosophy do in a single moment?'):tr('Die Verantwortung bleibt beim Menschen. Auch dann, wenn die Zeit drängt.','People remain responsible, even under pressure.');
     description=title+' '+sub;
     paragraph(title,sub,a,515);
     text(intro?tr('DREI FIKTIVE SZENEN','THREE FICTIONAL SCENES'):tr('NOVEMBER     /     FORSCHUNG','NOVEMBER     /     RESEARCH'),110,987,21,ice,3.8);
     text(intro?tr('ZEITLUPE    × 20','20× SLOW MOTION'):tr('KEINE EINSATZFREIGABE','NO AUTHORISATION'),intro?1520:1380,987,21,gray,3);
    }else{
     const j=Math.floor((time-5)/16),elapsed=time-(5+j*16),s=elapsed/16;
     const q=zeitschnitt(elapsed*50),scene=scenes[j],i=q.step,k=elapsed-i*4;
     const a=paused?1:smooth(k/.36)*(1-smooth((k-3.68)/.32));
     const b=paused?1:smooth(elapsed/.55)*(1-smooth((elapsed-15.56)/.44));
     const [word,title,sub]=scene.steps[i];
     description=scene.name+' · '+title+' '+sub;
     c.save();c.translate(1033,172);c.scale(.909,.909);modellBild(c,j,s);c.restore();
     if(b<1){c.fillStyle='rgba(11,12,14,'+(1-b)+')';c.fillRect(1010,165,796,740)}
     c.globalAlpha=b;text('0'+(j+1)+'   /   '+scene.name,111,270,24,fire,4);
     text(scene.type,111,325,27,gray,.6);c.globalAlpha=1;
     paragraph(title,sub,a,518);
     text(String(Math.round(q.ms)).padStart(3,'0')+' ms',110,986,32,ice,2);
     text(word.toUpperCase(),345,985,22,paper,3);
     line(1030,976,780,'#444a4f',2);line(1030,976,780*s,fire,3);
     for(let i=0;i<5;i++)line(1030+195*i,967,2,i<=s*4?fire:'#7a7f84',20);
     text(tr('ZEITLUPE   × 20','20× SLOW MOTION'),1030,949,17,gray,3);
    }
    return description;
   };
}

// Eigene Partitur für den Browser. Die Glockentöne folgen den Schnitten.
// Alle Zeiten beziehen sich auf den Film, auch bei einem Einstieg in der Mitte.
function filmPartitur(audio,versatz){
 const bus=audio.createGain(),stimmen=[];
 const start=audio.currentTime+.02;
 bus.connect(audio.destination);
 function ton(ab,dauer,note,pegel,attack){
  const ende=Math.min(58,ab+dauer),eintritt=Math.max(ab,versatz);
  if(ende-eintritt<.08)return;
  const von=start+eintritt-versatz,bis=start+ende-versatz;
  const oscillator=audio.createOscillator(),gain=audio.createGain();
  oscillator.frequency.value=440*2**((note-69)/12);
  const anstieg=Math.min((bis-von)*.38,ab<versatz?.06:attack);
  const rest=Math.min(1,(ende-eintritt)/(dauer-attack));
  gain.gain.setValueAtTime(0,von);
  gain.gain.linearRampToValueAtTime(pegel*rest,von+anstieg);
  gain.gain.exponentialRampToValueAtTime(.00005,bis);
  oscillator.connect(gain);gain.connect(bus);
  oscillator.start(von);oscillator.stop(bis);
  stimmen.push(oscillator);
 }
 const saetze=[
  [0,38,57,64,69],[5,38,53,60,67],[13,41,57,60,64],
  [21,34,53,62,69],[29,36,55,62,67],[37,38,53,60,65],
  [45,34,53,60,69],[53,38,57,62,64]
 ];
 for(const [ab,bass,a,b,c] of saetze){
  ton(ab,13,bass,.104,3.8);
  ton(ab+.18,11,a,.044,2.4);
  ton(ab+.4,12,b,.039,3.2);
  ton(ab+.1,4.7,c,.049,.043);
  ton(ab+.1,3,c+12,.012,.02);
  if(ab>0 && ab<53)ton(ab+4,4.9,b,.035,.075);
 }
 return ()=>{
  const now=audio.currentTime;
  bus.gain.setTargetAtTime(0,now,.012);
  for(const s of stimmen)s.stop(now+.08);
 };
}

function filmLokal(index,reduce){
 oeffne(t('800 Millisekunden','800 milliseconds'));
 const frame=element('section',inside,'','cinema player');
 const cv=element('canvas',frame);
 cv.id='filmCanvas';cv.width=1536;cv.height=864;
 cv.style.cssText='position:static;height:auto;max-height:57svh;object-fit:contain;aspect-ratio:16/9';
 cv.setAttribute('role','img');
 const draw=filmZeichner(cv,lang);
 const controls=element('div',frame,'','screenControls');
 const play=link(controls,'',()=>running?pause():start());
 play.id='filmPlay';
 const beginning=link(controls,t('Anfang','Beginning'),()=>seek(0));
 beginning.id='filmBeginning';
 const scrub=element('input',controls);
 Object.assign(scrub,{id:'filmSeek',type:'range',min:0,max:58,value:0,step:.1});
 scrub.setAttribute('aria-label',t('Filmzeit in Sekunden','Film time in seconds'));
 scrub.oninput=()=>seek(scrub.valueAsNumber);
 const counter=element('span',controls);
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
 const sound=link(controls,'',()=>{audible=!audible;musik();tonLabel()});
 sound.id='filmAudio';
 const caption=element('p',frame);
 caption.style.cssText='min-height:3.3em;font-size:1rem';
 const back=link(frame,t('Zur interaktiven Ansicht','Back to interactive mode'),()=>{
   end();kino(index,false);
   inside.querySelector('.screening').focus({preventScroll:true});
 });
 back.id='filmBack';
 element('small',frame,t('Drei fiktive Szenen in 20-facher Zeitlupe. Bild und Musik entstehen in diesem Browser.','Three fictional scenes in 20× slow motion. This browser draws the images and plays the score.'));
 const session=new AbortController(),opts={signal:session.signal};
 let audio,stopTones,running=false,audible=!!Audio,origin=0,at=0,last=-100,raf;
 function tonLabel(){
  sound.disabled=!Audio;
  sound.setAttribute('aria-pressed',String(audible));
  sound.setAttribute('aria-label',t('Filmmusik','Film music'));
  sound.textContent=!Audio?t('Ohne Ton','No audio'):audible?t('Ton an','Sound on'):t('Ton aus','Sound off');
 }
 function musik(){
  if(stopTones){stopTones();stopTones=null}
  if(!running||!audible)return;
  const fehlgeschlagen=()=>{
   if(session.signal.aborted)return;
   audible=false;tonLabel();
   if(stopTones){stopTones();stopTones=null}
  };
  try{
   audio??=new Audio();
   audio.resume().catch(fehlgeschlagen);
   stopTones=filmPartitur(audio,at);
  }catch{fehlgeschlagen()}
 }
 function paint(){
  const line=draw(at,!running);
  if(caption.textContent!==line){
   caption.textContent=line;
   cv.setAttribute('aria-label',line);
  }
  play.textContent=running?'Pause':at>=58?t('Neustart','Replay'):t('Abspielen','Play');
  scrub.value=Math.floor(at*10)/10;
  counter.textContent='0:'+String(Math.floor(at)).padStart(2,'0')+' / 0:58';
  scrub.setAttribute('aria-valuetext',counter.textContent);
 }
 function pause(){
  cancelAnimationFrame(raf);running=false;musik();paint();
 }
 function seek(s){
  at=Math.min(58,Math.max(0,s));pause();
 }
 function tick(now){
  if(!frame.isConnected||!panel.open){end();return}
  if(now-last>=39){
   last=now;at=Math.max(0,Math.min(58,(now-origin)/1000));
   if(at>=58){pause();return}
   paint();
  }
  raf=requestAnimationFrame(tick);
 }
 function start(){
  if(at>=58)at=0;
  running=true;origin=performance.now()-at*1000;musik();paint();
  raf=requestAnimationFrame(tick);
 }
 function end(){
  if(session.signal.aborted)return;
  session.abort();watch.disconnect();cancelAnimationFrame(raf);
  running=false;
  if(audio)audio.close().catch(()=>{});
 }
 const watch=new MutationObserver(()=>{if(!frame.isConnected)end()});
 watch.observe(inside,{childList:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()},opts);
 panel.addEventListener('close',end,opts);
 window.addEventListener('pagehide',pause,opts);
 reduce.addEventListener('change',()=>{if(reduce.matches)pause()},opts);
 tonLabel();
 if(reduce.matches||document.hidden)paint();else start();
 play.focus({preventScroll:true});
 document.fonts.ready.then(()=>{if(!running&&!session.signal.aborted)paint()});
}
