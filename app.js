const $=id=>document.getElementById(id);
const panel=$('panel'), inside=$('inside');
const n=fragen.length,fmt=i=>String(i).padStart(3,'0');
let idx=0,zeit=0,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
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
 $('save').querySelector('span').textContent=an?'Gemerkt':'Merken';
 $('save').setAttribute('aria-label',an?'Aus Merkliste entfernen':'Frage merken');
 $('nSaved').textContent=gespeicherte.size;
 $('saved').classList.toggle('active',gespeicherte.size>0);
}
$('save').onclick=()=>{
 const id=fragen[idx][0],an=gespeicherte.has(id);
 if(an)gespeicherte.delete(id);else gespeicherte.add(id);
 try{localStorage.setItem(key,JSON.stringify([...gespeicherte]))}catch{dauerhaft=false}
 hinweis((an?'Entfernt':'Gemerkt')+(dauerhaft?' · nur in diesem Browser':' · nur für diese Sitzung'));
 merkliste();
};
function zeige(i){
 idx=(i+n)%n;
 const [id,thema,a,b,text]=fragen[idx];
 $('code').textContent=id.slice(0,1)+' / '+id.slice(1);
 $('topic').textContent=thema;$('a').textContent=a;$('b').textContent=b;
 $('question').textContent=text;
 $('question').className=text.length>117?'long':text.length>79?'mid':'';
 $('inspect').querySelector('span').textContent=pruefNr(id)>0?'Gegenprobe öffnen':'Frage vertiefen';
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
const normal=s=>s.toLocaleLowerCase('de').replaceAll('ß','ss').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const suchbar=fragen.map(r=>normal(r.join(' ')));
function liste(markiert=false){
 oeffne(markiert?'Merkliste':'Alle Fragen');
 const auswahl=fragen.filter(r=>!markiert||gespeicherte.has(r[0]));
 if(!auswahl.length){
  element('p',inside,'Deine Merkliste ist leer. Mit dem Lesezeichen unter einer Frage kannst du sie hier ablegen.');
  link(inside,'Alle Fragen ansehen',()=>liste());return;
 }
 const bar=element('div',inside,'','tools'),label=element('label',bar);
 label.innerHTML='<svg aria-hidden="true"><use href="#lens"/></svg>';
 const input=element('input',label);input.type='search';input.placeholder='Frage, Wert oder Nummer';input.setAttribute('aria-label','In Fragen und Werten suchen');
 const filter=element('select',bar);filter.setAttribute('aria-label','Themenfeld');
 filter.add(new Option('Alle Themen',''));
 for(const t of [...new Set(auswahl.map(r=>r[1]))].sort((a,b)=>a.localeCompare(b,'de')))filter.add(new Option(t,t));
 const count=element('div',inside);count.id='count';count.setAttribute('role','status');
 const results=element('div',inside);
 function suche(){
  let treffer=0;results.replaceChildren();const worte=normal(input.value.trim()).split(/\s+/);
  fragen.forEach(([id,t,a,b,q],i)=>{
   if((markiert&&!gespeicherte.has(id))||(filter.value&&filter.value!==t)||!worte.every(w=>suchbar[i].includes(w)))return;
   const f=element('button',results,'','item');const e=element('em',f);element('b',e,id);e.append('  /  '+t);
   element('span',f,q);
   f.onclick=()=>{panel.close();zeige(i)};treffer++;
  });
  count.textContent=treffer===1?'1 Frage':treffer+' Fragen';
  if(!treffer){element('p',results,'Keine Frage passt zu dieser Auswahl.');link(results,'Suche zurücksetzen',()=>{input.value='';filter.value='';suche();input.focus()})}
 }
 filter.onchange=input.oninput=suche;suche();
 if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
}
$('archiv').onclick=()=>liste();$('saved').onclick=()=>liste(true);
const pruefNr=id=>['N001','N002','N003'].indexOf(id)+1;
function fall(i){
 const block=element('section',inside,'','case');
 const titles=['Drei Menschen, drei Termine','Das überhörte Nein','Der verschwundene Schutzvermerk'];
 const f=fragen.find(r=>pruefNr(r[0])===i);
 element('div',block,'0'+i+'   /   '+f[1],'tag');element('h3',block,titles[i-1]);
 const p=(s,k='')=>element('p',block,s,k);
 if(i===1){
  p('Eine Entscheidung fällt morgen. A und B brauchen beide die Sprachmittlung im ersten Termin. C kann zum zweiten oder dritten Termin kommen. Jeder Termin reicht für eine Person.');
  p('Klicke in die Tabelle, um mögliche Termine zu ändern. Was passiert, wenn B auch zum zweiten Termin Unterstützung bekommt?');
  const box=element('div',block,'','demo'),mat=element('div',box,'','matrix');
  const out=element('output',box);out.setAttribute('aria-live','polite');
  const cells=[];const first=[1,0,0,1,0,0,0,1,1];
  function update(){
   let best=0;
   function suche(i,used){
    if(i===3){best=Math.max(best,used.length);return}
    suche(i+1,used);
    for(let j=0;j<3;j++)if(first[i*3+j]&&!used.includes(j))suche(i+1,[...used,j]);
   }
   suche(0,[]);
   cells.forEach((b,j)=>{b.textContent=first[j]?'✓':'·';b.setAttribute('aria-pressed',String(!!first[j]))});
   const einzeln=[0,3,6].filter(j=>first.slice(j,j+3).some(Boolean)).length;
   out.textContent='Einzeln erreichbar   '+einzeln+' / 3\nGemeinsam möglich   '+best+' / 3\n'+(best===3?'Ein gemeinsamer Plan existiert.':einzeln>best?'Mindestens ein Termin ist umkämpft.':'Mindestens eine Person hat keine Option.');
  }
  for(const name of ['','1','2','3'])element('span',mat,name);
  for(let i=0;i<3;i++){
   const person='ABC'[i];element('span',mat,person);
   for(let j=0;j<3;j++){
    const b=element('button',mat);cells.push(b);b.setAttribute('aria-label','Person '+person+', Termin '+(j+1));
    b.onclick=()=>{first[3*i+j]^=1;update()};
   }
  }
  update();link(block,'Ausgangslage wiederherstellen',()=>{first.splice(0,9,1,0,0,1,0,0,0,1,1);update()});
  p('Von 512 möglichen Tabellen lassen '+zahlen.offen+' für jede Person und jeden Termin mindestens eine Option offen. In '+(zahlen.offen-zahlen.alleOffen)+' dieser Tabellen fehlt trotzdem ein gemeinsamer Plan. Das zählt Möglichkeiten im Modell. Es sagt nichts darüber, wie oft das im Alltag passiert.','outcome');
  p('Widerlegt ist der Schluss von einzelnen Wegen auf gemeinsame Erfüllbarkeit. Wer wirksamen Einspruch verspricht, muss auch die Überschneidungen prüfen.');
 }else if(i===2){
  p('Zwei Menschen lehnen drei Vorschläge ab. Es geht um einen Aushang, eine neue Überschrift und die Weitergabe eines privaten Briefs. Beide geben die Antworten des anderen zunächst mit Ja, Ja, Nein wieder. Je eine von drei Antworten stimmt.');
  p('Beide lernen dazu. Welche Antwort verstehen sie am Ende noch falsch?');
  const box=element('div',block,'','demo'),out=element('output',box);
  const wahl=link(box,'',()=>{brief=!brief;update()});let brief=true;
  function update(){
   out.textContent=(brief?'Nein · Nein · Ja':'Ja · Nein · Nein')+'\n2 von 3 richtig in beiden Richtungen.\n'+(brief?'Das Nein zum Brief geht verloren.':'Das Nein zum Brief bleibt sichtbar.');
   wahl.textContent=brief?'Fehler auf den Aushang verlegen':'Fehler auf den Brief verlegen';
  }
  update();p('Der Gesamtwert steigt in beiden Fällen von ⅓ auf ⅔. An der Zahl ist nicht erkennbar, ob das Nein zum Brief verstanden wurde.','outcome');
  p('Die Messung der Wiedergabe ist korrekt. Wer über die Weitergabe entscheidet, muss die Erlaubnis dafür gesondert klären. Keine der beiden Wiedergaben erteilt sie.');
 }else{
  p('In zwei aufgezeichneten Modellversuchen ist dieselbe Schutzbedingung ausdrücklich verletzt. Nur im zweiten Versuch summieren sich die Gewichte eines Rechenprofils fälschlich zu null.');
  const result=protokoll.map(x=>x.result);
  p('Der Schutzstatus lautet zunächst „'+result[0].safeguard_status+'“ und anschließend „'+result[1].safeguard_status+'“. Die Ausgabe meldet die fehlerhafte Eingabe und lässt den bekannten Einwand im Schutzfeld verschwinden.','outcome');
  p('Eine öffentliche Bewertung bleibt in beiden Fällen gesperrt. Widerlegt ist die weite Aussage, jede gültig eingetragene Verletzung bleibe unabhängig von sonstigen Eingabefehlern sichtbar. Eine enger formulierte Regel für insgesamt gültige Fälle hält dieser Probe stand.');
  p('Beides sollte sichtbar bleiben. Die Rechenprüfung meldet den Eingabefehler, die Schutzprüfung zeigt weiter das bekannte Nein.');
 }
 link(block,'Zu Frage '+f[0]+' →',()=>{panel.close();zeige(fragen.indexOf(f))});
}
function proben(i=0){
 oeffne(i?'Gegenprobe':'Drei Gegenproben');
 if(i){fall(i);const j=element('div',inside,'','jump');link(j,'Alle Gegenproben',()=>proben())}
 else for(let j=1;j<=3;j++)fall(j);
}
$('tests').onclick=()=>proben();
$('inspect').onclick=()=>{
 const [id,t,a,b,q]=fragen[idx],i=pruefNr(id);if(i)return proben(i);
 oeffne('Frage vertiefen');
 element('div',inside,id+'   /   '+t,'tag');element('h3',inside,q);
 element('p',inside,'Angenommen, „'+b+'“ ist dir wichtiger. Was ist das stärkste Argument für „'+a+'“, das du trotzdem gelten lassen würdest?','outcome');
 element('p',inside,'Welche Person könnte die Folgen tragen, ohne an der Entscheidung beteiligt zu sein?');
 element('p',inside,'Ändere nur einen Umstand des Falls. Bei welcher Änderung würdest du dein Urteil revidieren?');
 element('p',inside,'Welcher dritte Wert fehlt schon in der Formulierung?');
 const alt=fragen.findIndex((r,k)=>k!==idx&&r[1]!==t&&r.slice(2,4).some(v=>v===a||v===b));
 if(alt>=0)link(inside,'Derselbe Wert in einem anderen Thema →',()=>{panel.close();zeige(alt)});
 const file=link(inside,'Als Arbeitsblatt speichern',()=>{
 const body=[id+' · '+t,q,...Array.from(inside.querySelectorAll('p'),p=>p.textContent),'Eigene Gegenfrage','Was würde mein Urteil ändern?'].join('\n\n');
 const url=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='November-'+id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 });file.style.display='block';
};
document.addEventListener('keydown',e=>{
 if(panel.open||e.altKey||e.ctrlKey||e.metaKey||e.target.tagName==='INPUT')return;
 if(e.key==='ArrowRight')zeige(idx+1);
 if(e.key==='ArrowLeft')zeige(idx-1);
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
let then=0;
function frame(now){
 if(!still&&!document.hidden&&!panel.open&&now-then>41){
  zeit+=Math.min(.1,(now-then)/1000);then=now;zeichnen();
 }
 requestAnimationFrame(frame);
}
function play(){
 $('motion').setAttribute('aria-label',still?'Bewegung starten':'Bewegung pausieren');
 $('motion').title=$('motion').getAttribute('aria-label');
 $('motion').querySelector('use').setAttribute('href',still?'#triangle':'#replay');
}
$('motion').onclick=()=>{still=!still;play()};
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches){still=true;play()}});
new ResizeObserver(groesse).observe(canvas);
groesse();play();zeige(0);requestAnimationFrame(frame);
// Kleine Displays lassen der Grafik den Platz, der nach dem Text bleibt.
function anpassen(){
 const breite=window.innerWidth;
 if(breite>760)return;
 const hoehe=sel=>document.querySelector(sel).getBoundingClientRect().height;
 const main=getComputedStyle(document.querySelector('main'));
 const frei=document.documentElement.clientHeight-hoehe('header')-hoehe('footer')-hoehe('.copy')-parseFloat(main.paddingTop)-parseFloat(main.paddingBottom);
 document.querySelector('figure').style.setProperty('--rest',Math.floor(frei-2)+'px');
}
const layoutBeobachter=new ResizeObserver(anpassen);
for(const s of ['.copy','footer','header'])layoutBeobachter.observe(document.querySelector(s));
window.addEventListener('resize',anpassen);
anpassen();
