import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import beispiele from './faelle.js';
import sichtfeld from './sichtfeld.js';
import doppelblick from './doppelblick.js';

const {sichtkreis,vergleich,kameraB,ausschnitt}=doppelblick;

test('Sichtkreis · Rand inklusive, beliebige Höhe und leere Auswahl',()=>{
  const wolke={xyz:new Float32Array([3,-5,18,6,-1,-50,0,-9,80,3,.01,18]),n:4};
  const ziel=[3,-5,18],kreis=sichtkreis(wolke,ziel,5);
  assert.deepEqual([...kreis.maske],[1,1,1,0]);
  assert.deepEqual([...kreis.indizes],[0,1,2]);
  assert.deepEqual([...sichtkreis(wolke,ziel,0).indizes],[0]);
  const leer=sichtkreis(wolke,[20,20,0],1);
  assert.deepEqual(vergleich(leer,new Uint8Array(4),new Uint8Array(4)),
    {nurA:0,nurB:0,beide:0,offen:0,gesamt:0});
});

test('Zwei Blickwinkel · jeder Punkt zählt genau einmal, auch am schwachen Bildrand',()=>{
  const wolke={xyz:new Float32Array([-8,0,0,0,1,0,0,2,0,9,0,0,0,3,0,0,4,0,0,5,0]),n:7};
  const kreis=sichtkreis(wolke,[0,0,0],5);
  const a=Uint8Array.of(255,1,0,0,0,100,0),b=Uint8Array.of(0,0,1,255,255,2,0);
  assert.deepEqual(vergleich(kreis,a,b),{nurA:1,nurB:2,beide:1,offen:1,gesamt:5});
  assert.deepEqual(vergleich(kreis,b,a),{nurA:2,nurB:1,beide:1,offen:1,gesamt:5});
});

test('Verdeckung · eine Wand außerhalb des Zählkreises verdeckt das Ziel nur für A',()=>{
  const ziel=[5,7,9],wolke={xyz:new Float32Array([10,7,9,...ziel]),n:2};
  const kreis=sichtkreis(wolke,ziel,2);
  const a=kameraB(ziel,0,10,9),b=kameraB(ziel,Math.PI/2,10,9);
  assert.deepEqual(a,[15,7,9]);
  assert.ok(Math.abs(b[0]-5)<1e-10&&b[1]===17&&b[2]===9);
  assert.deepEqual(vergleich(kreis,sichtfeld(wolke,a,ziel).sichtbar,sichtfeld(wolke,b,ziel).sichtbar),
    {nurA:0,nurB:1,beide:0,offen:0,gesamt:1});
});

test('Vier Stadtlagen · gleicher Standort bringt nichts hinzu, Ost und West zeigen andere Zugewinne',()=>{
  const code=readFileSync(new URL('./stadt.js',import.meta.url),'utf8');
  const stadt=runInNewContext(code+'\nstadtmodell()',{Math});
  const pufferA={},pufferB={};
  for(const [i,{punkt:ziel,id}] of beispiele(de=>de).entries()){
    const r=[32,29,30,32][i],kreis=sichtkreis(stadt,ziel,r);
    const auge=kameraB(ziel,[154,218,156,214][i]*Math.PI/180,62,44);
    const a=sichtfeld(stadt,auge,ziel,null,pufferA).sichtbar;
    const gesehen=kreis.indizes.filter(j=>a[j]).length,gesamt=kreis.indizes.length;
    assert.ok(gesehen>0&&gesehen<gesamt,id);
    const lokal=ausschnitt(stadt,ziel),innen=sichtkreis(lokal,ziel,r);
    const fix=sichtfeld(lokal,auge,ziel).sichtbar;
    function probe(ort){
      const b=sichtfeld(stadt,ort,ziel,null,pufferB).sichtbar;
      const wert=vergleich(kreis,a,b);
      assert.deepEqual(vergleich(innen,fix,sichtfeld(lokal,ort,ziel).sichtbar),wert,id+' · lokaler Ausschnitt');
      assert.equal(wert.gesamt,gesamt,id);
      assert.equal(wert.beide+wert.nurA,gesehen,id);
      assert.equal(wert.beide+wert.nurB,kreis.indizes.filter(j=>b[j]).length,id);
      assert.equal(wert.offen,kreis.indizes.filter(j=>!a[j]&&!b[j]).length,id);
      return wert.nurB;
    }
    assert.equal(probe(auge),0,id);
    const ost=probe(kameraB(ziel,0,60,48)),west=probe(kameraB(ziel,Math.PI,60,48));
    assert.ok(ost>0&&west>0,id);
    assert.notEqual(ost,west,id);
  }
});
