const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
module.exports=async function(p,root){
  const q=s=>p.locator(s);
  const enter=s=>q(s).first().press('Enter');
  const fit=async s=>{
    await p.evaluate(()=>document.fonts.ready);
    const bad=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('button,table,.dash,summary')].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2).map(n=>n.tagName));
    assert.deepEqual(bad,[],s);
  };
  const total=async()=>Number((await q('#total').innerText()).replace(/\D/g,''));
  for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:840});
    for(const lang of ['de','en']){
      const suffix=lang==='en'?'?lang=en':'';
      await p.goto(root+suffix);
      await Promise.all([p.waitForEvent('load'),enter('#plan')]);
      assert.equal(p.url(),root+'ausbau/'+suffix);
      assert.equal(await q('html').getAttribute('lang'),lang);
      assert.equal(await total(),805);
      assert.equal(await q('.device').count(),6);
      await fit('Ausbau '+width);
      for(const [key,value] of [['start',200],['netz',5700],['labor',550000],['stelle',14188025],['region',30763030],['bund',1164656268]]){
        await enter('[data-key='+key+']');
        assert.equal(await total(),value);
      }
      await q('#kiOn').press('Space');
      assert.equal(await total(),1099351252);
      await q('#wagen').fill('-1');
      assert(await q('#warning').isVisible());
      assert(await q('#save').isDisabled());
      await q('#wagen').fill('7201');
      assert.equal(await total(),1099351252+4375+8*1420);
      await enter('#reset');
      await enter('#entries summary');
      assert.equal(await q('#rows table').count(),2);
      await fit('Budget '+width);
      if(width===390){
        const [file]=await Promise.all([p.waitForEvent('download'),enter('#save')]);
        const csv=await fs.readFile(await file.path(),'utf8');
        assert(csv.includes('1164656268')&&csv.includes('65305016'));
        assert.equal(file.suggestedFilename(),'November-bund-'+lang+'.csv');
        await q('#dienst').press('Space');
        assert.equal(await total(),1420016268);
        await Promise.all([p.waitForEvent('load'),enter('#lang')]);
        assert.equal(await total(),1420016268);
        await Promise.all([p.waitForEvent('load'),enter('#lang')]);
      }
      for(let i=0;i<5;i++){
        await enter('#forward');
        const s=await q('#b').innerText();
        assert(s&&s!=='undefined');
        if(!i)assert.match(s,/offline/i);
        if(i===4)assert.match(s,/zurückgezogen|withdrawn/i);
      }
      await enter('#back');
      assert.match(await q('#b').innerText(),/Wasser|Water/);
      await p.evaluate(()=>document.querySelectorAll('details').forEach(n=>n.open=true));
      await fit('Geräte '+width);
      await p.goto(root+'vision/'+suffix+'#ausbau');
      assert.match(await q('#ausbau .budget:visible').innerText(),/351[.,]662[.,]500/);
      assert.equal(await q('#download').getAttribute('href'),lang==='de'?'../November-Visionspapier.pdf':'../November-Vision.pdf');
      await Promise.all([p.waitForEvent('load'),enter('#ausbau .note:visible a')]);
      assert.equal(await total(),1164656268);
    }
  }
  console.log('Ausbau · 7 Stufen, KI, Netzunterbrechung, CSV, Druckfassungen und Geräte · DE/EN');
};
