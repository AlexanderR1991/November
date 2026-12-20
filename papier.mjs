// Kleiner Ausgabefilter nur für das kontrollierte Format von FEUERWEHR.md.
import {readFileSync,writeFileSync} from 'node:fs';
const md=readFileSync('FEUERWEHR.md','utf8').trim().replaceAll('\r','');
const inline=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
  .replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>')
  .replace(/\[([^\]]+)\]\((https:\/\/[^\s"<>]+?)\)/g,'<a href="$2" rel="noreferrer">$1</a>');
function render(block){
 const data=block.trim().split('\n');
 if(block.startsWith('[Übung'))return '<nav><a href="./aufmerksamkeit/">Übung öffnen</a> · <a href="./">Zur Startseite</a></nav>';
 if(block.startsWith('#')){const level=block.match(/^#+/)[0].length;return '<h'+level+'>'+inline(block.slice(level+1))+'</h'+level+'>'}
 if(block.startsWith('>'))return '<blockquote>'+data.map(s=>inline(s.slice(2))).join('<br>')+'</blockquote>';
 if(block.startsWith('|')){
   const row=(s,tag)=>'<tr>'+s.split('|').slice(1,-1).map(x=>'<'+tag+'>'+inline(x.trim())+'</'+tag+'>').join('')+'</tr>';
   return '<div class="scroll" tabindex="0"><table><thead>'+row(data[0],'th')+'</thead><tbody>'+data.slice(2).map(s=>row(s,'td')).join('')+'</tbody></table></div>';
 }
 if(/^(-|\d+\.) /.test(block)){
   const list=block.startsWith('-')?'ul':'ol';
   return '<'+list+'>'+data.map(s=>'<li>'+inline(s.replace(/^(-|\d+\.) /,''))+'</li>').join('')+'</'+list+'>';
 }
 return '<p>'+inline(block)+'</p>';
}
const html=md.split(/\n\n+/).map(render).join('\n');
writeFileSync('dist/feuerwehr.html',`<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<title>November · Übungsabend bei der Feuerwehr</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#0b0c0e;color:#dae0e4;font:1.04rem/1.65 system-ui,sans-serif}
article{width:min(90%,54rem);margin:3.5rem auto 7rem}a{color:#bbdaff;text-underline-offset:.2em}
h1,h2,h3{font-weight:550;letter-spacing:-.04em;line-height:1.13;color:#fafafa;text-wrap:balance}
h1{font-size:clamp(2.4rem,7vw,5.1rem)}h2{font-size:clamp(1.7rem,5vw,2.4rem);padding-top:2rem;margin-top:3rem;border-top:1px solid #444}
h3{font-size:1.5rem}blockquote{color:#ffad84;margin:2.6rem 0;font:1.6rem/1.38 Georgia,serif}
li{margin:1rem 0}li::marker{color:#ffa17e}code{overflow-wrap:anywhere}
.scroll{overflow:auto}table{width:100%;border-collapse:collapse;font:inherit;font-size:.95rem}
td,th{padding:.75rem;border:1px solid #465058;vertical-align:top;text-align:left;min-width:7rem}
th{color:#ffa17e}b,strong{color:#fff}
@media print{body{background:white;font:10.5pt/1.4 Arial}article{width:100%;margin:0}*{color:black!important}.scroll{overflow:visible}td,th{min-width:0}h1{font-size:28pt}h2,h3{break-after:avoid;margin:1.4rem 0 .6rem;padding:0;border:0}tr,li,blockquote{break-inside:avoid}nav{display:none}h3{break-before:page}}
</style></head><body><article>${html}</article></body></html>\n`);
