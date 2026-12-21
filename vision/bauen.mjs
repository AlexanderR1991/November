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
  ['finanzierung','Finanzierung','Funding']
];
const folio=i=>String(i+1).padStart(2,'0');
const font=name=>readFileSync('../schrift/'+name+'.woff').toString('base64');
const css=readFileSync('papier.css','utf8')
  .replace('@inter@',font('inter')).replace('@cormorant@',font('cormorant-garamond'));
const both=(de,en)=>'<span lang="de">'+de+'</span><span lang="en">'+en+'</span>';
function pages(language){
  const blocks=readFileSync(language+'.html','utf8').trim().split('\n<!-- page -->\n');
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
    <span>${both('21. Dezember 2026','21 December 2026')} &nbsp; / &nbsp; ${folio(i)} — 08</span>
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
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#161b1f">
<title>Ein Einsatz, viele Perspektiven · November</title>
<meta name="description" content="Visionspapier für zivile Einsatzkräfte, Kommunen und Förderpartner. Vom Notruf über die gemeinsame Lagekarte bis zur Nachbesprechung.">
<script>
if(new URLSearchParams(location.search).get('lang')==='en'){
  document.documentElement.lang='en';
  document.title='One incident, many perspectives · November';
  document.querySelector('meta[name=description]').content='A proposal for civil emergency services, municipalities and funding partners. From the first call to the shared incident map and debrief.';
}
</script>
<style>${css}</style>
</head>
<body>
<header><div class="wrap">
  <a class="brand home" href="../"><svg width="32" height="28" viewBox="0 0 40 34" fill="currentColor" aria-hidden="true"><path d="M1 33 8 1h7L8 33zM14 1h4l9 18-2.8 12L12 7zM25 33h7l7-32h-7z"/></svg>NOVEMBER</a>
  <a class="map" href="../#lage">${both('Lagekarte','Incident map')}</a>
  <button id="print" hidden>${both('Drucken / PDF','Print / PDF')}</button>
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
