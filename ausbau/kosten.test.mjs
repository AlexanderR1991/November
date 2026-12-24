import test from 'node:test';
import assert from 'node:assert/strict';
import {stufen,kosten,vorgabe,brandlast} from './kosten.mjs';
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

test('Bildversuch bleibt eine zuschaltbare Einzelstudie mit zwei Betriebsjahren',()=>{
  const base=vorgabe('land');
  const p={...base,brand:true};
  const b=kosten(base),s=kosten(p);
  assert.equal(s.first-b.first,575000);
  assert.equal(s.year-b.year,70000);
  assert.equal(s.total,14176791);
  assert.equal(s.aiTotal,3570320);
  assert.equal(s.fte,12.5);
  assert.equal(kosten(p,'en').total,s.total);
  assert.equal(kosten({...p,knoten:3}).total,14669451);
  assert.equal(kosten({...p,satz:125}).total-kosten({...base,satz:125}).total,840000);
  assert.equal(kosten({...p,wagen:60}).total-kosten({...base,wagen:60}).total,715000);
  for(const key of ['region','bund'])assert.throws(()=>kosten({...vorgabe(key),brand:true}));
  assert.throws(()=>kosten({...base,brand:'0'}));
});
test('Gebäudebrand · drei Bilder pro Anfrage und nur ein Transkript',()=>{
  const p={minutes:60,seconds:5,cameras:3,context:1000};
  const a=brandlast(p);
  assert.deepEqual([a.calls,a.images,a.imageTokens,a.input,a.output],[720,2160,1104,3104640,144000]);
  assert.deepEqual([a.mbps,a.gb,a.audio],[6,2.7,1.02]);
  const totals=x=>[x.mini,x.standard].map(n=>(n+x.audio).toFixed(2));
  assert.deepEqual(totals(a),['4.00','10.94']);
  assert.deepEqual(totals(brandlast({...p,seconds:1})),['15.90','50.63']);
  for(const seconds of [1,2,5,10,30])for(const minutes of [15,30,60,90,120,180])
    for(const cameras of [1,2,3,4])for(const context of [1000,4000,16000]){
      const r=brandlast({minutes,seconds,cameras,context});
      assert.equal(r.images,minutes*60/seconds*cameras);
      assert.equal(r.input,r.images*1104+r.calls*context);
      assert.equal(r.audio,minutes*0.017);
      assert.equal(r.gb,cameras*minutes*120/8000);
    }
  for(const bad of [{minutes:0},{seconds:0},{cameras:1.5},{context:Infinity}])
    assert.throws(()=>brandlast({...p,...bad}));
});
