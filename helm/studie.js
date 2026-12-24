'use strict';
const get = id => document.getElementById(id);
const value = id => get(id).valueAsNumber;
const en = new URLSearchParams(location.search).get('lang')==='en';
const t = (de,english) => en ? english : de;
const locale = t('de-DE','en-IE');
const money = new Intl.NumberFormat(locale,{style:'currency',currency:'EUR'});
const fmt = (n,k=0) => n.toLocaleString(locale,{minimumFractionDigits:k,maximumFractionDigits:k});
const write = (id,text) => {get(id).textContent=text};
if(en){
  document.documentElement.lang='en';
  document.title='Helmet study · November';
  get('portrait').alt='White fire helmet with a side camera. Fire is reflected in the visor.';
  for(const node of document.querySelectorAll('[data-en]'))node.textContent=node.dataset.en;
  for(const a of document.querySelectorAll('a[href^="../"]'))a.href=a.getAttribute('href').replace(/#|$/,m=>'?lang=en'+m);
  const lang=get('lang');
  lang.textContent='DE';
  lang.hreflang='de';
  lang.setAttribute('aria-label','Deutsch');
}
function languageLink(){
  get('lang').setAttribute('href',(en?'./':'?lang=en')+location.hash);
}
languageLink();
window.addEventListener('hashchange',languageLink);
for(const crop of document.querySelectorAll('.crop div')){
  crop.style.backgroundImage='url("'+get('portrait').src+'")';
}

function projection(){
  const d=value('distance'), time=value('delay')/1000, speed=value('speed');
  const angle=speed*time, offset=d*Math.tan(angle*Math.PI/180);
  const cm=fmt(offset*100,1)+' cm';
  write('offset',cm);
  write('formula',fmt(speed)+'°/s × '+fmt(time,2)+' s = '+fmt(angle,2)+'°. '+
    fmt(d,1)+' m × tan('+fmt(angle,2)+'°) ≈ '+cm+'.');
  const remaining=0.6-offset;
  write('edge',remaining>=0
    ? t('Bis zum Fensterrand bleiben ','Distance to the window edge is ')+fmt(remaining*100,1)+' cm.'
    : t('Der Punkt liegt ','The dot is ')+fmt(-remaining*100,1)+t(' cm außerhalb des Fensters.',' cm beyond the window.'));
  // 112 SVG-Einheiten entsprechen 1,20 m. Bei großem Versatz mit beiden Punkten herauszoomen.
  const shift=offset*112/1.2, scale=Math.min(1,438/(shift||1));
  const centre=320-shift*scale/2, aim=640-centre;
  get('wall').setAttribute('transform','translate('+centre+' 138.5) scale('+scale+') translate(-320 -138.5)');
  get('aim').setAttribute('transform','translate('+aim+' 138.5)');
  get('bracket').setAttribute('d',shift?'M'+centre+' 158V253H'+aim+'V166':'');
  const span=degrees=>2*d*Math.tan(degrees*Math.PI/360);
  const rgb=span(66), infrared=span(110);
  write('width',fmt(rgb,2)+' m');
  write('pixel',t('Farbe','RGB')+' · 66° / 4 608 → '+fmt(rgb*1000/4608,2)+' mm. '+
    t('Wärme','Thermal')+' · 110° / 32 → '+fmt(infrared*100/32,1)+' cm ('+fmt(infrared,2)+' m '+t('gesamt','total')+').');
}
const units={delay:' ms',speed:'°/s',distance:' m',range:' m',mass:' g',arm:' cm',power:' W',energy:' Wh',hours:' h',rate:' €/h',extras:' €',units:''};
function update(){
  for(const label of document.querySelectorAll('output[for]')){
    const name=label.getAttribute('for'), v=value(name);
    label.value=fmt(v,Number.isInteger(v)?0:1)+units[name];
    get(name).setAttribute('aria-valuetext',label.value);
  }
  projection();
  write('moment',fmt(value('mass')/1000*9.81*value('arm')/100,3)+' N·m');
  write('runtime',fmt(0.8*value('energy')/value('power'),2)+' h');
  const parts=[...document.querySelectorAll('[data-cents]')].reduce((sum,a)=>{
    const optional=a.closest('li').querySelector('input');
    return optional&&!optional.checked ? sum : sum+Number(a.dataset.cents);
  },0)/100;
  const labour=value('hours')*value('rate');
  write('parts',money.format(parts));
  write('labour',money.format(labour));
  write('total',money.format(parts+value('extras')+labour));
  write('share',money.format(100000/value('units')));
}
document.addEventListener('input',e=>{
  if(e.target.id==='range')get('distance').value=e.target.value;
  if(e.target.id==='distance')get('range').value=e.target.value;
  update();
});
get('reset').addEventListener('click',()=>{
  for(const control of document.querySelectorAll('input')){
    if(control.type==='checkbox')control.checked=control.defaultChecked;
    else control.value=control.defaultValue;
  }
  update();
});
window.addEventListener('pageshow',update);
update();
