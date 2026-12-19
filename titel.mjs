import {writeFileSync as write, readFileSync as read} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
let paths='',trace=[],nr=0,paint=0;
const ctx={
 createLinearGradient(){return {id:paint++,addColorStop(){}}},
 beginPath(){trace=[]},
 moveTo(x,y){trace.push([x,y])},lineTo(x,y){trace.push([x,y])},
 stroke(){
  const k=nr++;
  if(k<444 && (k%3===0 || Math.floor(k/3)%2))return;
  if(k>444&&k%2===1)return;
  const d=trace.filter((_,i)=>!(i%3)||i===trace.length-1).map(([x,y])=>Math.round(x)+','+Math.round(y)).join(' ');
  paths+='<path d="M'+d+'" stroke="url(#f'+this.strokeStyle.id+')" stroke-width="1.5" opacity="'+Math.min(this.globalAlpha*1.85,.92).toFixed(2)+'"/>\n';
 }
};
runInNewContext(read('gesicht.js','utf8')+'\nmaske();')(ctx,1.4);
write('titel.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="396" viewBox="0 0 1280 396" role="img" aria-labelledby="n">
<title id="n">November · Mit automatisierter Philosophie moralische Waffensysteme entwickeln.</title>
<defs><linearGradient id="f0"><stop stop-color="#6b899f"/><stop offset="0.5" stop-color="#f6fbff"/><stop offset="1" stop-color="#89a1b8"/></linearGradient>
<linearGradient id="f1" x2="95%" y2="30%"><stop stop-color="#b35c34"/><stop offset="0.5" stop-color="#ffbf90"/><stop offset="1" stop-color="#c65f30"/></linearGradient></defs>
<rect width="1280" height="396" fill="#0b0c0e"/>
<g fill="#f3f0e9"><path transform="translate(70 59)" d="M2 30V2l26 28V2M6 30V2l26 28V2M10 30V2l25 27V2" stroke="#f3f0e9" stroke-width="1.25" fill="none" stroke-linejoin="round"/>
<text x="127" y="82" font-family="Arial, sans-serif" font-size="21" letter-spacing="5">NOVEMBER</text>
<g font-family="Georgia, serif" font-size="57" letter-spacing="-1.7">
<text x="67" y="157">Mit automatisierter</text>
<text x="67" y="217">Philosophie moralische</text>
<text x="67" y="277">Waffensysteme entwickeln.</text></g>
<circle cx="77" cy="331" r="4" fill="#f6a678"/><text x="98" y="337" font-size="17" font-family="monospace" letter-spacing="2" fill="#cacbcd">FORSCHUNGSZIEL · KI UND ETHIK</text></g>
<g fill="none" transform="translate(844 12) scale(.58)">
<circle cx="320" cy="320" r="290" stroke="#43474c" stroke-width="1.1"/><circle cx="320" cy="320" r="298" stroke="#8c979b" stroke-width="5" stroke-dasharray="1 9.402"/>
${paths}</g></svg>\n`);
