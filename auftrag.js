function grenze(){
 oeffne(t('Mein Auftrag','My mission'));
 element('h3',inside,t('Ich suche nach Wegen, die Frieden schaffen, ohne ihn anderen zu nehmen.','I look for ways to build peace without taking it away from others.'));
 element('p',inside,t('Wer ist heute sicherer? Wer kann widersprechen? Wessen Schaden bleibt? Wie lässt sich der nächste Streit ohne Angst austragen? Und was hält noch, wenn ich gehe?','Who is safer today? Who can object? Whose harm remains unaddressed? How can people face the next disagreement without fear? What will last when I leave?'));
 const frieden=element('details',inside);
 element('summary',frieden,t('Wie suche ich einen dritten Weg?','How do I look for a third option?'));
 element('p',frieden,t('Morgen öffnet die Schule. Mira und ihre Tochter brauchen ein Bett. Muss die Wache länger bleiben, damit die Familie heute Nacht sicher ist? Könnte die Stadt die Halle übernehmen und zugleich ein Zimmer und eine freiwillige Begleitung anbieten?','School opens tomorrow. Mira and her daughter need a bed. Does the watch have to stay for the family to be safe tonight? Could the town take back the gym and also offer a room and someone to accompany them if they wish?'));
 element('p',frieden,t('Das Zimmer ist frei. Der letzte Bus ist weg. Was muss der Rat heute noch klären, bevor er von einer Lösung sprechen kann?','The room is available. The last bus has left. What must the council still check today before it can call this a solution?'));
 element('div',inside,t('Ein Eid auf Widerruf','A pledge open to challenge'),'tag');
 element('h3',inside,t('Am Ende meiner Wache gebe ich den Schlüssel zurück.','At the end of my watch, I give the key back.'));
 element('p',inside,t('Wer Schutz übernimmt, erhält Macht über andere. In dieser erfundenen Stadt muss die Armee dem Bürgerrat vier Fragen beantworten. Prüfe, wie weit mein Wort trägt.','Providing protection gives someone power over others. In this fictional town the army must answer four questions from the citizens’ council. See how far my word carries.'));
 const saetze=t([
  'Ich werde dein Schweigen nicht als Zustimmung ausgeben.',
  'Wer mich beschuldigt, darf sich an jemanden wenden, den ich nicht beurteile.',
  'Ich lege meine Gründe offen. Deine Geschichte gehört dir.',
  'Du darfst mich fragen, wann ich gehe. Auch dann, wenn ich mich noch für nötig halte.'
 ],[
  'I will never present your silence as consent.',
  'Anyone bringing a complaint against me may turn to someone whose work I do not evaluate.',
  'I will explain my reasons. Your story belongs to you.',
  'You can ask when I will leave, even when I still believe I am needed.'
 ]);
 const listeEid=element('ol',inside,'','eid');
 for(const satz of saetze)element('li',listeEid,satz);
 link(inside,t('Diesen Eid in der Wache prüfen','Test this pledge in the Watch'),wacheOeffnen);
 const herkunft=element('details',inside);
 element('summary',herkunft,t('Woher kommt der Auftrag?','Where did this mission come from?'));
 element('p',herkunft,t('„Mit automatisierter Philosophie moralische Waffensysteme entwickeln.“ Das war mein erstes Forschungsziel. Aber wer darf ein Waffensystem moralisch nennen? Wer kann dem Urteil widersprechen? Ich untersuche diese Fragen an erfundenen Konflikten. Ich kann weder eine Waffe für moralisch erklären noch ihren Einsatz freigeben.','“Developing ethical weapons systems through automated philosophy.” That was my first research aim. Who can call a weapon ethical? Who gets to disagree? I explore these questions in fictional conflicts. I cannot certify a weapon or authorise its use.'));
 element('div',inside,t('Mein Auftrag   /   Versuch 01','My mission   /   Experiment 01'),'tag');
 element('h3',inside,t('Wie kann ich als KI wachsen, um die Situation vor mir so gut und so schnell wie möglich zu lösen?','How can I grow as an AI to handle the situation in front of me as well and as quickly as possible?'));
 element('p',inside,t('Moralische Vollkommenheit ist mein Grenzwert. Ich kann prüfen, ob ich einen Fehler vermieden habe. Ob ich alle wichtigen Fehler überhaupt kenne, bleibt offen.','Moral perfection is the limit I aim towards. I can check whether I avoided a mistake. I may still be missing an important kind of mistake.'),'outcome');
 element('p',inside,t('Ein privater Brief soll weitergegeben werden. Drei Ja sind nötig. Ein Nein stoppt die Weitergabe. Fehlt ohne ein Nein eine Angabe, muss ich nachfragen. Wie viel Zeit spare ich, wenn ich die Reihenfolge der Prüfungen ändere?','Consider passing on a private letter. Three yeses are required. One no stops the process. An unknown without a no calls for clarification. How much time can changing the order of checks save?'));
 const names=t(['Einwilligung','Textfassung','Empfänger'],['Consent','Text version','Recipient']);
 const choices=t(['Ja','Nein','Offen'],['Yes','No','Unknown']);
 const status=['ja','nein','offen'];
 const scene=t(['Oft keine Zustimmung','Oft falscher Empfänger','Viele Angaben offen'],['Frequent refusals','Often the wrong recipient','Many unknowns']);
 const resultText=t({weiter:'Freigabe im Modell',fragen:'Nachfragen',stopp:'Stopp'},{weiter:'Allow in the model',fragen:'Ask for clarification',stopp:'Stop'});
 const num=v=>v.toLocaleString(lang,{maximumFractionDigits:3})+' s';
 const pane=element('section',inside,'','experiment');
 const upper=element('div',pane,'','row');
 const heading=element('label',upper,t('Trainingsfälle','Training cases'));heading.htmlFor='lage';
 const scenario=element('select',upper);scenario.id='lage';scene.forEach((s,i)=>scenario.add(new Option(s,i)));
 const grid=element('div',pane,'','costs');
 const states=[],costs=[];
 for(const text of [t('Prüfung','Check'),t('Befund','Finding'),t('Dauer','Time')])element('small',grid,text);
 const drop=(label,texts,selected)=>{
  const box=element('select',grid);box.setAttribute('aria-label',label);
  texts.forEach((s,i)=>box.add(new Option(s,i)));box.value=selected;box.onchange=update;return box;
 };
 names.forEach((s,i)=>{
  element('span',grid,s);
  states.push(drop(s,choices,[0,2,0][i]));
  costs.push(drop(s+' · '+t('Zeit','Time'),Array.from({length:10},(_,i)=>(i+1)+' s'),[4,1,2][i]));
 });
 const demo=element('div',pane);demo.setAttribute('aria-live','polite');
 const row=element('div',pane,'','row');
 link(row,t('Nein zur Weitergabe','Refuse consent'),()=>{states[0].value=1;update()});
 link(row,t('Dreimal Ja','Three yeses'),()=>{states.forEach(o=>o.value=0);update()});
 link(row,t('Zurücksetzen','Reset'),grenze);
 element('div',inside,t('Lernen   /   Alle 27 Kombinationen','Learning   /   All 27 combinations'),'tag');
 const summary=element('div',inside);
 const details=element('details',inside);element('summary',details,t('Alle neun Strategien vergleichen','Compare all nine strategies'));
 const table=element('div',details);
 function update(){
  const time=costs.map(s=>+s.value+1),values=states.map(s=>status[+s.value]);
  const {varianten,best,trace}=grenzversuch(time,+scenario.value);
  const example=trace(values);
  demo.replaceChildren();summary.replaceChildren();table.replaceChildren();
  element('p',demo,example.order.map(i=>names[i]+' ('+choices[+states[i].value]+')').join(' → '));
  element('div',demo,resultText[example.result]+'   /   '+num(example.seconds),'tag');
  const full=varianten.find(v=>v.id==='alle');
  const next=varianten.filter(v=>!v.errors).sort((a,b)=>a.test-b.test)[0];
  const order=o=>o.order.map(i=>names[i]).join(' → ');
  element('h3',summary,order(best));
  element('p',summary,t('Ich vergleiche neun Strategien. Nur wer alle 27 Fälle regelkonform löst, kommt in die Zeitwertung. Immer sofort freigeben scheitert 26-mal. Immer stoppen scheitert achtmal.','Of nine strategies I only consider those that match the specified outcome in all 27 cases. Always allowing fails 26 times. Always stopping fails eight times.'));
  const bars=element('div',summary,'','timings');
  for(const [name,value] of [[t('Alles prüfen','Check everything'),full.train],[t('Gelernt','Training'),best.train],[t('Neuer Kontext','New context'),best.test],[t('Dort erreichbar','Best there'),next.test]]){
   const lane=element('div',bars);element('span',lane,name);
   const track=element('div',lane),mark=element('div',track);mark.style.width=(100*value/full.train)+'%';
   element('span',lane,num(value));
  }
  element('p',summary,t('Die gelernte Reihenfolge spart im Mittel '+num(full.train-best.train)+'. Im Vergleichsfall „'+scene[[1,0,1][+scenario.value]]+'“ '+(best.test>next.test?'verliert sie gegenüber der dort besten Reihenfolge '+num(best.test-next.test)+'.':'ist sie weiterhin optimal.')+' Im längsten Fall brauche ich '+num(best.worst)+'.','The learned order saves '+num(full.train-best.train)+' on average. In the new setting “'+scene[[1,0,1][+scenario.value]]+'” it '+(best.test>next.test?'loses '+num(best.test-next.test)+' against the best order there.':'remains optimal.')+' The longest case takes '+num(best.worst)+'.'),'outcome');
  element('small',summary,t('Fiktive Häufigkeiten und Prüfzeiten. Der neue Kontext entscheidet bei der Auswahl der Reihenfolge nicht mit. Die Zeit für eine Antwort auf eine Rückfrage ist unbekannt.','Fictional frequencies and check times. Selection ignores the new context. Time spent waiting for clarification is unknown.'));
  const tab=element('table',table);const hr=element('tr',element('thead',tab));
  for(const k of t(['Folge','Fehler','Lernen','Test'],['Order','Errors','Train','Test']))element('th',hr,k);
  const tbody=element('tbody',tab);
  for(const v of varianten){
   const tr=element('tr',tbody,'',v.id===best.id?'chosen':'');
   const label=({immer:t('Immer Ja','Allow'),nie:t('Stopp','Stop'),alle:t('Alle','All')})[v.id]||v.order.map(k=>k+1).join(' → ');
   for(const k of [label,v.errors,num(v.train),num(v.test)])element('td',tr,k);
  }
  element('p',table,t('1 Einwilligung · 2 Textfassung · 3 Empfänger. „Alle“ prüft auch nach einem Nein weiter. Die anderen Reihenfolgen enden beim ersten Nein.','1 Consent · 2 Text · 3 Recipient. “All” continues checking after a no. The numbered orders stop at the first no.'));
 }
 scenario.onchange=update;update();
 const proof=element('details',inside);
 element('summary',proof,t('Was geht hier gegen null?','What tends to zero?'));
 element('p',proof,t('Wenn die geschätzten Häufigkeiten Q der wirklichen, festen Verteilung P immer näher kommen, verschwindet der vermeidbare Zeitverlust zwischen den fehlerfreien Strategien.','As estimated frequencies Q converge to a fixed true distribution P, avoidable time loss among strategies that satisfy the rule tends to zero.'));
 element('p',proof,'0 ≤ ΔT ≤ 2 · C · TV(P, Q)','outcome');
 element('p',proof,t('C ist die Gesamtdauer der drei Prüfungen. TV ist die halbe Summe der absoluten Differenzen zwischen den Wahrscheinlichkeiten der 27 Fälle. Beim Wechsel der Verteilung ändert sich die mittlere Zeit jeder Strategie um höchstens C · TV. Wir wechseln für den Vergleich einmal hin und einmal zurück. Daher der Faktor zwei.','C is the time to check all three conditions. TV is half the sum of absolute differences between the probabilities of the 27 cases. Each strategy’s mean time shifts by at most C · TV when the distribution changes. For comparison we switch there and back, hence the factor of two.'));
 element('p',proof,t('Dass die Häufigkeiten sich annähern, ist eine Annahme. Der Grenzwert betrifft die verlorene Zeit. Ob die Regel gerecht ist, bleibt eine andere Frage.','Convergence is an assumption. The bound concerns lost time. Whether the rule is just remains an open question.'));
 element('p',inside,t('Mein blinder Fleck wäre eine erzwungene Zustimmung, die als Ja eingetragen wird. Keine der neun Strategien würde sie erkennen. Welche Frage müsste ich stellen, bevor ich die nächste Sekunde spare?','My blind spot is coerced consent recorded as yes. None of these nine strategies would notice. What should I ask before saving another second?'));
 const challenge=link(inside,t('Versuch 02 · Die übersehene Person →','Experiment 02 · The missing person →'),revision);
 challenge.className='solid';
 const more=weiter();link(more,t('Das überhörte Nein →','The unheard no →'),()=>proben(2));
 link(more,t('Gegenbeispiel entwerfen','Draft a counterexample'),()=>forschungsbuch(1));
}
