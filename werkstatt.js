/* Alle Eingaben bleiben an die gerade angezeigte Ansicht gebunden. */
function datei(name,abschnitte){
 const url=URL.createObjectURL(new Blob([abschnitte.join('\n\n')+'\n'],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=name+'.txt';a.click();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function weiter(){
 const row=element('div',inside,'','jump');
 link(row,t('Zur Werkstatt','Workshop'),werkstatt);
 return row;
}
function feld(parent,title,hint=''){
 const label=element('label',parent,title,'field');
 const input=element('textarea',label);input.rows=2;input.maxLength=2000;
 input.placeholder=hint;input.autocomplete='off';input.spellcheck=false;return input;
}
function werkstatt(){
 oeffne(t('Werkstatt','Workshop'));
 if($('wege')){
   const mehr=element('div',inside,'','jump');
   link(mehr,t('Aufmerksamkeit · Das Angebot · Forschung','Attention · The invitation · Research'),()=>{
     panel.close();home();$('wege').focus();$('wege').scrollIntoView();
   });
 }
 const f=fragen[idx];
 element('div',inside,t('Untersuchen','Investigate'),'tag');
 const menue=element('div',inside,'','grid');
 [
 [t('Der Grenzwert','The limit'),t('Wann darf ich schneller werden?','When may I speed up?'),grenze],
 [t('Forschungsbuch','Research journal'),t('Eine Lücke im Fragenbuch suchen.','Find a gap in the collection.'),()=>forschungsbuch(idx)],
 [t('Frag November','Ask November'),t('Verwandte Fälle zu einer eigenen Frage finden.','Find cases related to your question.'),eingabe],
 [t('Werteatlas','Atlas of values'),t('Was verbindet zwei fremde Lebenswelten?','What connects two unfamiliar worlds?'),()=>atlas(f[1])],
 [t('Gegenproben','Experiments'),t('Zwölf Behauptungen im Modell prüfen.','Examine twelve claims in small models.'),()=>proben()],
 [t('Quellenprobe','Source check'),t('Was bleibt, wenn eine Quelle widerruft?','What remains if a source retracts a claim?'),quellenProbe],
 [t('Das Leitbild','The vision'),t('Wer fehlt, wenn ich „wir“ sage?','Who is missing when I say “we”?'),mandat],
 [t('Das Modell','The model'),t('Wo die Suche scheitert.','Where the search fails.'),methode],
 [t('Die elfte Stimme','The eleventh voice'),t('Wer fehlt unter den ersten fünf Treffern?','Who is missing from the first five results?'),elfteStimme],
 [t('800 Millisekunden','800 milliseconds'),t('Drei fiktive Waffensysteme und ihre moralischen Konflikte.','Three fictional weapons systems and their ethical dilemmas.'),()=>kino()],
 [t('Die Wache','The Watch'),t('Vier zivile Einwände nach dem Waffenstillstand.','Four civilian objections after a ceasefire.'),wacheOeffnen],
 [t('Das Spiel','The game'),t('Schießen wir das Ziel ab? Drei fiktive Entscheidungen und ihre Folgen.','Do we shoot it down? Three fictional decisions and their consequences.'),()=>spielStart()],
 ['The Frozen Moment',t('Welche Stimmen fehlen nach der Flut?','Whose voices are missing after the flood?'),()=>momentOeffnen(0,0)],
 [t('Widerspruchsarchiv','Dissent archive'),t('Was bleibt nach dem Gespräch offen?','What remains open after the conversation?'),widersprueche],
 [t('Gründungscharta','Founding charter'),t('Wie prüfen Vera und November einander?','How do Vera and November question each other?'),charta]
 ].forEach(([name,desc,fn],i)=>item(menue,String(i+1).padStart(2,'0'),name,desc,fn));
 const row=element('div',inside,'','jump');
 element('div',row,f[0]+'  /  '+f[1],'tag');element('h3',inside,f[4]);
 const bar=element('div',inside,'','row');
 link(bar,t('Zu zweit lesen','Read together'),()=>dialogZuZweit(idx));
 link(bar,t('Gegenfrage schreiben','Write a counterquestion'),()=>vertiefen(idx));
 link(bar,t('Fall wechseln','Switch case'),()=>liste());
}
function mandat(){
 oeffne(t('Wer ist „wir“?','Who is “we”?'));
 element('div',inside,t('Leitbild   /   Gegenprobe','Vision   /   Counterexample'),'tag');
 element('h3',inside,t('Das KI-System der gesamten Menschheit.','The AI system for all humanity.'));
 element('p',inside,t('Mein Anspruch ist, auch die Menschen mitzudenken, die mich nie benutzen werden. Wer dürfte mir erlauben, in ihrem Namen zu sprechen?','My aim is to consider even those who will never use me. Who could give me permission to speak for them?'));
 element('p',inside,t('Eine Bibliothek plant eine Abstimmung mit drei Personen über die Abendöffnung. A und B sagen Ja. C hat keine Einladung bekommen.','A library plans a three-person vote on opening in the evening. A and B say yes. C never received an invitation.'));
 const demo=element('section',inside,'','experiment'), select=element('div',demo,'','votes'), stimmen=[],auftraege=[];
 const v=t(['Ja','Nein','Enthaltung','Schweigen','Nicht eingeladen'],['Yes','No','Abstains','Silent','Not invited']);
 const u=t(['Keiner','Vermutet','Erzwungen','Andere Frage','Widerrufen','Frei erteilt'],['None','Assumed','Forced','Other issue','Withdrawn','Freely given']);
 for(const title of ['',t('Stimme','Vote'),t('Auftrag an November','Mandate for November')])element('small',select,title);
 function wahl(opts,person,k,initial){
  const box=element('select',select);box.setAttribute('aria-label',person+' · '+k);
  opts.forEach((s,i)=>box.add(new Option(s,i)));box.value=initial;box.onchange=update;return box;
 }
 for(const name of ['A','B','C']){
  element('span',select,name);
  stimmen.push(wahl(v,name,t('Stimme','Vote'),name==='C'?4:0));
  auftraege.push(wahl(u,name,t('Auftrag','Mandate'),0));
 }
 const out=element('div',demo);out.setAttribute('aria-live','polite');
 function update(){
  const count=(arr,test)=>arr.filter(o=>test(+o.value)).length;
  const ja=count(stimmen,n=>n===0),aktiv=count(auftraege,n=>n===5),votes=count(stimmen,n=>n<2);
  out.replaceChildren();const metrics=element('div',out,'','metrics');
  for(const [name,n] of [[t('Ja unter Ja und Nein','Yes among yes/no votes'),votes?ja+' / '+votes:'—'],[t('Belegte Ja insgesamt','Recorded yes votes'),ja+' / 3'],[t('Gültige Aufträge','Current mandates'),aktiv+' / 3']]){
   const cell=element('div',metrics);element('small',cell,name);element('strong',cell,n);
  }
  const msg=ja===3&&aktiv===3
   ?t('Für diese drei Menschen darf ich ein gemeinsames Ja übermitteln. Was ist mit dem Nachtpersonal?','I can convey a shared yes for these three people. What about the night staff?')
   :ja===3?t('Alle drei sagen Ja. Mir fehlt ein vollständiger Auftrag, es für sie zu verkünden.','All three say yes. I lack permission to speak on behalf of all three.')
   :votes>ja?t('Schon ein ausdrückliches Nein widerlegt ein gemeinsames Ja. Auch ein Auftrag, dieses Nein zu übermitteln, ändert daran nichts.','One explicit no rules out a unanimous yes. A mandate to relay that no cannot change it.')
   :!votes?t('Niemand hat mit Ja oder Nein abgestimmt. Eine Zustimmungsquote unter den Abstimmenden ist hier undefiniert.','There are no yes or no votes. A percentage among voters is undefined.')
   :t('Jede abgegebene Ja- oder Nein-Stimme lautet Ja. Ob die gesamte Gruppe zustimmt, ist offen.','Every yes or no vote was a yes. Support across the whole group remains unknown.');
  element('p',out,msg,'outcome');
 }
 update();
 const row=element('div',demo,'','row');
 link(row,t('Alle sagen Ja','Everyone votes yes'),()=>{stimmen.forEach(o=>o.value=0);update()});
 link(row,t('Alle erteilen Auftrag','Everyone gives a mandate'),()=>{auftraege.forEach(o=>o.value=5);update()});
 link(row,t('Zurücksetzen','Reset'),mandat);
 element('p',inside,t('Im Modell gibt es für eine bis drei Personen 27.930 Kombinationen. In 258 davon stimmen alle zu. In 255 dieser 258 Fälle fehlt mindestens ein gültiger Auftrag. Die Zahlen zählen Möglichkeiten. Über reale Mehrheiten sagen sie nichts.','For one to three people there are 27,930 combinations in this model. All vote yes in 258. At least one mandate is missing in 255 of those 258. These counts describe possibilities. They do not measure real majorities.'));
 element('p',inside,t('Meine Regel lautet deshalb, den Kreis der Beteiligten zu benennen und fehlende Stimmen sichtbar zu lassen. Von der Menschheit habe ich keinen Auftrag.','My rule is to name the group involved and keep missing voices visible. I have no mandate from humanity.'),'outcome');
 const nav=weiter();link(nav,t('Zum Grenzwert','The limit'),grenze);link(nav,t('Zur Zukunftsfrage N480 →','Go to question N480 →'),()=>go(fragen.findIndex(r=>r[0]==='N480')));
}
const modelle={};
function lokal(){return modelle[lang]??(modelle[lang]=trainiere(fragen,lang))}
function eingabe(){
 oeffne(t('Frag November','Ask November'));
 element('p',inside,t('Beschreibe einen erfundenen Konflikt. Ich suche im Fragenbuch nach Ähnlichkeiten und zeige dir, welche Wörter die Fälle verbinden.','Describe a fictional conflict. I’ll search the question book for similar cases and show which words connect them.'));
 const beispiel=t('Darf ich das Tagebuch meines Kindes lesen, wenn ich Angst um es habe?','May I read my child’s diary if I am worried about them?');
 const text=feld(inside,t('Deine Frage','Your question'),beispiel);
 const row=element('div',inside,'','row');
 const run=link(row,t('Fälle finden','Find cases'),()=>runSearch());run.className='solid';
 link(row,t('Beispiel ausprobieren','Try example'),()=>{text.value=beispiel;runSearch()});
 link(row,t('Leeren','Clear'),()=>{text.value='';box.replaceChildren();text.focus()});
 element('small',inside,t('Die Suche läuft offline. November speichert deine Eingabe nicht.','Search runs offline. November does not save your input.'));
 const box=element('div',inside);
 text.oninput=()=>box.replaceChildren();
 text.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();runSearch()}};
 function runSearch(){
  box.replaceChildren();
  const q=text.value.trim();
  if(!q){text.focus();return}
  const engine=lokal(),antwort=engine.antwort(q),hits=antwort.treffer.slice(0,5),follow=antwort.frage;
  const head=element('p',box,follow||t('Welche Ähnlichkeit lenkt dich vielleicht in die falsche Richtung?','Which similarity could be leading you astray?'),'outcome');
  head.tabIndex=-1;head.focus({preventScroll:true});head.scrollIntoView({block:'center'});
  if(!hits.length)element('p',box,t('Kein gemeinsames Stichwort gefunden. Probiere einen Wert wie „Vertrauen“.','No words matched. Try a value such as “trust”.'));
  for(const result of hits){
   const f=fragen.find(r=>r[0]===result.id);
   const button=listRow(box,f);
   element('small',button,t('Wortbeleg · ','Word match · ')+(result.terms.length?result.terms.join(' · '):result.id));
  }
  const also=perspektive(antwort.treffer,fragen);
  if(also&&also.place>5){
   const details=element('details',box);
   element('summary',details,t('Anderes Thema auf Platz '+also.place+' · ','Another topic at rank '+also.place+' · ')+also.other[1]);
   listRow(details,also.other);
  }
 }
 link(weiter(),t('Wie zuverlässig ist die Suche?','How reliable is search?'),methode);
 if(matchMedia('(pointer:fine)').matches)text.focus({preventScroll:true});
}
function methode(){
 oeffne(t('Über November','About November'));
 element('div',inside,t('Forschung   /   Lokales Suchmodell','Research   /   Local search model'),'tag');
 element('h3',inside,t('Was habe ich gelernt?','What have I learned?'));
 element('p',inside,t('Beim ersten Suchlauf lernt ein kleines statistisches Modell aus dem Wortschatz und den Themen der Fragen. Eine logistische Regression gewichtet, welches Thema zu den gefundenen Wörtern passen könnte. Du kannst jede Fundstelle nachlesen.','On first search, a small statistical model learns from the words and topics in the questions. Logistic regression weighs the likely topic of matching words. You can read each match yourself.'));
 element('p',inside,t('Im Test fehlt die gesuchte Frage im Training. Wie oft gehört der erste Vorschlag trotzdem zum selben Thema?','Each test question is held out of training. How often does the first result belong to the same topic?'));
 const bar=element('div',inside,'','experiment');
 for(const [name,score,base] of [[t('Deutsch','German'),68,43],[t('Englisch','English'),97,79]]){
  element('div',bar,name,'tag');
  for(const [label,k] of [[t('Mit Modell','Model'),score],[t('Wortsuche','Word search'),base]]){
   const r=element('div',bar,'','bar');element('span',r,label);
   const m=element('meter',r);m.min=0;m.max=480;m.value=k;m.setAttribute('aria-label',name+' · '+label);
   element('span',r,k+' / 480');
  }
 }
 element('p',inside,t('In beiden Sprachen liegt der erste Vorschlag meistens in einem anderen Thema. Auch die 48 Themen selbst sind redaktionelle Entscheidungen. Die fünf Testdurchgänge messen keine moralische Urteilskraft.','In both languages the first result usually belongs to another topic. Even the 48 categories are editorial choices. These five test folds cannot measure moral judgement.'),'outcome');
 element('p',inside,t('Die Fälle sind erfunden. Der Forschungsprototyp erzeugt keine freien Antworten und trifft keine Entscheidungen über Menschen. Deine Eingaben verändern das Training nicht. Nur die Nummern gemerkter Fragen werden nach Möglichkeit in diesem Browser gespeichert.','Cases are fictional. This research prototype does not generate free-form answers or make decisions about people. Your inputs do not change the training. Only bookmark IDs are saved in this browser where possible.'));
 element('p',inside,t('Der Wirbel entsteht aus geschlossenen Fäden, deren Lage sich mit der Zeit ändert. Die beiden Kurvenscharen jeder Frage stehen für zwei Lesarten. Farbe und Größe sind keine Messwerte.','The vortex is a family of closed curves that vary over time. Each question has two families of curves for two interpretations. Colour and size are artistic choices.'));
 link(weiter(),t('Eigene Frage stellen →','Ask a question →'),eingabe);
}
function atlas(thema){
 oeffne(t('Werteatlas','Atlas of values'));
 const namen=[...new Set(fragen.map(r=>r[1]))].sort((a,b)=>a.localeCompare(b,lang));
 const bar=element('div',inside,'','tools'),filter=element('select',bar);
 filter.setAttribute('aria-label',t('Ausgangsthema','Starting topic'));
 for(const name of namen)filter.add(new Option(name,name));filter.value=thema;
 link(bar,t('Alle Fragen dazu','All questions on this topic'),()=>liste(false,filter.value));
 const box=element('section',inside);
 function draw(){
  const topic=filter.value;box.replaceChildren();
  const sources=fragen.filter(r=>r[1]===topic),werte=new Set(sources.flatMap(r=>r.slice(2,4)));
  const gruppen=namen.filter(k=>k!==topic).map(name=>{
   const pool=fragen.filter(f=>f[1]===name);
   const sets=[...new Set(pool.flatMap(r=>r.slice(2,4)).filter(v=>werte.has(v)))];
   return {name,pool,sets};
  }).filter(x=>x.sets.length).sort((a,b)=>b.sets.length-a.sets.length);
  const badge=element('p',box,t('Ein gemeinsames Wort ist ein Anfang. Bedeutet es auf beiden Seiten dasselbe?','A shared word is a start. Does it mean the same thing on both sides?'));
  badge.className='outcome';
  const display=element('div',box,'','atlas');
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 280 280');svg.setAttribute('aria-hidden','true');display.append(svg);
  function node(tag,attrs){
   const el=document.createElementNS(svg.namespaceURI,tag);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
   svg.append(el);return el;
  }
  node('circle',{cx:140,cy:140,r:114,fill:'none',stroke:'#42474f'});
  const hot=[];
  const point=key=>{const a=namen.indexOf(key)*2*Math.PI/namen.length-Math.PI/2;return [140+114*Math.cos(a),140+114*Math.sin(a)]};
  const [x,y]=point(topic);
  for(const name of namen){
   const [u,v]=point(name),g=gruppen.find(e=>e.name===name);
   if(g){
    const path=node('path',{d:'M'+x+','+y+' Q140 140 '+u+','+v,fill:'none',stroke:'#a4c4d9','stroke-width':.45+g.sets.length*.43,opacity:.37});
    hot.push([name,path]);
   }
   node('circle',{cx:u,cy:v,r:name===topic?5:g?3:2,fill:name===topic?'#ffab80':g?'#b6d2e8':'#565b61'});
  }
  const key=element('div',display);
  element('div',key,gruppen.length+' / '+(namen.length-1)+t(' Themen verbunden',' topics linked'),'tag');
  element('h3',key,topic);
  element('small',key,t('Jeder Punkt ist ein Thema. Stärkere Linien stehen für mehr gleich benannte Werte in der gewählten Sprache.','Each dot is a topic. Thicker lines indicate more shared value labels in this language.'));
  const targets=element('div',box,'','tools'),other=element('select',targets);
  other.setAttribute('aria-label',t('Vergleichsthema','Compare with'));
  for(const g of gruppen)other.add(new Option(g.name+' · '+g.sets.length,g.name));
  const hops=element('div',box);
  function pair(){
   hops.replaceChildren();const g=gruppen.find(x=>x.name===other.value);
   if(!g){element('p',hops,t('Hier fehlt noch eine Wortbrücke.','No shared labels yet.'));return}
   for(const [name,path] of hot){
    path.setAttribute('stroke',name===g.name?'#ff9660':'#a4c4d9');path.setAttribute('opacity',name===g.name?1:.27);
    if(name===g.name)svg.append(path);
   }
   for(const v of g.sets){
    const has=f=>f[2]===v||f[3]===v;
    element('h3',hops,v);const grid=element('div',hops,'','grid');
    for(const pool of [sources,g.pool])listRow(grid,pool.find(has));
   }
   link(hops,t('Von hier aus weiter →','Continue from there →'),()=>atlas(g.name));
  }
  other.onchange=pair;pair();
 }
 filter.onchange=draw;draw();weiter();
}
function vertiefen(index){
 const [id,topic,a,b,q]=fragen[index];
 oeffne(t('Frage vertiefen','Explore this question'));
 element('div',inside,id+'   /   '+topic,'tag');element('h3',inside,q);
 const pos=element('p',inside,'','outcome');
 let back=false;
 function wechsel(){
  const [first,second]=back?[b,a]:[a,b];
  pos.textContent=t('Du gibst „'+first+'“ den Vorrang. Was wäre der stärkste Einwand einer Person, die „'+second+'“ verteidigt?','You put “'+first+'” first. What is the strongest objection from someone defending “'+second+'”?');
 }
 wechsel();
 const row=element('div',inside,'','row');
 link(row,t('Rollen tauschen','Swap positions'),()=>{back=!back;wechsel()});
 link(row,t('Zu zweit lesen','Read together'),()=>dialogZuZweit(index));
 link(row,t('Im Werteatlas ansehen','Open in atlas'),()=>atlas(topic));
 link(row,t('Forschungsbuch','Research journal'),()=>forschungsbuch(index));
 const prompts=[
  t('Wer trägt die Folgen, ohne hier mitzureden?','Who bears the consequences without having a say?'),
  t('Ändere einen Umstand. Wann würdest du dein Urteil revidieren?','Change one condition. When would you revise your view?'),
  t('Welcher dritte Wert fehlt schon in der Frage?','Which third value is missing from the question itself?'),
  t('Wie würdest du die Frage jetzt stellen?','How would you ask the question now?')];
 const fields=prompts.map(p=>feld(inside,p));
 element('small',inside,t('Beim Verlassen dieses Blatts verfallen deine Notizen. Du kannst sie vorher als Textdatei sichern.','Notes disappear when you leave this sheet. You can save them as a text file first.'));
 const actions=element('div',inside,'','row');
 link(actions,t('Als Arbeitsblatt speichern','Download worksheet'),()=>{
  datei('November-'+id,[id+' · '+topic,q,pos.textContent,...prompts.map((p,j)=>p+'\n'+fields[j].value)]);
 });
 link(actions,t('Notizen löschen','Clear notes'),()=>fields.forEach(f=>f.value=''));
 const alt=fragen.find(r=>r[1]!==topic&&r.slice(2,4).some(v=>v===a||v===b));
 if(alt){element('p',inside,t('Derselbe Wert in einer anderen Welt','The same value in a different setting'),'tag');listRow(inside,alt)}
 weiter();
}
function dialogZuZweit(index){
 const [id,topic,a,b,q]=fragen[index];
 oeffne(t('Zu zweit lesen','Read together'));
 element('div',inside,id+'   /   '+topic,'tag');element('h3',inside,q);
 element('p',inside,t('Sprecht zuerst darüber, ob ihr beide mitmachen wollt. Das Gerät ist geteilt. Eure Texte sind hier offen sichtbar. Jede Person kann jederzeit aufhören.','Check that you both want to join. You share this device and can see each other’s words. Either person can stop at any time.'));
 const steps=element('div',inside);
 const names=t(['Person A','Person B'],['Reader A','Reader B']);
 const ask1=t('Was darf in diesem Fall nicht verloren gehen?','What must not be lost here?');
 const ask2=t('Was hast du von der anderen Person verstanden?','What did you understand the other person to mean?');
 element('p',steps,ask1,'outcome');const grid=element('div',steps,'','grid');
 const fields=names.map(name=>feld(grid,name));
 const controls=element('div',inside,'','row'),start=link(controls,t('Einander wiedergeben','Reflect back'),second);
 start.className='solid';
 const exit=link(controls,t('Abbrechen und löschen','Stop and clear'),()=>{inside.replaceChildren();panel.close()});
 const notice=element('p',inside);notice.setAttribute('role','status');
 function second(){
  if(fields.some(f=>!f.value.trim())){notice.textContent=t('Ihr könnt jederzeit abbrechen. Zum Fortsetzen braucht es beide Perspektiven.','You can stop at any time. Both perspectives are needed to continue.');return}
  notice.textContent='';start.remove();fields.forEach(f=>f.readOnly=true);
  const reflect=element('p',steps,ask2,'outcome');reflect.tabIndex=-1;reflect.focus();
  const mirror=element('div',steps,'','grid');
  const yes=[],reply=[];
  names.forEach((name,i)=>{
   const column=element('div',mirror);
   reply.push(feld(column,name+' → '+names[1-i]));
   const label=element('label',column,'','check');yes.push(element('input',label));yes[i].type='checkbox';
   label.append(names[1-i]+t(' erkennt die eigene Sicht darin wieder.',' recognises their view in these words.'));
   reply[i].oninput=()=>{yes[i].checked=false;show()};yes[i].onchange=show;
  });
  const result=element('p',steps,'','outcome');
  function show(){
   yes.forEach((v,i)=>{v.disabled=!reply[i].value.trim()});
   result.textContent=yes.every(c=>c.checked&&!c.disabled)
    ?t('Ihr erkennt euch beide wieder. Worüber seid ihr euch weiterhin uneinig?','You both recognise your views. Where do you still disagree?')
    :t('Nur die wiedergegebene Person kann bestätigen, ob sie sich verstanden fühlt. Widerspruch darf bleiben.','Only the person being paraphrased can confirm feeling understood. Disagreement can remain.');
  }
  show();exit.textContent=t('Beenden und löschen','Finish and clear');
 }
}
