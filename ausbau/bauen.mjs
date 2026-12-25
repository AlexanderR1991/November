import {logo,favicon} from '../marke.mjs';
import {stufen,kosten,vorgabe} from './kosten.mjs';
import {fensterprobe} from './einsatz.mjs';
import {hochwasser} from './pruefstand.mjs';
import {readFileSync as file,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
process.chdir(import.meta.dirname);
const read=name=>file(name,'utf8');
const b=(de,en)=>'<span lang="de">'+de+'</span><span lang="en">'+en+'</span>';
const euro=n=>b(n.toLocaleString('de-DE')+' €','€'+n.toLocaleString('en-GB'));
const stages=stufen.map(([id,de,en],i)=>{
 const a=kosten(vorgabe(id));
 return `<button type="button" data-key="${id}" aria-pressed="${i===0}"><small>0${i+1}</small><strong>${b(de,en)}</strong><span>${euro(a.first)}</span></button>`;
}).join('\n');
const basis=kosten(vorgabe('bund'));
const verteilt=kosten({...vorgabe('bund'),laender:true});
const refs=read('plan.html')
 .replace('@kubernetes@',()=>read('kubernetes.html'))
 .replace('@probe@',()=>JSON.stringify(fensterprobe()))
 .replace('@mehrkosten@',()=>euro(verteilt.total-basis.total))
 .replace('@verteilt@',()=>euro(verteilt.total))
 .replace('@stufen@',()=>stages)
 .replace('@geraete@',()=>read('geraete.html'))
 .replaceAll(/\[\[([^|]+)\|([^\]]+)\]\]/g,(_,de,en)=>b(de,en))
 .replaceAll(/@sum\.(\w+)\.(\w+)@/g,(_,key,col)=>euro(kosten(vorgabe(key))[col]))
 .replaceAll('@logo@',()=>logo)
 .replace('@icon@',()=>favicon)
 .replace('@stil@',()=>read('plan.css').replace('@schrift@',file('../schrift/inter.woff').toString('base64')))
 .replace('@code@',()=>read('kosten.mjs').replaceAll('export ','')+'\nconst demo='+JSON.stringify(hochwasser())+';\n'+read('seite.js'))
 .replace('@lizenz@',()=>read('../schrift/inter.txt'));
assert(!/\[\[[^\n]*\||@sum\./.test(refs));
mkdirSync('../dist/ausbau',{recursive:true});
writeFileSync('../dist/ausbau/index.html',refs);
