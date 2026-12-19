/* Die Position stammt aus der Rangliste, nicht aus einer fest eingetragenen ID. */
function perspektive(hits,rows){
 const byId=new Map(rows.map(row=>[row[0],row]));
 const first=byId.get(hits[0]?.id);
 if(!first)return null;
 const at=hits.findIndex(hit=>byId.has(hit.id)&&byId.get(hit.id)[1]!==first[1]);
 return at<0?null:{first,other:byId.get(hits[at].id),place:at+1};
}
function elfteStimme(){
 oeffne(t('Die elfte Stimme','The eleventh voice'));
 element('div',inside,t('Eine Probe mit der englischen Suche','An experiment with the English search'),'tag');
 element('h3',inside,t('Ich wachse, bis ich die elfte Stimme höre.','I grow until I hear the eleventh voice.'));
 element('p',inside,t('Eine Klasse fragt „Was ist Zugehörigkeit?“ Ich suche dazu auf Englisch nach „What is belonging?“. Wie weit muss ich lesen, bis ein anderes Thema auftaucht?','A class asks “What is belonging?” How far must I read before a different topic appears?'));
 const model=modelle.en??(modelle.en=trainiere(bestand.en,'en'));
 const list=model.suche('What is belonging?',bestand.en.length);
 const probe=perspektive(list,fragen);
 if(!probe){element('p',inside,t('Kein zweites Thema gefunden.','No second topic found.'));weiter();return}
 const {first,other,place}=probe;
 const box=element('section',inside,'','experiment'),slider=element('input',box);
 Object.assign(slider,{type:'range',min:1,max:place,value:Math.min(5,place),id:'weite'});
 slider.setAttribute('aria-label',t('Anzahl der betrachteten Treffer','Number of results considered'));
 const dots=element('div',box,'','stimmen');dots.setAttribute('aria-hidden','true');
 for(let i=0;i<place;i++)element('i',dots);
 const status=element('p',box);status.setAttribute('aria-live','polite');
 const row=element('div',box,'','row');
 link(row,t('Erste fünf','First five'),()=>{slider.value=5;paint()});
 link(row,t('Anderes Thema zeigen','Reveal another topic'),()=>{slider.value=place;paint()});
 const cards=element('div',inside);
 function paint(){
  const k=+slider.value,seen=k===place;
  Array.from(dots.children).forEach((dot,i)=>{dot.className=i<k?(i===place-1?'found':'on'):''});
  status.textContent=seen?t('Platz '+place+' · Zum ersten Mal geht es auch um „'+other[1]+'“.','At rank '+place+', “'+other[1]+'” appears for the first time.')
   :t('Bis Platz '+k+' erscheint nur „'+first[1]+'“.','Through rank '+k+', only “'+first[1]+'” appears.');
  cards.replaceChildren();listRow(cards,first);
  if(seen){
   listRow(cards,other);
   element('p',cards,t('Darf ein Kind dazugehören, ohne seine Flucht erklären zu müssen? Auch wenn ich die Frage finde, steht mir seine Antwort nicht zu.','Can a child belong without explaining why they fled? Finding the question does not entitle me to their answer.'),'outcome');
  }
 }
 slider.oninput=paint;paint();
 element('small',inside,t('Die Balken stehen für Treffer im Katalog. Sie messen weder Zustimmung noch die Bedeutung eines Menschen.','Bars represent catalogue results. They measure neither agreement nor a person’s worth.'));
 const nav=weiter();
 link(nav,t('Wer fehlt, wenn ich „wir“ sage?','Who is missing when I say “we”?'),mandat);
 link(nav,t('Selbst fragen','Ask your question'),eingabe);
}
