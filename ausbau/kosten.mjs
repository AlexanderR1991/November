// Planwerte in Euro zum Preisstand 2026. Mengen sind Szenarien, kein Bestandsregister.
// Dieselbe Funktion wird für Papier, Website, CSV und die Regressionstests benutzt.
export const stufen=[
  ['start','Browser','Browser',0,0,0],
  ['lokal','Kleine KI','Small model',0,0,0],
  ['netz','Testnetz','Test network',0,0,0],
  ['labor','Entwicklung','Engineering',0,0,0],
  ['stelle','Leitstelle','Dispatch centre',1,10,30],
  ['region','Verbund','Regional network',5,50,150],
  ['bund','Deutschland','Germany',240,2400,7200]
];
export function vorgabe(key){
  const [,de,en,zentren,wachen,wagen]=stufen.find(s=>s[0]===key);
  return {key,de,en,zentren,wachen,wagen,ki:true,dienst:false,satz:100,strom:0.25,reserve:25};
}
export function kosten(p,lang='de'){
  const t=(de,en)=>lang==='en'?en:de;
  const {key,zentren:z,wachen:w,wagen:v,ki,dienst,satz,strom,reserve}=p;
  const extensive=['stelle','region','bund'].includes(key);
  if((key==='stelle'&&z!==1)||(key==='region'&&z<2)||(key==='bund'&&z<16)||!stufen.some(s=>s[0]===key)||![[z,extensive?1:0,400],[w,0,30000],[v,0,120000],[satz,40,250],[reserve,0,60]]
    .every(([n,min,max])=>Number.isSafeInteger(n)&&n>=min&&n<=max)
    ||(!extensive&&(z||w||v))||!(strom>=0.05&&strom<=1)||typeof strom!=='number')throw Error('Parameter');
  const r=Math.ceil(z/5), rows=[];
  const td=t('PT','days'),units=t('Stk.','units'),fte=t('Stellen','FTE');
  function add(gr,de,en,n,price,unit=units,ai=false){
    if(n===0||ai&&!ki)return;
    rows.push({gr,label:t(de,en),n,price,unit,ai,value:Math.round(n*price)});
  }
  const prep=(de,en,n,price,unit,ai)=>add('B',de,en,n,price,unit,ai);
  const annual=(de,en,n,price,unit,ai)=>add('Y',de,en,n,price,unit,ai);
  const pt=(de,en,n,ai=false)=>prep(de,en,n,satz*8,td,ai);
  if(key==='start'){
    prep('Regelbasierte Übung am vorhandenen Rechner','Rules exercise on existing computer',2,satz,'h');
  }else if(key==='lokal'){
    prep('Modell einrichten, zehn Fälle vergleichen','Install model and compare ten cases',8,satz,'h',true);
    prep('Strom und Verbrauchsmaterial','Power and consumables',1,5,units,true);
  }else if(key==='netz'){
    pt('Zwei Ansichten, Unterbrechung und Abgleich','Two views, interruption and resync',4);
    pt('Lokales Modell am vorhandenen Rechner','Local model on existing computer',1,true);
    prep('Übungstablet mit Hülle','Training tablet and case',2,550);
    prep('Router, WLAN, Kabel und Testtarif','Router, Wi-Fi, cables and test SIM',1,600);
  }else{
    pt('Labor · Lagekern, zwei Clients, Ausfallsimulation','Lab · core, two clients, failure simulator',320);
    pt('Labor · Übungen und unabhängige Auswertung','Lab · exercises and independent review',100);
    pt('Labor · Modelladapter und Fehlerkatalog','Lab · model adapter and error catalogue',80,true);
    prep('Labor · Netz und zwei Geräteplätze','Lab · networking and two device stations',1,12000);
    prep('Labor · Testrechner mit GPU','Lab · GPU workstation',1,12000,units,true);
    prep('Labor · Räume, Leihgeräte und Übungspersonal','Lab · facilities, equipment rental and participants',1,16000);
    if(extensive){
      pt('Pilot · Software, Schnittstellen und Feldversuch','Pilot · software, integration and field trial',1300);
      pt('Pilot · Sprachmodell, Quellenprüfung und Rückfall','Pilot · language model, grounding and fallback',300,true);
      prep('Pilot · isolierter Herstellerzugang','Pilot · isolated vendor environment',1,180000);
      prep('Pilot · Testflotte und Übungen','Pilot · training fleet and exercises',1,90000);
      prep('Pilot · externe Prüfung und Datenschutz','Pilot · external review and privacy',1,150000);
      pt('Produktaufbau · Betrieb, Sicherheit und Updates','Production · operations, security and updates',1000);
      pt('Produktaufbau · Modellbetrieb und Versionierung','Production · model serving and versioning',200,true);
      prep('Unabhängige Systemabnahme','Independent system assessment',1,150000);
      pt('Je Leitstelle · Integration und Migration','Integration and migration per centre',z*800);
      prep('Produktionsschnittstelle je Leitstelle','Production connector per centre',z,170000);
      prep('Training, örtliche Abnahme und Dokumentation','Training, local acceptance and documentation',z,75000);
      prep('Wache · Netz und lokaler Arbeitsplatz','Station · network and local terminal',w,5000);
      prep('Fahrzeug · Tablet, Halter, Router, Antenne, Einbau','Vehicle · tablet, mount, router, aerial, fitting',v,3500);
      prep('Zwei Standorte je Gruppe · CPU, Speicher, Sicherung und Netz','Two sites per group · CPU, storage, backup and network',r*2,50000);
      prep('KI-Server ohne GPUs je Standort','AI host excluding GPUs per site',r*2,20000,units,true);
      prep('GPU der 48-GB-Klasse · zwei je KI-Server','48 GB GPU · two per AI server',r*4,10000,units,true);
      if(z>1){
        pt('Verbund · Austauschregeln und gemeinsame Versionen','Federation · exchange rules and shared releases',1000);
        prep('Anbindung und Abnahme je Betriebsgruppe','Group onboarding and acceptance',r,130000);
        prep('Zusätzlicher Ländervergleich und Beschaffungskoordination','Cross-state validation and procurement coordination',key==='bund'?16:0,800000);
      }
      annual('Gemeinsame Produktpflege und Sicherheitsupdates','Shared product maintenance and security fixes',4,130000,fte);
      annual('Gemeinsame KI-Prüfung und Modellpflege','Shared AI testing and model maintenance',2,130000,fte,true);
      annual('Koordination und Kompatibilität im Verbund','Coordination and interoperability',z>1?2+0.5*r:0,130000,fte);
      annual('Je Gruppe · Plattformbetrieb','Platform management per group',r*2,130000,fte);
      annual('Je Gruppe · KI-Betrieb','Model operations per group',r,130000,fte,true);
      if(dienst)annual('Eigener 24/7-IT-Platz je Gruppe','Dedicated round-the-clock IT desk per group',6.5*r,130000,fte);
      else annual('24/7-Vertrag je Gruppe mit bestehendem IT-Dienst','24/7 contract per group with existing IT provider',r,180000);
      annual('Räume, Speicher, WAN, Backup und Wartung je Standort','Facilities, storage, WAN, backup and service per site',r*2,36000);
      annual('Wartung und Ersatzbudget je KI-Server','Service and replacement allowance per AI host',r*2,8000,units,true);
      annual('Basisstrom · 0,8 kW je Standort × 8.760 h × 1,4','Base energy · 0.8 kW per site × 8,760 h × 1.4',Math.round(r*2*0.8*8760*1.4),strom,'kWh');
      annual('KI-Strom · 0,75 kW je Server × 8.760 h × 1,4','AI energy · 0.75 kW per host × 8,760 h × 1.4',r*2*0.75*8760*1.4,strom,'kWh',true);
      annual('Je Leitstelle · örtliche IT und Fachbetreuung','Local technical and operational support per centre',z,130000,fte);
      annual('Herstellerpflege je Leitstelle','Vendor support per centre',z,40000);
      annual('Fortbildung und externe Nachprüfung','Continuing education and external reassessment',z,50000);
      annual('Gerätepflege und Ersatz je Wache','Station hardware support and replacement',w,1000);
      annual('Tarife und Geräteverwaltung je Fahrzeugmonat','Data plans and device management per vehicle month',v*12,60,t('Monate','months'));
      annual('Reparatur und Ersatz je Fahrzeug','Repairs and replacement per vehicle',v,700);
    }
  }
  const sum=(g,a=false)=>rows.filter(l=>l.gr===g&&(!a||l.ai)).reduce((s,l)=>s+l.value,0);
  const build=sum('B'),year=sum('Y'),res=(extensive||key==='labor')?reserve:0;
  const margin=x=>Math.round(x*res/100);
  const first=build+margin(build);
  // Gestaffelte Inbetriebnahme. Frühe Regionen brauchen schon vor Vollausbau Betreuung.
  const rampYears=key==='bund'?6:key==='region'?2:0;
  const ramp=Math.round(year*rampYears/2),total=first+ramp+year*5;
  const aiYear=sum('Y',true),aiFirst=sum('B',true)+margin(build)-margin(build-sum('B',true));
  const aiTotal=aiFirst+aiYear*5+ramp-Math.round((year-aiYear)*rampYears/2);
  const work=rows.filter(l=>l.unit==='h'||l.unit===td).reduce((s,l)=>s+l.value,0);
  return {rows,build,margin:margin(build),first,year,rampYears,ramp,total,aiFirst,aiYear,aiTotal,work,groups:r};
}
