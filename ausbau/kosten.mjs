// Planwerte in Euro zum Preisstand 2026. Mengen sind Szenarien, kein Bestandsregister.
// Dieselbe Funktion wird für Papier, Website, CSV und die Regressionstests benutzt.
export const stufen=[
  ['land','Landesversuch','State trial',5,10,30],
  ['region','Landesverbund','State network',5,50,150],
  ['bund','Deutschland','Germany',240,2000,22000]
];
export function vorgabe(key){
  const [,de,en,zentren,wachen,wagen]=stufen.find(s=>s[0]===key);
  return {key,de,en,zentren,wachen,wagen,brand:false,dienst:false,laender:false,satz:100,strom:0.25,reserve:25,
    knoten:2,preis:140000,leistung:2.5,stelle:130000};
}
export function kosten(p,lang='de'){
  const t=(de,en)=>lang==='en'?en:de;
  const {key,zentren:z,wachen:w,wagen:v,dienst,satz,strom,reserve,knoten,preis,leistung,stelle}=p;
  const pilot=key==='land',bund=key==='bund';
  if((p.brand!==undefined&&typeof p.brand!=='boolean')||(p.brand&&!pilot))throw Error('Brandversuch');
  if((p.laender!==undefined&&typeof p.laender!=='boolean')||(p.laender&&!bund))throw Error('Länderverteilung');
  if(!stufen.some(s=>s[0]===key)||typeof dienst!=='boolean'||
    ![[z,bund?16:2,400],[w,0,30000],[v,0,120000],[satz,40,250],[reserve,0,60],
      [knoten,2,16],[preis,50000,500000],[stelle,80000,250000]]
      .every(([n,min,max])=>Number.isSafeInteger(n)&&n>=min&&n<=max)
    ||!Number.isFinite(strom)||strom<0.05||strom>1||!Number.isFinite(leistung)||leistung<0.5||leistung>10)throw Error('Parameter');
  // Fiktive Verteilung. Ab 32 Leitstellen erhält die zweite Hälfte je zwei mehr.
  const verteilung=p.laender?Array.from({length:16},(_,i)=>
    Math.floor(z/16)+Number(i<z%16)+(z<32?0:i<8?-1:1)):[];
  const r=p.laender?verteilung.reduce((n,k)=>n+Math.ceil(k/5),0):Math.max(bund?16:1,Math.ceil(z/5));
  const sites=r*2, nodes=sites*knoten, gpus=nodes*4, rows=[];
  const td=t('PT','days'),units=t('Stk.','units'),fte=t('Stellen','FTE');
  function add(gr,de,en,n,price,unit=units,ai=false){
    if(n===0)return;
    rows.push({gr,label:t(de,en),n,price,unit,ai,value:Math.round(n*price)});
  }
  const prep=(de,en,n,price,unit,ai)=>add('B',de,en,n,price,unit,ai);
  const annual=(de,en,n,price,unit,ai)=>add('Y',de,en,n,price,unit,ai);
  const pt=(de,en,n,ai=false)=>prep(de,en,n,satz*8,td,ai);
  pt('Lagekern, Geräte, Testumgebung','Incident store, clients and test environment',1400);
  pt('Spracherkennung, Modelladapter, Belegprüfung','Speech recognition, model integration and evidence checks',1000,true);
  pt('Zugriffsrechte, Sicherheit und Ausfalltests','Access controls, security and failover tests',750);
  pt('Fachkonzept, Übungen, Begleitforschung','Design, exercises and evaluation',700);
  prep('Freistellung von Übungsteams','Backfill for exercise teams',z*100,480,td);
  prep('Unabhängige Prüfung und Datenschutz','Independent audit and privacy review',1,350000);
  pt('Je Leitstelle · Adapter und Abnahme','Per centre · adapter and acceptance',z*(pilot?250:800));
  prep('Herstellerzugang je Leitstelle','Vendor environment per centre',z,pilot?90000:170000);
  prep('Schulung und Dokumentation','Training and documentation',z,pilot?30000:75000);
  prep('Wache · Netz und Arbeitsplatz','Station · network and terminal',w,5000);
  prep('Fahrzeug · Tablet, Halter, Router, Antenne, Einbau','Vehicle · tablet, mount, router, aerial, fitting',v,3500);
  prep('Audio · persönliche Testsätze und Reserve','Audio · individual trial headsets and spares',v*3,650);
  prep('Standort · CPU, Speicher, Switches, Sicherung','Site · CPU, storage, switches and backup',sites,120000);
  prep('KI-Knoten komplett mit vier GPUs','Complete AI server with four GPUs',nodes,preis,units,true);
  prep('Standort · Cluster-Netz und Einbau','Site · cluster fabric and installation',sites,60000,units,true);
  prep('Verbund · Anbindung und Abnahme','Federation · interconnection and acceptance',r,130000);
  // Ein zusätzlicher Laboraufbau, unabhängig von der Zahl der Übungsfahrzeuge.
  if(p.brand){
    pt('Brand · Zeitabgleich und Kamerakalibrierung','Fire · clock alignment and camera calibration',120,true);
    pt('Brand · Bildmodell, Sichtverfolgung und Belege','Fire · vision model, tracking and evidence',160,true);
    pt('Brand · Übungsszenen und unabhängige Beschriftung','Fire · staged scenes and independent labelling',120,true);
    pt('Brand · Integration, Widerruf und Ausfalltests','Fire · integration, withdrawal and failure tests',100,true);
    prep('Brand · Testrechner und Aufnahmegeräte','Fire · test computer and capture equipment',1,20000,units,true);
    prep('Brand · externe Prüfung der Bildauswertung','Fire · external vision assessment',1,40000,units,true);
    annual('Brand · Prüfung und Pflege des Bildmodells','Fire · vision evaluation and maintenance',0.5,stelle,fte,true);
    annual('Brand · Energie und Wartung am Prüfstand','Fire · bench energy and servicing',1,5000,units,true);
  }
  if(!pilot){
    pt('Betriebshandbuch, Migration, Freigabe und Rückbau','Operating procedures, migration, acceptance and exit',1200);
    prep('Verfahren der Länder und Vergleichstests','State procurement and validation',bund?16:1,800000);
  }
  annual('Plattform, Sicherheit und Bereitschaft der zweiten Ebene','Platform, security and escalation cover',r*3,stelle,fte);
  annual('KI-Betrieb und Modellprüfung','Inference operations and model evaluation',r*2,stelle,fte,true);
  annual('Fachbetreuung und lokale IT','Domain and local IT support',z,stelle,fte);
  annual('Produktpflege und Verbundkoordination','Product maintenance and coordination',pilot?2:6+0.5*r,stelle,fte);
  if(dienst)annual('Eigener 24/7-IT-Platz je Gruppe','Dedicated 24/7 desk per group',6.5*r,stelle,fte);
  else annual('24/7-Vertrag mit bestehendem IT-Dienst','24/7 cover from existing provider',r,180000);
  annual('Räume, WAN, Backup und Basiswartung je Standort','Facilities, WAN, backup and maintenance per site',sites,72000);
  annual('Support und Erneuerung KI-Knoten · 20 %','AI hardware support and renewal · 20%',nodes,preis/5,units,true);
  annual('Modellsupport, Betriebssoftware und Audits','Model support, operating software and audits',r,100000,units,true);
  // PUE 1,4 einschließlich Kühlung. Mittlere Lasten, keine Typenschildwerte.
  const kWh=kw=>Math.round(kw*8760*1.4);
  annual('Basisstrom · 1,5 kW je Standort','Base energy · 1.5 kW per site',kWh(sites*1.5),strom,'kWh');
  annual('KI-Strom inkl. Kühlung','AI energy including cooling',kWh(nodes*leistung),strom,'kWh',true);
  annual('Herstellerpflege je Leitstelle','Vendor support per centre',z,40000);
  annual('Fortbildung und externe Nachprüfung','Training and independent reviews',z,50000);
  annual('Gerätepflege und Ersatz je Wache','Station hardware support and replacement',w,1000);
  annual('Tarife und Geräteverwaltung je Fahrzeugmonat','Data and device management per vehicle month',v*12,60,t('Monate','months'));
  annual('Reparatur und Ersatz je Fahrzeug inkl. Audio','Repairs and replacement per vehicle incl. audio',v,1000);
  const sum=(g,a=false)=>rows.filter(l=>l.gr===g&&(!a||l.ai)).reduce((s,l)=>s+l.value,0);
  const build=sum('B'),year=sum('Y'),margin=Math.round(build*reserve/100),first=build+margin;
  const years=pilot?2:5,rampYears=pilot?0:bund?6:2;
  const ramp=Math.round(year*rampYears/2),total=first+ramp+year*years;
  const aiYear=sum('Y',true),aiFirst=sum('B',true)+margin-Math.round((build-sum('B',true))*reserve/100);
  const aiTotal=aiFirst+aiYear*years+ramp-Math.round((year-aiYear)*rampYears/2);
  return {rows,build,margin,first,year,years,rampYears,ramp,total,aiFirst,aiYear,aiTotal,
    groups:r,verteilung,sites,nodes,gpus,hardware:nodes*preis,fte:rows.filter(l=>l.unit===fte).reduce((n,l)=>n+l.n,0)};
}

// Vergleichskosten in USD. Nur Rechenbeispiel, keine Verbindung zu einem Dienst.
// Preise und Bildregeln vom 24.12.2026, Quellen und Abgrenzung in plan.html.
export function brandlast({minutes,seconds,cameras,context}){
  if(![15,30,60,90,120,180].includes(minutes)||![1,2,5,10,30].includes(seconds)||
     ![1,2,3,4].includes(cameras)||![1000,4000,16000].includes(context))throw Error('Brandlast');
  const calls=minutes*60/seconds, images=calls*cameras;
  const imageTokens=Math.ceil(Math.ceil(1280/32)*Math.ceil(720/32)*1.2);
  const input=images*imageTokens+calls*context,output=calls*200;
  const price=(rateIn,rateOut)=>(input*rateIn+output*rateOut)/1e6;
  const audio=minutes*0.017;
  const mbps=cameras*2,gb=mbps*minutes*60/8000;
  return {calls,images,imageTokens,input,output,mbps,gb,audio,
    mini:price(0.75,4.50),standard:price(2.50,15)};
}
