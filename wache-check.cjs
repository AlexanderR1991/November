// Browserprüfung für beide Offline-Ausgaben. Übergib optional das Verzeichnis des Pakets.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {join,resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
  const b=await chromium.launch(process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {});
  const fehler=[];
  try {
    for(const solo of [true,false]){
      const datei=solo ? join(resolve(process.argv[2]||'wache'),'index.html') : join(__dirname,'November.html');
      const p=await b.newPage({reducedMotion:'reduce',viewport:{width:390,height:844}});
      p.on('request',req=>{if(/^https?:/.test(req.url()))fehler.push(req.url())});
      p.on('pageerror',e=>fehler.push(e.message));
      p.on('console',e=>{if(e.type()==='error')fehler.push(e.text())});
      p.setDefaultTimeout(3300);
      const q=sel=>p.locator(sel),taste=sel=>q(sel).press('Enter');
      const passt=async(stufe)=>{
        const gross=await p.evaluate(()=>[...document.querySelectorAll('body,.wache,dialog[open],.wSpur,.wSchalter,.wWahl')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>[el.className,el.scrollWidth-el.clientWidth]));
        assert.deepEqual(gross,[],stufe);
      };
      for(const [width,height] of [[320,568],[390,844],[760,530],[780,600],[1366,820]]){
        await p.setViewportSize({width,height});
        await p.goto(pathToFileURL(datei).href);
        if(!solo){
          await p.evaluate(()=>document.fonts.ready);
          assert.equal(await q('#portrait').evaluate(e=>e.naturalWidth>0),true);
          assert.equal(await q('#motion').isVisible(),false);
          await taste('#wache');
        }
        for(const sprache of ['de','en']){
          if(sprache==='en')await taste('.wSprache');
          assert.equal(await q('.wache').getAttribute('lang'),sprache);
          for(let fall=0;fall<4;fall++){
            const stufe=[solo,width,sprache,fall].join('/');
            await passt(stufe+'/fall');
            await q('.wWahl button').nth(fall%3).press('Enter');
            assert.equal(await q('.wSchalter button[aria-pressed=true]').innerText(),sprache==='de'?'Nein':'No');
            await q('.wSchalter button').nth(1).press('Space');
            assert.match(await q('.wFakt').innerText(),/Ungeklärt|Unknown/);
            await q('.wSchalter button').nth(fall%3).press('Enter');
            await passt(stufe+'/probe');
            await q('.wWahl button').nth((fall+1)%3).press('Enter');
            assert.equal(await q('.wTitel').evaluate(e=>e===document.activeElement),true);
            await passt(stufe+'/antwort');
            if(!fall){
              await q('.wKritik input').press('Space');
              await q('.wNotiz textarea').fill('<img src=x> Einwand');
              await taste('.wSprache'); await taste('.wSprache');
              assert.equal(await q('.wNotiz textarea').inputValue(),'<img src=x> Einwand');
            }
            await taste('.wWeiter');
          }
          await passt('buch');
          assert.deepEqual(await q('.wBilanz strong').allInnerTexts(),['4','4','1','3']);
          await q('.wEintrag summary').first().press('Enter');
          assert.equal(await q('.wache img').count(),0);
          const download=p.waitForEvent('download');await taste('.wLeiste .wWeiter');
          const file=await download;
          const bericht = fs.readFileSync(await file.path(),'utf8');
          assert.match(bericht,/<img src=x> Einwand/);
          assert.match(bericht,/Ich widerspreche Novembers Prüfregel|I challenge November’s rule/);
          if(!solo){
            await q('.wEintrag[open] .wText').last().press('Enter');
            await taste('#inside>.jump:first-child .link');
            assert.equal(await q('.wEintrag[open]').count(),1);
          }
          await taste('.wLeiste .wText');
          await taste('.w-reset .wText');
          assert.match(await q('.wBuch').innerText(),/0\/4/);
        }
        if(!solo){
          await p.keyboard.press('Escape');
          await p.waitForFunction(()=>!document.querySelector('dialog').open);
          await taste('#wache');assert.match(await q('.wBuch').innerText(),/0\/4/);
        }
      }
      await p.close();
    }
    assert.deepEqual(fehler,[]);
    console.log('Die Wache · separat und eingebettet · 5 Breiten · DE/EN · Tastatur · Fokus · Export · Rückkehr · Reset · kein HTTP · bestanden');
  } finally {await b.close()}
})();
