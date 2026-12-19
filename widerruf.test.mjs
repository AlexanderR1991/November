import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {setImmediate} from 'node:timers/promises';
import {runInNewContext} from 'node:vm';

const source=['dilemmata.js','spiel-logik.js','spiel.js']
  .map(file=>readFileSync(new URL(file,import.meta.url),'utf8')).join('\n');
const receipt='aaaaaaaa-0000-4000-8000-000000000001';

// Nur die benötigten Bedienelemente nachbilden. Die Spiellogik und alle
// Klickhandler laufen unverändert, auch bei verlorener Serverantwort.
function element(tag,parent,textContent='',className=''){
  const node={
    tag,textContent,className,children:[],isConnected:true,
    setAttribute(k,v){this[k]=v},focus(){},
    classList:{add(c){node.className=c}},
    replaceChildren(){this.children=[]},
    remove(){parent.children=parent.children.filter(c=>c!==node)},
    all(){return [this,...this.children.flatMap(c=>c.all())]},
    querySelector(s){return this.all().find(c=>c.className.split(' ').includes(s.slice(1)))},
    querySelectorAll(s){
      const [parent,tag]=s.split(' ');
      return this.querySelector(parent).children.filter(c=>c.tag===tag);
    }
  };
  parent?.children.push(node);
  return node;
}

for(const lang of ['de','en'])for(const viaStats of [false,true])for(const saved of [false,true]){
  test([lang,viaStats?'Auswertung':'Runde',saved?'geteilt':'Teilen unbestätigt','Widerruf bleibt bestehen'].join(' · '),async()=>{
    const calls=[],inside=element('div');
    let firstDelete=true;
    const t=(de,en)=>lang==='de'?de:en;
    const button=label=>inside.all().find(n=>n.tag==='button'&&n.textContent===label);
    const share=t('Runde teilen','Share round'),retry=t('Erneut teilen','Retry sharing');
    const remove=t('Runde löschen','Delete round');
    runInNewContext(source+'\nspielStart()',{
      lang,t,element,inside,still:true,panel:{},AbortSignal,
      matchMedia:()=>({matches:true}),document:{documentElement:{hasAttribute:k=>k==='data-spiel'}},
      oeffne:()=>inside.replaceChildren(),crypto:{randomUUID:()=>receipt},
      link:(box,label,onclick)=>Object.assign(element('button',box,label),{onclick}),
      async fetch(url,{body}){
        const request=JSON.parse(body);
        calls.push(request);
        if(request.action==='stats')return Response.json({total:0});
        if(request.action==='save'&&!saved)return Response.json({}, {status:503});
        if(request.action==='delete'&&firstDelete){firstDelete=false;throw Error('offline')}
        return Response.json({ok:true});
      }
    });
    for(let i=0;i<6;i++)inside.querySelector('.spielWahl').children[0].onclick({detail:1});
    assert.equal(button(share).disabled,true);
    assert.equal(calls.length,0);
    const check=inside.all().find(n=>n.type==='checkbox');
    check.checked=true;check.onchange();button(share).onclick();await setImmediate();
    const oldRetry=button(retry);
    assert.equal(Boolean(oldRetry),!saved);
    if(viaStats){
      button(t('Auswertung','Results')).onclick();await setImmediate();
      inside.all().find(n=>n.type==='text').value=receipt.toUpperCase();
    }
    await button(remove).onclick();
    if(viaStats)button(t('← Zurück','← Back')).onclick();
    const status=()=>inside.all().find(n=>n.role==='status').textContent;
    assert.match(status(),/Löschen nicht bestätigt|Deletion not confirmed/);
    assert.equal(inside.all().find(n=>n.tag==='code').textContent,receipt);
    assert(!button(share)&&!button(retry));
    await oldRetry?.onclick(); // Auch ein altes Bedienelement darf nicht mehr senden.
    await button(t('Löschen erneut versuchen','Retry deletion')).onclick();
    assert.match(status(),/aus der Auswertung entfernt|no longer in the results/);
    assert(!button(share)&&!button(retry));
    assert.deepEqual(calls.filter(r=>r.action!=='stats'),[
      {action:'save',receipt,codes:[0,0,0]},
      {action:'delete',receipt:viaStats?receipt.toUpperCase():receipt},
      {action:'delete',receipt}
    ]);
  });
}
