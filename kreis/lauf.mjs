import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {parseArgs,isDeepStrictEqual} from 'node:util';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {philosophie,mathematik,ethik,design,integritaet} from './agenten.mjs';

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8');

export function eingaben(){
  const daten = createRequire(import.meta.url)('../dialog.js');
  const zeilen = datei=>read(datei).trimEnd().split(/\r?\n/).slice(1).map(z=>z.split('\t'));
  const hash = createHash('sha256');
  for(const name of ['fragen.tsv','fragen.en.tsv','dialog.js','layout.html','app.js',
    'regeltest.mjs','erkunden.mjs','kreis/agenten.mjs','kreis/lauf.mjs']){
    hash.update(name+'\0'+read(name)+'\0');
  }
  return {...daten,de:zeilen('fragen.tsv'),en:zeilen('fragen.en.tsv'),
    layout:read('layout.html'),app:read('app.js'),stand:hash.digest('hex')};
}

export function lauf(daten,tag,alt){
  assert.match(tag,/^\d{4}-\d\d-\d\d$/);
  const zeit=Date.parse(tag+'T00:00:00Z');
  assert.ok(Number.isFinite(zeit) && new Date(zeit).toISOString().startsWith(tag),'Ungültiger Tag');
  if(alt!==undefined){
    assert.equal(alt?.schema,'november/1','Unbekanntes Protokoll');
    assert.match(alt.stand,/^[a-f0-9]{64}$/);
    assert.equal(alt.tag,tag,'Eine Nachprüfung benötigt denselben Tag');
    assert.match(alt.Philosophie?.paar,/^N\d{3,}\/N\d{3,}$/);
  }
  const runde = (zeit-Date.UTC(2026,11,20))/86400000;
  const Integritaet = integritaet(daten);
  const Philosophie = philosophie(daten,runde,alt?.Philosophie.paar);
  const Mathematik = mathematik(daten,Philosophie);
  const Ethik = ethik(daten,runde);
  const Design = design(daten);
  const bericht = {schema:'november/1',tag,stand:daten.stand,status:'Entwurf',freigabe:false,
    Integritaet,Philosophie,Mathematik,Ethik,Design};
  if(alt){
    assert.equal(Ethik.id,alt.Ethik.id,'Dialogfall gewechselt');
    assert.equal(Ethik.wahl,alt.Ethik.wahl,'Dialogpfad gewechselt');
    const rollen = ['Integritaet','Philosophie','Mathematik','Ethik','Design'];
    bericht.vergleich={vorher:alt.stand,
      geaendert:rollen.filter(rolle=>!isDeepStrictEqual(alt[rolle],bericht[rolle]))};
  }
  return bericht;
}

export function lesbar(bericht){
  const {tag,stand,vergleich,Philosophie:p,Mathematik:m,Ethik:e,Design:d,Integritaet:i}=bericht;
  const gespraech = zuege => zuege.map(z=>z.rolle+'   '+z.text).join('\n\n');
  const block = sprache => [p[sprache].map(([id,thema,,,frage])=>id+' · '+thema+'\n'+frage).join('\n\n'),
    'Gemeinsame Wertbezeichnung · '+(p.gemeinsam[sprache].join(' / ')||'keine')].join('\n\n');
  return [
    'NOVEMBER     '+tag+'     PRIVATER ENTWURF',
    '01   PHILOSOPHIE     '+p.paar,block('de'),block('en'),gespraech(p.gespraech),p.offen,
    '02   MATHEMATIK',
    m.gesamt+' Paare über Themengrenzen. Davon '+m.beide+' in beiden Sprachen, '+m.nurDE+' nur auf Deutsch und '+m.nurEN+' nur auf Englisch.',
    m.ohnePaar.length+' Fragen ohne themenübergreifendes Wertepaar in beiden Sprachen.',
    m.ohnePaar.join(' · ') || 'Jede Frage hat mindestens einen Verweis.',
    m.grenze,
    '03   ETHIK     The Frozen Moment · '+e.id+' · '+e.wahl,e.lage,...e.spuren,e.frage,gespraech(e.gespraech),
    'Einwand aus der Anhörung   '+e.widerspruch,
    'Separate Gegenprobe mit zwei erfundenen Stimmen',e.einwand,e.korrektur,e.offen,
    '04   DESIGN',d.nachweis,d.offen,
    '05   INTEGRITÄT',
    i.fragen+' zweisprachige Kennungen · '+i.dialoge+' formal geprüfte Dialogpfade',
    'Redaktionelle Rollen, lokale Texte. Bezug auf '+i.quelle.repo+' @ '+i.quelle.sha,
    'Prüfstand SHA-256 · '+stand,
    ...(vergleich?['Voriger Prüfstand · '+vergleich.vorher,
      'Veränderte Berichte · '+(vergleich.geaendert.join(', ')||'keine')]:[]),
    'OFFEN     Menschliche Prüfung ausstehend',
    'Welcher Einwand hält stand? Wer trägt den Aufwand der Korrektur? Halte ein Gegenbeispiel fest und wiederhole den Vergleich mit denselben Fällen. Dieser Entwurf erteilt keine Freigabe.'
  ].join('\n\n');
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const {values} = parseArgs({options:{tag:{type:'string'},json:{type:'boolean'},vergleich:{type:'string'}}});
  const alt = values.vergleich===undefined ? undefined : JSON.parse(readFileSync(values.vergleich,'utf8'));
  const tag = values.tag ?? alt?.tag ?? new Date().toISOString().slice(0,10);
  const bericht = lauf(eingaben(),tag,alt);
  console.log(values.json?JSON.stringify(bericht,null,2):lesbar(bericht));
}
