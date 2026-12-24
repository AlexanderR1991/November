import assert from 'node:assert/strict';
// Zur manuellen Aktualisierung der 3D-Karte. Nur dieser Import braucht Netz.
// EOxCloudless https://cloudless.eox.at by EOX IT Services GmbH
// (Contains modified Copernicus Sentinel data 2016), CC BY 4.0
const wms='https://tiles.maps.eox.at/map?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=s2cloudless&STYLES=&SRS=EPSG:4326&BBOX=11.8,50.1,15.2,51.75&WIDTH=1792&HEIGHT=1344&FORMAT=image/jpeg';
const sat=await fetch(wms,{signal:AbortSignal.timeout(45000),redirect:'error'});
assert.equal(sat.status,200);
assert.match(sat.headers.get('content-type')||'',/^image\/jpeg/i);
const jpg=Buffer.from(await sat.arrayBuffer());
assert(jpg.length>20000&&jpg.length<2000000&&jpg.readUInt16BE()===0xffd8);
for(const line of jpg.toString('base64').match(/.{1,4096}/g))console.log('EoxSN '+line);
