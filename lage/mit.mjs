// SPDX-License-Identifier: MIT
// Nur die nachstehend benannten Dateien. Der übrige Projektbestand bleibt getrennt.
import assert from 'node:assert/strict';
import {Script} from 'node:vm';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

export const mitDateien=[
  'lage/MIT-LICENSE','lage/MIT.md','lage/mit.mjs',
  'lage/militaer.html','lage/militaer.css','lage/militaer.js',
  'lage/mandat.html','lage/mandat.css','lage/mandat.js',
  'lage/schicht.html','lage/schicht.css','lage/schicht.js',
  'mandat.test.mjs','schicht.test.mjs','lage/militaer-check.cjs','lage/akten-check.cjs'
];

// Die Startdatei braucht nur die beiden Module, Systemschriften und einen Browser.
export function offline(lesen){
  const zusammen=endung=>['schicht','mandat'].map(name=>lesen('lage/'+name+'.'+endung)).join('\n');
  const inhalt=zusammen('html')
    .replaceAll('{{zuruecksetzen}}','↺').replaceAll('{{zurueck}}','←')
    .replaceAll(/\[\[([^|]+)\|([^\]]+)\]\]/g,(_,de,en)=>'<span lang="de">'+de+'</span><span lang="en">'+en+'</span>');
  const skript=`'use strict';
const en=new URLSearchParams(location.search).get('lang')==='en';
const t=(de,english)=>en?english:de;
document.documentElement.lang=t('de','en');
document.title=t('November · Schichtwechsel und Mandat','November · Changing the guard and Mandate');
${zusammen('js')}`;
  new Script(skript);
  assert(!inhalt.includes('{{')&&!inhalt.includes('[['));
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>November</title>
<style>
:root{color-scheme:dark;--mono:ui-monospace,monospace}
*{box-sizing:border-box}
[hidden],html[lang=de] [lang=en],html[lang=en] [lang=de]{display:none!important}
body{margin:0;background:#0c0f11;color:#edf0ef;font:16px/1.5 system-ui,sans-serif}
.wrap{width:min(90%,1250px);margin:auto}
header,footer{padding:24px 0}
header{display:flex;justify-content:space-between;border-bottom:1px solid #343b3e}
a,button,summary{color:inherit;cursor:pointer}
button{border:0;background:none;padding:0}
button:disabled{opacity:.5;cursor:default}
:focus-visible{outline:2px solid #ff824e;outline-offset:3px}
p,h2,h3{margin:0}
p{color:#b7c1c6}
h2{font-size:clamp(28px,4vw,48px);line-height:1.05;letter-spacing:-.04em;margin:15px 0}
.eyebrow{font:13px var(--mono);color:#ff824e;text-transform:uppercase}
pre{white-space:pre-wrap;overflow-wrap:anywhere}
${zusammen('css')}
</style>
</head>
<body>
<header class="wrap"><b>NOVEMBER</b><a lang="de" href="?lang=en">English</a><a lang="en" href="?lang=de">Deutsch</a></header>
<main>${inhalt}</main>
<footer class="wrap"><details><summary>MIT License</summary><pre>${lesen('lage/MIT-LICENSE')}</pre></details></footer>
<script>${skript}</script>
</body></html>`;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const seite=offline(p=>readFileSync(new URL('../'+p,import.meta.url),'utf8'));
  writeFileSync(process.argv[2]||'November-Module.html',seite,{flag:'wx'});
}
