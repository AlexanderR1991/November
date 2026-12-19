// Eingaben sind Daten. Nur die mitgelieferte Modellfunktion wird als Code geladen.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { runInNewContext } from 'node:vm';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const trainiere = runInNewContext(read('modell.js') + '\ntrainiere', {}, { filename:'modell.js' });
const label = text => text.normalize('NFC').toLowerCase();
const idOrder = new Intl.Collator('en',{numeric:true}).compare;
const record = ([id,topic,a,b,question]) => ({id,topic,values:[a,b],question});
const help = en => en
  ? 'node erkunden.mjs search "trust" | links N001 | audit   [--en] [--json] [--limit 5]'
  : 'node erkunden.mjs suche "Vertrauen" | quer N001 | bestand   [--en] [--json] [--limit 5]';

export function erkunde(args, input) {
  const {values:opts,positionals:[cmd,...rest]} = parseArgs({args,allowPositionals:true,
    options:{en:{type:'boolean'},json:{type:'boolean'},limit:{type:'string'},help:{type:'boolean',short:'h'}}});
  const en = !!opts.en, lang = en ? 'en' : 'de';
  const limit = Number(opts.limit ?? 5);
  const query = rest.join(' ').trim();
  const action = new Map([['suche','search'],['search','search'],['quer','links'],['links','links'],
                          ['bestand','audit'],['audit','audit']]).get(cmd);
  if (!cmd || opts.help || cmd==='hilfe') return {lang,help:help(en)};
  if (!action || (action==='audit' ? rest.length : !query) || query.length>2000 ||
      !Number.isSafeInteger(limit) || limit<=0 || !/^\d+$/.test(opts.limit ?? '5')) throw Error(help(en));
  const invalid = en?'Invalid question data.':'Ungültige Fragedaten.';
  let rows = input;
  if (!rows) {
    const [header,...lines] = read(en?'fragen.en.tsv':'fragen.tsv').replace(/\r?\n$/, '').split(/\r?\n/);
    if (!header.startsWith('ID\t') || header.split('\t').length!==5) throw Error(invalid);
    rows = lines.map(s=>s.split('\t'));
  }
  if (!rows.length) throw Error(invalid);
  const questions = new Map(), topics = new Set(), values = new Map();
  for (const row of rows) {
    if (row.length!==5 || !row.every(x=>x && x.trim()===x && !/[\p{Cc}\p{Bidi_Control}\u2028\u2029]/u.test(x))
        || !/^N\d{3,}$/.test(row[0]) || questions.has(row[0]) || label(row[2])===label(row[3]))
      throw Error(invalid);
    const item = record(row);
    questions.set(item.id,item);
    topics.add(label(item.topic));
    for (const value of item.values) {
      const k = label(value);
      if (!values.has(k)) values.set(k,{value,ids:[],topics:new Set()});
      const v = values.get(k);
      v.ids.push(item.id); v.topics.add(label(item.topic));
    }
  }
  const base = {action,lang};
  if (action==='audit') {
    const local = [...values.values()].filter(v=>v.topics.size===1)
      .map(({value,ids})=>({value,count:ids.length,topic:questions.get(ids[0]).topic,ids:ids.sort(idOrder)}))
      .sort((a,b)=>a.count-b.count || a.value.localeCompare(b.value,lang));
    return {...base,questions:rows.length,topics:topics.size,values:values.size,
      singletons:local.filter(v=>v.count===1).length,oneTopic:local.length,
      results:opts.json && opts.limit===undefined ? local : local.slice(0,limit),
      prompt:en?'Which other setting could give one of these values a different meaning?'
        :'In welchem anderen Lebensbereich könnte einer dieser Werte etwas anderes bedeuten?'};
  }
  if (action==='links') {
    const source = questions.get(query.toUpperCase());
    if (!source) throw Error(en?'Unknown question ID.':'Unbekannte Fragen-ID.');
    const links = [...questions.values()].filter(q=>label(q.topic)!==label(source.topic))
      .map(q=>({...q,shared:source.values.filter(v=>q.values.some(w=>label(w)===label(v)))}))
      .filter(q=>q.shared.length).sort((a,b)=>b.shared.length-a.shared.length || idOrder(a.id,b.id));
    const [a,b] = source.values;
    return {...base,source,total:links.length,results:links.slice(0,limit),
      prompt:en?'Whose concern falls outside both “'+a+'” and “'+b+'”?'
        :'Wessen Anliegen bleibt neben „'+a+'“ und „'+b+'“ unsichtbar?'};
  }
  const model = trainiere(rows,lang);
  const hits = model.suche(query,rows.length);
  return {...base,total:hits.length,results:hits.slice(0,limit).map(({id,terms})=>({...questions.get(id),terms})),
    prompt:model.rueckfrage(query) || (en?'Who bears the consequences without having a say?'
      :'Wer trägt die Folgen, ohne mitentscheiden zu können?')};
}

function render(report) {
  if (report.help) return report.help;
  const en = report.lang==='en', out=[];
  const describe=q=>q.id+' · '+q.topic+' · '+q.values.join(' ↔ ')+'\n'+q.question;
  if (report.action==='audit') {
    const {questions,topics,values,singletons,oneTopic}=report;
    out.push(en ? questions+' questions · '+topics+' topics · '+values+' values\n'+oneTopic+' confined to one topic, including '+singletons+' used once.'
      : questions+' Fragen · '+topics+' Themen · '+values+' Werte\n'+oneTopic+' nur in einem Thema, davon '+singletons+' nur einmal genannt.');
    out.push(...report.results.map(v=>v.value+' · '+v.topic+' · '+v.ids.join(', ')));
  } else {
    if (report.source) out.push(describe(report.source));
    out.push(report.results.length+' / '+report.total+(en?' matches':' Treffer'));
    for (const q of report.results) out.push(describe(q)+'\n'+(q.shared?(en?'Shared value · ':'Gemeinsam · '):(en?'Matched · ':'Wortbeleg · '))+(q.shared??q.terms).join(', '));
  }
  return [...out,report.prompt].join('\n\n');
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const args=process.argv.slice(2);
  const flags=args.slice(0,args.indexOf('--')<0 ? args.length : args.indexOf('--'));
  const json=flags.includes('--json'), en=flags.includes('--en');
  try {
    const result=erkunde(args);
    console.log(json?JSON.stringify(result):render(result));
  } catch (e) {
    const error=e.code || !(e instanceof Error) ? help(en) : e.message;
    const message=e.code==='ENOENT' ? (en?'Missing catalogue file.':'Katalogdatei fehlt.') : error;
    console.error(json?JSON.stringify({error:message}):message);
    process.exitCode=2;
  }
}
