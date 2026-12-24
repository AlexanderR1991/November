// SPDX-License-Identifier: MIT
const assert=require('node:assert/strict');

module.exports=async function(p,root){
  const q=s=>p.locator(s);
  const taste=(s,key='Enter')=>q(s).press(key);
  const passen=async()=>{
    const bad=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('button,h1,h2,h3,summary,code')]
      .filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2).map(n=>n.id||n.tagName));
    assert.deepEqual(bad,[]);
  };
  for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:width===320?568:850});
    for(const en of [false,true]){
      const url=root+'militaer/'+(en?'?lang=en':'');
      await p.goto(url);
      await p.evaluate(()=>document.fonts.ready);
      assert.equal(await q('html').getAttribute('lang'),en?'en':'de');
      assert.match(await q('h1').innerText(),en?/Minister,\s+who tells you\s+no\?/:/Herr Minister,\s+wer sagt Ihnen\s+Nein\?/);
      assert(await q('.posten').evaluate(async img=>{await img.decode();return img.naturalWidth>=1200}));
      assert.equal(await q('#brief').getAttribute('href'),en?'../November-Minister-Brief.pdf':'../November-Ministervorlage.pdf');
      assert.equal(await q('#modulePaket').getAttribute('href'),'../November-Militaer-MIT.zip');
      assert.match(await q('#mit').textContent(),/MIT License/);
      assert.equal(await q('#mitPaket').getAttribute('href'),'../November-Wache-MIT.zip');
      assert.equal(await q('.register a').evaluateAll(as=>as.every(a=>document.querySelector(a.hash)!==null)),true);
      await passen();
      await taste('#appell .primary');
      assert.equal(p.url(),url+'#schicht');
      for(const i of [0,1,1]){
        await taste('#swOptions [data-choice="'+i+'"]');
        assert(await q('#swAsk').evaluate(n=>n===document.activeElement));
        await passen();
      }
      assert.match(await q('#swNote').innerText(),en?/Arrival unconfirmed/:/Ankunft offen/);
      const log=await q('#swOptions a[download]').getAttribute('href');
      assert(log.startsWith('data:text/plain'));
      assert.match(decodeURIComponent(log),en?/Correction\./:/Korrektur\./);
      await taste('#swUndo');
      assert.equal(await q('#swOptions a').count(),0);
      await taste('#swReset');
      assert.equal(await q('#schicht').getAttribute('data-phase'),'0');
      assert.equal(await q('#mandat [role=radio]').count(),91);
      assert.equal(await q('#mSpanne').innerText(),'6/12 – 11/12');
      await taste('#mPlusJa');
      assert.equal(await q('#mSpanne').innerText(),'7/12 – 11/12');
      await taste('#mReset');
      await taste('#mDreieck [aria-checked=true]','ArrowRight');
      assert.equal(await q('#mDreieck [aria-checked=true]').getAttribute('data-j'),'7');
      await taste('#mAntworten','Home');
      assert(await q('#mJa').isDisabled());
      assert.equal(await q('#mSpanne').innerText(),'0/12 – 12/12');
      await taste('#mandat summary');
      await passen();
      await taste('#zeit3d','End');
      for(const i of [1,2,3]){
        await taste('#wahl3d button:nth-child('+i+')');
        assert.equal(await q('#zeit3d').inputValue(),'800');
        assert.equal(await q('#phasen3d [aria-current=true]').innerText(),'600');
        assert.match(await q('#lativ').innerText(),/^04/);
        assert(await q('#formstudie').evaluate(c=>c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===0&&v>170)));
      }
      await taste('#phasen3d button:nth-child(2)');
      assert.equal(await q('#zeit3d').inputValue(),'200');
      await q('#lauf3d').scrollIntoViewIfNeeded();
      await taste('#lauf3d');
      await p.waitForFunction(()=>+document.getElementById('zeit3d').value>200);
      await taste('#lauf3d');
      assert.equal(await q('#lauf3d use').getAttribute('href'),'#nv-play');
      await passen();
      if(width===1280){
        const pdf=await p.pdf({preferCSSPageSize:true});
        assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,1);
      }
    }
  }
  console.log('Militärbereich · Schicht, Mandat, Zeitlupe und Ministervorlage geprüft.');
};
