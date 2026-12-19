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
