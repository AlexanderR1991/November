// Dieselben drei Zeichen wie am Einstieg. In der Einzeldatei bleiben sie offline.
const zeichen=[
  "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 3 30 27H2ZM16 3v15M2 27l14-9 14 9M9 15h14l-7 12z\"/></svg>We are Math",
  "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M3 16C3 0 27-2 29 15M4 23C8 18 2 9 14 7 28 5 24 20 29 22M6 27C14 21 5 12 15 11 25 10 18 22 26 26M11 29C17 24 12 15 16 15 20 15 14 24 22 29M16 29l1-3\"/></svg>We are Human",
  "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M13 2h6v9l8-5 3 6-8 4 8 4-3 6-8-5v9h-6v-9l-8 5-3-6 8-4-8-4 3-6 8 5z\"/></svg>We are Rescue"
];
const stil=`.nvs{margin:0 auto;width:min(94%,1140px);box-sizing:border-box;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:0 clamp(16px,5vw,86px);padding:24px 0;border-top:1px solid currentColor;border-color:color-mix(in srgb,currentColor 22%,transparent);font:500 clamp(13px,1.3vw,16px)/1.2 Inter,system-ui,sans-serif;letter-spacing:-.02em}
.nvs a,.nvs>span{display:inline-flex;align-items:center;gap:9px;min-height:44px;text-decoration:none;color:inherit}
.nvs svg{width:24px;height:24px;stroke:currentColor;fill:none;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round}
.nvs a:is(:hover,:focus-visible) svg{stroke:#ed652c}
.nvs a:is(:hover,:focus-visible){text-decoration:underline;text-underline-offset:5px}
.nvs:lang(en) .nvs-de,.nvs:not(:lang(en)) .nvs-en{display:none}
@media(max-width:520px){.nvs{gap:0;justify-content:space-evenly}.nvs a,.nvs>span{min-height:58px;justify-content:center;flex-direction:column;gap:6px;font-size:clamp(11px,3.3vw,14px)}}
@media print{.nvs{display:none}}`;
export function signatur(html,file){
  const root=file.includes('/')?'../':'./';
  const teile=zeichen.map((marke,i)=>{
    const ziel=['#math','#human','#rescue'][i];
    if(file==='November.html')return '<span lang="en">'+marke+'</span>';
    return '<a lang="en-GB" class="nvs-de" href="'+root+ziel+'">'+marke+'</a>'+
      '<a lang="en-GB" class="nvs-en" href="'+root+'?lang=en'+ziel+'">'+marke+'</a>';
  });
  const fuss='<div class="nvs">'+teile.join('')+'</div>';
  return html.replace(/<\/head>/i,()=>'<style>'+stil+'</style>\n</head>')
    .replace(/<\/body>/i,()=>fuss+'\n</body>');
}
