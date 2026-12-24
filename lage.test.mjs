import test from 'node:test';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import beispiele from './lage/faelle.js';
import Lage from './lage/modell.js';
import {readFileSync} from 'node:fs';

const de=beispiele(a=>a), en=beispiele((a,b)=>b);
const {start,sicht,status,aendere}=Lage;
test('Stabile Fall- und Quellenkennungen in beiden Sprachen',()=>{
  assert.equal(new Set(de.map(f=>f.id)).size,4);
  const daten=liste=>liste.map(({id,punkt,meldungen})=>[id,punkt,meldungen.map(({text,quelle,...m})=>m)]);
  assert.deepEqual(daten(de),daten(en));
  for (const fall of [...de,...en]){
    assert.equal(fall.rollen.length,3);
    assert.equal(new Set(fall.hinweise.flat()).size,9);
    assert(fall.meldungen.every(m=>m.text.length>10));
    assert.deepEqual(fall.zeiten,[...new Set(fall.zeiten)].sort());
  }
});
test('Vier Übungen trennen Wiederholung, Abweichung und späte Korrektur',()=>{
  for (const f of [...de,...en]) {
    const bild=i=>sicht(f,i);
    assert.deepEqual([0,1,2,3,4,5].map(i=>bild(i).stand),
      ['gemeldet','gemeldet','gemeldet','offen','korrigiert','korrigiert']);
    assert.equal(bild(3).journal.filter(m=>m.kopie).length,3);
    assert.equal(bild(3).aktiv.filter(m=>m.ursprung==='A').length,1);
    assert.equal(bild(4).letzte.alt,true);
    assert.equal(bild(4).letzte.kopie,true);
    assert(!bild(4).aktiv.some(m=>['A','D'].includes(m.ursprung)));
    const teil={...f,meldungen:f.meldungen.filter(m=>m.ursprung!=='F')};
    assert.equal(sicht(teil,4).stand,'offen');
    const fremd={...f,meldungen:[...f.meldungen,{id:'sonst',phase:0,ersetzt:['A']}]};
    assert.deepEqual(sicht(fremd,0),bild(0));
  }
});
test('Jeder Hinweis hängt an Rolle und Fassung, auch bei Ablehnung und Rücknahme',()=>{
  for(const f of [...de,...en]){
    for(const frueh of [0,1,5]){
      const s=aendere(start(f),'schritt',frueh);
      assert.equal(aendere(s,'angeboten'),s);
    }
    const a=aendere(start(f),'schritt',2);
    assert.equal(aendere(a,'angenommen'),a);
    const stumm=aendere(a,'hinweise');
    assert.equal(aendere(stumm,'angeboten'),stumm);
    const b=aendere(a,'angeboten');
    const c=aendere(b,'angenommen');
    assert.equal(status(c),'angenommen');
    assert.equal(status(c,1),'lokal');
    assert.equal(status(aendere(c,'zurueck')),'zurueck');
    const d=aendere(aendere(aendere(c,'rolle',1),'angeboten'),'abgelehnt');
    assert.equal(status(d),'abgelehnt');
    assert.equal(status(d,0),'angenommen');
    assert.equal(aendere(d,'angeboten'),d);
    const e=aendere(d,'schritt',3);
    assert.equal(status(e),'lokal');
    const g=aendere(aendere(e,'angeboten'),'schritt',4);
    assert.equal(status(g),'lokal');
    assert.equal(aendere(g,'angenommen'),g);
    const h=aendere(aendere(g,'angeboten'),'schritt',5);
    assert.equal(status(h),'angeboten');
    assert.equal(aendere(h,'schritt',1).aktionen.length,0);
  }
});
test('1.000 Eingänge, vier getrennte Einsätze und keine Wiederbelebung alter Angaben',()=>{
  const bilder=Lage.stapel(de);
  assert.equal(bilder.flatMap(b=>b.journal).length,1000);
  assert.equal(bilder.flatMap(b=>b.journal).filter(m=>m.kopie).length,976);
  bilder.forEach((b,i)=>{
    assert.deepEqual(b.aktiv,sicht(de[i],4).aktiv);
    assert.equal(b.letzte.alt,true);
    assert.equal(b.stand,'korrigiert');
    assert.equal(b.journal.length,250);
    assert(b.journal.every(m=>m.id===de[i].id));
  });
});
test('Lokale Karte ohne Gerätezugriff, Telemetrie und aktive Netzverbindung',()=>{
  for(const path of ['lage/ansicht.js','lage/modell.js','lage/faelle.js','lage/stadt.svg','lage/stimme.js','brand/szene.js','brand/raster.js','brand/raum.js','brand/punktwolke.js','brand/projektion.js']){
    const code=readFileSync(path,'utf8');
    assert.doesNotMatch(code,/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|mediaDevices|geolocation|localStorage|sessionStorage|indexedDB)\b/i);
    assert.doesNotMatch(code,/<script|<foreignObject|href="(?!#)/i);
  }
});

