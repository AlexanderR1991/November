// Einmalige Datenaufbereitung. Kein Import aus der fertigen Seite oder dem Offline-Build.
// node lage/relief-import.mjs > lage/relief.json
// Mapzen Terrain Tiles, Skadi. Produced using Copernicus data and information
// funded by the European Union - EU-DEM layers. https://registry.opendata.aws/terrain-tiles/
import {gunzipSync,deflateSync} from 'node:zlib';
import assert from 'node:assert/strict';
const tiles = new Map();
for (const lat of [50,51]) for (const lon of [12,13]) {
  const name='N'+lat+'E0'+lon;
  const url='https://s3.amazonaws.com/elevation-tiles-prod/skadi/N'+lat+'/'+name+'.hgt.gz';
  const r=await fetch(url,{signal:AbortSignal.timeout(30000),redirect:'error'});
  assert.equal(r.status,200,name+' '+r.status);
  const bytes=gunzipSync(await r.arrayBuffer(),{maxOutputLength:3601**2*2});
  assert.equal(bytes.length,3601**2*2);
  tiles.set(lat*100+lon,bytes);
}
// 360 × 360 Zellen. Etwa 350 m Abstand. 25 Stichproben je Knoten.
const n=361, grid=Buffer.alloc(n*n*2);
for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const east=12*3600+180+x*18, north=51*3600+2628-y*11;
  let sum=0;
  for(let i=-8;i<=8;i+=4)for(let j=-4;j<=4;j+=2){
    const lon=Math.floor((east+i)/3600),lat=Math.floor((north+j)/3600);
    const offset=(3600-(north+j)%3600)*3601+(east+i)%3600;
    const h=tiles.get(lat*100+lon).readInt16BE(2*offset);
    assert(h>0&&h<1500);
    sum+=h;
  }
  grid.writeUInt16LE(Math.round(sum/25),2*(x+y*n));
}
const dem={width:n,west:12.05,north:51.73,dx:18/3600,dy:11/3600,metres:deflateSync(grid,{level:9}).toString('base64')};
console.log(JSON.stringify(dem));
