// Nur mitgelieferte fiktive Fälle. Der Lauf liest weder Nutzereingaben noch Spielrunden.
import assert from 'node:assert/strict';
import {erkunde} from '../erkunden.mjs';
import {auswerten} from '../regeltest.mjs';

const norm = v => v.normalize('NFC').toLowerCase();
const gleich = (a,b) => a.slice(2,4).filter(v => b.slice(2,4).some(w => norm(v)===norm(w)));
const wahlen = ['ja','nein','offen'];
const sprachen = ['de','en'];

export function integritaet({de,en,quelle,faelle,dialog}) {
  erkunde(['bestand'], de);
  erkunde(['bestand','--en'], en);
  assert.deepEqual(de.map(r=>r[0]),en.map(r=>r[0]),'Abweichende Kennungen in DE und EN');
  assert.match(quelle.sha,/^[0-9a-f]{40}$/);
  assert.ok(['AlexanderR1991/Vera','https://github.com/AlexanderR1991/Vera'].includes(quelle.repo));
  assert.ok(Array.isArray(quelle.pfade) && quelle.pfade.length &&
    quelle.pfade.every(p=>typeof p==='string' && p.trim() && !p.includes('..') && !p.includes('://')));
  const ids = faelle.map(f=>f.id);
  assert.ok(ids.length && new Set(ids).size===ids.length,'Dialogfälle fehlen oder sind doppelt');
  for(const id of ids){
    assert.ok(de.some(row=>row[0]===id), 'Dialog ohne Katalogbezug');
    for(const sprache of sprachen){
      const fall = faelle.find(f=>f.id===id)[sprache];
      assert.ok(Array.isArray(fall.spuren) && fall.spuren.length===3 &&
        [fall.lage,fall.frage,fall.einwand,...fall.spuren].every(v=>typeof v==='string' && v.trim()),
        'Lage, Belege oder Einwand fehlen');
      const varianten = new Set();
      for(const wahl of wahlen){
        const zug = dialog(id,wahl,sprache);
        assert.deepEqual(zug.map(z=>z.rolle),['Vera','November','Vera','November'],'Fehlende Erwiderung');
        assert.ok(zug.every(z=>typeof z.text==='string' && z.text.trim()),'Leerer Beitrag');
        varianten.add(JSON.stringify(zug.map(z=>z.text)));
      }
      assert.equal(varianten.size,wahlen.length,'Eine Perspektive fällt mit einer anderen zusammen');
    }
  }
  return {fragen:de.length,dialoge:ids.length*wahlen.length*sprachen.length,quelle};
}

// Pro Themenpaar zählen wir jede ID-Kombination einmal, auch bei zwei gemeinsamen Werten.
function paare(rows){
  const treffer = new Map(), index = new Map();
  for(const row of rows){
    for(const wert of row.slice(2,4)){
      const key = norm(wert), vorher = index.get(key) ?? [];
      for(const alt of vorher){
        if(norm(alt[1])===norm(row[1]))continue;
        treffer.set(alt[0]+'/'+row[0],[alt,row]);
      }
      vorher.push(row);
      index.set(key,vorher);
    }
  }
  return treffer;
}

const rest = (n,m) => ((n%m)+m)%m;
const ggT = (a,b) => b===0 ? a : ggT(b,a%b);

export function philosophie({de,en},runde,erneut){
  const d = paare(de), e = paare(en);
  const links = [...new Set([...d.keys(),...e.keys()])].sort();
  assert.ok(links.length,'Kein themenübergreifendes Wertepaar');
  // Auch eine entfallene Verbindung wird anhand derselben IDs nachgeprüft.
  // Die Schrittweite springt zwischen Themen und besucht vor der Wiederholung jedes Paar.
  let schritt = 97;
  while(ggT(schritt,links.length)!==1)schritt++;
  const paar = erneut ?? links[rest(4+schritt*runde,links.length)];
  assert.match(paar,/^N\d{3,}\/N\d{3,}$/);
  const ids = paar.split('/');
  const frage = rows => ids.map(id=>rows.find(r=>r[0]===id));
  const deutsch = frage(de), englisch = frage(en);
  assert.ok(deutsch.every(Boolean) && englisch.every(Boolean),'Frage zur Nachprüfung fehlt');
  assert.ok(deutsch[0]!==deutsch[1],'Zwei unterschiedliche Fragen erforderlich');
  const gemeinsam = {de:d.has(paar)?gleich(...deutsch):[],en:e.has(paar)?gleich(...englisch):[]};
  const wert = gemeinsam.de[0] || gemeinsam.en[0];
  const [a,b] = deutsch;
  const beispiel = paar==='N001/N262' && gemeinsam.de.includes('Gleichbehandlung');
  const gespraech = beispiel ? [
    {rolle:'Vera',text:'Wenn zwei Familien dieselbe Frist haben, was wissen wir darüber, ob beide den Ort vor Fristende erreichen können?'},
    {rolle:'November',text:'Wer zuerst kommt, bekommt zuerst eine Decke. Das kann jeder prüfen. Wer entscheidet, für wen wir eine zurücklegen?'},
    {rolle:'Vera',text:'Verschiebe nur die Ankunft der letzten Familie von mittags auf abends. Ist der Verteilungsplan dann noch für alle erreichbar?'},
    {rolle:'November',text:'Wenn die Decke bis abends im Lager bleibt, wartet vielleicht ein Kind vor der Tür. Wer hört seinen Einwand?'}
  ] : [
    {rolle:'Vera',text:wert
      ? 'In „'+a[1]+'“ und „'+b[1]+'“ steht derselbe Ausdruck „'+wert+'“. Was müsste er in beiden Fällen bedeuten, damit wir dieselbe Regel anwenden dürfen?'
      : 'Die frühere Wortverbindung entfällt. Welcher gemeinsame Grund bleibt für den Vergleich?'},
    {rolle:'November',text:'Eine gemeinsame Regel könnte Willkür begrenzen. Wessen Einwand würde sie in '+b[0]+' trotzdem übergehen?'},
    {rolle:'Vera',text:'Ändere in '+b[0]+' nur eine Bedingung. Die Person erfährt erst nach Ablauf der Einspruchsfrist von der Entscheidung. Was folgt daraus für die Regel?'},
    {rolle:'November',text:'Und wenn eine spätere Korrektur wiederum eine andere Person belastet? Prüfe an '+a[0]+', wem eine Frist selbst Schutz bietet.'}
  ];
  return {paar,de:deutsch,en:englisch,gemeinsam,gespraech,
    offen:beispiel
      ? 'Wem hilft ein Einspruch am nächsten Morgen, wenn die Nacht schon vorbei ist?'
      : 'Gibt es in diesen Fällen überhaupt eine Entscheidung mit Einspruchsfrist? Falls die Analogie scheitert, notiere genau, wo.'};
}

