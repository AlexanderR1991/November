import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

const quelle=readFileSync(new URL('./punktwolke.js',import.meta.url),'utf8');
const {mastKamera,aufnahmeorte,tiefenFit,triangulation,kamerasicht,belichtung}=runInNewContext(
  quelle+'\n;({mastKamera,aufnahmeorte,tiefenFit,triangulation,kamerasicht,belichtung})');
const nah=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} ≠ ${b}`);
const wolke=punkte=>({n:punkte.length,xyz:punkte.flat(),farbe:punkte.map(()=>0xc8c8c8)});

test('Alle Reglerstellungen und Schalterkombinationen liefern P erst aus zwei Blickwinkeln',()=>{
  for(let b=0;b<=16;b+=.5)for(let mask=0;mask<8;mask++){
    const h=!!(mask&1),d=!!(mask&2),m=!!(mask&4);
    const p=triangulation(b,h,d,m);
    const orte=aufnahmeorte(b);
    const aktiv=[h&&orte.helm,d&&b>0&&orte.drohne,m&&orte.lf].filter(Boolean);
    if(aktiv.length<2){assert.equal(p,null);continue}
    // Unabhängige Gegenrechnung über alle paarweisen Basislängen.
    let summe=0;
    for(let i=0;i<aktiv.length;i++)for(let j=0;j<i;j++){
      summe+=(aktiv[i][0]-aktiv[j][0])**2+(aktiv[i][2]-aktiv[j][2])**2;
    }
    const basis=Math.sqrt(2*summe/aktiv.length);
    assert.equal(p.anzahl,aktiv.length);
    nah(p.basis,basis);nah(p.versatz,50*basis);nah(p.tiefe,12);
    nah(p.ort[0],0);nah(p.ort[1],0);nah(p.ort[2],7.1);
    nah(p.fehlerCm,100*(600*basis/(50*basis-1)-12));
  }
});

test('Stereopaar ohne Basis oder Versatz, ein Pixel Abweichung und andere Brennweite',()=>{
  const punkt=(b,d,f=600)=>tiefenFit([[[0,-12,0],0,0],[[b,-12,0],-d,0]],f);
  assert.equal(punkt(0,0),null);
  assert.equal(punkt(0,750),null);
  assert.equal(punkt(15,0),null);
  for(const b of [.5,1,7,15,16]){
    const d=Math.hypot(40*b,30*b);
    assert.ok(punkt(b,d-1).tiefe>punkt(b,d).tiefe);
  }
  assert.ok(punkt(.5,24).tiefe>punkt(15,749).tiefe);
  assert.equal(punkt(4,100,400).tiefe,16);
});

test('Dritter Bildpunkt beeinflusst die Ausgleichsrechnung auch abseits von P',()=>{
  const {helm,drohne,lf}=aufnahmeorte(15);
  const blicke=[[helm,330,-39],[drohne,-30,231],[lf,-480,96]];
  const p=tiefenFit(blicke);
  nah(p.tiefe,20);nah(p.ort[0],4);nah(p.ort[1],8);nah(p.ort[2],3);
  // Ein Pixel nach rechts nur im Mastbild. Summe der zentrierten
  // Kameraquadrate = (15² + 27² + 4,5² + 15² + 4,5²) / 3.
  const versetzt=[blicke[0],blicke[1],[lf,-479,96]];
  const q=tiefenFit(versetzt);
  nah(q.tiefe,600/(30-(20-6)/406.5));
  nah(tiefenFit(versetzt.reverse()).tiefe,q.tiefe);
});

test('Alle Fenster liegen im Mastbild, die Ostwand sperrt den Durchblick',()=>{
  const {lf,helm}=aufnahmeorte(15);
  const ecken=[];
  for(const a of [-4,0,4])for(const x of [a,a+1.62])for(const z of [7.1,9.12])ecken.push([x,0,z]);
  assert.ok(kamerasicht(wolke(ecken),lf[0],lf[2],mastKamera.mitteU).every(v=>v>0));
  const sichtbar=([x,,z],punkt)=>kamerasicht(wolke([punkt]),x,z,x===lf[0]?mastKamera.mitteU:0)[0]>0;
  assert.ok(sichtbar(lf,[7.4,4,5]));
  assert.ok(!sichtbar(lf,[7,8,5]));
  assert.ok(!sichtbar(helm,[-5.6,8,5]));
  assert.ok(!sichtbar(lf,[0,8.6,7.1]));
  assert.ok(!sichtbar(lf,[20,-13,6.2]));
});

test('Überlappungen zählen jeden Modellpunkt nur einmal, auch beim Zuschalten des LF',()=>{
  const probe=wolke([[0,0,7.1],[0,0,10.35],[0,0,0],[-6,4,5],[7.4,4,5],[0,8.6,7.1]]);
  const licht=belichtung(probe);
  // P, Attika, Boden, Westwand, Ostwand, Rückwand
  const sichtbar=[7,6,5,1,4,0];
  for(const b of [15,0,15])for(let mask=0;mask<8;mask++){
    const aktiv=b===0?mask&5:mask;
    const treffer=sichtbar.map(s=>Number(!!(s&aktiv&1))+Number(!!(s&aktiv&2))+Number(!!(s&aktiv&4)));
    const {gesehen,paar,drei}=licht.mischen(b,mask&1,mask&2,mask&4);
    assert.equal(gesehen,treffer.filter(n=>n>0).length);
    assert.equal(paar,treffer.filter(n=>n>=2).length);
    assert.equal(drei,treffer.filter(n=>n===3).length);
    const rgb=licht.rgb[0],r=rgb&255,g=(rgb>>>8)&255,blau=(rgb>>>16)&255;
    if(aktiv===1)assert.ok(r>g&&g>blau);
    if(aktiv===2)assert.ok(blau>g&&g>r);
    if(aktiv===4)assert.ok(g>blau&&blau>r);
    if(treffer[0]>=2)assert.ok(r>200&&Math.max(r,g,blau)-Math.min(r,g,blau)<20);
  }
});

test('Drei räumliche Modelle mit Blickwechsel und gegenseitiger Verdeckung',()=>{
  const {einsatzModelle,zeichneModelle}=runInNewContext(
    quelle+'\n'+readFileSync(new URL('./miniaturen.js',import.meta.url),'utf8')+'\n;({einsatzModelle,zeichneModelle})');
  const netze=einsatzModelle(),orte=aufnahmeorte(15);
  const bild=(id,winkel,grenze=Infinity)=>{
    const w=260,h=260,pixel=new Uint32Array(w*h),tiefe=new Float32Array(w*h).fill(grenze);
    zeichneModelle({pixel,tiefe,w,h,tx:130,ty:130,z:24,u:Math.cos(winkel),v:Math.sin(winkel),
      s:Math.sin(.3),c:Math.cos(.3)},netze,{[id]:orte[id]},id);
    return pixel;
  };
  for(const id of Object.keys(orte)){
    const {punkte}=netze[id];
    for(let i=0;i<3;i++){
      const achse=punkte.map(p=>p[i]);
      assert.ok(Math.max(...achse)-Math.min(...achse)>.5);
    }
    const front=bild(id,0),seite=bild(id,Math.PI/2);
    assert.ok(front.filter(Boolean).length>100&&seite.filter(Boolean).length>100);
    assert.ok(front.some((v,i)=>v!==seite[i]));
    assert.ok(!bild(id,0,-100).some(Boolean));
  }
});

test('Alle drei Miniaturen passen auch von oben und schräg ins Bild',()=>{
  const {einsatzModelle,detailMassstab,projektion3D}=runInNewContext(
    quelle+'\n'+readFileSync(new URL('./miniaturen.js',import.meta.url),'utf8')+
    '\n;({einsatzModelle,detailMassstab,projektion3D})');
  const netze=einsatzModelle();
  for(const [id,fokus] of Object.entries({lf:[0,.2,-3.15],helm:[.08,-.24,-.76],drohne:[0,-.21,.23]})){
    for(let i=0;i<24;i++)for(const grad of [5,17,60,90]){
      const a=i*Math.PI/12,n=grad*Math.PI/180;
      const massstab=detailMassstab(netze[id],fokus,a,n);
      const {ort}=projektion3D(a,n,fokus,massstab);
      for(const p of netze[id].punkte){
        const [x,y]=ort(p);
        assert.ok(x>35&&x<965&&y>62&&y<576);
      }
    }
  }
});
