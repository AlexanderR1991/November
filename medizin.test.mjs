import test from 'node:test';
import assert from 'node:assert/strict';
import {faelle,folgen,uebergabe,pruefe} from './medizin/modell.mjs';

test('MED-01 · Kopie kann die Berichtigung nur nach Eingangsfolge überschreiben',()=>{
  const {folge} = faelle[0];
  assert.equal(uebergabe(folge,'eingang').status,'08:10');
  assert.deepEqual(uebergabe(folge,'fassung'),{status:'offen',zeiten:[],verworfen:1});
  assert.equal(uebergabe(['A1','Kopie','A2'],'eingang').status,'offen');
  assert.equal(uebergabe(['A2','A1','Kopie'],'fassung').status,'offen');
  assert.equal(uebergabe(['A1','Kopie'],'fassung').status,'08:10');
});

test('MED-01 · Unabhängige Aussagen bleiben erhalten, Widerspruch bleibt sichtbar',()=>{
  for (const regel of ['eingang','fassung']) {
    assert.equal(uebergabe(['B1','A2'],regel).status,'08:02');
    assert.deepEqual(uebergabe(['B1','C1','A2'],regel).zeiten,['08:02','08:05']);
    assert.equal(uebergabe([],regel).status,'offen');
  }
  assert.throws(()=>uebergabe(['fremd'],'fassung'));
  assert.throws(()=>uebergabe(['A1'],'fremd'));
});

test('MED-01 · alle Reihenfolgen, einschließlich des beidseitigen Fehlschlags',()=>{
  const erwartung = [[6,2,6,4,0],[24,8,24,0,16],[2,0,0,2,0],[120,120,120,0,0]];
  for (const [i,fall] of faelle.entries()) {
    const [n,a,b,fehler,konflikte]=erwartung[i];
    assert.equal(new Set([...folgen(fall.folge)].map(s=>s.join('/'))).size,n);
    const alt=pruefe(fall,'eingang'), neu=pruefe(fall,'fassung');
    assert.deepEqual([alt.total,alt.passt,neu.passt,alt.falsch,alt.konflikt],[n,a,b,fehler,konflikte]);
    assert.equal(neu.falsch,i===2?2:0);
    for(const s of [alt,neu]) {
      assert.equal(s.total,s.passt+s.falsch+s.konflikt+s.offen);
      assert.equal(s.summe/s.total,fall.folge.length);
      assert.equal(s.maxSchritte,fall.folge.length);
    }
  }
});
