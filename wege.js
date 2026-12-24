// Nur im Ethiklabor der Website. Beim Sprachwechsel bleibt die Dialogposition erhalten.
let imDialog=false;
function zweiUfer(){
  imDialog=true;
  ufer.anzeigen(true);
  $('question').focus({preventScroll:true});
  window.scrollTo(0,0);
}
function einstieg(neu){
  if(neu)imDialog=false;
  if(imDialog){ufer.anzeigen(neu);return}
  ufer.anzeigen(true);
  $('code').textContent=t('Forschung','Research');
  $('topic').textContent=fragen.length+t(' Fragen',' questions');
  const title=$('question');
  title.className='gruss';
  title.textContent=t('Ethiklabor','Ethics lab');
  element('i',title,'.');
  $('hi').textContent=t('Die Stadt verzeichnet seit 90 Tagen keine Beschwerde. Im Dialog mit Vera und November hörst du die Stimmen von beiden Ufern.', 'The town has recorded no complaints in 90 days. Hear from people on both sides of the river in a dialogue with Vera and November.');
  const wahl=$('ufer');
  wahl.replaceChildren();
  const bar=element('div',wahl,'','startLinks');
  const dialog=element('button',bar,t('Zwei Ufer spielen','Play Two banks'),'startKnopf');
  dialog.id='zweiUfer';dialog.onclick=zweiUfer;
  const atlas=element('a',bar,t('Werteatlas','Atlas of values'),'nachUnten');
  atlas.href='#werteatlas';
  element('p',wahl,t('Fiktive Fälle · Deine Antworten bleiben im Browser','Fictional cases · Your answers stay in this browser'),'rahmen');
}
// Übersicht der statischen Ausgabe. Die Einzelseite November.html bleibt unabhängig.
function wege(){
  const root=$('wege');
  if(!root)return;
  const fuss=$('welcome');
  root.replaceChildren();
  const en=lang==='en', suffix=en?'?lang=en':'';
  const ausAkten=new URLSearchParams(location.search).get('von')==='militaer';
  $('zivil').href=ausAkten?'./militaer/'+suffix+'#akten':'./'+suffix;
  $('zivil').textContent=ausAkten?t('← Militärbereich','← Military section'):t('← Zivile Nutzung','← Civilian use');
  if(ausAkten){
    // Ein eigener Rückweg bleibt auch im geöffneten Dialog erreichbar.
    const zurueck=$('aktenZurueck')||document.createElement('a');
    zurueck.id='aktenZurueck';
    zurueck.href=$('zivil').href;
    zurueck.textContent=t('← Militärbereich','← Military section');
    if(!zurueck.isConnected)$('close').before(zurueck);
  }
  $('lagebild').href='./'+suffix+'#lage';
  $('lagebild').textContent=t('Lagekarte ↗','Incident map ↗');
  const picture=(box,path)=>{
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 128 60');
    svg.setAttribute('aria-hidden','true');
    for(const [d,stroke] of path){
      const p=document.createElementNS(svg.namespaceURI,'path');
      p.setAttribute('d',d);p.setAttribute('stroke',stroke);
      svg.append(p);
    }
    box.append(svg);
  };
  const accent='#ffa07c',ice='#bdd7ef';
  const heading=element('div',root,'','wegTitel');
  element('p',heading,t('Novembers Auftrag','November’s mission'),'kennung');
  element('h2',heading,t('Ich suche nach Wegen, die Frieden schaffen, ohne ihn anderen zu nehmen.','I look for ways to build peace without taking it away from others.'));
  element('p',heading,t('Vera fragt, woher wir etwas wissen. November fragt, wer die Folgen trägt. Beide Stimmen sind geschrieben. Du kannst beiden widersprechen.','Vera asks how we know. November asks who bears the consequences. Both voices are scripted. You can challenge them both.'));
  const einblick=element('div',heading,'','einblick');
  link(einblick,t('Wer schützt dich vor mir?','Who protects you from me?'),charta);
  link(einblick,t('Wann darf ich gehen?','When can I leave?'),grenze);
  link(einblick,t('Zwei Ufer spielen','Play Two banks'),zweiUfer);
  link(einblick,t('Film · 800 Millisekunden','Film · 800 milliseconds'),()=>kino());
  const zeit=element('section',root,'','zeitBlock');
  element('p',zeit,t('Ethiklabor  /  Zeit anhalten','Ethics lab  /  Freeze time'),'kennung');
  element('h2',zeit,t('Wer fehlt, wenn ich „wir“ sage?','Who is missing when I say “we”?'));
  element('p',zeit,t('Nach der Flut antworten sieben von zwölf Haushalten. Der Funk bricht ab. Verschiebe die Zeitmarke und öffne „The Frozen Moment“. Was weißt du zu diesem Zeitpunkt?', 'After a flood, seven of twelve households reply. The radio cuts out. Move the time marker and open The Frozen Moment. What do you know at that point?'));
  zeit.append(fuss);
  $('mehr').href='#werteatlas';
  $('mehr').textContent=t('Zum Werteatlas','Atlas of values');
  const lab=element('section',root,'','luecken');
  lab.id='werteatlas';lab.tabIndex=-1;
  const copy=element('div',lab);
  element('p',copy,t('Werteatlas','Atlas of values'),'kennung');
  const bereiche=new Map();
  const key=(l,w)=>l+'|'+w.normalize('NFC').toLowerCase();
  for(const l of ['de','en'])for(const [,topic,a,b] of bestand[l]){
    for(const w of [a,b]){
      const k=key(l,w);
      if(!bereiche.has(k))bereiche.set(k,new Set());
      bereiche.get(k).add(topic);
    }
  }
  const fehlt=fragen.filter((_,i)=>['de','en'].every(l=>bestand[l][i].slice(2,4).every(w=>bereiche.get(key(l,w)).size===1)));
  element('h2',copy,t(fehlt.length+' Fragen stehen allein.',fehlt.length+' questions stand alone.'));
  element('p',copy,t('Ein Punkt steht für eine Frage. Bei den orangefarbenen fehlt in beiden Sprachen ein gleich benannter Wert aus einem anderen Thema. Welche Verbindung haben wir übersehen?', 'Each dot is a question. Orange dots share no value label with another topic in either language. Which connection have we missed?'));
  const pick=link(copy,t('Die Fragen lesen','Read these questions'),()=>{
    oeffne(t('Ohne Querverweis','Without a cross-reference'));
    const box=element('div',inside,'','grid');
    for(const r of fehlt)listRow(box,r);
  });
  pick.id='luecken';
  const points=element('div',lab,'','punkte');
  points.setAttribute('aria-hidden','true');
  for(const r of fragen)element('i',points,'',fehlt.includes(r)?'frei':'');
  // Unabhängig von der Paar-Suche kommt jede übersehene ID einmal an die Reihe.
  if(fehlt.length){
    const tag=Math.floor(Date.now()/86400000);
    const heute=fehlt[((tag%fehlt.length)+fehlt.length)%fehlt.length];
    const zitat=element('section',root,'','heute');
    const info=element('div',zitat);
    element('p',info,t('Frage des Tages','Question of the day')+'  /  '+heute[0],'kennung');
    element('p',info,t('Jeden Tag eine der '+fehlt.length+' Fragen ohne Querverweis. Die Reihenfolge folgt der Nummer, der Tag wechselt beim Neuladen ab 0 Uhr UTC.', 'One of the '+fehlt.length+' questions without a match each day, in numerical order. The question changes at midnight UTC on reload.'));
    const auszug=element('div',zitat);
    element('h3',auszug,heute[4]);
    const frage=element('a',auszug,t('Zur Frage','Open question')+'  ↗');
    frage.href=suffix+'#'+heute[0];frage.id='heute';
    // Auch bei Rückkehr zur Übersicht muss derselbe Anker funktionieren.
    frage.onclick=e=>{
      if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&location.hash===frage.hash){
        e.preventDefault();querverweis();
      }
    };
  }
  const papier=element('section',root,'','behoerden');
  papier.id='behoerden';papier.tabIndex=-1;
  const links=element('div',papier);
  element('p',links,t('Für Freistaat und Leitstellenträger','For the state and dispatch operators'),'kennung');
  element('h2',links,t('Die Stimme im Ohr', 'The voice in your ear'));
  const rechts=element('div',papier);
  element('p',rechts,t('Ein Vorschlag für Sachsen. Fünf Leitstellen, ein KI-Cluster und zwei Jahre im Übungsnetz. Was ändert sich, wenn ein Hinweis die Einsatzkraft im Ohr erreicht?', 'A proposal for Saxony. Five dispatch centres, a dedicated AI cluster and two years of trials. What changes when a responder hears an update directly?'));
  const papierLinks=element('div',rechts,'','papierLinks');
  const voll=element('a',papierLinks,t('Positionspapier lesen ↗','Read the paper (DE) ↗'));
  voll.id='positionspapier';voll.href='./feuerwehr.html';
  const pdf=element('a',papierLinks,t('Vorlage · PDF, 5 Seiten ↓','Proposal · PDF, 5 pages (DE) ↓'));
  pdf.id='kurzfassung';pdf.href='./November-Entscheidungsvorlage.pdf';pdf.download='November-Entscheidungsvorlage.pdf';
  const fall=element('section',root,'','rettungsFall');
  const szene=element('a',fall);
  szene.href='./einsatz/'+suffix;szene.id='weg-einsatz';szene.setAttribute('aria-label',t('Unfallszene im Planspiel öffnen','Open the crash scene in the exercise'));
  szene.append($('unfall').content.cloneNode(true));
  const fallText=element('div',fall);
  element('p',fallText,t('Animiertes Gedankenspiel  /  01','Animated scenario  /  01'),'kennung');
  element('h2',fallText,t('Pkw verunfallt, Person eingeklemmt','Car crash, person trapped'));
  element('p',fallText,t('Ein Anruf, zwei Fahrzeuge. Folge der Meldung in sieben Schritten. Trenne den Übungsserver, prüfe die Quellen oder spiele eine Rückmeldung an die Leitstelle durch.', 'One call, two cars. Follow the report in seven steps. Disconnect the training server, check the sources or simulate an update to dispatch.'));
  const uebung=element('a',fallText,t('Vom Notruf zur Rückmeldung →','From call to update →'),'fallLink');
  uebung.href=szene.getAttribute('href');uebung.id='rettung';
  const weitere=element('div',root,'','weiteres');
  element('p',weitere,t('Weitere Übungen','More exercises'),'kennung');
  const opts=[
    ['aufmerksamkeit',t('Aufmerksamkeit','Attention'),t('Im Funk heißt es BMW. Im Hof sieht Lea vier Ringe. Reden beide vom selben Wagen?', 'The radio says BMW. Lea sees four rings in the yard. Is it the same car?'),
      [['M1 30H22L28 21L36 51L44 8L52 39L58 30H126',ice],['M1 38H62L67 27L71 40L80 13L88 49L96 33L103 38H126',accent]]],
    ['angebot',t('Das Angebot','The invitation'),t('Du teilst eine Frage mit drei anderen Stimmen. Was bleibt von ihrem Ja, wenn du die Frage änderst?', 'Three voices agree to discuss a question. Does their consent stand if you change the question?'),
      [['M35 12L64 30L93 12 M64 30L96 50 M64 30L24 45 M35 5a7 7 0 1 1-.01 0M93 5a7 7 0 1 1-.01 0 M96 43a7 7 0 1 1-.01 0',ice],['M24 37a8 8 0 1 1-.01 0 M64 18a12 12 0 1 1-.01 0',accent]]],
    ['forschung',t('17 Gegenproben','17 counterexamples'),t('Vier Fahrgäste, vier Plätze. Ein Aufzug fällt aus. Findest du noch für alle einen Weg?', 'Four passengers, four seats. A lift fails. Can everyone still get there?'),
      [['M14 6L114 22M14 22L114 6M14 38L114 6M14 54L114 38M14 54H114',ice],['M14 6H114M14 38L114 22M114 3V57',accent]]]
  ];
  const list=element('div',root,'','wegeListe');
  for(const [key,title,desc,paths] of opts){
    const a=element('a',list);
    a.href='./'+key+'/'+suffix;
    a.id='weg-'+key;
    picture(a,paths);
    element('h3',a,title);
    element('p',a,desc);
  }
  const legal=element('div',root,'','impressum');
  element('p',legal,t('Ein Forschungsprojekt von AlexanderR1991. Alle Fälle sind erfunden. Eingaben bleiben im Browser. Nur gemerkte Fragen speichert die Anwendung auf diesem Gerät.','A research project by AlexanderR1991. All cases are fictional. Entries stay in your browser. The app saves only bookmarked question IDs on this device.'));
  const bar=element('div',legal);
  const local=(title,url)=>{const a=element('a',bar,title);a.href=url;return a};
  local(t('Zivile Nutzung','Civilian use'),'./'+suffix);
  local(t('Offline-Ausgabe','Offline edition'),'./November.html').download='November.html';
  local(t('Landesversuch','State trial (DE)'),'./feuerwehr.html');
  local(t('Fragen als TSV','Questions as TSV'),en?'./fragen.en.tsv':'./fragen.tsv');
  const info=link(bar,t('Daten und Quellen','Data and sources'),()=>{
    oeffne(t('Daten und Quellen','Data and sources'));
    const block=element('div',inside,'','daten');
    element('h3',block,t('Was verlässt meinen Browser?','What leaves my browser?'));
    element('p',block,t('GitHub Pages liefert die aufgerufenen Dateien aus. Dazu erhält GitHub Verbindungsdaten wie deine IP-Adresse. Die Anwendung lädt weder externe Schriften noch Analysewerkzeuge. Sie sendet keine Spielzüge, Eingaben oder Notizen.','GitHub Pages serves requested files and receives connection data such as your IP address. This app loads no external fonts or analytics. It sends no choices, entries or notes.'));
    element('p',block,t('Gemerkte Fragen werden unter november.fragen.v1 im Browser abgelegt. Entferne sie in der Merkliste oder lösche die Websitedaten. Heruntergeladene Protokolle enthalten deine Notizen. Verwende nur fiktive Angaben.','Your bookmarked question IDs are stored locally under november.fragen.v1. Unmark them or clear site data. Downloads contain your notes. Use fictional details only.'));
    element('p',block,t('Die Dialoge sind geschrieben. Die Suche vergleicht Wörter mit dem zweisprachigen Katalog. Schriften stehen unter der SIL Open Font License. Die Wache und die ausgewiesenen Militärmodule stehen unter MIT.','The dialogue is scripted. Search compares words against the bilingual collection. Fonts are distributed under the SIL Open Font License. The Watch and the listed defence modules are MIT licensed.'));
    const links=element('div',block);
    for(const [name,url] of [['GitHub Privacy Statement','https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement'],['Inter','./schrift/inter.txt'],['Cormorant Garamond','./schrift/cormorant-garamond.txt'],[t('Die Wache','The Watch'),'./wache/LICENSE']]){
      element('a',links,name).href=url;
    }
  });
  info.id='daten';
  local(t('Projekt auf GitHub','Project on GitHub'),'https://github.com/AlexanderR1991/November').id='projekt';
  const source=local(t('Quellcode als ZIP','Download source ZIP'),'./November-Quellcode.zip');
  source.id='quellcode';
  source.download='November-Quellcode.zip';
  const hoch=link(bar,t('Zum Anfang','Back to top'),()=>{$('home').focus();window.scrollTo(0,0)});
  hoch.id='anfang';
}
// Nur bekannte Dialoge öffnen. Ein Link enthält weder Spielzüge noch Notizen.
const aktenDialoge=new Map([
  ['WACHE',wacheOeffnen],['SPIEL',spielStart],['FILM',()=>kino(0,false)],
  ['MOMENT',()=>momentOeffnen(0,0)],['QUELLEN',quellenProbe],['EID',grenze]
]);
function querverweis(){
  const id=location.hash.slice(1).toUpperCase();
  const nr=fragen.findIndex(f=>f[0]===id);
  if(nr>=0)return go(nr);
  const oeffnen=aktenDialoge.get(id);
  if(!oeffnen)return;
  oeffnen();
  // #wache und #film sind auch Element-IDs. Der native Ankersprung
  // darf den Fokus nach dem Laden nicht aus dem offenen Dialog holen.
  const fokus=()=>{
    if(panel.open&&!panel.contains(document.activeElement))$('close').focus({preventScroll:true});
  };
  if(document.readyState==='complete')fokus();
  else window.addEventListener('load',()=>requestAnimationFrame(fokus),{once:true});
  panel.addEventListener('close',()=>{
    if(panel.open||location.hash.slice(1).toUpperCase()!==id)return;
    const url=new URL(location.href);
    url.hash='';
    history.replaceState(null,'',url);
    $('zivil').focus();
    $('zivil').scrollIntoView();
  },{once:true});
}
