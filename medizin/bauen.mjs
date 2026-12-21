import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {logo, favicon} from '../marke.mjs';
process.chdir(import.meta.dirname);
const text = path=>readFileSync(path,'utf8');
const beides = (_,de,en)=>'<span data-en="'+en.replaceAll('"','&quot;')+'">'+de+'</span>';
// Eine Umdrehung entspricht einer Stunde. 40 bis 10 über den Stundenwechsel.
function punkt(minute, r) {
  const phi=minute*Math.PI/30;
  return [240+r*Math.sin(phi),205-r*Math.cos(phi)].map(x=>x.toFixed(2)).join(' ');
}
const skala = Array.from({length:60},(_,i)=>
  '<path d="M'+punkt(i,i%5?153:143)+' L'+punkt(i,163)+'" stroke-width="'+(i%5?1:2)+'"/>').join('');
const uhr = `<svg viewBox="0 0 480 405" aria-hidden="true">
  <defs><pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r=".7" fill="#939b9a"/></pattern></defs>
  <circle cx="240" cy="205" r="189" fill="url(#grid)" opacity=".55"/>
  <circle cx="240" cy="205" r="134" fill="#ebeceb"/>
  <g fill="none" stroke="#525c60">${skala}
   <circle cx="240" cy="205" r="171" stroke="#b3bab9"/>
   <path d="M${punkt(40,171)} A171 171 0 0 1 ${punkt(70,171)}" stroke="#ed521b" stroke-width="4"/>
   <path d="M${punkt(40,171)} H14 M${punkt(70,171)} H466" stroke="#172125"/>
  </g>
  <circle cx="91.91" cy="290.5" r="6" fill="#1b2122"/>
  <circle cx="388.09" cy="119.5" r="6" fill="#ec4c16"/>
  <text x="14" y="280" class="zeit">07:40</text><text x="466" y="108" class="zeit" text-anchor="end">08:10</text>
  <text x="240" y="212" class="dauer" text-anchor="middle">30 min</text>
  <text id="uhrtext" x="240" y="244" text-anchor="middle">ohne die Tochter</text>
</svg>`;
const html=text('seite.html')
  .replace('<!--FAVICON-->',favicon).replace('<!--LOGO-->',logo)
  .replace('<!--UHR-->',uhr).replaceAll(/\[\[([^|]+)\|([^\]]+)\]\]/g,beides)
  .replace('/*STIL*/',()=>text('seite.css').replace('@schrift@',readFileSync('../schrift/inter.woff').toString('base64')))
  .replace('/*MODELL*/',()=>text('modell.mjs').replace(/^export /gm,''))
  .replace('/*ANSICHT*/',()=>text('ansicht.js'))
  .replace('<!--LIZENZ-->',()=>text('../schrift/inter.txt'));
mkdirSync('../dist/medizin',{recursive:true});
writeFileSync('../dist/medizin/index.html',html);
