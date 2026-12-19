import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const text=file=>read(file,'utf8');
const rows=text('fragen.tsv').trimEnd().split(/\r?\n/).slice(1).map(x=>x.split('\t'));
const ids=new Set(), unique=new Set(), themes=new Set();
for(const row of rows){
 const [id,t,a,b,q]=row;
 assert(row.length===5&&row.every(s=>s.trim()===s&&s.length),id+' Leeres Feld oder falsches Format');
 assert(/^N\d{3,}$/.test(id)&&!ids.has(id),'Fehlerhafte oder doppelte ID '+id);
 assert(a!==b&&q.endsWith('?')&&q.indexOf('?')===q.length-1,'Werte oder Frage prüfen '+id);
 const norm=q.toLocaleLowerCase('de').normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,'');
 assert(!unique.has(norm),'Doppelte Frage '+id);
 ids.add(id);unique.add(norm);themes.add(t);
}
assert(['N001','N002','N003'].every(s=>ids.has(s)));
const esc=s=>s.replaceAll('<','\\u003c');
const output=text('layout.html')
 .replace('/*STIL*/',()=>text('stil.css'))
 .replace('/*KURVEN*/',()=>text('geometrie.js'))
 .replace('/*APP*/',()=>text('app.js'))
 .replace('/*FRAGEN*/',()=>esc(JSON.stringify(rows)))
 .replace('/*TERMINMUSTER*/',()=>esc(JSON.stringify(zaehle())))
 .replace('/*BEOBACHTUNGEN*/',()=>esc(JSON.stringify(JSON.parse(text('nein.json')))))
 .replaceAll(/@font:(inter|cormorant-garamond)@/g,(_,name)=>'data:font/woff;base64,'+read('schrift/'+name+'.woff').toString('base64'))
 .replace('<!--SCHRIFTEN-->',()=>'<script type="text/plain" id="lizenzen">'+['inter','cormorant-garamond'].map(s=>text('schrift/'+s+'.txt')).join('\n')+'</script>');
function zaehle() {
 let einzeln=0,alle=0,offen=0,alleOffen=0;
 for(let f=0;f<512;f++){
  const [a,b,c]=[f&7,(f>>3)&7,(f>>6)&7];
  if(!a||!b||!c)continue;
  einzeln++;
  const voll=(a|b|c)===7;
  if(voll)offen++;
  const moeglich=voll&&((a|b)&((a|b)-1))&&((a|c)&((a|c)-1))&&((b|c)&((b|c)-1));
  if(moeglich){alle++;if(voll)alleOffen++}
 }
 return {einzeln,alle,offen,alleOffen};
}
write('November.html',output);
console.log(rows.length+' verschiedene Fragetexte in '+themes.size+' Themen. November.html ist fertig.');
