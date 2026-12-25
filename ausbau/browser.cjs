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
      await Promise.all([p.waitForEvent('load'),enter('#cluster-plan')]);
      assert.equal(new URL(p.url()).hash,'#kubernetes');
      assert.equal(await q('html').getAttribute('lang'),lang);
      assert.equal(await total(),1769811972);
      for(const [i,state,runs,drafts] of [[0,'pruefen',1,1],[1,'doppelt',2,1],[2,'widerruf',1,0],[3,'gesperrt',1,0]]){
        await q('.k-switch button').nth(i).press('Enter');
        assert.equal(await q('#k-lab').getAttribute('data-case'),state);
        assert.equal(await q('.k-switch [aria-pressed=true]').count(),1);
        assert.equal(await q('#k-runs').innerText(),String(runs));
        assert.equal(await q('#k-drafts').innerText(),String(drafts));
        assert.equal(await q('.k-readout dd').last().innerText(),'0');
        await fit('Kubernetes '+state+' '+width);
      }
      await Promise.all([p.waitForEvent('load'),enter('#k-split')]);
      assert.equal(await q('html').getAttribute('lang'),lang);
      assert(await q('#laender').isChecked());
      assert.equal(await total(),1862926884);
      assert.match(await q('#assumptions').innerText(),/896 GPUs/);
      assert.match(await q('#laender-delta').innerText(),/93[.,]114[.,]912/);
      if(width===390){
        const [file]=await Promise.all([p.waitForEvent('download'),enter('#save')]);
        const csv=await fs.readFile(await file.path(),'utf8');
        assert(csv.includes('1862926884')&&csv.includes('93114912')&&csv.includes('8 × 14 + 8 × 16'));
        await Promise.all([p.waitForEvent('load'),enter('#lang')]);
        assert.equal(await total(),1862926884);
        await Promise.all([p.waitForEvent('load'),enter('#lang')]);
      }
      await q('#laender').press('Space');
      assert.equal(await total(),1769811972);
      await q('#laender').press('Space');
      await q('#zentren').fill('15');
      assert(await q('#laender-delta').isHidden());
      assert(await q('#save').isDisabled());
      await enter('#reset');
      assert.equal(await total(),1769811972);
      assert(!(await q('#laender').isChecked()));
      await p.goto(root+suffix);
      await Promise.all([p.waitForEvent('load'),enter('#plan')]);
      assert.equal(p.url(),root+'ausbau/'+suffix);
      assert.equal(await q('html').getAttribute('lang'),lang);
      assert.equal(await total(),13461791);
      assert.equal(await q('.device').count(),6);
      assert.match(await q('#fire-mini').innerText(),/4[,.]00 USD/);
      assert.match(await q('#fire-standard').innerText(),/10[,.]94 USD/);
      assert.equal(await q('#fire-hit.miss').count(),1);
      await q('#seconds').press('Home');
      assert.match(await q('#fire-mini').innerText(),/15[,.]90 USD/);
      assert.equal(await q('#fire-hit.miss').count(),0);
      await q('#brand').press('Space');
      assert.equal(await total(),14176791);
      await q('#knoten').fill('3');
      assert.equal(await total(),14669451);
      if(width===390){
        const [file]=await Promise.all([p.waitForEvent('download'),enter('#save')]);
        const csv=await fs.readFile(await file.path(),'utf8');
        assert(csv.includes('14669451')&&csv.includes('4062980')&&csv.includes(lang==='de'?'Kamerakalibrierung':'camera calibration'));
        await Promise.all([p.waitForEvent('load'),enter('#lang')]);
        assert.equal(await total(),14669451);
        assert.equal(await q('#seconds').inputValue(),'1');
        await Promise.all([p.waitForEvent('load'),enter('#lang')]);
      }
      await enter('#reset');
      assert.equal(await total(),13461791);
      await q('#seconds').selectOption('5');
      await fit('Ausbau '+width);
      for(const [key,value] of [['region',35838773],['land',13461791],['bund',1769811972]]){
        await enter('[data-key='+key+']');
        assert.equal(await total(),value);
      }
      await q('#knoten').fill('3');
      assert.match(await q('#assumptions').innerText(),/1152 GPUs/);
      await q('#knoten').fill('2');
      assert.equal(await total(),1769811972);
      await q('#wagen').fill('-1');
      assert(await q('#warning').isVisible());
      assert(await q('#range').isHidden());
      assert(await q('#valid').isHidden());
      assert(await q('#print').isDisabled());
      assert(await q('#save').isDisabled());
      await q('#wagen').fill('22001');
      assert(await q('#range').isVisible());
      assert(await q('#save').isEnabled());
      assert.equal(await total(),1769811972+6813+8*1720);
      await enter('#reset');
      await enter('#entries summary');
      assert.equal(await q('#rows table').count(),2);
      await fit('Budget '+width);
      if(width===390){
        const [file]=await Promise.all([p.waitForEvent('download'),enter('#save')]);
        const csv=await fs.readFile(await file.path(),'utf8');
        assert(csv.includes('1769811972')&&csv.includes('234821440'));
        assert.equal(file.suggestedFilename(),'November-bund-'+lang+'.csv');
        await q('#dienst').press('Space');
        assert.equal(await total(),2025171972);
        await Promise.all([p.waitForEvent('load'),enter('#lang')]);
        assert.equal(await total(),2025171972);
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
      const budgets=q('#ausbau .budget:visible');
      assert.equal(await budgets.count(),2);
      assert.match(await q('#ausbau').innerText(),/1[.,]862[.,]926[.,]884/);
      assert.match(await budgets.first().innerText(),/13[.,]461[.,]791/);
      assert.match(await budgets.first().innerText(),/1[.,]769[.,]811[.,]972/);
      assert.match(await budgets.last().innerText(),/526[.,]762[.,]500/);
      assert.equal(await q('#download').getAttribute('href'),lang==='de'?'../November-Visionspapier.pdf':'../November-Vision.pdf');
      await Promise.all([p.waitForEvent('load'),enter('#ausbau .note:visible a')]);
      assert.equal(await total(),1769811972);
    }
  }
  console.log('Ausbau · 3 Stufen, Cluster, Netzunterbrechung, CSV, Druckfassungen und Geräte · DE/EN');
};
