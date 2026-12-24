import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {inflateSync} from 'node:zlib';
import modell from './mulde.js';
import bild from './relief.js';
const m=modell();
test('Mulde · nur abgeschlossene Tage. Der zweite Test verliert gegen Fortschreibung',()=>{
  assert.deepEqual(m.probe(24,.25,false),{g:555,b:216,q:470.25});
  assert.deepEqual(m.probe(24,.25,true),{g:555,b:216,q:470.25,ist:498,fehler:27.75,naiv:282});
  const p=m.probe(25,.25,true);
  assert.equal(p.fehler,108.5);assert.equal(p.naiv,97);
  assert.equal(m.morgen(42,72,1),72);assert.throws(()=>m.probe(31,.25,true));
  assert.throws(()=>m.morgen(42,72,1.1));
});
test('Mulde · eine Schwelle trennt die Senke. Diagonale und Zeilenumbruch sind keine Verbindung',()=>{
  const mask=new Uint8Array(9);
  const fuellen=z=>m.verbunden(3,3,[0],z,mask,new Uint32Array(9));
  assert.equal(fuellen([1,0,1,0,1,1,1,1,1]),1);
  assert.equal(fuellen([1,1,1,0,0,0,1,1,1]),3);
  assert.equal(fuellen([1,1,1,0,1,0,1,1,1]),7);
});
test('Mulde · Daten, zwei Maßstäbe und veränderliche, reproduzierbare Welle',()=>{
  const read=p=>JSON.parse(file(new URL(p,import.meta.url)));
  const [sn,tal]=read('relief.json');
  for(const d of [sn,tal]){
    const raw=inflateSync(Buffer.from(d.metres,'base64'));
    assert.equal(raw.length,d.width*d.height*2);
    d.z=new Uint16Array(raw.buffer,raw.byteOffset,d.width*d.height);
    assert(d.z.every(h=>h>0&&h<1700));
  }
  const geo=read('fluesse.json');
  assert.equal(geo.reach.length,698);
  const f=m.tal(tal,geo.reach);
  // Am Ende der Strecke schneidet die Kamera den Rasterrand.
  // Nur Zellen, für die tatsächlich mindestens ein Pixel gezeichnet wird, dürfen zählen.
  const view=bild([sn,tal],geo,{ring:[]},[{},{}],s=>s);
  const [lon,lat]=view.welt(tal,...f.stand(24,4).kamm);
  const ctx={canvas:{width:288,height:182},createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)})};
  const shot=view.raster(ctx,{lon,lat,yaw:260,tilt:46,span:14,valley:true,layer:1,count:true,exag:34});
  const actual=new Set();
  for(let y=0;y<shot.h;y++)for(let x=0;x<shot.w;x++){
    const p=shot.an(x,y);
    if(p){
      const [u,v]=view.xy(tal,...p);
      actual.add(Math.round(u)+Math.round(v)*tal.width);
    }
  }
  assert(actual.size>0);
  assert.deepEqual(shot.seen,actual);
  assert.equal(f.stand(15,0).neu,0);
  const a=f.stand(15,4).neu;
  assert(a>0&&a<f.stand(15,8).neu);
  assert.equal(f.stand(15,4).neu,a);
  assert.equal(f.stand(12,4,24).anteil,.5);
  assert.deepEqual(f.stand(24,4).kamm,f.spur.at(-1));
  assert.notDeepEqual(f.stand(8,4).kamm,f.stand(16,4).kamm);
  for(const p of ['commander.js','relief.js','mulde.js']){
    assert.doesNotMatch(file(new URL(p,import.meta.url),'utf8'),/\b(fetch|XMLHttpRequest|sendBeacon|WebSocket|EventSource|mediaDevices|geolocation|localStorage|sessionStorage|indexedDB)\b/i);
  }
});
