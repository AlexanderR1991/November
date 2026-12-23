import test from 'node:test';
import assert from 'node:assert/strict';
import {stufen,kosten,vorgabe} from './kosten.mjs';
import {readFileSync} from 'node:fs';

test('Drei alternative Projekte mit KI-Cluster und eigenem Zeithorizont',()=>{
  const results=stufen.map(([id])=>kosten(vorgabe(id)));
  assert.deepEqual(results.map(x=>x.first),[8166875,14965625,526762500]);
  assert.deepEqual(results.map(x=>x.year),[2647458,3478858,155381184]);
  assert.deepEqual(results.map(x=>x.total),[13461791,35838773,1769811972]);
  assert.deepEqual(results.map(x=>x.gpus),[16,16,768]);
  assert.deepEqual(results.map(x=>x.fte),[12,16.5,510]);
  assert.equal(results[0].hardware,560000);
  assert.equal(results[0].aiTotal,2855320);
  assert.equal(results[0].year*2+results[0].first,results[0].total);
  assert.equal(results[1].ramp,results[1].year);
  assert.equal(results[2].ramp,3*results[2].year);
  const proposal=readFileSync(new URL('../FEUERWEHR.md',import.meta.url),'utf8');
  for(const key of ['build','year','margin','total','aiTotal','aiYear','aiFirst']){
    assert(proposal.includes(results[0][key].toLocaleString('de-DE')),key);
  }
});
test('KI-Teilbeträge, Rundungen, Schichten und Übersetzung',()=>{
  for(const [key] of stufen){
    for(const strom of [0.25,0.31,0.46]){
      const p={...vorgabe(key),strom};
      const a=kosten(p),b=kosten(p,'en');
      assert.equal(a.total,b.total);
      assert.equal(a.total,a.first+a.ramp+a.years*a.year);
      const sum=g=>a.rows.filter(l=>l.gr===g&&l.ai).reduce((s,l)=>s+l.value,0);
      assert.equal(a.aiTotal,Math.round(sum('B')*1.25)+sum('Y')*(a.years+a.rampYears/2));
      assert(a.rows.every(l=>l.n>0&&l.value===Math.round(l.n*l.price)));
      assert.equal(kosten({...p,dienst:true}).year-a.year,a.groups*(6.5*130000-180000));
    }
  }
});
test('Standortgrenzen, Leistung und Eingabefehler',()=>{
  const p=vorgabe('land');
  assert.equal(kosten({...p,zentren:6}).groups,2);
  assert.equal(kosten({...p,knoten:3}).gpus,24);
  assert.equal(kosten({...p,leistung:3.5}).year-kosten(p).year,12264);
  assert.equal(kosten({...p,wagen:31}).year-kosten(p).year,12*60+1000);
  for(const bad of [{wagen:-1},{zentren:0},{zentren:2.5},{satz:NaN},{strom:Infinity},{reserve:70},{key:'fehlt'},{knoten:1},{preis:-1},{stelle:NaN},{leistung:0}]){
    assert.throws(()=>kosten({...p,...bad}));
  }
});
