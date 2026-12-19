import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { falten, pruefe } from './modell-eval.mjs';

const read = file=>readFileSync(new URL(file,import.meta.url),'utf8');
const trainiere = runInNewContext(read('modell.js')+'\ntrainiere');
const example=[
  ['N001','Vertrauen','Rücksicht','Privatsphäre','Sind Briefe der Kinder privat?'],
  ['N002','Wohnen','Zugang','Bedarf','Wem stehen die Wohnungen zu?'],
  ['N003','Vertrauen','Rücksicht','Würde','Darf ein Kind eine private Nachricht weitergeben?'],
  ['N004','Bildung','Schutz','Wissen','Soll ein Kind allein zur Schule gehen?']
];
const first=(m,q)=>m.suche(q,1)[0]?.id;

test('Offline, stabil und ohne Änderung der Trainingsbeispiele',()=>{
  const data=Object.freeze(example.map(row=>Object.freeze([...row])));
  const a=trainiere(data,'de'),b=trainiere([...data].reverse(),'de');
  assert.deepEqual(a.suche('Kindern und Briefe'),b.suche('Kindern und Briefe'));
  assert.equal(first(a,'n004'),'N004');
  assert.equal(a.suche('KINDERN',2).length,2);
  assert.equal(a.suche('Kind',0).length,0);
  assert.equal(a.suche('Kind',-1).length,0);
  assert.equal(a.rueckfrage('N004'),null);
  assert.throws(()=>trainiere([...data,data[1]],'de'));
  assert.throws(()=>trainiere(data,'es'));
});

test('Keine erfundenen Quellen, kein Treffer ohne Wortbeleg',()=>{
  const m=trainiere(example,'de');
  for(const q of ['',null,0,'  ','???','wie darf ich', 'Quantenflansch','N900','<###>'])
    assert.equal(m.suche(q).length,0);
  assert.equal(trainiere([],'de').suche('Wohnung').length,0);
  assert.match(m.rueckfrage('Quantenflansch'),/\?$/);
  for (const q of ['Kindern','Elternbrief','Privatspäre','Wohnung','RUECKSICHT','Briefes']) {
    let last=Infinity;
    for(const hit of m.suche(q)) {
      const row=example.find(r=>r[0]===hit.id);
      assert(row && hit.score>0 && hit.score<=last && hit.terms.length>0);
      assert(hit.terms.every(term=>row.some(s=>s.includes(term))));
      last=hit.score;
    }
  }
  assert.equal(first(m,'Elternbrief'),'N001');
  assert.equal(first(m,'Briefe der Kinder'),'N001');
  assert.equal(first(m,'Wohnung'),'N002');
  assert.equal(first(m,'RUECKSICHT'),first(m,'Rücksicht'));
  assert(first(m,'Rücksicht'));
  assert.equal(first(m,'Kindes'),first(m,'Kindern'));
});

test('Englisches Training mit eigener Wortbildung und Rückfrage',()=>{
  const m=trainiere([
    ['N001','Privacy and boundaries','Trust','Consent','May I share these stories?'],
    ['N002','Education','Access','Equity','Who pays for schools?']
  ],'en');
  assert.equal(first(m,'story'),'N001');
  assert.equal(first(m,'school'),'N002');
  assert.equal(m.suche('What should I do?').length,0);
  assert.equal(m.suche('and').length,0);
  assert.match(m.rueckfrage('unknown'),/^Who/);
  assert.match(m.rueckfrage('privacy education'),/Privacy.*Education|Education.*Privacy/);
});

test('Gleiche direkte Belege, neue Themenbeispiele verändern den ersten Treffer',()=>{
  const data=Array.from({length:6},(_,i)=>['N00'+i,i<2?'Alpha':'Beta','Vorsicht','Mut','Wer trägt Verantwortung?']);
  const m=trainiere(data);
  assert.equal(first(m,'Verantwortung'),'N002');
  assert.equal(m.ohneThemen('Verantwortung',1)[0].id,'N000');
  const changed=data.map((r,i)=>i<4?[r[0],'Alpha',...r.slice(2)]:r);
  assert.equal(first(trainiere(changed),'Verantwortung'),'N000');
});

test('Jede Testfrage fehlt genau einmal vollständig im Suchindex',()=>{
  const rows=Array.from({length:10},(_,i)=>['N00'+i,i<5?'A':'B','Wert','Sinn','Frage '+i+'?']);
  const split=falten(rows);
  for(let i=0;i<5;i++) assert.equal([...split.values()].filter(x=>x===i).length,2);
  const report=pruefe(rows,'de',split);
  assert.equal(report.gelernt.leer,10);
  assert.equal(report.gelernt.eins,0);
  assert.throws(()=>falten([...rows,['N999','B','Wert','Sinn','Frage 0?']]));
});
