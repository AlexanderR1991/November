import {createHash} from 'node:crypto';
import {lstatSync,mkdirSync,readFileSync,writeFileSync,realpathSync,existsSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import assert from 'node:assert/strict';
process.chdir(import.meta.dirname);
const {quellen,gebaut}=JSON.parse(readFileSync('freigabe.json','utf8'));
const ziel=resolve('ausgabe','November');
assert(!existsSync('ausgabe'),'Zum Bauen ein frisches Arbeitsverzeichnis wählen.');
const kopie=new Map();
function aufnehmen(p,source){
  assert(/^[a-zA-Z0-9._/-]+$/.test(p)&&!p.startsWith('/')&&!p.split('/').some(s=>['','.','..','.git'].includes(s)),p);
  assert(!p.endsWith('.zip')||['November-Quellcode.zip','November-Wache-MIT.zip','November-Militaer-MIT.zip'].some(name=>source===join('dist',name)),p);
  assert(!/^(?:november\.webp|gesicht\.js|entwuerfe\/|\.env|.*\.(?:sqlite|db|log|bak)$)/i.test(p),p);
  assert.equal(realpathSync(source),resolve(source),source);
  const st=lstatSync(source);
  assert(st.isFile() && !st.isSymbolicLink() && st.nlink===1,source);
  const data=readFileSync(source);
  assert(!kopie.has(p),'Doppelter Pfad '+p);
  kopie.set(p,data);
}
for(const p of quellen)aufnehmen(p,p);
for(const p of gebaut)aufnehmen(p,join('dist',p));
aufnehmen('November-Quellcode.zip','dist/November-Quellcode.zip');
for(const file of ['soforthilfe/index.html','November-Soforthilfe-Eilenburg.pdf','November-Doomsday-Leitfaden-Eilenburg.pdf','November-Halt-finden-Eilenburg.pdf','November-Soforthilfe-Deutschland.pdf',
  'labor.html','medizin/index.html','militaer/index.html','vision/index.html','ausbau/index.html','einsatz/index.html','November-Entscheidungsvorlage.pdf','November-Visionspapier.pdf','November-Vision.pdf','teilen.png','index.html','angebot/index.html','aufmerksamkeit/index.html','forschung/index.html','feuerwehr.html','November.html','wache/LICENSE','.nojekyll']){
  assert(kopie.has(file),file);
  assert.deepEqual(kopie.get(file),readFileSync(join('dist',file)));
}
for(const [path,data] of kopie){
  if(!path.endsWith('.md'))continue;
  for(const [,link] of data.toString().matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)){
    if(/^https?:\/\//.test(link))continue;
    const dest=join(dirname(path),link).replaceAll('\\','/');
    assert(kopie.has(dest),path+' verweist auf fehlende Datei '+dest);
  }
}
mkdirSync(ziel,{recursive:true});
const sums=[];
for(const [p,data] of [...kopie].sort(([a],[b])=>a<b?-1:1)){
  const file=join(ziel,p);
  mkdirSync(dirname(file),{recursive:true});
  writeFileSync(file,data,{flag:'wx'});
  assert.deepEqual(readFileSync(file),data);
  sums.push(createHash('sha256').update(data).digest('hex')+'  November/'+p);
}
writeFileSync('ausgabe/SHA256SUMS',sums.join('\n')+'\n',{flag:'wx'});
console.log(kopie.size+' geprüfte Dateien. Keine Git-Historie und keine eingelesenen Spieldaten.');
