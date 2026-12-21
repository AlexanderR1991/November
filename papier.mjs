// Für das kontrollierte Markdown von FEUERWEHR.md. Die Trennlinien markieren Druckseiten.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const md=readFileSync('FEUERWEHR.md','utf8').trim().replaceAll('\r','');
const sections=[
 ['vorschlag','Vorschlag'],
 ['ablauf','Ablauf'],
 ['bogen','Prüfbogen'],
 ['rahmen','Verantwortung'],
 ['kosten','Kosten']
];
const tables=['Informationen in Fall A','Beobachtung je Medium','Zuständigkeiten im Pilotversuch','Interner Planaufwand'];
const urls=new Map([['aufmerksamkeit/index.html','./aufmerksamkeit/'],['https://alexanderr1991.github.io/November/einsatz/','./einsatz/'],['https://alexanderr1991.github.io/November/ausbau/','./ausbau/'],['README.md','./']]);
const inline=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
  .replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>')
  .replace(/\[([^\]]+)\]\(([^\s"<>]+?)\)/g,(_,label,path)=>{
    if(urls.has(path))return '<a href="'+urls.get(path)+'">'+label+'</a>';
    assert(path.startsWith('https://'),path);
    return '<a href="'+path+'" rel="noreferrer">'+label+'</a>';
  });
let tableIndex=0;
function table(lines){
 const title=tables[tableIndex++];
 const fields=s=>s.split('|').slice(1,-1).map(x=>x.trim());
 const headers=fields(lines[0]);
 const cell=(s,i,head)=>{
   if(head)return '<th scope="col">'+inline(s)+'</th>';
   if(!i)return '<th scope="row">'+inline(s)+'</th>';
   return '<td data-label="'+headers[i]+'">'+inline(s)+'</td>';
 };
 const row=(s,head=false)=>{
   const values=fields(s);
   assert.equal(values.length,headers.length);
   return '<tr>'+values.map((v,i)=>cell(v,i,head)).join('')+'</tr>';
 };
 return '<table aria-label="'+title+'"><thead>'+row(lines[0],true)+'</thead><tbody>'+lines.slice(2).map(s=>row(s)).join('')+'</tbody></table>';
}
function render(block){
 const data=block.trim().split('\n');
 if(block.startsWith('[Übung')){
   return '<nav aria-label="Material">'+inline(block).replaceAll(' · ','')+
     '<a class="pdf" href="./November-Entscheidungsvorlage.pdf">Kurzfassung als PDF</a></nav>';
 }
 if(block.startsWith('#')){
   const level=block.match(/^#+/)[0].length;
   return '<h'+level+'>'+inline(block.slice(level+1))+'</h'+level+'>';
 }
 if(block.startsWith('>'))return '<blockquote>'+data.map(s=>inline(s.slice(2))).join('<br>')+'</blockquote>';
 if(block.startsWith('|'))return table(data);
 if(/^(-|\d+\.) /.test(block)){
   const list=block.startsWith('-')?'ul':'ol';
   return '<'+list+'>'+data.map(s=>'<li>'+inline(s.replace(/^(-|\d+\.) /,''))+'</li>').join('')+'</'+list+'>';
 }
 const cls=block.startsWith('**Entscheidungsvorschlag.')?' class="lead"':block.startsWith('**Termin**')?' class="marks"':'';
 return '<p'+cls+'>'+inline(block)+'</p>';
}
const pages=md.split(/\n---\n/);
assert.equal(pages.length,sections.length);
const contents=sections.map(([key,label])=>'<a href="#'+key+'">'+label+'</a>').join('');
const html=pages.map((page,i)=>{
 const [key,label]=sections[i];
 const blocks=page.trim().split(/\n\n+/);
 const head=i===0?render(blocks.splice(1,1)[0].replaceAll('**','')):'<p>November · Freiwillige Feuerwehr · Sachsen</p>';
 const marker='<div class="folio">'+head+'<span>0'+(i+1)+' / 05</span></div>';
 return '<section id="'+key+'" aria-label="'+label+'">'+marker+blocks.map(render).join('\n')+'</section>';
}).join('\n');
assert.equal(tableIndex,tables.length);
writeFileSync('dist/feuerwehr.html',`<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#0b0c0e">
<meta name="description" content="Positionspapier für Gemeinden in Sachsen. Zwei Feuerwehrübungen mit fiktiven Meldungen, Papiervergleich, Prüfbogen und Kostenbeispiel.">
<title>Wer erfährt von der Korrektur? · November für die Feuerwehr</title>
<style>
*{box-sizing:border-box}
:root{--accent:#ffa583;--ice:#bfdaf5;--ink:#f6f6f4;--line:#3a424c;--muted:#a9b5c3;--sheet:#12151a;color-scheme:dark}
body{margin:0;background:#0b0c0e;color:#d9dfe6;font:1.04rem/1.64 system-ui,sans-serif;overflow-wrap:anywhere;hyphens:auto}
main,header,footer{width:min(90%,70rem);margin:auto}
header,footer,.folio,.toc,nav{display:flex;align-items:center;gap:1rem}
header,footer{justify-content:space-between;padding:1.5rem 0;border-bottom:1px solid var(--line);flex-wrap:wrap}
.brand{display:inline-flex;gap:.8rem;align-items:center;font-size:1.1rem;color:var(--ink);text-decoration:none;font-weight:600;letter-spacing:-.035em}
.brand svg{height:1.7em;width:2em}
.toc,nav{flex-wrap:wrap}
.toc{font-size:.86rem;gap:.4rem 1.3rem}
a{color:var(--ice);text-underline-offset:.2em;text-decoration-thickness:1px}
a:hover,a:focus-visible{color:var(--accent)}
a:focus-visible{outline:2px solid currentColor;outline-offset:5px}
article{width:min(100%,55rem);margin:0 auto}
section{padding:clamp(2rem,6vw,5rem) 0;scroll-margin-top:.75rem}
section+section{border-top:1px solid var(--line)}
.folio{font-size:.76rem;letter-spacing:.075em;text-transform:uppercase;line-height:1.5;color:var(--muted);justify-content:space-between;margin-bottom:1.65rem;align-items:baseline}
.folio p{margin:0}
.folio span{white-space:nowrap;color:var(--accent);font-variant-numeric:tabular-nums}
p,li{max-width:75ch}
p{margin:.85em 0}
h1,h2,h3{font-weight:500;line-height:1.12;color:var(--ink);text-wrap:balance;letter-spacing:-.03em}
h1,blockquote{font-family:Georgia,"Times New Roman",serif}
h1{font-size:clamp(2.6rem,7.3vw,5.75rem);letter-spacing:-.05em;line-height:1.01;margin:.2em 0 .45em}
h2{font-size:clamp(1.7rem,4vw,2.55rem);margin:.4em 0 .6em}
h3{font-size:clamp(1.2rem,3vw,1.56rem);margin:1.9em 0 .7em}
#vorschlag h2{margin-top:1.55em}
strong{font-weight:625;color:var(--ink)}
.lead{padding-left:1.3em;border-left:2px solid var(--accent);font-size:clamp(1.06rem,2vw,1.22rem);max-width:70ch}
.lead strong,.marks strong{color:var(--accent)}
nav{gap:.65rem 1.3rem;margin:1.7rem 0 2.7rem;font-size:.93rem}
nav a{padding:.35rem 0}
nav .pdf{padding:.55rem .85rem;border:1px solid var(--line);border-radius:.32rem;color:var(--ink);text-decoration:none}
nav .pdf:hover,nav .pdf:focus-visible{border-color:var(--ice)}
blockquote{font-size:clamp(1.55rem,4vw,2.25rem);color:var(--accent);line-height:1.22;margin:.8em 0;text-wrap:balance}
ul,ol{padding-left:1.45em;margin:1.3rem 0}
li{margin:1em 0;padding-left:.3em}
li::marker{font-weight:600;color:var(--accent)}
code{color:var(--ice);font-size:.94em;hyphens:none}
table{width:100%;margin:1.7rem 0;border-collapse:collapse;font:inherit;font-size:.93rem;line-height:1.5;table-layout:fixed;font-variant-numeric:tabular-nums}
th,td{text-align:left;vertical-align:top;padding:.8rem .88rem;border-bottom:1px solid var(--line)}
thead th{font-weight:600;background:var(--sheet);color:var(--ice);border-top:1px solid var(--line)}
tbody th{font-weight:500;color:var(--ink)}
#ablauf th:first-child{width:18%}
#rahmen th:first-child{width:22%}
#bogen th:first-child{width:60%}
#bogen td{border-left:1px solid var(--line)}
#kosten th:first-child{width:53%}
#kosten th:last-child{width:18%}
#kosten td,#kosten th:not(:first-child){text-align:right}
#kosten tr:last-child strong{color:var(--accent)}
#kosten tbody tr:last-child{background:var(--sheet)}
footer{color:var(--muted);font-size:.87rem;border-top:1px solid var(--line);border-bottom:0}
.print-url{display:none}
@media screen and (max-width:44rem){
 body{font-size:1rem}
 header{gap:.6rem}
 .toc{gap:.25rem .9rem}
 .toc a{padding:.25rem 0}
 .folio{letter-spacing:.045em;font-size:.7rem;gap:.5rem}
 .lead{padding-left:.8em}
 table,tbody,tr,th,td{display:block;width:100%!important}
 thead{position:absolute;height:1px;width:1px;overflow:hidden;clip-path:inset(50%)}
 tbody tr{border-top:1px solid var(--line);margin:1rem 0}
 tbody th,tbody td{border:0!important;padding:.58rem .7rem;text-align:left!important}
 tbody th{background:var(--sheet);font-weight:600}
 tbody td:before{display:block;content:attr(data-label);font-size:.8rem;color:var(--ice);font-weight:600}
 #bogen td,#kosten td{display:flex;justify-content:space-between;align-items:center;gap:.25rem;text-align:right!important}
 #bogen td:after{content:"";flex:0 1 36%;border-bottom:1px dotted var(--muted);height:1em}
 #kosten td:empty{display:none}
}
@page{size:A4;margin:16mm 17mm 17mm}
@media print{
 :root{color-scheme:light;--ink:#101820;--muted:#47525c;--accent:#7b361f;--ice:#203750;--line:#919ba3;--sheet:#f0f3f5}
 body{background:white;color:#19222a;font:10.4pt/1.37 Arial,sans-serif}
 main,article{width:100%;max-width:none;margin:0}
 header,nav,footer{display:none}
 section{padding:0;border:0!important}
 section+section{break-before:page}
 .folio{font-size:7.6pt;letter-spacing:.045em;line-height:1.3;border-bottom:1px solid var(--line);padding-bottom:2.5mm;margin-bottom:5mm}
 .folio p{max-width:none}
 h1,h2,h3{break-after:avoid}
 h1{font-size:30pt;line-height:1.02;letter-spacing:-.035em;margin:4mm 0}
 h2,#vorschlag h2{font-size:20pt;margin:0 0 3mm}
 #vorschlag h2{font-size:15pt;margin-top:5mm}
 h3{font-size:13pt;margin:5mm 0 2mm}
 p,li,.lead{max-width:none;orphans:2;widows:2}
 p{margin:2.5mm 0}
 .lead{margin:3mm 0 4mm;padding-left:4mm;font-size:11pt}
 blockquote{font-size:16pt;margin:2.5mm 0}
 ul,ol{margin:2mm 0}
 li{margin:2.4mm 0;padding-left:.1em}
 table{font:9.6pt/1.32 Arial,sans-serif;margin:4mm 0}
 th,td{padding:2.3mm;border:1px solid var(--line)}
 #bogen td{height:14mm}
 #rahmen{font-size:9.8pt}
 #rahmen table{font-size:9.2pt}
 #kosten table{font-size:10pt}
 tr,li,blockquote{break-inside:avoid}
 a{color:inherit;text-decoration:underline;text-underline-offset:.08em}
 strong,th,tbody th{font-weight:bold}
 .print-url{display:block;font:9pt/1.3 Arial,sans-serif;margin-top:5mm}
}
</style></head>
<body>
<header>
<a href="./" class="brand"><svg viewBox="0 0 37 32" fill="none" aria-hidden="true"><path d="M2 30V2l26 28V2M6 30V2l26 28V2M10 30V2l25 27V2" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>November</a>
<div role="navigation" class="toc" aria-label="Inhalt">${contents}</div>
</header>
<main><article>${html}</article>
<p class="print-url">alexanderr1991.github.io/November/feuerwehr.html · alexanderr1991.github.io/November/ausbau/</p></main>
<footer><span>Zum Ausdrucken die Druckfunktion des Browsers verwenden.</span><a href="#vorschlag">Zum Anfang</a></footer>
</body></html>\n`);
