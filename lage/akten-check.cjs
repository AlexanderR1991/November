// SPDX-License-Identifier: MIT
const assert=require('node:assert/strict');

module.exports=async function(p,root){
  const q=s=>p.locator(s);
  const folgen=link=>Promise.all([p.waitForEvent('load'),link.press('Enter')]);
  const passt=async ziel=>{
    await p.evaluate(()=>document.fonts.ready);
    const fehler=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open]')]
      .filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>[el.id,el.scrollWidth,el.clientWidth]));
    assert.deepEqual(fehler,[],ziel);
  };
  const dialoge=new Map([
    ['wache',['Die Wache','The Watch']],['spiel',['Gedankenexperiment','Thought experiment']],
    ['film',['800 Millisekunden','800 milliseconds']],['moment',['The Frozen Moment','The Frozen Moment']],
    ['quellen',['Quellenprobe','Source check']],['eid',['Mein Auftrag','My mission']]
  ]);
  for(const width of [320,1280]){
    await p.setViewportSize({width,height:width===320?568:850});
    for(const lang of ['de','en']){
      const en=lang==='en', suffix=en?'?lang=en':'';
      const zurueck=root+'militaer/'+suffix+'#akten';
      const ziel=(seite,id)=>root+seite+'?von=militaer'+(en?'&lang=en':'')+'#'+id;
      await p.goto(zurueck);
      const links=await q('a[href*="von=militaer"]').evaluateAll(as=>[...new Set(as.map(a=>a.href))]);
      for(const id of dialoge.keys())assert(links.includes(ziel('labor.html',id)),id);
      assert(links.includes(ziel('angebot/','ende')));
      assert(links.includes(ziel('labor.html','N005')));
      for(const url of links){
        const id=new URL(url).hash.slice(1);
        const link=q('a[href*="von=militaer"][href$="#'+id+'"]').first();
        for(const details of await link.locator('xpath=ancestor::details[not(@open)]').all())
          await details.locator(':scope > summary').press('Enter');
        await folgen(link);
        assert.equal(p.url(),url);
        assert.equal(await q('html').getAttribute('lang'),lang);
        await passt(url);
        let retour=q('#aktenZurueck');
        if(dialoge.has(id)){
          await p.waitForFunction(()=>document.querySelector('dialog[open]')?.contains(document.activeElement));
          assert.equal(await q('#titre').innerText(),dialoge.get(id)[+en]);
          assert.equal(await retour.evaluate(a=>a.href),zurueck);
          if(id==='wache'){
            await q('.wSprache').press('Enter');
            assert.equal(await retour.evaluate(a=>a.href),root+'militaer/'+(en?'':'?lang=en')+'#akten');
            await q('.wSprache').press('Enter');
          }
          if(width===320){
            await p.keyboard.press('Escape');
            await p.waitForFunction(()=>document.activeElement.id==='zivil'&&!location.hash);
            retour=q('#zivil');
          }
        }else if(id==='ende'){
          assert.equal(await q('#home').evaluate(a=>a.href),zurueck);
          assert(await q('#ende').isVisible());
          await q('#lang').press('Enter');
          assert.equal(await retour.evaluate(a=>a.href),root+'militaer/'+(en?'':'?lang=en')+'#akten');
          await q('#lang').press('Enter');
        }else{
          assert.match(id,/^N\d{3}$/);
          assert.equal((await q('#code').innerText()).replace(' / ',''),id);
          retour=q('#zivil');
        }
        assert.equal(await retour.evaluate(a=>a.href),zurueck);
        await folgen(retour);
        assert.equal(p.url(),zurueck);
        assert(await q('#akten').isVisible());
      }
      console.log('Akten',width,lang,links.length,'Direktaufrufe und Rückwege geprüft');
    }
  }
};