export function mathematik({de,en},fall){
  const netz = [de,en].map(paare);
  for(const [i,sprache] of sprachen.entries()){
    const [a,b] = fall[sprache];
    const query = erkunde(['quer',a[0],'--limit',String(de.length),...(i?['--en']:[])],i?en:de);
    const fund = query.results.find(x=>x.id===b[0]);
    assert.deepEqual(fund?.shared??[],fall.gemeinsam[sprache],'Querverweis weicht von der unabhängigen Suche ab');
  }
  const [d,e] = netz;
  const beide = [...d.keys()].filter(id=>e.has(id)).length;
  const verknuepft = new Set([...d.keys(),...e.keys()].flatMap(p=>p.split('/')));
  const ohnePaar = de.map(([id])=>id).filter(id=>!verknuepft.has(id)).sort();
  return {ohnePaar,beide,nurDE:d.size-beide,nurEN:e.size-beide,gesamt:d.size+e.size-beide,
    grenze:'Ein gemeinsames Wort ist ein Suchhinweis. Gleiche Bedeutung oder Zustimmung folgt daraus nicht.'};
}

export function ethik({faelle,dialog},runde){
  const {id,de} = faelle[rest(runde,faelle.length)];
  const wahl = wahlen[rest(Math.floor(runde/faelle.length),wahlen.length)];
  const gespraech = dialog(id,wahl,'de');
  const ja = {stimme:'ja',mandat:'aktiv'};
  const probe = stimme => {
    const {anteilJa,alleJa,anzahl} = auswerten([ja,{stimme,mandat:'fehlt'}]);
    return {zweiteStimme:stimme,anteilJa,alleJa,anzahl};
  };
  const vorher = probe('ja'), nachher = probe('ausgeschlossen');
  assert.ok(vorher.alleJa && !nachher.alleJa && vorher.anteilJa===nachher.anteilJa,
    'Gegenprobe zum Ausschluss fehlgeschlagen');
  return {id,wahl,lage:de.lage,spuren:de.spuren,frage:de.frage,widerspruch:de.einwand,gespraech,vorher,nachher,
    einwand:'Beide Male lauten alle abgegebenen Stimmen Ja. Im zweiten Fall durfte eine Person gar nicht antworten.',
    korrektur:'Nenne neben der Quote den Ausschluss. Lass offen, wie die fehlende Person geantwortet hätte.',
    offen:'Wer kann die Liste der Betroffenen anfechten, ohne eine persönliche Geschichte preiszugeben?'};
}

export function design({layout,app}){
  assert.doesNotMatch(layout,/@portrait@|november\.webp|\/\*GESICHT\*\/|id=["']portrait["']/i);
  for(const id of ['motion','freeze','lang']){
    assert.match(layout,new RegExp('<button\\b[^>]*\\bid=["\']'+id+'["\']'),'Schalter fehlt: '+id);
  }
  assert.match(layout,/<canvas\b[^>]*\bid=["']form["']/);
  assert.match(app,/prefers-reduced-motion/);
  assert.match(layout,/default-src 'none'/);
  return {nachweis:'Native Schalter für Bewegung, Zeitstopp und Sprache. Das Layout enthält keine der früheren Porträt-Einbettungen.',
    offen:'Bei 320 Pixeln und reduzierter Bewegung nur mit Tastatur prüfen. Bleibt die Gegenstimme ohne Animation erreichbar?'};
}
