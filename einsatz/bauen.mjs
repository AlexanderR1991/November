import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const lesen=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const vorlage=lesen('vorlage.html');
const js=lesen('modell.js')+'\n'+lesen('ablauf.js');
const html=vorlage.replace('/*GESTALTUNG*/',()=>lesen('seite.css').replace('@inter@',()=>readFileSync(new URL('../schrift/inter.woff',import.meta.url)).toString('base64')))
 .replace('<!--SZENE-->',()=>lesen('szene.svg').trim())
 .replace('/*MODELL*/\n/*ABLAUF*/',()=>js);
mkdirSync(new URL('../dist/einsatz/',import.meta.url),{recursive:true});
writeFileSync(new URL('../dist/einsatz/index.html',import.meta.url),html);
