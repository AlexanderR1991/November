import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
import {fileURLToPath} from 'node:url';

const datei=name=>new URL(name,import.meta.url);
const faden=runInNewContext(readFileSync(datei('wirbel.js'),'utf8')+'\nfaden');

// Wie auf der Startseite bündeln sich benachbarte Fäden durch Phasenversatz.
function spur(v,phase,n){
  const k=v+.044*Math.sin(12*v+phase*1.6)+.019*Math.cos(21*v-phase);
  const punkte=Array.from({length:n},(_,i)=>faden(2*Math.PI*i/n,k,phase));
  const xy=p=>p.map(x=>n>150?x.toFixed(2):Math.round(x)).join(',');
  return 'M'+punkte.map(xy).join(' ')+'Z';
}

function wirbel(anzahl,schritte){
  const weiss=Array.from({length:anzahl},(_,i)=>{
    const v=i/(anzahl-1)*2-1;
    const d=spur(v,.18+.07*Math.sin(i*2.399)+.05*Math.cos(23*v),schritte);
    const licht=(.19+.44*Math.cos(v*1.5)**2)*(i%8===0?1.5:1);
    return `<path d="${d}" opacity="${licht.toFixed(2)}"/>`;
  }).join('\n');
  const orange=[-.69,-.61,.39,.45,.86].map(v=>spur(v,.18,schritte)).join('');
  return `<g fill="none" stroke-linejoin="round">
<g stroke="url(#licht)" stroke-width="${anzahl>100?.85:1.15}" style="mix-blend-mode:screen">
${weiss}</g>
<g stroke-width="1.7"><path id="glut" d="${orange}" stroke="url(#feuer)"/></g>
<use href="#glut" stroke-width="5" opacity=".8" filter="url(#schein)"/>
</g>`;
}

function motiv(teilen){
  const [breite,hoehe]=teilen?[1200,630]:[1280,396];
  const schrift=teilen?`<style>@font-face{font-family:Inter;src:url(data:font/woff;base64,${readFileSync(datei('schrift/inter.woff')).toString('base64')}) format('woff');font-weight:400 700}</style>`:'';
  const titel=teilen?'<text x="65" y="291">Hi, ich bin</text><text x="65" y="400">November.</text>':'<text x="66" y="221">Hi, ich bin November.</text>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${breite}" height="${hoehe}" viewBox="0 0 ${breite} ${hoehe}" role="img" aria-labelledby="n">
<title id="n">November · We are Math. We are Human. We are Rescue.</title>
<defs>
${schrift}
<linearGradient id="licht" gradientUnits="userSpaceOnUse" x1="147" y1="96" x2="527" y2="510">
<stop stop-color="#4f5c69"/><stop offset=".23" stop-color="#f2f7fa"/><stop offset=".42" stop-color="#abb4ba"/><stop offset=".58" stop-color="#46515a"/><stop offset=".82" stop-color="#fbfdff"/><stop offset="1" stop-color="#646e78"/>
</linearGradient>
<linearGradient id="feuer" x1="0" y1="0" x2="1" y2="1">
<stop stop-color="#ff4912"/><stop offset=".2" stop-color="#ff8758"/><stop offset=".46" stop-color="#ff5220" stop-opacity=".2"/><stop offset=".66" stop-color="#ff551f"/><stop offset=".81" stop-color="#ffb28e"/><stop offset="1" stop-color="#ff4a12"/>
</linearGradient>
<filter id="schein"><feGaussianBlur stdDeviation="3.5"/></filter>
</defs>
<rect width="100%" height="100%" fill="#0b0c0e"/>
<g fill="#f1f3f4" font-family="${teilen?'Inter,':''}Arial,Liberation Sans,sans-serif">
<g transform="${teilen?'translate(70 76) scale(1.3)':'translate(70 54)'}">
<path d="M2 30V2l26 28V2M6 30V2l26 28V2M10 30V2l25 27V2" stroke="#f1f3f4" stroke-width="1.25" fill="none"/>
<text x="56" y="24" font-size="21" font-weight="600" letter-spacing="5">NOVEMBER</text>
</g>
<g font-size="${teilen?101:72}" font-weight="500" letter-spacing="${teilen?'-0.06em':'-0.045em'}">${titel}</g>
<text x="73" y="${teilen?466:273}" font-size="${teilen?27:23}" font-weight="500" letter-spacing="-.5">We are Math. We are Human. We are Rescue<tspan fill="#ff683b">.</tspan></text>
<g transform="${teilen?'translate(74 532) scale(1.02)':'translate(73 321)'}">
<rect y="-13" width="11" height="11" fill="#ff683b"/><text x="30" font-size="19" letter-spacing="1.8" fill="#ccd1d5">KI-ARCHITEKTUR FÜR RETTUNGSKRÄFTE</text>
</g></g>
<g transform="${teilen?'translate(460 -33) scale(1.13)':'translate(701 -46) scale(.79)'}">
${teilen?wirbel(164,196):wirbel(84,108)}</g>
</svg>\n`;
}

writeFileSync(datei('titel.svg'),motiv(false));
if(process.argv.includes('--social')){
  // Nur die PNG-Vorschau braucht einen lokalen Renderer.
  const require=createRequire(import.meta.url);
  const bild=fileURLToPath(datei('teilen.png'));
  if(process.argv.includes('--sharp')){
    // Alternative für Rechner mit systemweit installierter Inter ohne Browser.
    await require('sharp')(Buffer.from(motiv(true))).removeAlpha().png({palette:true,dither:0}).toFile(bild);
  }else{
    const browser=await require('playwright').chromium.launch({executablePath:process.env.CHROMIUM});
    try{
      const page=await browser.newPage({viewport:{width:1200,height:630},offline:true});
      await page.setContent('<!doctype html><body style="margin:0">'+motiv(true)+'</body>');
      await page.evaluate(async()=>{
        await document.fonts.ready;
        if(!document.fonts.check('500 101px Inter'))throw Error('Inter konnte nicht geladen werden.');
      });
      await page.screenshot({path:bild});
    }finally{await browser.close()}
  }
}
