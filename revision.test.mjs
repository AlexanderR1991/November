import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

const probe=runInNewContext(readFileSync(new URL('revision.js',import.meta.url),'utf8')+'\nrevisionsprobe');
test('Die ersten drei Ja unterscheiden die Briefe nicht',()=>{
  const {compare}=probe();
  for(const [s,r,n] of [['ja','weiter',14],['offen','fragen',14],['nein','stopp',9]]){
    const {old,revised}=compare(['ja','ja','ja',s]);
    assert.deepEqual([old.result,old.seconds],['weiter',10]);
    assert.deepEqual([revised.result,revised.seconds],[r,n]);
  }
});

test('Vollständige Entscheidungstabelle und zwei Arten der Abweichung',()=>{
  const {compare}=probe();
  const values=['ja','nein','offen'];
  const count={};
  for(const a of values)for(const b of values)for(const c of values)for(const d of values) {
    const s=[a,b,c,d],{old,revised}=compare(s);
    const verdict=xs=>xs.every(x=>x==='ja')?'weiter':xs.some(x=>x==='nein')?'stopp':'fragen';
    assert.equal(old.result,verdict(s.slice(0,3)));
    assert.equal(revised.result,verdict(s));
    const key=old.result+'-'+revised.result;
    count[key]=(count[key]||0)+1;
  }
  assert.deepEqual(count,{'weiter-weiter':1,'weiter-stopp':1,'weiter-fragen':1,
    'fragen-fragen':14,'fragen-stopp':7,'stopp-stopp':57});
});

test('Alle Zeiten und Reihenfolgen gegen geschlossene Erwartungswerte',()=>{
  for(let n=1;n<=10;n++){
    const {old,revised}=probe(n);
    const times=[5,2,3,n];
    for(const [group,k,errors,unsafe,missed] of [[old,3,9,2,8],[revised,4,0,0,0]]) {
      const expected=times.slice(0,k).map((_,i)=>i).sort((a,b)=>times[a]-times[b]);
      assert.deepEqual([...group[0].order],expected);
      assert.equal(new Set(group.map(v=>v.order.join(''))).size,k===3?6:24);
      for(const v of group){
        assert.deepEqual(Array.from(v.order).sort(),[...expected].sort());
        assert.deepEqual([v.errors,v.unsafe,v.missedStop],[errors,unsafe,missed]);
        assert.equal(v.worst,times.slice(0,k).reduce((a,b)=>a+b,0));
        assert.equal(v.total,v.order.reduce((s,j,i)=>s+times[j]*(2**i)*(3**(4-i)),0));
        assert.equal(v.mean,v.total/81);
      }
    }
  }
});
test('Unklare Formate werden abgewiesen',()=>{
  for(const x of [0,11,1.5,'1',NaN])assert.throws(()=>probe(x));
  for(const s of [[],['ja','ja','ja'],['ja','ja','ja','passt'],Array(4)])assert.throws(()=>probe().compare(s));
});
