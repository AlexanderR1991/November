import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

const quelle=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const {bildpunkte,tiefenbereich,projektion,alpha,mischen,rechnen}=runInNewContext(
  quelle('punktwolke.js')+'\n'+quelle('mathematik.js')+'\nfensterProbe');
const nah=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} ≠ ${b}`);

test('P · unabhängige Kontrollwerte für drei synthetische Bildpunkte',()=>{
  const {fit,rms,bilder}=rechnen('ideal');
  nah(fit.tiefe,12);nah(fit.ort[0],0);nah(fit.ort[1],0);nah(fit.ort[2],7.1);nah(rms,0);
  for(const [i,[u,v]] of [[350,-270],[-250,180],[-1000,-45]].entries()){
    nah(bilder[i].u,u);nah(bilder[i].v,v);
  }
});

test('±1 px pro Koordinate · größte horizontale Basis begrenzt beide Enden',()=>{
  const daten=bildpunkte('ideal'),b=tiefenbereich(daten);
  assert.equal(b.status,'passend');
  nah(b.min,600*27/1352);nah(b.max,600*27/1348);
  // Die zulässigen Achsenabschnitte müssen an beiden Grenzen existieren.
  for(const t of [b.min,b.max])for(const achse of [0,2]){
    const werte=daten.map(([c,u,v])=>600*c[achse]/t-(achse===0?-u:v));
    assert(Math.max(...werte)-Math.min(...werte)<=2+1e-10);
  }
  const exakt=tiefenbereich(daten,0);
  nah(exakt.min,12);nah(exakt.max,12);
  // Ein Bildpunkt kann in beiden Achsen unabhängig um ±1 px verrutschen.
  // Der tatsächliche Ausgangspunkt muss bei allen 2^6 Fällen möglich bleiben.
  for(let maske=0;maske<64;maske++){
    const d=i=>(maske>>i)&1?1:-1;
    const verschoben=daten.map(([c,u,v],i)=>[c,u+d(2*i),v+d(2*i+1)]);
    const band=tiefenbereich(verschoben);
    assert(band.min<=12+1e-10&&band.max>=12-1e-10,'Ecke '+maske);
  }
});

test('Referenz fehlt · ein Blick, gleicher Standort oder zu wenig Parallaxe',()=>{
  const r=rechnen('helm');
  assert.equal(r.fit,null);assert.equal(r.bereich.status,'offen');assert.equal(r.rms,null);
  const a=[[0,-12,0],0,0],ort=[1,-12,0];
  assert.equal(tiefenbereich([a,a]).status,'offen');
  assert.equal(tiefenbereich([a,[ort,-1,0]]).status,'offen');
  assert.equal(tiefenbereich([a,[ort,5,0]]).status,'widerspruch');
  assert.equal(tiefenbereich([a,[ort,-50,3]]).status,'widerspruch');
  assert.throws(()=>tiefenbereich([a,[[1,-11,0],0,0]]),/Kameramodell/);
  assert.throws(()=>tiefenbereich([a,a],-1));
});

test('Mast +10 px · kein passender Ort, trotzdem ein berechenbarer Bildfehler',()=>{
  const r=rechnen('mast');
  assert.equal(r.bereich.status,'widerspruch');assert.equal(r.fit,null);
  nah(r.rms,Math.sqrt(200/9));
  assert.equal(tiefenbereich(bildpunkte('mast').reverse()).status,'widerspruch');
});

test('Alle +10 px · null Bildfehler, aber 20 cm zu tief',()=>{
  const r=rechnen('alle');
  nah(r.fit.tiefe,12);nah(r.fit.ort[2],6.9);nah(r.rms,0);
  nah(rechnen('ideal').fit.ort[2]-r.fit.ort[2],.2);
  nah(r.bereich.min,rechnen('ideal').bereich.min);
});

test('Gauß-Ellipsoid · Kovarianz, Abfall und Grenzen der Projektion',()=>{
  const p=projektion([0,0,7.1],[-7,-12,1.7]);
  nah(p.a,4.1225);nah(p.b,-.0945);nah(p.c,1.0729);nah(p.det,4.4141);
  nah(alpha(p,0,0),.8);nah(alpha(p,2,0),.49200442776694087);
  nah(alpha(p,-1,-2),alpha(p,1,2));assert(alpha(p,1,2)<alpha(p,1,-2));
  for(const y of [-12,-13])assert.equal(projektion([0,y,1],[0,-12,0]),null);
  assert.equal(projektion([0,1,0],[0,0,0],[0,.1,.1]),null);
});

test('Eine Kamera · doppelte Größe und doppelte Tiefe ergeben denselben Fleck',()=>{
  const a=projektion([7,12,5.4],[0,0,0]);
  const b=projektion([14,24,10.8],[0,0,0],[.08,.04,.024]);
  for(const k of ['u','v','a','b','c','det'])nah(a[k],b[k]);
  assert.notEqual(a.t,b.t);
});

test('Deckkraft · Reihenfolge und verbleibender Hintergrund',()=>{
  nah(mischen([[.8,1],[.5,0]],0),.8);
  nah(mischen([[.5,0],[.8,1]],0),.4);
  nah(mischen([[.8,0],[.5,0]],1),.1);
  nah(mischen([],1),1);
});
