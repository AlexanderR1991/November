// Einmalige Datenaufbereitung. Kein Import aus der fertigen Seite oder dem Offline-Build.
// node lage/relief-import.mjs > lage/relief.json
// Mapzen Terrain Tiles, Skadi. Produced using Copernicus data and information
// funded by the European Union - EU-DEM layers. https://registry.opendata.aws/terrain-tiles/
import {gunzipSync,deflateSync} from 'node:zlib';
import assert from 'node:assert/strict';
const tiles=new Map();
for(const lat of [50,51])for(const lon of [11,12,13,14,15]){
  const name='N'+lat+'E0'+lon;
  const url='https://s3.amazonaws.com/elevation-tiles-prod/skadi/N'+lat+'/'+name+'.hgt.gz';
  const r=await fetch(url,{signal:AbortSignal.timeout(30000),redirect:'error'});
  assert.equal(r.status,200,name+' '+r.status);
  const bytes=gunzipSync(await r.arrayBuffer(),{maxOutputLength:3601**2*2});
  assert.equal(bytes.length,3601**2*2);
  tiles.set(lat*100+lon,bytes);
}
function raster(width,height,west,north,sx,sy){
  const grid=Buffer.alloc(width*height*2);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const east=Math.round(west*3600)+x*sx, up=Math.round(north*3600)-y*sy;
    let sum=0;
    for(let i=0;i<sx;i++)for(let j=0;j<sy;j++){
      const e=east+i-(sx>>1),u=up+j-(sy>>1),lon=Math.floor(e/3600),lat=Math.floor(u/3600);
      const offset=(3600-u%3600)*3601+e%3600;
      const h=tiles.get(lat*100+lon).readInt16BE(2*offset);
      assert(h>0&&h<1700);
      sum+=h;
    }
    grid.writeUInt16LE(Math.round(sum/(sx*sy)),2*(x+y*width));
  }
  return {width,height,west,north,dx:sx/3600,dy:sy/3600,metres:deflateSync(grid,{level:9}).toString('base64')};
}
// 11.80–15.20 E, 50.10–51.75 N. Zweites Raster entlang der Vereinigten Mulde.
const relief=[raster(511,397,11.8,51.75,24,15),raster(325,565,12.475,51.64,5,3)];
for(const line of JSON.stringify(relief).match(/.{1,4096}/g))console.log('DemSN '+line);