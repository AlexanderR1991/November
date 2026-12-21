import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const text=file=>read(file,'utf8');
function parse(file,lang){
 const rows=text(file).trimEnd().split(/\r?\n/).slice(1).map(x=>x.split('\t'));
 const unique=new Set();
 for(const [i,row] of rows.entries()){
  const [id,t,a,b,q]=row;
  assert(row.length===5&&row.every(s=>s.trim()===s&&s.length),id+' Leeres Feld oder falsches Format');
  assert.equal(id,'N'+String(i+1).padStart(3,'0'),file+' ID außerhalb der Reihenfolge '+id);
  assert(a!==b&&q.endsWith('?')&&q.indexOf('?')===q.length-1,'Werte oder Frage prüfen '+id);
  const norm=q.toLocaleLowerCase(lang).normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,'');
  assert(!unique.has(norm),'Doppelte Frage '+id);
  unique.add(norm);
 }
 return rows;
}
const de=parse('fragen.tsv','de'),en=parse('fragen.en.tsv','en');
assert.equal(de.length,en.length);
assert(de.length>=480);
const themes=new Map(de.map((r,i)=>[r[1],en[i][1]]));
assert.equal(themes.size,new Set(themes.values()).size);
de.forEach((r,i)=>assert.equal(themes.get(r[1]),en[i][1],r[0]));
const inline=data=>JSON.stringify(data).replaceAll('<','\\u003c');
const parts={WACHSTIL:'wache/wache.css',WACHFALL:'wache/faelle.js',WACHKERN:'wache/kern.js',WACHE:'wache/wache.js',STIL:'stil.css',KURVEN:'geometrie.js',WIRBEL:'wirbel.js',DIALOG:'dialog.js',FLUSS:'fluss.js',MOMENT:'moment.js',MOMENTSTIL:'moment.css',MODELL:'modell.js',LABOR:'labor.js',QUELLEN:'quellen.js',BUCH:'forschungsbuch.js',GRENZE:'grenze.js',REVISION:'revision.js',AUFTRAG:'auftrag.js',STIMME:'stimme.js',WERKSTATT:'werkstatt.js',FAELLE:'faelle.js',SZENE:'szene.js',MOTTE:'motte.js',GEZEIT:'gezeit.js',HALO:'halo.js',DRAMA:'dramaturgie.js',FILM:'film.js',DILEMMATA:'dilemmata.js',SPIELLOGIK:'spiel-logik.js',SPIEL:'spiel.js',UFER:'ufer.js',UFERSTIL:'ufer.css',APP:'app.js'};
const tables={FRAGEN:{de,en},TERMINMUSTER:zaehle(),BEOBACHTUNGEN:JSON.parse(text('nein.json'))};
const pages=process.argv[2]==='--pages';
if(pages){
 parts.WEBSTIL='wege.css';
 parts.WEGCODE='wege.js';
}
const output=text('layout.html')
 .replace('<title>November · Ist das Frieden?</title>',pages?'<title>November · Ethiklabor</title>':'<title>November · Ist das Frieden?</title>')
 .replace('Zwei Ufer. 90 Tage ohne Beschwerden. Ist das Frieden? Lies beide Stimmen und widersprich November im interaktiven Ethiklabor.',pages?'Erprobe in fiktiven Fällen, wie eine fehlende Stimme, eine späte Korrektur oder ein anderer Blickwinkel eine Entscheidung verändert.':'Zwei Ufer, zwei Stimmen und eine Frage. Ist das Frieden?')
 .replace('<div class="shell">',tag=>pages?'<div class="laborPfad"><a id="zivil" href="./">← Zivile Nutzung</a><a id="lagebild" href="./#lage">Lagekarte ↗</a></div>'+tag:tag)
 .replace('<!--RETTUNG-->',()=>pages?'<template id="unfall">'+text('einsatz/szene.svg')+'</template>':'')
 .replace('<!--VORSCHAU-->',pages?`<meta property="og:type" content="website">
<meta property="og:locale" content="de_DE">
<meta property="og:site_name" content="November">
<meta property="og:title" content="November · Ethiklabor">
<meta property="og:description" content="Fiktive Fälle, zwei Perspektiven und ein Werteatlas. Einblicke in die Forschung hinter November.">
<meta property="og:url" content="https://alexanderr1991.github.io/November/labor.html">
<meta property="og:image" content="https://alexanderr1991.github.io/November/teilen.png">
<meta property="og:image:alt" content="Hi, ich bin November. KI-Forschung für Rettungskräfte. Ein Wirbel aus weißen und orangefarbenen Linien.">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">`:'')
 .replace('<!--MEHR-->',pages?'<a id="mehr" href="#wege">Mehr entdecken</a>':'')
 .replace('<!--WEGE-->',pages?'<section id="wege" tabindex="-1"></section>':'')
 .replace(/\/\*(WEBSTIL|WEGCODE)\*\//g,tag=>pages?tag:'')
 .replace(/\/\*([A-Z]+)\*\//g,(_,name)=>parts[name]?text(parts[name]):inline(tables[name]))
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
if(pages){
 assert(process.argv[3],'Zielverzeichnis fehlt');
 write(process.argv[3]+'/labor.html',output);
}else write('November.html',output);
if(process.argv[2]==='--site'){
 const dir=process.argv[3];
 assert(dir&&dir.startsWith('/')&&dir.endsWith('/dist'),'Absolutes dist-Verzeichnis angeben');
 const site=output.replace('<html lang="de">','<html lang="de" data-film data-spiel>').replace("font-src data:;", "media-src 'self'; connect-src 'self'; font-src data:;");
 write(dir+'/index.html',site);
}
console.log(de.length+' Fragen in '+themes.size+' Themen in DE und EN. '+(pages?'labor.html':'November.html')+' ist fertig.');
