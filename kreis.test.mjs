import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {eingaben,lauf,lesbar} from './kreis/lauf.mjs';
import {integritaet,design,ethik,philosophie,mathematik} from './kreis/agenten.mjs';

const tag='2026-12-20';

test('Ein Tageslauf ergibt wiederholbar einen privaten Entwurf mit offenem Einwand',()=>{
  const daten=eingaben(), erster=lauf(daten,tag);
  assert.deepEqual(erster,lauf(daten,tag));
  assert.equal(erster.status,'Entwurf');
  assert.equal(erster.freigabe,false);
  assert.equal(erster.Integritaet.dialoge,daten.faelle.length*6);
  assert.match(erster.stand,/^[0-9a-f]{64}$/);
  assert.equal(erster.Mathematik.ohnePaar.length,25);
  assert.equal(new Set(erster.Mathematik.ohnePaar).size,25);
  assert.ok(erster.Mathematik.ohnePaar.every(id=>lesbar(erster).includes(id)));
  assert.ok(erster.Philosophie.offen && erster.Ethik.offen && erster.Design.offen);
  assert.notEqual(erster.Philosophie.paar,lauf(daten,'2026-12-21').Philosophie.paar);
  assert.match(lesbar(erster),/Menschliche Prüfung ausstehend/);
  assert.throws(()=>lauf(daten,'2026-02-29'));
});

test('Querverweise zählen einmal je Paar, auch wenn Übersetzung und Wertepaare abweichen',()=>{
  const daten={
    de:[['N001','A','a','b','A?'],['N002','B','b','a','B?'],['N003','C','b','c','C?'],['N004','C','c','d','D?']],
    en:[['N001','A','y','x','A?'],['N002','B','x','z','B?'],['N003','C','q','p','C?'],['N004','C','y','p','D?']]
  };
  const serie=Array.from({length:4},(_,i)=>philosophie(daten,i));
  assert.equal(new Set(serie.map(p=>p.paar)).size,4);
  for(const p of serie){
    const m=mathematik(daten,p);
    assert.deepEqual([m.beide,m.nurDE,m.nurEN,m.gesamt],[1,2,1,4]);
  }
  assert.equal(philosophie(daten,-1).paar,serie[3].paar);
});

test('Der Rhythmus erhält alle Dialogpfade, Ausschluss und Einstimmigkeit bleiben unterscheidbar',()=>{
  const daten=eingaben(), pfade=new Set();
  for(let i=0;i<daten.faelle.length*3;i++){
    const e=ethik(daten,i);
    assert.deepEqual(e.gespraech.map(z=>z.rolle),['Vera','November','Vera','November']);
    assert.ok(e.frage && e.gespraech.every(z=>z.text));
    assert.deepEqual([e.vorher.anteilJa,e.nachher.anteilJa,e.nachher.alleJa],[1,1,false]);
    pfade.add(e.id+'/'+e.wahl);
  }
  assert.equal(pfade.size,daten.faelle.length*3);
});

test('Doppelte, verkürzte und nicht belegte Dialoge sowie fehlende Bedienelemente stoppen den Lauf',()=>{
  const daten=eingaben();
  assert.throws(()=>integritaet({...daten,dialog:()=>[]}));
  assert.throws(()=>integritaet({...daten,dialog:(id,wahl,sprache)=>daten.dialog(id,'ja',sprache)}));
  assert.throws(()=>integritaet({...daten,quelle:{...daten.quelle,sha:'main'}}));
  assert.throws(()=>integritaet({...daten,en:daten.en.slice(1)}));
  assert.throws(()=>design({...daten,layout:daten.layout+'@portrait@'}));
  assert.throws(()=>design({...daten,layout:daten.layout.replace(/id=["']motion["']/,'')}));
});

test('Ein Vergleich prüft dieselben Kennungen erneut und übernimmt keine Freigabe aus der Eingabe',()=>{
  const daten=eingaben(), alt=lauf(daten,tag);
  assert.deepEqual(lauf(daten,tag,alt).vergleich.geaendert,[]);
  const a=alt.Philosophie.de[0][0];
  const de=daten.de.map(row=>row[0]===a?[...row.slice(0,4),'Andere Frage?']:row);
  const neu=lauf({...daten,de},tag,{...alt,freigabe:true});
  assert.equal(neu.Philosophie.paar,alt.Philosophie.paar);
  assert.deepEqual(neu.vergleich.geaendert,['Philosophie']);
  assert.equal(neu.freigabe,false);
  assert.throws(()=>lauf(daten,'2026-12-21',alt));
  assert.throws(()=>lauf(daten,tag,{...alt,Ethik:{...alt.Ethik,id:'N9999'}}));
  assert.throws(()=>lauf(daten,tag,{...alt,Philosophie:{paar:'N9999/N001'}}));
});

test('Der private Automat ist pausierbar, hat Leserechte und lädt nur zwei Entwurfsdateien hoch',()=>{
  const workflow=readFileSync(new URL('.github/workflows/kreis.yml',import.meta.url),'utf8');
  assert.match(workflow,/permissions:\s+contents: read\s+concurrency:/);
  assert.match(workflow,/github\.repository == 'AlexanderR1991\/November'/);
  assert.match(workflow,/github\.event\.repository\.private == true/);
  assert.match(workflow,/github\.ref == 'refs\/heads\/main'/);
  assert.match(workflow,/vars\.NOVEMBER_PAUSED != 'true'/);
  assert.match(workflow,/persist-credentials: false/);
  assert.match(workflow,/retention-days: 7/);
  assert.doesNotMatch(workflow,/\bwrite\b|\bsecrets\b|pull_request_target|git push|git commit/);
  const actions=[...workflow.matchAll(/uses:\s*(\S+)/g)].map(m=>m[1]);
  assert.equal(actions.length,3);
  for(const action of actions)assert.match(action,/^actions\/(?:checkout|setup-node|upload-artifact)@[a-f0-9]{40}$/);
  assert.match(workflow,/path: \|\s+\$\{\{ runner.temp \}\}\/November\.txt\s+\$\{\{ runner.temp \}\}\/November\.json\s+retention-days:/);
});
