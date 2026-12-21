const el=id=>document.getElementById(id);
const lang=t('de','en');
const num=n=>n.toLocaleString(t('de-DE','en-GB'),{maximumFractionDigits:2});
const money=n=>t(num(n)+' €','€'+num(n));
const text=(id,value)=>{el(id).textContent=value};
const explain={
 start:t('Zwei Stunden mit der Lagekarte auf einem vorhandenen PC. Kein Neukauf. Der Betrag bewertet die eigene Zeit.','Two hours with the incident map on an existing computer. No purchase. The estimate values staff time.'),
 lokal:t('Ein Arbeitstag am vorhandenen Laptop. Ein kleines KI-Modell prüft zehn fiktive Aussagen. Wir vergleichen seine Antworten mit den hinterlegten Quellen.','One day with an existing laptop. A small AI model checks ten fictional claims. We compare its answers to the reference sources.'),
 netz:t('Zwei Übungstablets, ein Router und ein vorhandener Rechner. Eine Korrektur muss auch nach dem Verbindungsabbruch ankommen.','Two training tablets, a router and an existing computer. Check delivery of a correction after a network outage.'),
 labor:t('Sechs Monate im isolierten Labor. Zwei Ansichten, simulierte Meldungen, unabhängige Auswertung und wiederholbare Fehlerfälle.','Six months in an isolated lab. Two views, simulated reports, independent evaluation and repeatable fault cases.'),
 stelle:t('Die erste Leitstelle trägt die gemeinsame Entwicklung. Ein Betreiber übernimmt die freigegebene Version an zwei Standorten.','The first centre bears the shared development cost. An operator runs the approved version at two sites.'),
 region:t('Mehrere Leitstellen teilen den technischen Betrieb. Jede verantwortet ihre Daten, Anbindung und Abnahme. Zwei Jahre Ausbau.','Centres share operations. Each is responsible for data, integration and acceptance. Two years of rollout.'),
 bund:t('Deutschland als Planungsfall. 16 Länder koordinieren die Einführung über sechs Jahre. Die Flotte ist eine erste Auswahl.','A scenario for Germany. Sixteen states coordinate deployment over six years. Vehicles represent an initial fleet.')
};
for(const a of document.querySelectorAll('a[href^="../"]:not([download])')){
  if(en)a.setAttribute('href',a.getAttribute('href').replace(/#|$/,m=>'?lang=en'+m));
}
const inputs=['zentren','wachen','wagen','satz','reserve','strom'];
const selectors=[...document.querySelectorAll('[data-key]')];
const esc=v=>'"'+String(v).replaceAll('"','""')+'"';
let route,report;
function read(){
  const p=vorgabe(route);
  for(const name of inputs)p[name]=el(name).valueAsNumber;
  p.ki=el('kiOn').checked;p.dienst=el('dienst').checked;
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
  for(const id of ['valid','assumptions','entries'])el(id).hidden=!ok;
  el('print').disabled=el('save').disabled=!ok;
  if(!ok){
    const i=el(bad[0]);
    text('warning',t('Bitte Eingabe prüfen. ','Check this field. ')+i.parentElement.innerText.trim()+' ('+i.min+'–'+i.max+')');return;
  }
  const q=new URLSearchParams(en?'lang=en':'');
  if(route!=='lokal')q.set('stufe',route);
  const base=vorgabe(route);
  for(const name of [...inputs,'ki','dienst'])if(p[name]!==base[name])q.set(name,String(+p[name]));
  if(location.protocol!=='file:')history.replaceState(null,'',location.pathname+(q.size?'?'+q:'')+location.hash);
  url();
  const c=kosten(p,lang);
  const lines=c.year?[
    [t('Aufbau inkl. Reserve','Setup incl. reserve'),c.first],
    ...(c.ramp?[[t('Betrieb im Ausbau','Rollout operations'),c.ramp]]:[]),
    [t('5 Jahre × ','5 years × ')+money(c.year),5*c.year]
  ]:[[t('Arbeitszeit','Labour'),c.work],[t('Sachkosten','Non-labour costs'),c.build-c.work],...(c.margin?[[t('Reserve','Contingency'),c.margin]]:[])];
  text('term',c.year?t('Aufbau und Betrieb bis Jahr 5 nach Vollausbau','Setup through year 5 after rollout'):t('Gesamter Versuch','Total trial cost'));
  text('total',money(c.total));
  el('parts').innerHTML=lines.map(([s,v])=>'<div><dt>'+s+'</dt><dd>'+money(v)+'</dd></div>').join('');
  el('strip').innerHTML=lines.map(([,v])=>'<span style="width:'+100*v/c.total+'%"></span>').join('');
  text('extra',c.aiTotal?t('Davon entfallen auf die eigene KI ','Of this, local AI accounts for ')+money(c.aiTotal)+(c.year?t(' insgesamt. Pro Jahr im Vollbetrieb sind es ',' in total. Yearly at full scale, ')+money(c.aiYear):'')+'.':t('Diese Variante nutzt feste Regeln.','This option uses fixed rules.'));
  const note=c.year?
    t('Betriebsgruppen mit je bis zu fünf Leitstellen','Groups of up to five centres')+' · '+c.groups+'   /   '+t('Serverstandorte','Hosting sites')+' · '+2*c.groups+'   /   '+(p.ki?4*c.groups:0)+' GPUs. '+t('Pro Standort rechnen wir mit vorhandenen Räumen. Bei mehr als 30 Fahrzeugen je Leitstelle die Serverlast neu prüfen.','Existing facilities assumed. Reassess server load above 30 vehicles per centre.'):
    t('Einzelversuch ohne laufenden Betrieb. Die Gemeindeübung für 1.854 € ist separat kalkuliert.','Standalone experiment with no ongoing operations. The €1,854 municipal exercise is separate.');
  text('assumptions',note);
  el('range').hidden=!c.year;
  if(c.year){
    const lower=kosten({...p,satz:80,reserve:15}).total;
    const higher=kosten({...p,satz:125,reserve:40}).total;
    text('range',t('Kostenvergleich bei gleicher Ausstattung. Mit 80 €/h und 15 % Reserve ergibt sich ','With the same equipment, €80/h and 15% contingency give ')+money(lower)+t(', mit 125 €/h und 40 % Reserve ','. At €125/h and 40% contingency the total is ')+money(higher)+t('. Diese Variation zeigt nur den Einfluss von Projektsatz und Reserve.','. Only the project rate and setup contingency vary.'));
  }
  const headings=[t('Leistung','Item'),t('Menge','Quantity'),t('Einzelpreis','Unit rate'),t('Betrag','Total')];
  let out='',csv=[[t('Stufe','Scope'),p[lang]],[t('Mengen','Quantities'),note],[t('Preise','Prices'),t('EUR 2026 netto, Planwerte','2026 EUR excl. VAT, estimates')],[t('Aufbauzeit ab Labor (Monate)','Setup from lab (months)'),c.year?30:route==='labor'?6:0],[t('Ausbaujahre','Rollout years'),c.rampYears],[t('Reserve %','Contingency %'),c.margin?p.reserve:0],[]];
  const val=v=>en?String(v):String(v).replace('.',',');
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
  csv.push([t('Reserve','Contingency'),c.margin],...lines,[t('Gesamt','Total'),c.total],[t('Davon eigene KI','Of which local AI'),c.aiTotal],[t('KI jährlich','Annual AI'),c.aiYear]);
  report='\ufeff'+csv.map(r=>r.map(esc).join(en?',':';')).join('\r\n')+'\r\n';
  el('rows').innerHTML=out;
}
function choose(id,custom){
  route=id;
  const p=vorgabe(id);
  const prod=p.zentren>0;
  const test=id==='labor'||prod;
  for(const b of selectors)b.setAttribute('aria-pressed',String(b.dataset.key===id));
  for(const name of inputs){
    const input=el(name);
    if(name==='zentren'){
      input.min=prod?(id==='bund'?'16':id==='region'?'2':'1'):'0';
      input.max=id==='stelle'?'1':'400';
      input.readOnly=id==='stelle';
    }
    input.value=p[name];
    if(!input.validity.valid)input.value=p[name];
  }
  el('kiOn').checked=id==='lokal'||(id!=='start'&&custom?.get('ki')!=='0');
  el('dienst').checked=prod&&custom?.get('dienst')==='1';
  el('scope').hidden=el('duty-row').hidden=el('power-row').hidden=!prod;
  el('reserve-row').hidden=!test;
  el('opts').hidden=!test&&id!=='netz';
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
choose(stufen.find(s=>s[0]===params.get('stufe'))?.[0]||'lokal',params);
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
