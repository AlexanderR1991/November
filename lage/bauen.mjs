import {inflateSync} from 'node:zlib';
import {logo,favicon} from '../marke.mjs';
import {copyFileSync,readFileSync as file, writeFileSync, mkdirSync} from 'node:fs';
process.chdir(import.meta.dirname);
const read = path => file(path,'utf8');
const paths = {
  mass:'m3 16 13-13 5 5-13 13zM7 12l2 2m1-5 3 3m0-6 2 2',
  schieben:'M12 2v20M2 12h20M9 5l3-3 3 3M5 9l-3 3 3 3m14-6 3 3-3 3M9 19l3 3 3-3',
  ton:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q26 12 19 19',
  pfeil:'M4 12h16m-7-7 7 7-7 7', weiter:'m9 6 6 6-6 6', zurueck:'m15 6-6 6 6 6',
  extern:'M5 19 19 5M6 5h13v13', karte:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
  papier:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h6',
  welt:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
  auto:'M3 16v-4l2-2 2-5h10l2 5 2 2v4H3ZM5 10h14m-13 3h2m8 0h2M5 16v3h2v-3m10 0v3h2v-3',
  feuer:'M12 22c5 0 8-3.5 8-8 0-4-1.6-6-3-7 0 2-1 3-2 3 0-4-3-7-6-8 2 6-5 7-5 13 0 4 3.5 7 8 7Zm0 0c-5-3 0-7 0-9 2 2 5 7 0 9Z',
  wasser:'M2 8q2.5 3 5 0t5 0 5 0 5 0M2 13q2.5 3 5 0t5 0 5 0 5 0M2 18q2.5 3 5 0t5 0 5 0 5 0',
  suche:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6M8 10h4M10 8v4',
  funkturm:'m8 21 4-11 4 11m-7-3h6M12 8v.2M8 4q-4 4 0 8m8-8q4 4 0 8M5 2q-6 6 0 12M19 2q6 6 0 12',
  kreuz:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z',
  wagen:'M2 7h12v10h-4M2 17h2m10-7h4l4 4v3h-2m-6 0h1M2 7v10M5 5h7m5 5V7m-8 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM20 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM3 10h8',
  schutz:'m12 2 8 3v6q0 7-8 11-8-4-8-11V5zM8 12l3 3 5-6',
  ort:'M19 10q0 4-7 12Q5 14 5 10a7 7 0 1 1 14 0ZM14 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  zoom:'M4 12h16M12 4v16', minus:'M4 12h16',
  mitte:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v6m0 10v6m-11-11h6m10 0h6M12 12h.2',
  play:'M7 4v16l13-8Z',pause:'M8 5v14m8-14v14', gross:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  zu:'m6 6 12 12M6 18 18 6', uhr:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  download:'M4 16v5h16v-5M12 3v13m-5-5 5 5 5-5', zuruecksetzen:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  netz:'M2 9a15 15 0 0 1 20 0M6 13a9 9 0 0 1 12 0m-9 4a4 4 0 0 1 6 0m-3 3h.1',
  gerät:'M4 3h16v18H4zM11 18h2', sicher:'M3 5h18v14H3zM3 9h18M6 15h4',
  raum:'M3 20h18M5 20V4h10v16M15 10h4v10M9 8h2m-2 4h2m-2 4h2'
};
const icons=Object.entries(paths).map(([name,d])=>`<symbol id="nv-${name}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`).join('');
const icon=name=>`<svg aria-hidden="true" class="i"><use href="#nv-${name}"/></svg>`;
const repo='https://github.com/AlexanderR1991/November';
// Die Seite enthält nur die fertigen Hörproben. Text und Ton haben dieselbe ID.
const texte=JSON.parse(read('funk/texte.json'));
function hoerproben(lang){
  return Object.fromEntries(Object.entries(texte).filter(([id])=>id!=='gruss'&&id!=='hof').map(([id,paar])=>{
    if(!/^[a-z]+$/.test(id)||!paar[lang]||/[<>&"\n]/.test(paar[lang]))throw Error(id);
    return [id,{text:paar[lang],mp3:file('funk/'+lang+'-'+id+'.mp3').toString('base64')}];
  }));
}
// Alle Aufnahmen bleiben auch in der heruntergeladenen Seite verfügbar.
function brandbild(){
  return read('../brand/bild.svg').replace(/href="(aussen|mast|visier)\.jpg"/g,(_,name)=>
    'href="data:image/jpeg;base64,'+file('../brand/'+name+'.jpg').toString('base64')+'"');
}
function commander(){
  const relief=JSON.parse(read('relief.json'));
  for(const d of relief){
    const raster=inflateSync(Buffer.from(d.metres,'base64'));
    if(raster.length!==d.width*d.height*2)throw Error('Relief');
    d.metres=raster.toString('base64');
  }
  const sat=[{west:11.8,north:51.75,sx:3.4,sy:1.65,jpg:file('sachsen.jpg').toString('base64')},
    {west:12.05,north:51.73,sx:1.8,sy:1.1,jpg:file('mulde.jpg').toString('base64')}];
  const data={relief,sat,geo:JSON.parse(read('fluesse.json')),grenze:JSON.parse(read('sachsen.json'))};
  return '<script type="application/json" id="cmData">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>';
}
function html(mil) {
  // Auf der Startseite hat jeder Text nur einen Platz. So bleibt die Auswahl
  // auch in Vorschauen mit eigener Dokumentsprache oder ohne CSS eindeutig.
  const both = mil
    ? (de,en) => '<span lang="de">'+de+'</span><span lang="en">'+en+'</span>'
    : (de,en) => '<span data-en="'+en.replaceAll('"','&quot;')+'">'+de+'</span>';
  const root=mil?'../':'./';
  const page=mil?'militaer/':'';
  const title=mil?'Open Source Militär · November':'November · Architektur für zivile KI-Einsatzassistenz';
  const description=mil?'Herr Minister, wer sagt Ihnen Nein? Eine fiktive Wachablösung, 91 mögliche Abstimmungsergebnisse und drei interaktive 3D-Studien.':'We are Math. We are Human. We are Rescue. Eine offene KI-Architektur für Rettungskräfte. Erlebe an einer Simulation, wie aus drei Kamerabildern ein Hinweis im Visier entsteht.';
  const nav=(href,de,en,selected)=>`<a href="${href}" ${selected?'aria-current="page"':''}>${both(de,en)}</a>`;
  const content=read(mil?'militaer.html':'zivil.html')
    .replace('<!--SCHICHT-->',()=>read('schicht.html'))
    .replace('<!--MANDAT-->',()=>read('mandat.html'))
    .replace('@wache@',()=>file('wachposten.jpg').toString('base64'))
    .replace('<!--COMMANDER-->',()=>read('commander.html'))
    .replace('<!--GEODATEN-->',()=>read('geodaten.html').replace('<!--SCHICHTEN-->',()=>read('schichten.svg')))
    .replace('<!--BRAND-->',()=>read('../brand/szene.html').replace('<!--ZEICHNUNG-->',brandbild))
    .replaceAll(/@zitat:([a-z]+)@/g,(_,id)=>both('„'+texte[id].de+'“','“'+texte[id].en+'”'))
    .replace('@helm@',()=>file('helm.jpg').toString('base64'))
    .replace('@handbuch@',()=>file('handbuch.png').toString('base64'))
    .replace('<!--AVATAR-->',`<figure class="avatar">
      <canvas id="avatar" role="img" width="1" height="1"></canvas>
      ${mil?'':'<span class="marken" aria-hidden="true"></span>'}
      <button id="bewegung" hidden>${icon('pause')}</button>
      <noscript>${logo}</noscript>
    </figure>`)
    .replaceAll(/\{\{([a-zä]+)\}\}/g,(_,name)=>{if(!paths[name])throw Error(name);return icon(name)})
    .replaceAll(/\[\[([^|]+)\|([^\]]+)\]\]/g,(_,de,en)=>both(de,en));
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:;${mil?'':' media-src data:;'} base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="${mil?'#0b1014':'#ebeceb'}">
${favicon}
<title>${title}</title>
<meta name="description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="https://alexanderr1991.github.io/November/${page}">
<meta property="og:image" content="https://alexanderr1991.github.io/November/${mil?'militaer/wachposten.jpg':'teilen.png'}">
<meta name="twitter:card" content="summary_large_image">
<script>
'use strict';
const en = new URLSearchParams(location.search).get('lang')==='en';
const t = (de,english) => en ? english : de;
document.documentElement.lang=t('de','en');
${mil?'':`function folgeLaborlink(){ if (/^#(N[0-9]{3}|wege|werteatlas|behoerden)$/i.test(location.hash)) location.replace('./labor.html'+location.search+location.hash); }
folgeLaborlink();
window.addEventListener('hashchange',folgeLaborlink);`}
if(en)document.title='${mil?'Open Source Defence · November':'November · AI architecture for emergency response'}';
</script>
<style>
@font-face{font-family:Inter;src:url(data:font/woff;base64,${file('../schrift/inter.woff').toString('base64')}) format('woff');font-display:swap}
${read('seite.css')}
${mil?['militaer','schicht','mandat'].map(name=>read(name+'.css')).join('\n'):read('licht.css').replace('@fluss@',()=>file('fluss.jpg').toString('base64'))+'\n'+read('../brand/szene.css')+'\n'+read('karte.css')+'\n'+read('commander.css')+'\n'+read('planspiel.css')+'\n'+read('geodaten.css')+'\n'+read('spuren.css')+'\n'+read('november.css').replace(/@(human|rescue)@/g,(_,name)=>file(name+'.jpg').toString('base64'))}
</style>
</head>
<body${mil?' class="mil"':''}>
<svg class="defs" aria-hidden="true" width="0" height="0"><defs>${icons}</defs></svg>
<a href="#inhalt" class="skip">${both('Zum Inhalt','Skip to content')}</a>
<header><div class="wrap top">
<div class="identity">
  <a class="brand" href="${root}">${logo} NOVEMBER</a>
  <a class="vera-project" href="https://alexanderr1991.github.io/Vera/de/" hreflang="de" lang="en-GB" aria-label="a Vera Project">
    <svg width="20" height="20" viewBox="-12 -12 24 24" fill="none" aria-hidden="true">
      <circle r="10" stroke="currentColor" stroke-width="1.25" pathLength="360" stroke-dasharray="326 34" transform="rotate(-28)"/>
      <circle cx="7.07" cy="-7.07" r="1.9" fill="var(--accent)"/>
    </svg>
    <span><span>a </span><i>Vera</i><span> Project</span></span>
  </a>
</div>
<nav>${mil?nav(root,'Zivile Nutzung','Civilian use'):nav('#halt-finden','Soforthilfe','Quick guide')}${mil?'':nav('#pilot','Pilotprojekt','Pilot project')}${nav(root+'militaer/','Militärische Nutzung','Military use',mil)}</nav>
<div class="tools">${mil?'':`<a class="pilot-link" href="./ausbau/"><span class="langplan">${both('Ausbau & Kosten','Plan & costs')}</span><span class="kurzplan">${both('Kosten','Costs')}</span>${icon('extern')}</a>`}
<a id="lang" href="?lang=en">${icon('welt')} ${both('EN','DE')}</a></div>
</div></header>
<main id="inhalt">${content}</main>
${mil?'':commander()}
<footer><div class="wrap foot"><a class="brand" href="${root}">${logo} NOVEMBER</a>
<div><a href="${root}labor.html">${both('Ethiklabor','Ethics lab')}</a>
<a href="${root}November-Quellcode.zip" download>${both('Quellcode','Source code')} ${icon('download')}</a>
<a id="projekt" href="${repo}">GitHub ${icon('extern')}</a></div></div></footer>
<script>
${mil?'':`if(en){
  for(const node of document.querySelectorAll('[data-en]'))node.textContent=node.dataset.en;
  document.querySelector('.wort').hidden=true;
}`}
for(const a of document.querySelectorAll('a[href]')){
  if (a.id==='lang' || a.hasAttribute('download') || !/^\\.{1,2}\\//.test(a.getAttribute('href'))) continue;
  if(en){const h=a.getAttribute('href');a.setAttribute('href',h.replace(/#|$/,m=>(h.includes('?')?'&':'?')+'lang=en'+m))}
}
const language=document.getElementById('lang');
if(en){
  const vera=document.querySelector('.vera-project');
  vera.href='https://alexanderr1991.github.io/Vera/en/';
  vera.hreflang='en';
}
language.setAttribute('aria-label', t('English','Deutsch'));
language.hreflang=t('en','de');
function sprachlink(hash=location.hash){language.href=t('?lang=en','?lang=de')+hash}
sprachlink();
window.addEventListener('hashchange',()=>sprachlink());
${read('../wirbel.js')}
${mil?'':read('linien.js')}
${read('avatar.js')}
${mil?['schicht','mandat','../szene','../motte','../gezeit','../halo','../dramaturgie','militaer'].map(name=>read(name+'.js')).join('\n'):read('einstieg.js')}
${mil?'':'const funk=t('+JSON.stringify(hoerproben('de'))+','+JSON.stringify(hoerproben('en'))+');'}
${mil?'':read('modell.js')+'\n'+read('faelle.js')+'\n'+read('stadt.js')+'\n'+read('sichtfeld.js')+'\n'+read('doppelblick.js')+'\n'+read('karte.js')+'\n'+read('spuren.js')+'\n'+read('ansicht.js')+'\n'+read('geodaten.js')+'\n'+read('mulde.js')+'\n'+read('relief.js')+'\n'+read('commander.js')+'\n'+read('stimme.js')+'\n'+read('../brand/raster.js')+'\n'+read('../brand/punktwolke.js')+'\n'+read('../brand/projektion.js')+'\n'+read('../brand/miniaturen.js')+'\n'+read('../brand/raum.js')+'\n'+read('../brand/szene.js')+'\n'+read('../brand/mathematik.js')+'\nzeigeFensterProbe();'}
</script>
<script type="text/plain" id="lizenz">${read('../schrift/inter.txt')}</script>${mil?'\n<script type="text/plain" id="mit">lage/militaer, lage/schicht, lage/mandat (.html, .css, .js) · see lage/MIT.md\n'+read('MIT-LICENSE')+'</script>':''}
</body></html>`;
}
mkdirSync('../dist/militaer',{recursive:true});
writeFileSync('../dist/index.html',html(false));
writeFileSync('../dist/militaer/index.html',html(true));
copyFileSync('wachposten.jpg','../dist/militaer/wachposten.jpg');
