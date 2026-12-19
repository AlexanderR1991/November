// Eine Bezeichnung zählt je Fall höchstens einmal. Seltenheit im Katalog
// sagt nichts darüber aus, wie wichtig der Wert für einen Menschen ist.
function forschungsWerte(rows,sprache) {
  const faelle=new Map();
  for(const r of rows)for(const wert of new Set(r.slice(2,4))){
    if(!faelle.has(wert))faelle.set(wert,[]);
    faelle.get(wert).push(r);
  }
  return [...faelle].filter(([,liste])=>liste.length<=2)
    .sort(([a],[b])=>a.localeCompare(b,sprache));
}

function forschungsVergleich(text,rows,modell) {
  const norm=s=>s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,'');
  const ziel=norm(text);
  const gleich=ziel&&rows.find(r=>norm(r[4])===ziel);
  const treffer=modell.suche(text,3);
  return {identisch:gleich?gleich[0]:null,treffer};
}

function forschungsbuch(index) {
  oeffne(t('Forschungsbuch','Research notebook'));
  const ausgang=fragen[index]||fragen[0];
  const selten=forschungsWerte(fragen,t('de','en'));
  const wahl=element('div',inside,'','tools');
  const start=element('select',wahl);
  start.setAttribute('aria-label',t('Ausgangspunkt wählen','Choose a starting point'));
  start.add(new Option(t('Aktuelle Frage','Current question')+' · '+ausgang[0],''));
  if(selten.length){
    const gruppe=element('optgroup',start);
    gruppe.label=t('Wert in höchstens zwei Fragen','Value in at most two questions');
    for(const [wert,faelle] of selten)for(const fall of faelle)
      gruppe.append(new Option(wert+' · '+fall[0]+' · '+faelle.length+'×',wert));
  }
  const beispiele=[ausgang,...selten.flatMap(([,faelle])=>faelle)];
  const kopf=element('div',inside);
  kopf.setAttribute('aria-live','polite');
  const tag=element('p',kopf,'','tag'),falltext=element('h3',kopf);
  const blick=element('p',kopf,'','outcome');
  const anregungen=t([
    'Wer trägt die Folgen, obwohl niemand diese Person gefragt hat?',
    'Wessen Nein wäre am teuersten, wenn die Entscheidung morgen fiele?',
    'Wer muss die Arbeit übernehmen, wenn jemand sein Recht auf Rückzug nutzt?',
    'Was sähe ein Mensch, der erst in zehn Jahren von der Entscheidung erfährt?',
    'Wessen Einwand verschwindet, sobald die Rollen getauscht werden?',
    'Was würde sich ändern, wenn sich der Fehler nie wiedergutmachen ließe?'
  ],[
    'Who bears the consequences even though nobody asked them?',
    'Who would pay the highest price for saying no if the decision were due tomorrow?',
    'Who takes on the work if someone exercises their right to withdraw?',
    'What might someone see if they first heard of the decision ten years from now?',
    'Whose objection disappears when the roles are reversed?',
    'What would change if the mistake could never be put right?'
  ]);
  let schritt=0;
  function auswahl(){
    const [id,thema,a,b,text]=beispiele[start.selectedIndex];
    tag.textContent=id+' · '+thema+' · '+a+' / '+b;
    falltext.textContent=text;
    blick.textContent=anregungen[schritt];
  }
  auswahl();
  link(wahl,t('Blickwinkel wechseln','Change perspective'),()=>{
    schritt=(schritt+1)%anregungen.length;auswahl();
  });
  const titel=t('Deine neue Frage','Your new question');
  const frage=feld(inside,titel,t('Erfinde einen Fall und ändere nur einen Umstand.','Imagine a case and change just one condition.'));
  const bar=element('div',inside,'','row');
  link(bar,t('Mit dem Archiv vergleichen','Compare with archive'),()=>abgleich()).className='solid';
  const hinweis=element('p',inside);hinweis.setAttribute('role','status');
  const fund=element('div',inside);
  function verwerfen(){fund.replaceChildren();hinweis.textContent=''}
  frage.oninput=verwerfen;
  start.onchange=()=>{
    auswahl();verwerfen();
    if(eingaben.some(f=>f.value.trim()))hinweis.textContent=t('Ausgangspunkt geändert. Prüfe, ob deine Notizen noch passen.','Starting point changed. Check whether your notes still fit.');
  };
  function abgleich(){
    verwerfen();
    const text=frage.value.trim();
    if(!text){
      hinweis.textContent=t('Schreibe zuerst eine Frage auf.','Write a question first.');
      frage.focus();return;
    }
    const {identisch,treffer}=forschungsVergleich(text,fragen,lokal());
    hinweis.textContent=identisch?t('Dieser Wortlaut steht bereits in ','This wording already appears in ')+identisch+'.':
      treffer.length?t('Ähnliche Wörter gefunden. Welche Entscheidung kommt hinzu?','Similar words found. What new decision is at stake?'):
      t('Keine passenden Wörter gefunden. Auch anders formulierte Fragen können denselben Konflikt beschreiben.','No matching words found. Different wording can still describe the same conflict.');
    const zeilen=[hinweis.textContent];
    for(const {id,terms} of treffer){
      const f=fragen.find(r=>r[0]===id);
      const titel=id+' · '+terms.slice(0,4).join(' · ');
      element('small',fund,titel);
      element('p',fund,f[4]);
      zeilen.push(titel+'\n'+f[4]);
    }
    return zeilen.join('\n\n');
  }
  const details=element('details',inside);
  const inhalt=element('summary',details,t('Gegenprobe ausarbeiten','Develop a counterexample'));
  inhalt.style.cursor='pointer';
  const fragenListe=t([
    'Wer fehlte bisher und was steht für die Person auf dem Spiel?',
    'Welche einzelne Bedingung hat sich geändert?',
    'Welches Gegenargument würde die andere Seite selbst gelten lassen?',
    'Was hält dem Einwand stand?',
    'Welche Beobachtung würde deine Einschätzung ändern?'
  ],[
    'Who was missing and what is at stake for them?',
    'Which single condition has changed?',
    'What counterargument would the other side recognise as fair?',
    'What still holds after that objection?',
    'What observation would change your assessment?'
  ]);
  const eingaben=[frage,...fragenListe.map(p=>feld(details,p))];
  element('p',inside,t('Nur für erfundene Fälle. Beim Verlassen verfallen die Notizen. Ein Export bleibt als Textdatei auf deinem Gerät.','Use fictional cases only. Notes disappear when you leave. An export creates a text file on your device.'));
  const aktionen=element('div',inside,'','row');
  link(aktionen,t('Entwurf als Text herunterladen','Download text draft'),()=>{
    const vergleich=abgleich();
    if(!vergleich)return;
    const basis=beispiele[start.selectedIndex][0];
    const leer=t('Noch offen','Open');
    datei('November-'+t('Entwurf','Draft')+'-'+basis,[
      t('November · Privater Entwurf','November · Private draft'),
      tag.textContent+'\n'+falltext.textContent,
      start.value?t('Seltener Wert · ','Rare value · ')+start.value:t('Ausgangspunkt · aktuelle Frage','Starting point · current question'),
      blick.textContent,
      ...[titel,...fragenListe].map((p,i)=>p+'\n'+(eingaben[i].value.trim()||leer)),
      t('Archivvergleich · Wortähnlichkeit','Archive comparison · shared words')+'\n'+vergleich
    ]);
  });
  link(aktionen,t('Notizen löschen','Clear notes'),()=>{
    for(const f of eingaben)f.value='';
    verwerfen();frage.focus();
  });
  weiter();
}