test('Pixelraster reagiert auf die Grauwertkante und nicht auf gleichmäßiges Licht',()=>{
  const kantenfeld=runInNewContext(readFileSync('brand/raster.js','utf8')+'\nkantenfeld');
  function probe(werte){
    const rgba=Uint8ClampedArray.from(werte.flatMap(v=>[v,v,v,255]));
    return [...kantenfeld(rgba,3,3).staerke];
  }
  assert.deepEqual(probe(Array(9).fill(85)),Array(9).fill(0));
  assert.deepEqual(probe([0,0,0,0,0,60,0,80,0]),[0,0,0,0,50,0,0,0,0]);
  assert.equal(probe([0,0,0,100,0,0,0,0,0])[4],50);
});

test('Stereomodell · feste Fensterecke, fehlende Basis und ein Pixel Fehler',()=>{
  const punkt=runInNewContext(readFileSync('brand/raum.js','utf8')+'\nfensterpunkt');
  assert.equal(punkt(0,0),null);
  assert.equal(punkt(0,750),null);
  assert.equal(punkt(15,0),null);
  for(const b of [.5,1,7,15,16]){
    const d=Math.hypot(40*b,30*b);
    const p=punkt(b,d);
    assert.equal(p.tiefe,12);
    assert.ok(p.ort.every((x,i)=>Math.abs(x-[0,0,7.1][i])<1e-10));
    assert.ok(punkt(b,d-1).tiefe>p.tiefe);
  }
  assert.ok(punkt(.5,24).tiefe>punkt(15,749).tiefe);
  assert.equal(punkt(4,100,0,0,400).tiefe,16);
});

test('Planprojektion · Fluchtpunkte, Tiefen und Augenbewegung',()=>{
  const kamera=runInNewContext(readFileSync('brand/projektion.js','utf8')+'\nvisorKamera');
  const start=kamera(25);
  assert.equal(Math.round(start.flur),258);
  assert.equal(Math.round(start.quer),1615);
  assert.equal(kamera(0).quer,null);
  assert.equal(kamera(0).punkt([0,0,0]),null);
  assert.equal(start.punkt([-1,-1,0]),null);
  for(const winkel of [14,25,38]){
    const a=kamera(winkel), b=kamera(winkel,[.2,.3,1.6]);
    assert.equal(a.flur,b.flur);
    assert.notEqual(a.punkt([1.5,2,0])[0],b.punkt([1.5,2,0])[0]);
    for(const [ende,v] of [[[1.5,6,0],a.flur],[[4.7,2,0],a.quer]]){
      const [x,y]=a.punkt([1.5,2,0]),[u,z]=a.punkt(ende);
      assert.ok(Math.abs((x-v)*(z-300)-(u-v)*(y-300))<1e-6);
    }
  }
});
test('Punktwolke · Messung bleibt beim Wechsel der Ansicht ortsfest',()=>{
  const {modellwolke,strecke3D,projektion3D}=runInNewContext(readFileSync('brand/punktwolke.js','utf8')+'\n;({modellwolke,strecke3D,projektion3D})');
  const wolke=modellwolke();
  assert.ok(wolke.n>300000&&wolke.xyz.every(Number.isFinite));
  const a=[0,0,7.1], b=[3,4,0];
  const messung=strecke3D(a,b);
  assert.equal(messung.plan,5);
  assert.equal(messung.hoehe,7.1);
  assert.ok(Math.abs(messung.laenge-Math.sqrt(75.41))<1e-9);
  const x=projektion3D(.4,.5,[1,0,0],25), y=projektion3D(1,.7,[1,0,0],32);
  assert.notDeepEqual([...x.ort(a)],[...y.ort(a)]);
  assert.equal(strecke3D(a,b).laenge,messung.laenge);
});
