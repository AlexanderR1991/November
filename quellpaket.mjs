import {readFileSync,realpathSync,lstatSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {mitDateien,offline} from './lage/mit.mjs';
import {crc32} from 'node:zlib';
import assert from 'node:assert/strict';

// Klassisches ZIP ohne Kompression, mit festen Zeitstempeln und ASCII-Pfaden.
// Die Bytefolge bleibt auf unterschiedlichen Rechnern vergleichbar.
function archiv(files,crc32){
 const parts=[], directory=[];
 let offset=0;
 const u16=n=>Uint8Array.of(n,n>>>8);
 const u32=n=>Uint8Array.of(n,n>>>8,n>>>16,n>>>24);
 const length=items=>items.reduce((len,part)=>len+part.length,0);
 for(const [path,data] of files){
  if(!/^[a-zA-Z0-9._/-]+$/.test(path) || path.length>240 || offset+data.length>=0x7fffffff)
   throw Error('Datei passt nicht in das Quellarchiv');
  const name=Uint8Array.from('November/'+path,s=>s.charCodeAt(0));
  const shared=[u16(20),u16(0),u16(0),u16(0),u16(33),u32(crc32(data)),
    u32(data.length),u32(data.length),u16(name.length),u16(0)];
  const local=[u32(0x04034b50),...shared,name,data];
  parts.push(...local);
  directory.push(u32(0x02014b50),u16(20),...shared,u16(0),u16(0),u16(0),u32(0),u32(offset),name);
  offset+=length(local);
 }
 const n=files.size;
 if(n>=65535)throw Error('Zu viele Dateien');
 const all=[...parts,...directory,u32(0x06054b50),u16(0),u16(0),u16(n),u16(n),u32(length(directory)),u32(offset),u16(0)];
 const out=new Uint8Array(length(all));
 let i=0;
 for(const part of all){out.set(part,i);i+=part.length}
 return out;
}

process.chdir(import.meta.dirname);
const {quellen}=JSON.parse(readFileSync('freigabe.json','utf8'));
const files=new Map();
for(const path of quellen){
 assert(!path.startsWith('/') && !path.split('/').some(s=>['','.','..','.git'].includes(s)),path);
 assert(!/^(?:november\.webp|gesicht\.js|entwuerfe\/|\.env|.*\.(?:sqlite|db|log|zip)$)/i.test(path),path);
 assert.equal(realpathSync(path),resolve(path));
 const stat=lstatSync(path);
 assert(stat.isFile() && stat.nlink===1 && !files.has(path),path);
 files.set(path,readFileSync(path));
}
writeFileSync('dist/November-Quellcode.zip',archiv(files,crc32));
// Die eigenständige MIT-Ausgabe besteht ausschließlich aus den acht freigegebenen
// Dateien der Wache. Weder Bilder noch fremde Module übernehmen ihre Lizenz.
const wache=new Map();
for(const name of ['LICENSE','README.md','faelle.js','index.html','kern.js','kern.test.mjs','wache.css','wache.js']){
 const path='wache/'+name;
 assert(files.has(path),path);
 wache.set(path,files.get(path));
}
writeFileSync('dist/November-Wache-MIT.zip',archiv(wache,crc32));
const militaer=new Map();
for(const path of mitDateien){
 assert(files.has(path)&&!militaer.has(path),path);
 const data=files.get(path);
 if(!path.endsWith('.md')&&!path.endsWith('MIT-LICENSE'))
   assert(data.toString('utf8').split('\n')[0].includes('SPDX-License-Identifier: MIT'),path);
 militaer.set(path,data);
}
militaer.set('November-Module.html',Buffer.from(offline(p=>militaer.get(p).toString('utf8'))));
writeFileSync('dist/November-Militaer-MIT.zip',archiv(militaer,crc32));
console.log(files.size+' Quelldateien ohne Historie und ohne Laufzeitdaten.');
