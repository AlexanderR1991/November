import test from 'node:test';
import assert from 'node:assert/strict';
import sichtfeld from './sichtfeld.js';

const auge=[0,0,0];
function probe(punkte,ziel=[0,10,0]){
  const xyz=Float32Array.from(punkte.flat());
  const bild=sichtfeld({xyz,n:punkte.length},auge,ziel);
  assert.equal(bild.sichtbar.length,punkte.length);
  assert.equal(bild.gesehen,bild.sichtbar.filter(Boolean).length);
  return bild;
}

test('Sichtkegel · Kameradrehung, senkrechter Blick und fehlende Richtung',()=>{
  const punkte=[[0,10,0],[10,0,0],[0,-10,0],[0,0,-10],[0,0,10]];
  punkte.forEach((ziel,i)=>{
    const bild=probe(punkte,ziel);
    assert.equal(bild.imBild,1);
    assert.equal(bild.gesehen,1);
    assert.equal(bild.sichtbar[i],255);
  });
  assert.equal(probe(punkte,auge).imBild,0);
});

test('Sichtkegel · Rand läuft aus, Punkte hinter der Kamera und außerhalb bleiben dunkel',()=>{
  const bild=probe([[0,10,0],[9.9,10,0],[11,10,0],[0,10,-11],[0,-10,0],auge]);
  assert.equal(bild.imBild,2);
  assert.equal(bild.gesehen,2);
  assert.ok(bild.sichtbar[1]>0&&bild.sichtbar[1]<bild.sichtbar[0]);
});

test('Verdeckung · gemeinsame Sichtlinie, doppelte Punkte und Tiefentoleranz',()=>{
  const bild=probe([[6,8,0],[3,4,0],[3,4,0],[3.12,4.16,0],[3.24,4.32,0]],[3,4,0]);
  assert.equal(bild.imBild,5);
  assert.deepEqual([...bild.sichtbar],[0,255,255,255,0]);
});

test('Verdeckung · kleine Lücke in einer Wand, freie Sicht am Rand',()=>{
  const links=[-.5,128,0],rechts=[.5,128,0],hinten=[0,256,0];
  assert.equal(probe([links,hinten]).sichtbar[1],255);
  assert.equal(probe([links,hinten,rechts]).sichtbar[1],0);
  assert.equal(probe([rechts,links,hinten]).sichtbar[2],0);
});

test('Parallaxe · Ortswechsel gibt den hinteren Punkt frei',()=>{
  const ziel=[12,20,5];
  const wolke={xyz:new Float32Array([12,-30,30,...ziel]),n:2};
  const frontal=sichtfeld(wolke,[12,-80,55],ziel);
  const seitlich=sichtfeld(wolke,[42,-80,55],ziel);
  assert.deepEqual([...frontal.sichtbar],[255,0]);
  assert.deepEqual([...seitlich.sichtbar],[255,255]);
});
