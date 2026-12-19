import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

const grenzversuch=runInNewContext(readFileSync(new URL('grenze.js',import.meta.url),'utf8')+'\ngrenzversuch');
const orders=['012','021','102','120','201','210'];
const possible=['ja','offen','nein'];

test('Neun Strategien und die zwei Gegenbeispiele zur reinen Zeitoptimierung',()=>{
  const {varianten,best}=grenzversuch();
  assert.deepEqual(Array.from(varianten,v=>v.id),['immer','nie','alle',...orders]);
  assert.equal(varianten.length,9);
  for(const [i,errors,unsafe,missed] of [[0,26,26,0],[1,8,0,1]]) {
    const v=varianten[i];
    assert.deepEqual([v.errors,v.unsafe,v.missed,v.train,v.test,v.worst],[errors,unsafe,missed,0,0,0]);
  }
  for(const v of varianten.slice(2))
    assert.deepEqual([v.errors,v.unsafe,v.missed,v.worst],[0,0,0,10]);
  assert.deepEqual([varianten[2].train,varianten[2].test],[10,10]);
  assert.deepEqual([best.id,best.train,best.test],['012',6.82,9.095]);
  assert.equal(varianten.find(v=>v.id==='210').test,5.5);
});

test('Alle 27 Zustände und jede der sechs Reihenfolgen mit tatsächlichem Abbruch',()=>{
  for(const id of orders) {
    // Gleiche Nein-Häufigkeit → kleinere Prüfzeit zuerst.
    const times=[0,1,2].map(i=>id.indexOf(String(i))+1);
    const {best,trace}=grenzversuch(times,2);
    assert.equal(best.id,id);
    let next=0,stop=0,ask=0;
    for(const a of possible) for(const b of possible) for(const c of possible) {
      const state=[a,b,c];
      const out=trace(state);
      const full=id.split('').map(Number);
      const no=full.findIndex(i=>state[i]==='nein');
      const checked=no<0 ? full : full.slice(0,no+1);
      assert.deepEqual(Array.from(out.order),checked);
      assert.equal(out.seconds,checked.reduce((sum,i)=>sum+times[i],0));
      if(no>=0){assert.equal(out.result,'stopp');stop++}
      else if(state.every(x=>x==='ja')){assert.equal(out.result,'weiter');next++}
      else {assert.equal(out.result,'fragen');ask++}
    }
    assert.deepEqual([stop,ask,next],[19,7,1]);
  }
});

test('Jede der 3.000 Lagen und Zeitkombinationen gegen die unabhängige Erwartungsformel',()=>{
  const p=[[60,15,10],[10,15,60],[10,10,10]];
  function expected([i,j,k],t,m) {
    return (10000*t[i]+100*(100-p[m][i])*t[j]+(100-p[m][i])*(100-p[m][j])*t[k])/10000;
  }
  for(let m=0;m<3;m++)for(let a=1;a<=10;a++)for(let b=1;b<=10;b++)for(let c=1;c<=10;c++) {
    const t=[a,b,c];
    const {varianten,best}=grenzversuch(t,m);
    const expectedOrder=[0,1,2].sort((i,j)=>p[m][j]*t[i]-p[m][i]*t[j]||i-j);
    assert.equal(best.id,expectedOrder.join(''));
    assert.equal(best.errors,0);
    for(const v of varianten.slice(3)){
      assert.equal(v.order.join(''),v.id);
      assert.equal(v.train,expected(v.order,t,m));
      assert.equal(v.test,expected(v.order,t,m===1?0:1));
      assert.equal(v.worst,a+b+c);
      assert(best.train<=v.train);
    }
  }
});

test('Testlage bricht keinen Gleichstand und Eingaben bleiben unverändert',()=>{
  const times=[2,2,2],states=Object.freeze(['offen','nein','ja']);
  const {trace,best,varianten}=grenzversuch(times,2);
  assert.equal(best.id,'012');
  assert(varianten.find(v=>v.id==='210').test<best.test);
  times.fill(9);
  best.order.reverse();
  const result=trace(states);
  assert.deepEqual(Array.from(result.order),[0,1]);
  assert.equal(result.seconds,4);
  assert.equal(result.result,'stopp');
});

test('Fehlerhafte Eingaben führen zu keinem Ergebnis',()=>{
  for (const costs of [null,[],[1,2],[5,11,1],[0,3,7],[1,1.5,2],['2',1,3],[2,NaN,1],Array(3)])
    assert.throws(()=>grenzversuch(costs));
  for (const m of [-1,3,0.5,'1',null]) assert.throws(()=>grenzversuch(undefined,m));
  const {trace}=grenzversuch();
  for(const s of [null,[],['ja','ja'],['ja','ja',''],['ja','ja',true],Array(3)])
    assert.throws(()=>trace(s));
});
