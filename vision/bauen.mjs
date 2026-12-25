import {kosten,vorgabe} from '../ausbau/kosten.mjs';
import {logo,favicon} from '../marke.mjs';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

process.chdir(import.meta.dirname);
const chapters=[
  ['vision','Vision','Vision'],
  ['ablauf','Einsatzverlauf','Incident lifecycle'],
  ['korrektur','Korrekturen','Corrections'],
  ['faelle','Einsatzbeispiele','Scenarios'],
  ['ansichten','Geräte und Rollen','Devices and roles'],
  ['technik','Technik und Zeit','Design and timing'],
  ['pruefung','Erprobung','Evaluation'],
  ['finanzierung','Finanzierung','Funding'],
  ['robotik','Rettungsrobotik','Rescue robotics'],
  ['architektur','Eigene KI','Operator-hosted AI'],
  ['prototypen','Prototypen','Prototypes'],
  ['ausbau','Ausbau und Kosten','Scale and costs']
];
const folio=i=>String(i+1).padStart(2,'0');
const font=name=>readFileSync('../schrift/'+name+'.woff').toString('base64');
const css=readFileSync('papier.css','utf8')
  .replace('@inter@',font('inter')).replace('@cormorant@',font('cormorant-garamond'));
const both=(de,en)=>'<span lang="de">'+de+'</span><span lang="en">'+en+'</span>';
function pages(language){
  const blocks=readFileSync(language+'.html','utf8').trim().replace(/@(\w+)\.(\w+)@/g,(_,key,col)=>{
    const scenario=key==='split'?{...vorgabe('bund'),laender:true}:vorgabe(key);
    const value=kosten(scenario)[col];
    return language==='de'?value.toLocaleString('de-DE')+' €':'€'+value.toLocaleString('en-GB');
  }).split('\n<!-- page -->\n');
  assert.equal(blocks.length,chapters.length,language);
  blocks.forEach((s,i)=>assert(s.startsWith(i?'<h2>':'<h1>'),chapters[i][0]));
  return blocks;
}
const de=pages('de'),en=pages('en');
const contents=chapters.map(([key,label,english],i)=>
  `<a href="#${key}"><b>${folio(i)}</b>${both(label,english)}</a>`).join('\n');
const sections=chapters.map(([key,label,english],i)=>`
<section id="${key}" tabindex="-1">
  <div class="folio">
    <strong>${both(label,english)}</strong>
    <span>${both('24. Dezember 2026','24 December 2026')} &nbsp; / &nbsp; ${folio(i)} — ${folio(chapters.length-1)}</span>
  </div>
  ${i===1?'<p class="design">'+both('Zielbild für die Entwicklung · Kapitel 2 bis 6','Proposed design · Chapters 2 to 6')+'</p>':''}
  <div lang="de">${de[i]}</div>
  <div lang="en">${en[i]}</div>
  <div class="printed">${both('Visionspapier für zivile Einsatzkräfte','Vision paper for civil emergency services')} &nbsp; / &nbsp; alexanderr1991.github.io/November/vision/</div>
</section>`).join('\n');
mkdirSync('../dist/vision',{recursive:true});
writeFileSync('../dist/vision/index.html',`<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#161b1f">
${favicon}
<title>Ein Einsatz, viele Perspektiven · November</title>
<meta name="description" content="Visionspapier für zivile Einsatzkräfte, Leitstellen und Förderpartner. Die Stimme im Ohr und ein Landesversuch mit zwei KI-Clustern in Sachsen.">
<script>
if(new URLSearchParams(location.search).get('lang')==='en'){
  document.documentElement.lang='en';
  document.title='One incident, many perspectives · November';
  document.querySelector('meta[name=description]').content='A proposal for civil emergency services, dispatch centres and funding partners. A voice in the ear and a state trial in Saxony.';
}
</script>
<style>${css}</style>
</head>
<body>
<header><div class="wrap">
  <a class="brand home" href="../">${logo}NOVEMBER</a>
  <a class="map" href="../#lage">${both('Lagekarte','Incident map')}</a>
  <a id="download" href="../November-Visionspapier.pdf" download>PDF ↓</a>
  <button id="print" hidden>${both('Drucken','Print')}</button>
  <a id="language" href="?lang=en" aria-label="Switch to English">EN</a>
</div></header>
<main class="wrap">
  <aside>
    <p class="eyebrow">${both('Visionspapier','Vision paper')}</p>
    <nav>${contents}</nav>
    <a class="home back" href="../">← ${both('Zur Startseite','Home')}</a>
  </aside>
  <article>${sections}</article>
</main>
<footer class="wrap">
  <a class="home" href="../">← November</a>
  <a href="#vision">${both('Zum Anfang','Back to top')} ↑</a>
</footer>
<script>
const en=document.documentElement.lang==='en';
const language=document.querySelector('#language');
if(en){
  document.querySelector('#download').href='../November-Vision.pdf';
  language.textContent='DE';
  language.setAttribute('aria-label','Auf Deutsch wechseln');
  document.querySelectorAll('.home').forEach(link=>link.href='../?lang=en');
  document.querySelector('.map').href='../?lang=en#lage';
}
const printButton=document.querySelector('#print');
printButton.hidden=false;
printButton.addEventListener('click',()=>window.print());

const links=[...document.querySelectorAll('nav a')];
const chapters=links.map(link=>document.querySelector(link.hash));
let current=-1;
function markChapter(){
  const index=Math.max(0,chapters.findLastIndex(section=>section.getBoundingClientRect().top<=innerHeight*.35));
  if(index===current)return;
  if(current>=0)links[current].removeAttribute('aria-current');
  current=index;
  links[index].setAttribute('aria-current','location');
  language.href=(en?'?lang=de':'?lang=en')+links[index].hash;
}
markChapter();
addEventListener('scroll',markChapter,{passive:true});
addEventListener('resize',markChapter);
addEventListener('load',markChapter);
</script>
</body></html>\n`);
