// Manueller, einmaliger Download. Der Seitenbau und die Karte arbeiten offline.
// node lage/satellit-import.mjs
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
for(const [file,bbox,w,h] of [['sachsen','11.8,50.1,15.2,51.75',1792,1344],['mulde','12.05,50.63,13.85,51.73',1280,1280]]){
  // Zur manuellen Aktualisierung der 3D-Karte. Nur dieser Import braucht Netz.
  // EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH
  // (Contains modified Copernicus Sentinel data 2016 & 2017), CC BY 4.0
  const wms='https://tiles.maps.eox.at/map?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=s2cloudless&STYLES=&SRS=EPSG:4326&BBOX='+bbox+'&WIDTH='+w+'&HEIGHT='+h+'&FORMAT=image/jpeg';
  const sat=await fetch(wms,{signal:AbortSignal.timeout(45000),redirect:'error'});
  assert.equal(sat.status,200);
  assert.match(sat.headers.get('content-type')||'',/^image\/jpeg/i);
  const jpg=Buffer.from(await sat.arrayBuffer());
  assert(jpg.length>20000&&jpg.length<2000000&&jpg.readUInt16BE()===0xffd8);
  writeFileSync(new URL(file+'.jpg',import.meta.url),jpg,{flag:'wx'});
}
