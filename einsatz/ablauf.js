'use strict';
const $=id=>document.getElementById(id);
let en=new URLSearchParams(location.search).get('lang')==='en';
const t=(de,english)=>en?english:de;
const put=(id,value)=>{$(id).textContent=value};
let s=Planspiel.start(),timer=null;
const icons=[
 'M6 3H3Q1 20 21 21V16L16 14L13 17Q9 15 7 11L10 8L8 3Z',
 'M2 3H22V17H2ZM12 17V21M7 21H17M5 10H8L10 7L13 13L15 10H19',
 'M8 21L12 9L16 21M9 18H15M6 4Q1 9 6 14M18 4Q23 9 18 14M9 6Q6 9 9 12M15 6Q18 9 15 12',
 'M2 17V5H14V17H9M14 9H19L22 13V17H20M14 17H16M5 17H2M5 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0M16 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0M6 10H10M8 8V12',
 'M3 3H21V10H3ZM3 14H21V21H3ZM6 6.5H7M6 17.5H7M12 6.5H18M12 17.5H18'
];
for(const d of icons){
 const node=document.createElement('div');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 const path=document.createElementNS(svg.namespaceURI,'path');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':1.4,'stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
 path.setAttribute('d',d);svg.append(path);
 node.append(svg,document.createElement('span'));$('knoten').append(node);
}
for(let i=0;i<36;i++){
 const bar=document.createElement('i');
 bar.style.height=(3+Math.abs(Math.cos(i*1.14)*Math.sin(i*.22))*28)+'px';
 bar.style.animationDelay=(-i*.144)+'s';$('spur').append(bar);
}
const zweistellig=n=>String(n).padStart(2,'0');
for(let i=0;i<7;i++){
 const b=document.createElement('button');
 const nr=document.createElement('b');nr.textContent=zweistellig(i+1);
 b.append(nr,document.createElement('span'));
 b.onclick=()=>{
  pause();
  while(s.step!==i)s=Planspiel.schritt(s,i<s.step?'prev':'next');
  zeigen();
 };
 $('pfad').append(b);
}
function pause(){
 clearInterval(timer);timer=null;
 document.body.classList.remove('laeuft');
}
function zeigen(){
 const {step:i,server,link,state,approved}=s;
 const gesendet=state!=='local',empfang=state==='received',unklar=state==='uncertain';
 const online=server&&link;
 const daten=t([
   ['Notruf','Die erste Stimme','„Hier an der alten Mühle ist ein Auto verunglückt. Ich glaube, da ist jemand eingeklemmt.“','Die Anruferin ist unsicher. Im Protokoll darf das Wort „glaube“ nicht verschwinden.','Anruf → Leitstelle','Ein erfundener Satz im Gespräch. November erhält weder Ton noch Telefonnummer.','1 Quelle · 0 Bestätigungen','Eine Meldung belegt, was jemand gesagt hat. Die Lage vor Ort ist offen.'],
   ['Leitstelle','Was steht im Auftrag?','Die Leitstelle hält fest, was gemeldet wurde. Sie entscheidet im Beispiel über die Alarmierung.','Eine zweite Meldung nennt einen BMW am Tor. Gehört diese Angabe zum Unfallwagen?','Leitstelle · zwei Einträge','A meldet den Unfall bei der Mühle. B nennt eine Marke am Tor. Beide Aussagen bleiben getrennt.','2 Meldungen · 0 Zuordnungen','Es fehlt der Beleg, dass beide vom selben Fahrzeug sprechen.'],
   ['BOS','Ein Satz unterwegs','„Übung Mühle 04. Pkw verunfallt. Eine Person möglicherweise eingeklemmt.“','Die Leitstelle hat die Marke weggelassen. Der Funkweg ist hier als Modell gezeichnet. November löst keine Alarmierung aus.','Leitstelle → BOS → Team','Der dargestellte Kommunikationsweg der Einsatzkräfte bleibt vom optionalen November-Server getrennt.','1 Original + 1 Kopie','Für die Einklemmung bleibt es bei einer Quelle. Eine Kopie ist keine zweite Bestätigung.'],
   ['Einsatzort','Zwei Wagen an der Mühle','„Wir stehen am Unfallwagen in der Kurve. Der BMW steht unbeschädigt am Tor.“','Die Zeichnung zeigt nur die Kurve. Wie viele Empfänger haben den früheren Hinweis schon mit dem Unfallwagen verbunden?','Team · Beobachtung vor Ort','Eine dritte Aussage C trennt die beiden Fahrzeuge. Der Zustand der Person ist weiter unbestätigt.','2 Orte · 2 Fahrzeuge','C widerspricht der vermuteten Zuordnung. Die ursprüngliche Meldung A bleibt davon unberührt.'],
   ['Prüfung','Was darf in den Bericht?','Der Entwurf trennt den gemeldeten Verdacht von der Beobachtung an der Kurve. Die Marke entfällt.','Ein lokaler Übungsserver könnte Quellen auf dem Tablet gegenüberstellen. Die Einsatzleitung prüft den Wortlaut.','Tablet ⇄ Übungsserver','Gedacht ist ein getrennter Landesdienst. Er sieht nur die erfundenen Aussagen mit Quellenkürzel. Die Rohaufnahme bleibt außen vor.','3 von 6 Feldern','Fallkennung, Ort und Meldestatus bleiben. Name, Rückrufnummer und Marke entfallen.'],
   ['Rückmeldung','Soll die Leitstelle das erfahren?','Du kannst die Rückmeldung auslassen. Für die simulierte Übergabe gibst du zuerst den Entwurf frei.','Wem wäre mit einer Korrektur geholfen? Wer könnte trotz der Korrektur noch eine alte Kopie lesen?','Team → BOS → Leitstelle','Nur der gezeigte Text ist zur Übergabe vorgesehen. Kein Foto, kein Ton, keine Notizen.','F ∧ S ∧ V','Freigabe, Server und Verbindung müssen gleichzeitig vorliegen. Die Übergabe bleibt ein eigener Schritt.'],
   ['Rückblick','Wer weiß jetzt was?','Die Korrektur trennt den Wagen am Tor vom Unfallwagen. Über die eingeklemmte Person wissen wir weiterhin nur, was beim Notruf gesagt wurde.','Was passiert mit der alten Notiz in der zweiten Gruppe? Ein Empfangsvermerk allein löst das Problem nicht.','Rückblick im Browser','Die Übung speichert keine Antworten dauerhaft. Ein Neustart setzt alle Zustände zurück.','1 möglicher Empfänger','Gezählt wird die Bestätigung der Leitstelle. Ob andere die Korrektur kennen, bleibt offen.']
 ],[
   ['Call','The first voice','“There’s been a crash by the old mill. I think someone’s trapped in the car.”','The caller is unsure. What changes if the words “I think” disappear from the record?','Caller → control room','One fictional sentence. November receives neither audio nor a phone number.','1 source · 0 confirmations','The call tells us what was said. The situation on the ground is still unknown.'],
   ['Dispatch','What goes into the record?','The control room records the report and decides how to respond in this example.','Another report mentions a BMW at the gate. Is that the car involved in the crash?','Control room · two entries','A reports a crash near the mill. B names a make at the gate. The accounts stay separate.','2 reports · 0 matches','There is no evidence yet that both refer to the same vehicle.'],
   ['BOS','A message travels','“Exercise Mill 04. Car crash. One person possibly trapped.”','The dispatcher left out the make. This is a model of a radio channel. November never initiates a dispatch.','Control room → BOS → crew','The illustrated emergency communications route is separate from the optional November server.','1 original + 1 copy','There is still one source for the possible entrapment. A copy adds no corroboration.'],
   ['Scene','Two cars at the mill','“We’re at the wreck on the bend. The BMW is undamaged at the gate.”','The drawing shows only the bend. Who may have linked the earlier note to the wreck?','Crew · direct observation','A third account C distinguishes the two cars. The person’s condition remains unconfirmed.','2 places · 2 cars','C challenges the assumed link. The original report A still stands.'],
   ['Review','What belongs in the report?','The draft distinguishes the initial report from the observation on the bend. It leaves out the make.','A local training server could show the source records on a tablet. The incident lead checks the wording.','Tablet ⇄ training server','A proposed state service would receive the fictional statements with source labels. No raw recording.','3 out of 6 fields','Keep case reference, place and report status. Omit name, callback number and make.'],
   ['Update','Should dispatch be told?','You may skip the update. To simulate a handover, first approve the draft.','Who benefits from a correction? Who might still be reading an old copy?','Crew → BOS → control room','Only the displayed text is proposed. No photos, audio or notes.','A ∧ S ∧ L','Approval, server and link are all required. Handover is a separate step.'],
   ['Review','Who knows what now?','The correction distinguishes the car by the gate from the wreck. The call is still our only source about someone being trapped.','What happens to the second group’s old note? A receipt alone cannot settle that question.','Review in the browser','No answers are stored permanently. Restart to clear every state.','1 possible recipient','We count acknowledgement by the control room. Who else knows about the correction is still open.']
 ]);
 document.documentElement.lang=en?'en':'de';document.body.dataset.step=i;
 document.title='November · '+t('Pkw verunfallt, Person eingeklemmt','Car crash, person trapped');
 $('home').href=en?'../?lang=en':'../';$('mehr').href='../aufmerksamkeit/'+(en?'?lang=en':'');
 put('papier',t('Positionspapier','Paper (DE)'));put('lang',en?'DE':'EN');
 $('lang').setAttribute('aria-label',en?'Auf Deutsch wechseln':'Switch to English');
 put('titel',t('Pkw verunfallt, Person eingeklemmt','Car crash, person trapped'));
 put('uebung',t('Gedankenspiel   /   Fiktive Übung','Thought experiment   /   Fictional exercise'));
 put('reset',t('Neu beginnen','Restart'));
 put('play',timer?t('Ⅱ   Pause','Ⅱ   Pause'):t('▶   Abspielen','▶   Play'));
 $('play').setAttribute('aria-pressed',String(!!timer));
 [...$('pfad').children].forEach((b,j)=>{
    b.lastChild.textContent=daten[j][0];
    b.setAttribute('aria-label',zweistellig(j+1)+' · '+daten[j][1]);
    b.className=j<i?'fertig':'';
    if(j===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
 });
 put('phase',zweistellig(i+1)+' / 07   ·   '+daten[i][0]);
 put('filmstatus',t('Mühle 04  /  ','Mill 04  /  ')+daten[i][0]);
 $('spur').hidden=i!==0&&i!==2;
 ['titelSzene','wort','kommentar','route','inhalt','formel','bedeutung'].forEach((id,j)=>put(id,daten[i][j+1]));
 if(!online&&(i===4||i===5)&&!gesendet){
   put('wort',t('Die Zusatzfunktion steht nicht zur Verfügung. Die Übungsleitung nutzt den bisherigen Meldeweg.','The optional tool is unavailable. The facilitator uses the regular reporting channel.'));
   put('kommentar',t('Der unabhängige Meldeweg der Übung bleibt bestehen. Es gibt keinen automatischen Nachversand.','The exercise keeps its independent reporting route. Nothing is queued for automatic delivery.'));
   put('route',t('Zusatzweg unterbrochen','Optional route unavailable'));
   put('inhalt',t('Der Ausfall betrifft nur die November-Übung. Die Leitstelle bleibt für die Alarmierung zuständig.','The fault affects only the November exercise. Dispatch stays with the control room.'));
   put('formel',t('Freigaben = 0','Approvals = 0'));
   put('bedeutung',t('Nach der Wiederkehr muss der Entwurf erneut geprüft werden.','The draft requires a fresh review after recovery.'));
 }
 const meldung=t('Mühle 04 · Unfallwagen in der Kurve. Einklemmung gemeldet, vor Ort unbestätigt.','Mill 04 · Wreck on the bend. Entrapment reported, not confirmed at the scene.');
 $('rueck').hidden=i!==5;
 put('entwurf',gesendet||online?meldung:t('Entwurf gesperrt.','Draft locked.'));
 put('approve',approved?t('✓ Freigabe zurücknehmen','✓ Withdraw approval'):t('Entwurf freigeben','Approve draft'));
 $('approve').setAttribute('aria-pressed',String(approved));
 $('approve').disabled=!online||gesendet;
 $('send').disabled=!Planspiel.bereit(s);put('send',t('Übergabe simulieren','Simulate handover'));
 $('receipt').hidden=state!=='sent';put('receipt',t('Empfang bestätigen','Acknowledge receipt'));
 if(i===5&&gesendet){
   put('titelSzene',empfang?t('Empfang bestätigt','Receipt confirmed'):unklar?t('Kam die Nachricht an?','Did it arrive?'):t('Empfang noch offen','Awaiting receipt'));
   put('wort',empfang?t('Die Leitstelle bestätigt den Empfang. Ob jemand die alte Notiz berichtigt hat, wissen wir noch nicht.','The control room acknowledges receipt. We still don’t know if anyone corrected the old note.'):unklar?t('Die Verbindung wurde vor der Bestätigung unterbrochen. Der Empfänger könnte den Text schon gelesen haben.','Contact was lost before acknowledgement. The recipient may have read the message.'):t('Wechsle die Rolle. Du sitzt jetzt in der fiktiven Leitstelle. Bestätigst du den Empfang?','Switch roles. You are now at the fictional control room. Will you confirm receipt?'));
   put('kommentar',unklar?t('Kein zweiter Versand. Für einen neuen Verlauf gehe zur Prüfung zurück.','No automatic retry. Return to the review step to try a new path.'):t('Eine Quittung sagt nichts über die Richtigkeit des Berichts.','A receipt says nothing about the accuracy of the report.'));
   put('formel',empfang?'1 / 1': '0 / 1');put('bedeutung',t('Bestätigte Empfänger der simulierten Meldung.','Confirmed recipients of the simulated update.'));
 }
 $('prev').disabled=i===0;put('prev',t('← Zurück','← Back'));
 put('next',i===6?t('Von vorn ↺','Start over ↺'):i===5&&!gesendet?t('Ohne Meldung →','Skip update →'):t('Weiter →','Next →'));
 put('datenTitel',t('Weg der Information','Information flow'));put('lokal',t('Simulation im Browser · 0 externe Nachrichten','Browser simulation · 0 external messages'));
 put('kurz',$('formel').textContent);
 const namen=t(['Notruf 112','Leitstelle','BOS-Funk','Team','Übungsserver'],['112 call','Dispatch','BOS radio','Crew','Local server']);
 let [von,nach]=[[0,1],[1,1],[1,3],[3,3],[3,4],gesendet&&!unklar?[3,1]:[3,3],[1,1]][i];
 if(i===4&&!online)nach=3;
 if(i===6&&!empfang)von=nach=3;
 if(i===5&&empfang)von=nach=1;
 [...$('knoten').children].forEach((k,j)=>{
   k.lastChild.textContent=namen[j];
   k.className=j===4&&!server?'aus':j>=Math.min(von,nach)&&j<=Math.max(von,nach)?'aktiv':'';
 });
 const signal=$('transport');
 signal.hidden=von===nach;
 signal.style.left=(10+Math.min(von,nach)*20)+'%';signal.style.width=(Math.abs(von-nach)*20)+'%';
 signal.className=nach<von?'zurueck':'';
 $('ledger').dataset.state=state;
 const status={
   local:[t('Kein Bericht versandt','No update sent'),t('Die Rückmeldung in Schritt 6 ist freiwillig.','The update in step 6 is optional.')],
   sent:[t('Übergabe simuliert','Handover simulated'),t('Bestätigung ausstehend. Die Nachricht wird nicht erneut versandt.','Awaiting receipt. There is no automatic retry.')],
   received:[t('Empfang bestätigt','Receipt confirmed'),t('Eine fiktive Leitstelle hat quittiert. Wer kennt noch die alte Fassung?','One fictional control room acknowledged receipt. Who still has the old version?')],
   uncertain:[t('Empfang ungeklärt','Delivery unknown'),t('Ausfall vor Bestätigung. Wiederverbinden erzeugt keine Quittung.','Failure before receipt. Reconnecting cannot confirm delivery.')]
 };
 put('quittung',status[state][0]);put('stand',status[state][1]);
 put('test',t('Ausfall testen','Test a failure'));
 for(const [id,ok,nom] of [['server',server,t('Server','Server')],['link',link,t('Datenlink','Data link')]]){
   $(id).setAttribute('aria-pressed',String(!ok));
   put(id,nom+(ok?t(' trennen',' off'):t(' verbinden',' on')));
 }
 put('folge',online?t('Schalte den Übungsserver oder die Tablet-Verbindung ab. Was bleibt vom letzten Bericht?','Disconnect the training server or tablet link. What survives of the last report?'):t('November ist getrennt. Die regulären Wege laufen im Modell unabhängig weiter. Kein automatischer Versand nach Wiederkehr.','November is disconnected. Normal channels remain independent in this model. No automatic delivery on recovery.'));
 put('details',t('Welche Systeme sind echt?','Which systems are real?'));
 const ebene=$('ebenen');ebene.replaceChildren();
 for(const [titel,text] of [
   [t('Hier im Browser','In your browser'),t('GitHub Pages liefert die Seite. Alle Schritte danach sind lokale Regeln. Es gibt keine Sprachaufnahme, kein externes KI-Modell und keine Übertragung aus der Übung. Die Animation verwendet Erzählzeit.','GitHub Pages serves the page. Local rules run each step. No voice recording, external AI or transmission of exercise data. Animation time is fictional.')],
   [t('Zuständigkeit in Sachsen','Responsibilities in Saxony'),t('Die Integrierte Regionalleitstelle bearbeitet Notrufe und disponiert die Kräfte. BOS steht für Behörden und Organisationen mit Sicherheitsaufgaben. Die Zeichnung vereinfacht ihre Kommunikation.','Regional control rooms handle calls and dispatch resources. BOS refers to authorities and organisations with public safety duties. The graphic simplifies their communications.')],
   [t('Entwurf für die Übung','A design for training'),t('Das Tablet könnte über einen getrennten Datenlink den Cluster des Landes anfragen. Eine freigegebene Textfassung würde das Team von Hand in den getrennten Meldeweg übernehmen. Die BOS-Schnittstelle ist ein Platzhalter. Kein Zugriff auf Funk, Leitstellensoftware oder Gesundheitsdaten.','A tablet could query the state cluster over a separate data link. The crew would manually transfer approved text into a separate reporting channel. The BOS interface is a placeholder. No access to radio, dispatch software or health records.')]
 ]){
  const block=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p');
  b.textContent=titel;p.textContent=text;block.append(b,p);ebene.append(block);
 }
 put('code',t('Quellcode ↗','Source code ↗'));
 put('grenze',t('Fiktive Übung · Keine Einsatzanweisung','Fictional exercise · No operational guidance'));
 put('mehr',t('Nächste Übung · Aufmerksamkeit →','Next exercise · Attention →'));
}
function handeln(id){
 pause();
 s=Planspiel.schritt(s,id==='next'&&s.step===6?'reset':id);
 zeigen();
}
for(const id of ['next','prev','reset','server','link','approve','send','receipt'])$(id).onclick=()=>handeln(id);
$('play').onclick=()=>{
 if(timer)pause();
 else{
  if(s.step===6)s=Planspiel.start();
  document.body.classList.add('laeuft');
  timer=setInterval(()=>{
    s=Planspiel.schritt(s,'next');
    if(s.step===5||s.step===6)pause();
    zeigen();
  },7800);
 }
 zeigen();
};
$('lang').onclick=()=>{en=!en;history.replaceState(null,'',en?'?lang=en':location.pathname);zeigen()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();zeigen()}});
zeigen();
