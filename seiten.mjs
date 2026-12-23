import {execFileSync} from 'node:child_process';
import {copyFileSync,mkdirSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
process.chdir(import.meta.dirname);
const run=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'});
const output='dist';
for(const path of ['angebot','aufmerksamkeit','forschung','soforthilfe','schrift','wache'])mkdirSync(join(output,path),{recursive:true});
run('quellpaket.mjs');
run('papier.mjs');
run('vision/bauen.mjs');
run('ausbau/bauen.mjs');
run('lage/bauen.mjs');
run('medizin/bauen.mjs');
run('einsatz/bauen.mjs');
run('generate.mjs');
run('generate.mjs','--pages',output);
run('horizont/bauen.mjs',join(output,'angebot/index.html'));
for(const path of ['soforthilfe/index.html','November-Soforthilfe-Eilenburg.pdf','November-Halt-finden-Eilenburg.pdf','November-Soforthilfe-Deutschland.pdf',
  '.nojekyll','teilen.png','November-Entscheidungsvorlage.pdf','November-Visionspapier.pdf','November-Vision.pdf','November.html','fragen.tsv','fragen.en.tsv','schrift/inter.txt',
  'schrift/cormorant-garamond.txt','wache/LICENSE','aufmerksamkeit/index.html','forschung/index.html']){
  copyFileSync(path,join(output,path));
}
const read=file=>readFileSync(join(output,file),'utf8');
for(const file of ['index.html','soforthilfe/index.html','militaer/index.html','medizin/index.html','vision/index.html','ausbau/index.html','labor.html','einsatz/index.html','angebot/index.html','aufmerksamkeit/index.html','forschung/index.html','feuerwehr.html','November.html']){
  const html=read(file);
  assert.match(html,/default-src 'none'/);
  assert.doesNotMatch(html,/<html[^>]+data-(spiel|film)|connect-src|november\.webp|data:image\/webp|<iframe|\/\*[A-Z]+\*\//,file);
  assert.doesNotMatch(html,/<(?:script|link|img|video|source)\b[^>]+(?:src|href)\s*=\s*["'](?:https?:|\/\/)/i);
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Script(js,{filename:file});
}
for(const path of ['angebot','aufmerksamkeit','forschung']){
  assert(read('labor.html').includes("'"+path+"'"),path);
}
assert(!read('November.html').includes('id="wege"'));
assert(read('labor.html').includes('id="wege"'));
assert(read('index.html').includes('href="soforthilfe/"'));
for(const link of ['militaer/','medizin/','vision/','ausbau/','einsatz/','aufmerksamkeit/','labor.html','feuerwehr.html']){
  assert(read('index.html').includes('href="./'+link+'"'),link);
}
assert(!read('index.html').includes('id="wege"'));
console.log('Zivile Lagekarte, Visionspapier, Ausbauplan, militärischer Bereich, Ethiklabor, Übungen und Offline-Ausgabe gebaut.');
