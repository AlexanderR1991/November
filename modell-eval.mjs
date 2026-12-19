// Interne Prüfung, kein Netz und kein gespeicherter Trainingszustand.
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const read = name => readFileSync(new URL(name,import.meta.url),'utf8');
const trainiere = runInNewContext(read('modell.js')+'\ntrainiere');
const compare = (a,b) => a<b ? -1 : a>b ? 1 : 0;
const readRows = file => read(file).trimEnd().split(/\r?\n/).slice(1).map(l=>l.split('\t'));

export function falten(rows) {
  // IDs pro Thema sortiert verteilen. In jeder Runde bleibt jede zugehörige
  // Zeile mit ALLEN Feldern außerhalb von Training und Suchindex.
  const groups = new Map(), split = new Map(), questions = new Set();
  for (const [id,label,,,question] of rows) {
    const key = question.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,'');
    assert(key && !questions.has(key),'Leerer oder doppelter Fragetext '+id);
    questions.add(key);
    if (!groups.has(label)) groups.set(label,[]);
    groups.get(label).push(id);
  }
  for (const ids of groups.values()) {
    assert(ids.length>=5,'Mindestens fünf verschiedene Fragen je Thema erforderlich');
    ids.sort(compare).forEach((id,i)=>split.set(id,i%5));
  }
  assert.equal(split.size,rows.length,'Doppelte ID');
  return split;
}

export function pruefe(rows,lang,split=falten(rows)) {
  const count = () => ({eins:0,drei:0,leer:0});
  const gelernt=count(),lexikalisch=count();
  const result={sprache:lang,n:rows.length,themen:new Set(rows.map(r=>r[1])).size,
    mehrheit:0,lexikalisch,gelernt,gewonnen:0,verloren:0};
  const seen = new Set(), byTopic=new Map();
  result.mitRueckfrage={n:0,eins:0};
  result.ohneRueckfrage={n:0,eins:0};
  for (let fold=0;fold<5;fold++) {
    const train=rows.filter(r=>split.get(r[0])!==fold);
    const test=rows.filter(r=>split.get(r[0])===fold);
    const labels=new Map(train.map(r=>[r[0],r[1]]));
    const sizes=new Map();
    for (const label of labels.values()) sizes.set(label,1+(sizes.get(label)||0));
    const majority=[...sizes].sort((a,b)=>b[1]-a[1]||compare(a[0],b[0]))[0][0];
    const model=trainiere(train,lang);
    for (const [id,truth,,,q] of test) {
      assert(!seen.has(id) && !labels.has(id) && sizes.has(truth));
      seen.add(id);
      function score(hits,record) {
        for (const h of hits) assert(labels.has(h.id),'Treffer außerhalb der Trainingsmenge');
        const ok=hits.length>0 && labels.get(hits[0].id)===truth;
        if (!hits.length) record.leer++;
        if (ok) record.eins++;
        if (hits.some(h=>labels.get(h.id)===truth)) record.drei++;
        return ok;
      }
      if (truth===majority) result.mehrheit++;
      const a=score(model.ohneThemen(q,3),lexikalisch);
      const b=score(model.suche(q,3),gelernt);
      const bucket=model.rueckfrage(q) ? result.mitRueckfrage : result.ohneRueckfrage;
      bucket.n++;
      if (b) bucket.eins++;
      byTopic.set(truth,(byTopic.get(truth)||0)+Number(b));
      if (b&&!a) result.gewonnen++;
      if (a&&!b) result.verloren++;
    }
  }
  assert.equal(seen.size,rows.length);
  result.themenOhneTreffer=[...byTopic.values()].filter(n=>n===0).length;
  return result;
}

if (process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const historisch=process.argv.includes('--stand-240');
  const de=readRows('fragen.tsv').filter(r=>!historisch || Number(r[0].slice(1))<=240);
  if (historisch) assert.equal(de.length,240);
  const split=falten(de);
  console.log(JSON.stringify(pruefe(de,'de',split),null,2));
  if (!historisch && existsSync(new URL('fragen.en.tsv',import.meta.url))) {
    // Gleiche IDs bleiben auch übersetzt in derselben Testfalte. Kein
    // Austausch von Wortschatz oder Modellparametern zwischen den Sprachen.
    const en=readRows('fragen.en.tsv');
    falten(en);
    assert.deepEqual(en.map(r=>r[0]).sort(compare),[...split.keys()].sort(compare));
    console.log(JSON.stringify(pruefe(en,'en',split),null,2));
  }
}
