import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {test} from 'node:test';
import assert from 'node:assert/strict';

const read = file=>readFileSync(new URL(file,import.meta.url),'utf8');
const {dilemmata,spielSchritt,spielCodes,spielAntworten} = runInNewContext(
  read('dilemmata.js')+'\n'+read('spiel-logik.js')+'\n;({dilemmata,spielSchritt,spielCodes,spielAntworten})'
);

for (const lang of ['de','en']) {
  test(lang+' · 64 vollständige Pfade mit allen Zwischenständen',()=>{
    const cases=dilemmata(lang), before=JSON.stringify(cases), seen=new Set();
    assert.equal(cases.length,3);
    for(let n=0;n<64;n++) {
      const answers=Object.freeze(Array.from(n.toString(2).padStart(6,'0'),Number));
      const codes=Object.freeze(spielCodes(answers));
      assert.deepEqual([...codes],Array.from(n.toString(4).padStart(3,'0'),Number));
      assert.deepEqual([...spielAntworten(codes)],answers);
      seen.add(codes.join(''));
      for(let length=0;length<=6;length++) {
        const prefix=Object.freeze(answers.slice(0,length));
        const step=spielSchritt(cases,prefix);
        const index=[0,0,1,1,2,2,3][length];
        assert.equal(step.index,index);
        assert.equal(step.phase,['wahl','frage','wahl','frage','wahl','frage','ende'][length]);
        if(step.phase==='frage'){
          const same=length===3 ? answers[2]===answers[0] : length===5 && answers[4]===answers[2];
          assert.equal(step.wiederholt,same);
          assert.deepEqual(step.frage,cases[index][same?'repeat':'after'][answers[length-1]]);
          assert.equal(step.frage.options.length,2);
          assert.notEqual(step.frage.options[0],step.frage.options[1]);
          assert.notEqual(cases[index].repeat[answers[length-1]].question,cases[index].after[answers[length-1]].question);
        } else {
          assert.equal(step.wiederholt,false);
          assert.equal(step.frage,null);
        }
      }
    }
    assert.equal(seen.size,64);
    assert.equal(JSON.stringify(cases),before);
  });
}

test('DE und EN teilen Fallfolge und Antwortcodes, zeigen aber eigene Texte',()=>{
  const de=dilemmata('de'),en=dilemmata('en');
  for(let i=0;i<3;i++){
    assert.equal(de[i].name,en[i].name);
    for(const kind of ['repeat','after']) for(const choice of [0,1]) {
      const a=de[i][kind][choice],b=en[i][kind][choice];
      assert.notEqual(a.question,b.question);
      for(const j of [0,1])assert.notEqual(a.options[j],b.options[j]);
    }
  }
});

test('Keine Lücken, Typumwandlungen oder unvollständigen Codes',()=>{
  const cases=dilemmata('de');
  for(const x of [undefined,null,{},'000000',new Uint8Array(6),Array(6),[0,0,1,1,0,0,1]]){
    assert.throws(()=>spielSchritt(cases,x));
    assert.throws(()=>spielCodes(x));
  }
  for(const x of [[],[1],[1,1,1,0,0]]) assert.throws(()=>spielCodes(x));
  for(const x of [2,-1,.1,'0',true,null,NaN,Infinity,undefined]) {
    const a=[0,1,x,1,1,0];
    assert.throws(()=>spielSchritt(cases,a));
    assert.throws(()=>spielCodes(a));
  }
  for(const x of [null,undefined,'012',[],[0,1],Array(3),[0,1,2,3],[0,-1,1],[0,4,0],[0,'1',2],[0,1,1.5],[1,NaN,3]])
    assert.throws(()=>spielAntworten(x));
  for(const x of [null,[],Array(3),[...cases,cases[0]],[{},cases[1],cases[2]]])
    assert.throws(()=>spielSchritt(x,[]));
  cases[2].repeat[1].options[0]=' ';
  assert.throws(()=>spielSchritt(cases,[1,0,1,1,1]));
});
