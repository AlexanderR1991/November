const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
(async()=>{
  const b=await chromium.launch(process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {});
  const errors=[];
  try{
    const p=await b.newPage({reducedMotion:'reduce'});
    p.setDefaultTimeout(4500);
    const q=s=>p.locator(s), enter=async s=>q(s).first().press('Enter');
    p.on('pageerror',err=>errors.push(err.message));
    p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())});
    const passt=async(stufe)=>assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],#ufer,.uferWahl,.copy,#question,.zeitLabor,.fm,.fmDeck,.fmChoice,.fmZug,.fmKey,.fmBars,.fmWeiter')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth])),[],stufe);
    for(const [width,height] of [[320,568],[390,844],[768,640],[1024,768],[1440,900]]){
      await p.setViewportSize({width,height});
      for(const lang of ['de','en']){
        await p.goto(pathToFileURL(__dirname+'/November.html').href);
        await p.evaluate(()=>document.fonts.ready);
        if(lang==='en')await enter('#lang');
        const id=width+' '+lang;
        await passt(id);
        assert.equal(await q('#portrait').count(),0);
        const ziel=x=>'#ufer [data-ziel="'+x+'"]';
        const lesen=async x=>{
          await enter(ziel(x));await passt(id+' '+x);
          assert.equal(await p.evaluate(()=>document.activeElement.id),'question');
        };
        assert.equal(await q('#question').textContent(),lang==='de'?'Ist das Frieden?':'Is this peace?');
        const west=lang==='de'?/Bruder/:/brother/;
        const ost=lang==='de'?/Tür/:/door/;
        for(const [erste,zweite] of [['west','ost'],['ost','west']]){
          await lesen(erste);
          assert.match(await q('#question').textContent(),erste==='west'?west:ost);
          await lesen(zweite);
          assert.match(await q('#question').textContent(),zweite==='west'?west:ost);
          await lesen('dialog');
          assert.deepEqual(await q('#ufer .beitrag b').allTextContents(),['Vera','November']);
          assert.equal(await q('#ufer .einwand').count(),3);
          const ausgaenge=new Set();
          for(const art of ['macht','zeit','offen']){
            await lesen(art);
            assert.equal(await q('#ufer .beitrag').count(),3);
            ausgaenge.add(await q('#ufer .mensch span').textContent());
            if(art==='macht'&&erste==='west'){
              const botschaft=await q('#question').textContent();
              await enter('#lang');
              assert.notEqual(await q('#question').textContent(),botschaft);
              assert.equal(await q('#ufer').getAttribute('data-szene'),'macht');
              await enter('#lang');
              assert.equal(await q('#question').textContent(),botschaft);
              await enter(ziel('wache'));
              assert.equal(await q('#inside .wache').count(),1);
              await p.keyboard.press('Escape');
              assert.equal(await q('#ufer').getAttribute('data-szene'),'macht');
            }
            if(art!=='offen')await lesen('zurueck');
          }
          assert.equal(ausgaenge.size,3);
          await lesen('neu');
          assert.equal(await q('#ufer .beitrag').count(),0);
          assert.equal(await q('#ufer .uferOrt').count(),2);
          assert.equal(await p.evaluate(()=>localStorage.length),0);
        }
        await q('#zeitspur').press('End');
        assert.equal(await q('#clock').innerText(),'800');
        await enter('#freeze');await passt(id+' start');
        assert.equal(await q('.fmTime').inputValue(),'800');
        await q('.fmTime').press('Home');
        await enter('.fmChoice button');
        assert.equal(await q('.fmZug').count(),4);
        await q('.fm textarea').fill('Test <img> '+id);
        await enter('.fmWeiter button');
        await q('.fmChoice button').nth(1).press('Space');
        assert.equal(await q('.fmRoute span').count(),2);
        assert.equal(await q('.fm textarea').inputValue(),'Test <img> '+id);
        await enter('.fmMath summary');await passt(id+' math');
        assert.equal(await q('.fmBars i').count(),6);
        for(let i=1;i<=2;i++){
          await enter('.fmHaupt');
          await q('.fmStops button').nth(i).press('Enter');
          if(i===2){
            await enter('.fmProbe summary');
            await q('.fmWerte').waitFor();
            assert.deepEqual(await q('.fmWerte b').allTextContents(),['5','1','0']);
            await enter('.fmBlick button');
            assert.equal(await q('.fmProbe li').count(),1);
            await enter('.fmProbe button.link');
            assert.deepEqual(await q('.fmWerte b').allTextContents(),['5','2','1']);
            await q('.fmTime').press('Home');
            assert.deepEqual(await q('.fmWerte b').allTextContents(),['5','?','?']);
            await q('.fmTime').press('End');
            await passt(id+' focus');
            await enter('.fmProbe summary');
          }
          await q('.fmChoice button').nth(i).press('Enter');
          await passt(id+' '+i);
        }
        await enter('.fmHaupt');await passt(id+' review');
        assert.equal(await q('.fm .item').count(),3);
        assert.equal(await q('.fm img').count(),0);
        const dl=p.waitForEvent('download');await enter('.fm .jump button');
        const txt=fs.readFileSync(await (await dl).path(),'utf8');
        assert(txt.includes('Test <img> '+id)&&txt.includes('N007')&&txt.includes('800 ms'));
        await p.keyboard.press('Escape');
        await enter('#dissens');await enter('dialog .item');
        assert.equal(await q('.fm textarea').count(),0);
        await p.keyboard.press('Escape');
        await enter('#grund');await enter('dialog summary');await passt(id+' charter');
        await p.keyboard.press('Escape');
      }
    }
    await require('./horizont/browser.cjs')(p);
    assert.deepEqual(errors,[]);
    console.log('Zwei Ufer und The Frozen Moment · 5 Breiten, Tastatur, beide Sprachen, Rückblick, Export, Widersprüche, Charta, kein Netz');
  }finally{await b.close()}
})()
