import {writeFileSync,readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const faden=runInNewContext(readFileSync(new URL('wirbel.js',import.meta.url),'utf8')+'\nfaden');
const formen=Array.from({length:74},(_,i)=>{
 const v=i/73*2-1;
 const punkte=Array.from({length:72},(_,k)=>faden(2*Math.PI*k/72,v,.16+Math.sin(i*2.399)*.07).map(n=>Math.round(n)).join(','));
 return '<path d="M'+punkte.join(' ')+'Z" opacity="'+(.25+.55*Math.cos(v*1.5)**2).toFixed(2)+'"/>';
}).join('\n');
writeFileSync(new URL('titel.svg',import.meta.url),`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="396" viewBox="0 0 1280 396" role="img" aria-labelledby="n">
<title id="n">November · The Frozen Moment</title>
<defs><linearGradient id="l" x2="10%" y2="100%"><stop stop-color="#65727f"/><stop offset=".35" stop-color="#f6fbff"/><stop offset=".64" stop-color="#58626c"/><stop offset=".9" stop-color="#dae5ec"/></linearGradient></defs>
<rect width="1280" height="396" fill="#0b0c0e"/>
<g fill="#f3f5f7" font-family="Arial,sans-serif">
<path transform="translate(70 54)" d="M2 30V2l26 28V2M6 30V2l26 28V2M10 30V2l25 27V2" stroke="#f3f5f7" stroke-width="1.25" fill="none"/>
<text x="127" y="77" font-size="21" letter-spacing="5">NOVEMBER</text>
<text x="66" y="229" font-size="80" letter-spacing="-4">The Frozen Moment</text>
<rect x="71" y="311" width="10" height="10" fill="#ff683b"/><text x="100" y="323" font-size="17" font-family="monospace" letter-spacing="2" fill="#cacbcd">ETHIKLABOR  /  800 MILLISEKUNDEN</text></g>
<g fill="none" stroke="url(#l)" stroke-width="1.1" transform="translate(801 -23) scale(.69)">
${formen}</g></svg>\n`);
