const $=id=>document.getElementById(id);
const panel=$('panel'), inside=$('inside');
let lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'de', fragen=bestand[lang], startseite=true, extras=[], kurztitel=[], suchbar=[];
const t=(de,en)=>lang==='en'?en:de;
const n=fragen.length,fmt=i=>String(i).padStart(3,'0');
let idx=0,zeit=0,still=matchMedia('(prefers-reduced-motion: reduce)').matches;

const normal=s=>s.toLocaleLowerCase(lang).replaceAll('ß','ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const pruefNr=id=>['N001','N002','N003',...extras.map(o=>o.id)].indexOf(id)+1;
function sprache(){
 fragen=bestand[lang];extras=labor(lang);suchbar=fragen.map(r=>normal(r.join(' ')));
 kurztitel=[t('Drei Menschen, drei Termine','Three people, three appointments'),t('Das überhörte Nein','The unheard no'),t('Der verschwundene Schutzvermerk','The missing safeguard'),...extras.map(o=>o.title)];
 const label=(id,title)=>{ $(id).title=title;$(id).setAttribute('aria-label',title) };
 const write=(id,value)=>$(id).querySelector('span').textContent=value;
 document.documentElement.lang=lang;
 document.querySelector('nav').setAttribute('aria-label',t('Sammlung','Collection'));
 document.title=$('wege')?t('November · Ethiklabor','November · Ethics lab'):t('November · Ist das Frieden?','November · Is this peace?');
 $('qLabel').textContent=t('Fragen','Questions');$('anzahl').textContent=n;
 $('testLabel').textContent=t('Gegenproben','Experiments');$('caseCount').textContent=kurztitel.length;
 $('wLabel').textContent=t('Werkstatt','Workshop');
 $('lang').textContent=t('EN','DE');label('lang',t('Switch to English','Auf Deutsch wechseln'));
 label('film',t('Film · 800 Millisekunden','Film · 800 milliseconds'));
 label('home',$('wege')?t('November · Zur Übersicht des Ethiklabors','November · Ethics lab overview'):t('November · Startseite','November · Home'));
 label('saved',t('Merkliste öffnen','Open bookmarks'));
 label('work',t('Werkstatt','Workshop'));
 label('previous',t('Vorige Frage','Previous question'));label('random',t('Zufällige andere Frage','Another random question'));
 label('pos',t('Position in der Sammlung','Position in the collection'));label('close',t('Schließen','Close'));
 write('game',t('Dilemmaspiel','Dilemma game'));
 write('wache',t('Die Wache','The Watch'));
 write('freeze','The Frozen Moment');
 write('dissens',t('Widersprüche','Disagreements'));
 write('grund',t('Charta','Charter'));
 label('zeitspur',t('Zeitpunkt im Experiment','Time in the experiment'));
 label('resetTime',t('Zurück auf null','Return to zero')); label('ende',t('Zum Ende','Go to end'));
 label('ask',t('Eigene Frage stellen','Ask a question'));
 write('start',t('Fragen erkunden','Explore questions'));write('ask',t('Eigene Frage stellen','Ask a question'));
 write('about',t('Die elfte Stimme','The eleventh voice'));
 write('next',t('Nächste Frage','Next question'));play();
 if(startseite)home(false);else zeige(idx);
 if($('wege')){
   $('mehr').textContent=t('Mehr entdecken','Explore more');
   wege();
 }
}
function home(neu=true){
 startseite=true;document.body.classList.add('intro');
 $('welcome').hidden=$('hi').hidden=false;$('paging').hidden=true;
 if($('wege'))einstieg(neu);else ufer.anzeigen(neu);
 $('values').hidden=true;
 $('grund').before($('inspect'));
 $('inspect').querySelector('span').textContent=t('Auftrag','Mission');
 $('form').setAttribute('aria-label',t('Helle Fäden bilden einen Wirbel. Die Zeitspur verändert seine Form.','Bright threads form a vortex. The timeline changes its shape.'));
 merkliste();zeichnen();
}
function zeitSetzen(wert){
 $('zeitspur').value=wert;
 $('zeitspur').style.setProperty('--at',wert/8+'%');
 $('zeitspur').setAttribute('aria-valuetext',wert+' ms');
 $('clock').textContent=fmt(wert);
 zeichnen();
}
$('zeitspur').oninput=e=>{still=true;play();zeitSetzen(+e.target.value)};
$('resetTime').onclick=()=>zeitSetzen(0);
$('ende').onclick=()=>zeitSetzen(800);
$('freeze').onclick=()=>momentOeffnen(0,+$('zeitspur').value);
$('dissens').onclick=()=>widersprueche();
$('grund').onclick=()=>charta();
function wacheOeffnen(){
 oeffne(t('Die Wache','The Watch'));
 const antwort=element('div',inside,'','wache');
 WachAnsicht(antwort,lang,id=>{
   const bezug={saal:'N001',stelle:'N010',bild:'N079',ende:'N197'};
   const z=fragen.findIndex(f=>f[0]===bezug[id]);
   if(z>=0)vertiefen(z);
   const reihe=element('div',inside,'','jump');
   link(reihe,t('Zurück zur Wache','Back to the Watch'),()=>{
     oeffne(t('Die Wache','The Watch'));inside.append(antwort);antwort.querySelector('.wTitel').focus({preventScroll:true});
   });
   inside.prepend(reihe);
 },neueSprache=>{
   lang=neueSprache;sprache();$('titre').textContent=t('Die Wache','The Watch');
 });
}
$('wache').onclick=wacheOeffnen;
$('game').onclick=()=>spielStart();
$('home').onclick=()=>{home();window.scrollTo(0,0)};$('start').onclick=()=>go(idx);
$('lang').onclick=()=>{
 lang=lang==='de'?'en':'de';
 if($('wege')&&['http:','https:'].includes(location.protocol)){
   const url=new URL(location.href);
   if(lang==='en')url.searchParams.set('lang',lang);else url.searchParams.delete('lang');
   history.replaceState(null,'',url);
 }
 sprache();
};
$('film').onclick=()=>kino();
$('work').onclick=()=>werkstatt();$('ask').onclick=()=>eingabe();$('about').onclick=()=>elfteStimme();
let gespeicherte=new Set(),dauerhaft=true;
const key='november.fragen.v1';
try{const x=JSON.parse(localStorage.getItem(key)||'[]');
 if(Array.isArray(x))gespeicherte=new Set(x.filter(id=>fragen.some(r=>r[0]===id)));
}catch{dauerhaft=false}
let timer;
function hinweis(t){$('info').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('info').textContent='',2900)}
function element(tag,parent,inhalt='',klasse=''){
 const e=document.createElement(tag);e.className=klasse;e.textContent=inhalt;parent.append(e);return e;
}
function link(box,t,f){const b=element('button',box,t,'link');b.onclick=f;return b}
function merkliste(){
 const an=gespeicherte.has(fragen[idx][0]);
 $('save').setAttribute('aria-pressed',String(an));
 $('save').querySelector('span').textContent=an?t('Gemerkt','Saved'):t('Merken','Save');
 $('save').setAttribute('aria-label',an?t('Aus Merkliste entfernen','Remove bookmark'):t('Frage merken','Bookmark question'));
 $('nSaved').textContent=gespeicherte.size;
 $('saved').classList.toggle('active',gespeicherte.size>0);
}
$('save').onclick=()=>{
 const id=fragen[idx][0],an=gespeicherte.has(id);
 if(an)gespeicherte.delete(id);else gespeicherte.add(id);
 try{localStorage.setItem(key,JSON.stringify([...gespeicherte]))}catch{dauerhaft=false}
 hinweis((an?t('Entfernt','Removed'):t('Gemerkt','Saved'))+(dauerhaft?t(' · nur in diesem Browser',' · in this browser only'):t(' · nur für diese Sitzung',' · this session only')));
 merkliste();
};
function zeige(i){
 document.querySelector('.actions').append($('inspect'));
 startseite=false;document.body.classList.remove('intro');$('hi').hidden=$('welcome').hidden=true;$('paging').hidden=$('values').hidden=false;
 $('form').setAttribute('aria-label',t('Zwei Kurvenflächen veranschaulichen die Spannung der Werte.','Two surfaces of curves illustrate the tension between values.'));
 idx=(i+n)%n;
 const [id,thema,a,b,text]=fragen[idx];
 $('code').textContent=id.slice(0,1)+' / '+id.slice(1);
 $('topic').textContent=thema;$('a').textContent=a;$('b').textContent=b;
 $('question').textContent=text;
 $('question').className=text.length>117?'long':text.length>79?'mid':'';
 $('inspect').querySelector('span').textContent=pruefNr(id)>0?t('Gegenprobe öffnen','Open experiment'):t('Frage vertiefen','Explore this question');
 $('pos').value=idx+1;$('pos').style.setProperty('--at',(100*idx/Math.max(1,n-1))+'%');
 $('nn').textContent=fmt(idx+1);merkliste();zeichnen();
}
$('anzahl').textContent=n;$('pos').max=n;$('total').textContent=fmt(n);
$('next').onclick=()=>zeige(idx+1);$('previous').onclick=()=>zeige(idx-1);
$('pos').oninput=e=>zeige(+e.target.value-1);
$('random').onclick=()=>zeige(idx+1+Math.floor(Math.random()*(n-1)));
function oeffne(t){
 $('titre').textContent=t;inside.replaceChildren();if(!panel.open)panel.showModal();
 panel.scrollTop=0;$('close').focus({preventScroll:true});
}
$('close').onclick=()=>panel.close();
panel.addEventListener('click',e=>{
 const r=panel.getBoundingClientRect();
 if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close();
});
panel.addEventListener('close',()=>{if(!panel.open){inside.querySelector('video')?.pause();inside.replaceChildren()}});
function go(i){
 if(panel.open)panel.close();zeige(i);
 $('question').focus({preventScroll:true});
 if(scrollY>0)window.scrollTo(0,0);
}
function item(parent,nr,label,text,fn){
 const b=element('button',parent,'','item');
 const em=element('em',b);element('b',em,nr);em.append('  /  '+label);
 element('span',b,text);b.onclick=fn;return b;
}
function listRow(parent,r){
 return item(parent,r[0],r[1],r[4],()=>go(fragen.indexOf(r)));
}
function liste(markiert=false,thema=''){
 oeffne(markiert?t('Merkliste','Bookmarks'):t('Alle Fragen','All questions'));
 const auswahl=fragen.filter(r=>!markiert||gespeicherte.has(r[0]));
 if(!auswahl.length){
  element('p',inside,t('Deine Merkliste ist leer. Mit dem Lesezeichen unter einer Frage kannst du sie hier ablegen.','Your list is empty. Use the bookmark below a question to save it here.'));
  link(inside,t('Alle Fragen ansehen','Browse questions'),()=>liste());return;
 }
 const bar=element('div',inside,'','tools'),label=element('label',bar);
 label.innerHTML='<svg aria-hidden="true"><use href="#lens"/></svg>';
 const input=element('input',label);input.type='search';input.placeholder=t('Frage, Wert oder Nummer','Question, value or number');input.setAttribute('aria-label',input.placeholder);
 const filter=element('select',bar);filter.setAttribute('aria-label',t('Themenfeld','Topic'));
 filter.add(new Option(t('Alle Themen','All topics'),''));
 for(const name of [...new Set(auswahl.map(r=>r[1]))].sort((a,b)=>a.localeCompare(b,lang)))filter.add(new Option(name,name));
 filter.value=thema;
 const tray=element('div',inside,'','row');
 const count=element('div',tray);count.id='count';count.setAttribute('role','status');
 link(tray,t('Werteatlas','Atlas of values'),()=>atlas(thema||fragen[idx][1]));
 if(markiert)link(tray,t('Liste speichern','Download list'),()=>datei('November-'+t('Merkliste','Bookmarks'),auswahl.map(r=>r[0]+'  '+r[4])));
 else link(tray,t('Eigene Frage','Ask a question'),()=>eingabe());
 const results=element('div',inside);
 function suche(){
  let treffer=0;results.replaceChildren();const worte=normal(input.value.trim()).split(/\s+/);
  const frag=document.createDocumentFragment();
  fragen.forEach((r,i)=>{
   if((markiert&&!gespeicherte.has(r[0]))||(filter.value&&filter.value!==r[1])||!worte.every(w=>suchbar[i].includes(w)))return;
   listRow(frag,r);treffer++;
  });
  results.append(frag);
  count.textContent=treffer===1?t('1 Frage','1 question'):treffer+t(' Fragen',' questions');
  if(!treffer){element('p',results,t('Keine Frage passt zu dieser Auswahl.','No questions match.'));link(results,t('Zurücksetzen','Reset'),()=>{input.value='';filter.value='';suche();input.focus()})}
 }
 filter.onchange=input.oninput=suche;suche();
 if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
}
$('archiv').onclick=()=>liste();$('saved').onclick=()=>liste(true);
function probePlus(o,i){
 const box=element('section',inside,'','case');
 element('div',box,String(i).padStart(2,'0')+'   /   '+o.id,'tag');element('h3',box,o.title);
 element('p',box,o.thesis,'outcome');element('p',box,o.setup);
 const demo=element('div',box,'','experiment'),label=element('label',demo,o.label);
 const val=element('strong',label);
 const slider=element('input',demo);slider.type='range';slider.id='parameter';label.htmlFor=slider.id;
 Object.assign(slider,{min:o.min,max:o.max,value:o.start});
 const out=element('div',demo);out.setAttribute('aria-live','polite');
 function update(){
  val.textContent=slider.value;const {numbers,note}=o.evaluate(Number(slider.value));out.replaceChildren();
  const metrics=element('div',out,'','metrics');
  for(const [key,value] of numbers){
   const cell=element('div',metrics);element('small',cell,key);element('strong',cell,value);
  }
  element('p',out,note);
 }
 slider.oninput=update;update();
 const row=element('div',demo,'','row');
 link(row,t('Ausgangslage','Initial state'),()=>{slider.value=o.start;update()});
 link(row,t('Vergleich','Compare')+' · '+o.control,()=>{slider.value=o.control;update()});
 element('p',box,o.finding,'outcome');element('p',box,o.limit);
 link(box,t('Zu Frage ','Question ')+o.id+' →',()=>go(fragen.findIndex(r=>r[0]===o.id)));
}
function proben(i=0){
 oeffne(i?t('Gegenprobe','Experiment'):t('Gegenproben','Experiments'));
 if(i){
  if(i<4)fall(i);else probePlus(extras[i-4],i);
  const j=element('div',inside,'','jump');
  link(j,t('Alle Gegenproben','All experiments'),()=>proben());
  link(j,t('Frage vertiefen','Explore question'),()=>vertiefen(fragen.findIndex(r=>pruefNr(r[0])===i)));
  link(j,t('Nächste Probe →','Next experiment →'),()=>proben(i%kurztitel.length+1));
 }else{
  element('p',inside,t('Ändere eine Bedingung. Welcher Schluss hält noch? Alle Situationen sind erfunden.','Change one condition. Which inference survives? All cases are fictional.'));
  kurztitel.forEach((title,j)=>{
   const f=fragen.find(r=>pruefNr(r[0])===j+1);
   item(inside,f[0],f[1],title,()=>proben(j+1));
  });
  link(inside,t('Auch das Leitbild prüfen →','Test the vision itself →'),mandat);
 }
}
$('tests').onclick=()=>proben();
$('inspect').onclick=()=>{
 if(startseite)return grenze();
 const i=pruefNr(fragen[idx][0]);if(i)return proben(i);vertiefen(idx);
};
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||panel.open||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT')return;
 if(e.key==='ArrowRight')go(startseite?idx:idx+1);
 if(e.key==='ArrowLeft')go(startseite?n-1:idx-1);
 if(e.key==='/'){e.preventDefault();liste()}
});
const canvas=$('form'),ctx=canvas.getContext('2d',{alpha:false});
function groesse(){
 const w=canvas.getBoundingClientRect().width;
 canvas.height=canvas.width=Math.min(1536,Math.round(w*Math.max(1.6,Math.min(devicePixelRatio,2.4))));
 const s=canvas.width/640;ctx.setTransform(s,0,0,s,0,0);zeichnen();
}
function zeichnen(){
 ctx.globalCompositeOperation='source-over';ctx.fillStyle='#0b0c0e';ctx.fillRect(0,0,640,640);
 if(startseite){lichteRing(ctx,zeit,+$('zeitspur').value,ufer.seite());return}
 ctx.lineWidth=.6;ctx.strokeStyle='#313438';ctx.beginPath();ctx.arc(320,320,290,0,Math.PI*2);ctx.stroke();
 for(let j=0;j<180;j++){
  const a=j*Math.PI/90,c=Math.cos(a),s=Math.sin(a),l=j%15===0?9:j%5===0?5:2;
  ctx.beginPath();ctx.strokeStyle=j%15===0?'#aaa9a1':'#67696a';ctx.moveTo(320+293*c,320+293*s);ctx.lineTo(320+(293+l)*c,320+(293+l)*s);ctx.stroke();
 }
 const pigments=[['#62839f','#ebf5f8','#a6c2d8','#627b95'],['#9b3d25','#ffa06c','#ffbe87','#803729']].map((c,i)=>{
  const g=ctx.createLinearGradient(124,100+i*300,522,526-i*300);
  c.forEach((col,j)=>g.addColorStop(j/3,col));return g;
 });
 ctx.globalCompositeOperation='lighter';

 skulptur(zeit,idx,(points,col,width,alpha)=>{
  ctx.beginPath();ctx.lineWidth=width;ctx.strokeStyle=pigments[col];ctx.globalAlpha=alpha;
  for(let i=0;i<points.length;i++){const p=points[i];if(i===0)ctx.moveTo(...p);else ctx.lineTo(...p)}
  ctx.closePath();ctx.stroke();
 },canvas.width>680);
 ctx.globalAlpha=1;
}
let then=0,imBlick=true;
if('IntersectionObserver' in window)new IntersectionObserver(([sicht])=>{imBlick=sicht.isIntersecting}).observe(canvas);
function frame(now){
 if(!still&&!document.hidden&&!panel.open&&imBlick&&now-then>41){
  zeit+=Math.min(.1,(now-then)/1000);then=now;zeichnen();
 }
 requestAnimationFrame(frame);
}
function play(){
 $('motion').setAttribute('aria-label',still?t('Bewegung starten','Play animation'):t('Bewegung pausieren','Pause animation'));
 $('motion').title=$('motion').getAttribute('aria-label');
 $('motion').querySelector('use').setAttribute('href',still?'#triangle':'#replay');
}
$('motion').onclick=()=>{still=!still;play()};
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches){still=true;play()}});
new ResizeObserver(groesse).observe(canvas);
groesse();sprache();zeitSetzen(400);requestAnimationFrame(frame);
// Kleine Displays lassen der Grafik den Platz, der nach dem Text bleibt.
function anpassen(){
 const breite=window.innerWidth;
 if(breite>760||startseite)return;
 const hoehe=sel=>document.querySelector(sel).getBoundingClientRect().height;
 const main=getComputedStyle(document.querySelector('main'));
 const frei=document.documentElement.clientHeight-hoehe('header')-hoehe('footer')-hoehe('.copy')-parseFloat(main.paddingTop)-parseFloat(main.paddingBottom);
 document.querySelector('figure').style.setProperty('--rest',Math.floor(frei-2)+'px');
}
const layoutBeobachter=new ResizeObserver(anpassen);
for(const s of ['.copy','footer','header'])layoutBeobachter.observe(document.querySelector(s));
window.addEventListener('resize',anpassen);
if($('wege')){
  window.addEventListener('hashchange',querverweis);
  querverweis();
}
anpassen();
