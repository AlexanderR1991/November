const el=id=>document.getElementById(id);
const lang=t('de','en');
const num=n=>n.toLocaleString(t('de-DE','en-GB'),{maximumFractionDigits:2});
const money=n=>t(num(n)+' €','€'+num(n));
const text=(id,value)=>{el(id).textContent=value};
const explain={
 land:t('Sachsen als Beispiel. Fünf Leitstellen könnten die Assistenz zwei Jahre lang mit erfundenen Einsätzen in einem getrennten Netz erproben. Teilnahme und Finanzierung sind offen.','Saxony as an example. Five centres would test the assistant on fictional incidents over two years on a separate network. Participation and funding are open.'),
 region:t('Mehr Wachen und Fahrzeuge, eigene Abnahme je Leitstelle. Zwei Jahre Einführung, danach fünf volle Betriebsjahre.','More stations and vehicles with local acceptance. Two years of rollout followed by five full years of operation.'),
 bund:t('Deutschland als Größenvergleich. Sechs Jahre Einführung und fünf volle Betriebsjahre. Die Stückzahlen sind Schätzungen.','Germany for scale. Six years of rollout and five full years of operation. Quantities are estimates.')
};
for(const a of document.querySelectorAll('a[href^="../"]:not([download])')){
  if(en)a.setAttribute('href',a.getAttribute('href').replace(/#|$/,m=>'?lang=en'+m));
}
if(en)el('fire-plan').href='?lang=en&brand=1#kosten';
if(en)for(const id of ['k-base','k-split'])el(id).search+='&lang=en';
const inputs=['zentren','wachen','wagen','satz','reserve','strom','knoten','preis','leistung','stelle'];
const selectors=[...document.querySelectorAll('[data-key]')];
const esc=v=>'"'+String(v).replaceAll('"','""')+'"';
let route,report;
function read(){
  const p=vorgabe(route);
  for(const name of inputs)p[name]=el(name).valueAsNumber;
  p.brand=route==='land'&&el('brand').checked;
  p.dienst=el('dienst').checked;
  p.laender=route==='bund'&&el('laender').checked;
  return p;
}
function url(){
  const q=new URLSearchParams(location.search);
  q.set('lang',t('en','de'));
  el('lang').href='?'+q+location.hash;
}
function draw(){
  const p=read();
  const bad=inputs.filter(id=>!el(id).validity.valid);
  const ok=!bad.length;
  for(const id of inputs)el(id).setAttribute('aria-invalid',String(bad.includes(id)));
  el('warning').hidden=ok;
  el('brand-delta').hidden=!ok;
  el('laender-delta').hidden=!ok||route!=='bund';
  for(const id of ['valid','assumptions','entries','range'])el(id).hidden=!ok;
  el('print').disabled=el('save').disabled=!ok;
  if(!ok){
    const i=el(bad[0]);
    text('warning',t('Bitte Eingabe prüfen. ','Check this field. ')+i.parentElement.innerText.trim()+' ('+i.min+'–'+i.max+')');return;
  }
  const q=new URLSearchParams(en?'lang=en':'');
  if(route!=='land')q.set('stufe',route);
  const base=vorgabe(route);
  for(const name of [...inputs,'dienst','brand','laender'])if(p[name]!==base[name])q.set(name,String(+p[name]));
  for(const field of fireFields)if(el(field).value!==el(field).querySelector('option[selected]').value)q.set(field,el(field).value);
  if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+(q.size?'?'+q:'')+location.hash);
  url();
  const c=kosten(p,lang);
  const comparison=[];
  if(route==='bund'){
    const baseCost=p.laender?kosten({...p,laender:false},lang):c;
    const split=p.laender?c:kosten({...p,laender:true},lang);
    const counts={};
    for(const n of split.verteilung)counts[n]=(counts[n]||0)+1;
    const distribution=Object.entries(counts).map(([n,count])=>count+' × '+n).join(' + ');
    const mode=p.laender?t('Je Bundesland','Per state'):t('Bundesweit','Nationwide');
    const diff=[
      [t('Aufbau inkl. Reserve','Setup incl. contingency'),split.first-baseCost.first],
      [t('Betrieb im Ausbau','Rollout operations'),split.ramp-baseCost.ramp],
      [t('Betrieb pro vollem Jahr','Per full operating year'),split.year-baseCost.year],
      [t('Gesamt','Total'),split.total-baseCost.total]
    ];
    text('laender-delta',t('Gewählte Gruppierung · ','Selected grouping · ')+mode+'. '+
      t('Bundesweit ergeben sich ','Nationwide grouping gives ')+baseCost.groups+
      t(' Gruppen. Bei getrennter Planung für ',' groups. Grouping ')+distribution+
      t(' Leitstellen nach Ländern ergeben sich ',' centres by state gives ')+split.groups+
      t(' Gruppen. Mehrkosten der Länder-Variante · ',' groups. Additional costs by state · ')+
      diff.map(([label,amount])=>label+' '+money(amount)).join(' · ')+'.');
    comparison.push([t('Gewählte Gruppierung','Selected grouping'),mode],
      [t('Fiktive Verteilung auf 16 Länder','Illustrative split across 16 states'),distribution],
      [t('Gruppen bundesweit','Nationwide groups'),baseCost.groups],
      [t('Gruppen nach Ländern','Groups by state'),split.groups],
      ...diff.map(([label,amount])=>[t('Mehrkosten nach Ländern · ','Additional costs by state · ')+label,amount]));
  }
  const lines=[
    [t('Aufbau inkl. Reserve','Setup incl. reserve'),c.first],
    ...(c.ramp?[[t('Betrieb im Ausbau','Rollout operations'),c.ramp]]:[]),
    [c.years+t(' Jahre × ',' years × ')+money(c.year),c.years*c.year]
  ];
  text('term',route==='land'?t('Aufbau und 24 Monate Testbetrieb','Setup and 24 months of trial operations'):t('Aufbau, Einführung und 5 Betriebsjahre','Setup, rollout and 5 operating years'));
  text('total',money(c.total));
  el('parts').innerHTML=lines.map(([s,v])=>'<div><dt>'+s+'</dt><dd>'+money(v)+'</dd></div>').join('');
  el('strip').innerHTML=lines.map(([,v])=>'<span style="width:'+100*v/c.total+'%"></span>').join('');
  text('extra',t('Enthaltener KI-Anteil ','AI share included ')+money(c.aiTotal)+t(', davon Serverhardware ',', including server hardware of ')+money(c.hardware)+'.');
  if(route==='land'){
    const delta=kosten({...p,brand:true}).total-kosten({...p,brand:false}).total;
    text('brand-delta',money(delta)+t(p.brand?' im Gesamtbetrag enthalten.':' zusätzlich für 24 Monate.',p.brand?' included in the total.':' extra over 24 months.'));
  }
  const note=c.groups+t((c.groups===1?' Betriebsgruppe · ':' Betriebsgruppen · '),(c.groups===1?' operating group · ':' operating groups · '))+c.sites+t(' Standorte · ',' sites · ')+c.nodes+t(' KI-Server · ',' AI servers · ')+c.gpus+' GPUs · '+num(c.fte)+t(' Vollzeitstellen im Betrieb. Kapazität unter Spitzenlast nachweisen.',' operational FTEs. Peak capacity requires testing.');
  text('assumptions',note);
  const lower=kosten({...p,satz:80,reserve:15,preis:100000,stelle:110000}).total;
  const higher=kosten({...p,satz:125,reserve:40,preis:200000,stelle:155000}).total;
  text('range',t('Bei gleicher Stückzahl ergeben 80 €/h, 15 % Reserve, 100.000 € pro Server und 110.000 € je Stelle im Jahr ','At fixed quantities, €80/h, 15% contingency, €100,000 per server and €110,000 per annual FTE give ')+money(lower)+t('. Mit 125 €/h, 40 %, 200.000 € und 155.000 € sind es ','. At €125/h, 40%, €200,000 and €155,000 the total is ')+money(higher)+t('. Zwei Rechenbeispiele ohne Preisgarantie.','. These are scenarios. Prices may differ.'));
  const headings=[t('Leistung','Item'),t('Menge','Quantity'),t('Einzelpreis','Unit rate'),t('Betrag','Total')];
  const val=v=>en?String(v):String(v).replace('.',',');
  let out='',csv=[
    [t('Stufe','Scope'),p[lang]],[t('Mengen','Quantities'),note],
    [t('Preise','Prices'),t('EUR 2026 netto, Planwerte','2026 EUR excl. VAT, estimates')],
    [t('Leitstellen','Centres'),p.zentren],[t('Wachen','Stations'),p.wachen],
    [t('Fahrzeuge','Vehicles'),p.wagen],[t('Knoten je Standort','Servers per site'),p.knoten],
    [t('Stundensatz','Hourly rate'),p.satz],[t('Vollkosten je Stelle','Annual cost per FTE'),p.stelle],
    [t('kW je Knoten','kW per server'),val(p.leistung)],['PUE',val(1.4)],
    [t('Volle Betriebsjahre','Full operating years'),c.years],
    [t('Ausbaujahre bei halber Last','Rollout years at half cost'),c.rampYears],
    [t('Brandversuch im Gesamtbetrag','Fire trial included'),p.brand?t('Ja','Yes'):t('Nein','No')],
    ...comparison,[t('Reserve %','Contingency %'),p.reserve],[]
  ];
  for(const g of ['B','Y']){
    if(g==='Y'&&!c.year)continue;
    const label=g==='Y'?t('Jährlicher Betrieb','Annual operations'):t('Aufbau vor Reserve','Setup before contingency');
    csv.push([label,t('Menge','Quantity'),t('Einheit','Unit'),t('Einzelpreis','Rate'),t('Betrag','Amount'),t('KI-Anteil','AI portion')]);
    out+='<table><caption>'+label+'</caption><thead><tr>'+headings.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>';
    for(const a of c.rows.filter(a=>a.gr===g)){
      const name=a.label+(a.ai?' · '+t('KI','AI'):'');
      out+='<tr><th scope="row">'+name+'</th><td>'+num(a.n)+' '+a.unit+'</td><td>× '+money(a.price)+'</td><td>'+money(a.value)+'</td></tr>';
      csv.push([a.label,val(a.n),a.unit,val(a.price),a.value,a.ai?a.value:0]);
    }
    const sub=g==='Y'?c.year:c.build;
    csv.push([label,sub],[]);
    out+='<tr><th scope="row">'+label+'</th><td colspan="3">'+money(sub)+'</td></tr></tbody></table>';
  }
  csv.push([t('Reserve','Contingency'),c.margin],...lines,[t('Gesamt','Total'),c.total],[t('Davon eigene KI','Of which self-hosted AI'),c.aiTotal],[t('KI jährlich','Annual AI'),c.aiYear]);
  report='\ufeff'+csv.map(r=>r.map(esc).join(en?',':';')).join('\r\n')+'\r\n';
  el('rows').innerHTML=out;
}
function choose(id,custom){
  route=id;
  const p=vorgabe(id);
  for(const b of selectors)b.setAttribute('aria-pressed',String(b.dataset.key===id));
  el('zentren').min=id==='bund'?'16':'2';
  for(const name of inputs)el(name).value=p[name];
  el('brand-row').hidden=el('brand-note').hidden=id!=='land';
  el('brand').checked=id==='land'&&custom?.get('brand')==='1';
  el('laender-row').hidden=el('laender-note').hidden=id!=='bund';
  el('laender').checked=id==='bund'&&custom?.get('laender')==='1';
  el('dienst').checked=custom?.get('dienst')==='1';
  if(custom)for(const name of inputs)if(custom.has(name)&&!el(name).readOnly&&!el(name).parentElement.closest('[hidden]')){
    el(name).value=custom.get(name);
    if(!el(name).validity.valid)el(name).value=p[name];
  }
  text('caption',p[lang]);text('description',explain[id]);
  draw();
}
el('calculator').hidden=false;
for(const b of selectors)b.onclick=()=>choose(b.dataset.key);
el('calculator').addEventListener('input',draw);
el('reset').onclick=()=>choose(route);
el('print').onclick=()=>window.print();
el('save').onclick=()=>{
 const link=document.createElement('a');
 link.download='November-'+route+'-'+lang+'.csv';
 link.href=URL.createObjectURL(new Blob([report],{type:'text/csv;charset=utf-8'}));
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000);
};
const params=new URLSearchParams(location.search);
const fireFields=['minutes','seconds','cameras','context'];
for(const id of fireFields){
  const field=el(id);
  if([...field.options].some(o=>o.value===params.get(id)))field.value=params.get(id);
  field.onchange=()=>{showFire();draw()};
}
function showFire(){
  const p=Object.fromEntries(fireFields.map(id=>[id,Number(el(id).value)]));
  const a=brandlast(p);
  const usd=v=>v.toLocaleString(t('de-DE','en-GB'),{minimumFractionDigits:2,maximumFractionDigits:2})+' USD';
  text('fire-mini',usd(a.mini+a.audio));
  text('fire-standard',usd(a.standard+a.audio));
  text('fire-audio',usd(a.audio));
  text('fire-vision',usd(a.mini)+' / '+usd(a.standard));
  text('fire-band',num(a.mbps)+' Mbit/s · '+a.gb.toLocaleString(t('de-DE','en-GB'),{maximumFractionDigits:3})+' GB');
  text('fire-requests',num(a.calls)+t(' Anfragen · ',' requests · ')+num(a.images)+t(' Bilder',' images'));
  text('fire-tokens',num(a.input)+' / '+num(a.output));
  text('fire-load',num(10/p.seconds)+t(' Anfragen/s · ',' requests/s · ')+num(10*p.cameras/p.seconds)+t(' Bilder/s',' images/s'));
  // Gegenprobe [1,3) s, nicht die tatsächliche, bei t=0 sichtbare Hand der Szene.
  const ticks=Array.from({length:13},(_,i)=>i).filter(i=>i%p.seconds===0);
  const hits=ticks.filter(i=>i>=1&&i<3).length;
  el('fire-ticks').innerHTML=ticks.map(i=>'<circle cx="'+(10+i*30)+'" cy="21" r="5" fill="var(--'+(i>=1&&i<3?'mint':'ink')+')" stroke="var(--bg)" stroke-width="1.5"/>').join('');
  text('fire-hit',hits?t('Im Raster erfasst','Sampled'):t('Im Raster verpasst','Missed by sampling'));
  el('fire-hit').classList.toggle('miss',!hits);
  text('fire-wait',t('Eine Änderung kurz nach einer Aufnahme wartet bis zu ','A change just after a sample waits up to ')+p.seconds+t(' s auf das nächste Bild. Verarbeitung und Freigabe dauern zusätzlich.',' s for the next image. Processing and review take additional time.'));
}
el('fire-ui').hidden=false;
showFire();
choose(stufen.find(s=>s[0]===params.get('stufe'))?.[0]||'land',params);
addEventListener('hashchange',url);
let opened=[];
addEventListener('beforeprint',()=>{opened=[...document.querySelectorAll('details:not([open])')];opened.forEach(d=>d.open=true)});
addEventListener('afterprint',()=>opened.forEach(d=>d.open=false));
const steps=['Separate approvals','A new report while disconnected','A correction at the footbridge','Reconnected, pending fresh approval','Correction approved for the vehicle','Revocation followed by a late copy'];
const translation={
 'Erreichbarkeit gemeldet. Das Verkehrsmittel fehlt.':'Access reported. Mode of travel unknown.',
 'Aus der Meldung ergibt sich keine bestätigte Zufahrt.':'Vehicle access is unconfirmed.',
 'Die Berichte könnten verschiedene Wege betreffen. Die pauschale Angabe bleibt offen.':'The reports may refer to different routes. Access remains unclear.',
 'Der frühere Bericht gilt nur für Fußgänger zum Zeitpunkt des Anrufs.':'The first report applied only to pedestrians at the time of the call.',
 'offline · veraltet':'Offline · outdated','ohne Freigabe':'Pending approval','zurückgezogen':'Withdrawn',
 'Wasser auf der Straße bestätigt. Keine Freigabe für Fahrzeuge.':'Water on road confirmed. No clearance for vehicles.'
};
let idx=0;
function show(){
  const f=demo[idx];
  text('progress',(idx+1)+' / '+demo.length);
  text('step',t(f.schritt,steps[idx]));
  el('back').disabled=idx===0;
  text('forward',idx===demo.length-1?t('Von vorn ↺','Restart ↺'):t('Weiter →','Next →'));
  for(const [where,view,s] of [['a','src',f.leitstelle],['b','dest',f.fahrzeug]]){
    const str=s.text??s.status;
    text(where,t(str,translation[str]));
    text(view,t('Fassung ','Revision ')+s.fassung);
    el(where).classList.toggle('warn',s.text===null);
  }
}
el('trace').hidden=false;el('back').ariaLabel=t('Zurück','Back');
el('forward').onclick=()=>{idx=(idx+1)%demo.length;show()};
el('back').onclick=()=>{idx=Math.max(idx-1,0);show()};
show();
