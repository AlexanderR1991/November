const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {});
 try{
  // Einmalige Abnahme des bereits veröffentlichten Stands. Nur dieser Prüfzweig.
  const site='https://alexanderr1991.github.io/November/';
  const hash=bytes=>require('node:crypto').createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  for(const [width,lang] of [[1280,'de'],[390,'en']]){
    const tab=await b.newPage({viewport:{width,height:850},reducedMotion:'reduce'});
    tab.setDefaultTimeout(15000);
    const errors=[];
    tab.on('pageerror',e=>errors.push(e.message));
    await tab.route('**/*',route=>{
      const r=route.request();
      return r.method()==='GET' && r.url().startsWith(site)?route.continue():route.abort();
    });
    const res=await tab.goto(site+'?lang='+lang+'#commander',{waitUntil:'load',timeout:45000});
    assert.equal(res.status(),200);
    const id=hash(await res.body());
    console.log('PAGES HTML',lang,width,id);
    assert.equal(id,'8842d35e2e084823a9a454447bb8e4c3a0a10c98');
    const ready=async code=>{
      await tab.waitForFunction(c=>{
        const m=document.getElementById('cmMap'),r=m.getBoundingClientRect();
        return document.documentElement.lang===c&&m.dataset.state&&document.getElementById('cmLoading').hidden&&r.top<innerHeight&&r.bottom>0;
      },code);
      assert.match(await tab.locator('#cmPublicTitle').innerText(),code==='de'?/Freiwillige/:/Voluntary/);
      console.log('PAGES VIEW',code,width,await tab.locator('#cmMap').getAttribute('aria-label'));
    };
    await ready(lang);
    await tab.locator('#cmSax').click();
    await tab.waitForFunction(()=>document.querySelector('#cmSax').getAttribute('aria-pressed')==='true');
    await tab.locator('#cmRise').press('Home');
    await tab.waitForFunction(()=>document.querySelector('#cmExtent').textContent==='≈ 0 km²');
    await tab.locator('#cmRise').press('End');
    await tab.waitForFunction(()=>document.querySelector('#cmExtent').textContent!=='≈ 0 km²');
    await tab.locator('#cmCheck').click();
    await tab.locator('#cmReveal').click();
    assert.match(await tab.locator('#cmOutcome').innerText(),/498/);
    await tab.locator('#cmModes button:last-child').click();
    await tab.locator('#cmSame').click();
    await tab.waitForFunction(()=>document.querySelector('#cmGain').textContent==='+ 0');
    await tab.locator('#cmOpp').click();
    await tab.waitForFunction(()=>document.querySelector('#cmGain').textContent!=='+ 0');
    console.log('PAGES CONTROLS',lang,width,await tab.locator('#cmGain').textContent());
    if(width===1280){
      await Promise.all([tab.waitForURL(site+'?lang=en#commander'),tab.locator('#lang').click()]);
      await ready('en');
      const archive=await tab.request.get(site+'November-Quellcode.zip',{maxRedirects:0});
      assert.equal(archive.status(),200);
      assert.equal(hash(await archive.body()),'524fa15e4e4bf16b905c0dccb714a1d9b0a07fde');
      console.log('PAGES ZIP PASS');
    }
    await tab.close();
    assert.deepEqual(errors,[]);
  }
  console.log('PAGES LIVE PASS');
  const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'}),errs=[];
  p.setDefaultTimeout(2800);
  p.on('pageerror',e=>{errs.push(e.message);console.error(e.message)});
  p.on('request',req=>{if(/https?:/.test(req.url()))errs.push('network')});
  p.on('console',e=>{if(e.type()==='error')errs.push(e.text())});
  const ev=f=>p.evaluate(f), go=async s=>p.locator(s).first().click(),close=async()=>{await p.keyboard.press('Escape');await p.waitForFunction(()=>!panel.open&&!inside.firstChild)};
  const get=async s=>p.locator(s).first().innerText();
  await p.goto('file://'+process.cwd()+'/November.html');await ev(()=>document.fonts.ready);
  assert(await ev(()=>still)); assert.equal(await p.locator('#portrait,#ansicht').count(),0);await go('#motion');await p.waitForTimeout(300);assert(await ev(()=>zeit>0));await go('#motion');
  await go('#game');assert.match(await get('.spiel h3'),/Schießen wir das Ziel ab/);
  assert.equal(await get('.spielPause'),'Bewegen');
  await p.locator('.spielWahl button').last().press('Enter');assert.match(await get('.spiel h3'),/Lehrerin/);
  await go('.spielFuss button');
  for(let i=0;i<6;i++)await go('.spielWahl button');
  assert.match(await get('.spiel h3'),/vollere Hof/);
  assert.equal(await p.locator('.spielBilanz').count(),3);
  assert.equal(await p.locator('.spiel input').count(),0);
  await close();
  await go('#inspect');assert.equal(await get('.experiment .tag'),'Nachfragen / 10 s');
  await go('.experiment button');assert.match(await get('.experiment .tag'),/Stopp.*5 s/);
  await p.locator('#lage').selectOption('1');await p.getByText('Alle neun Strategien vergleichen',{exact:true}).click();assert.equal(await p.locator('tbody tr').count(),9);await close();
  await go('#inspect');await go('#inside .solid');await p.locator('#kim-consent').selectOption('nein');assert.match(await get('.experiment .outcome:nth-child(2)'),/Stopp/);await close();
  await go('#about');assert.equal(await get('#titre'),'Die elfte Stimme');
  await go('.experiment button:nth-child(2)');assert.equal(await p.locator('.stimmen .found').count(),1);assert.match(await get('.experiment p'),/Platz 11/);
  await go('.jump button:nth-child(2)');assert.equal(await get('.metrics div:nth-of-type(2) strong'),'2 / 3');
  await go('.experiment button');assert.match(await get('.outcome'),/vollständiger/);
  await go('.experiment button:nth-child(2)');assert.match(await get('.outcome'),/Nachtpersonal/);
  await p.locator('.votes select').nth(3).selectOption('4');assert.match(await get('.outcome'),/vollständiger/);await close();
  await go('#ask');await go('#inside .row .link');assert((await p.locator('.item').count())>0);
  await p.locator('textarea').fill('<img src=x onerror=alert(1)> Tagebuch Mutter');
  await p.keyboard.press('Enter');assert.equal(await p.locator('#panel img').count(),0);
  await close();assert.equal(await p.locator('textarea').count(),0);
  await go('#start');assert.match(await get('#question'),/Gehör/);
  await go('#inspect');assert.match(await get('#inside output'),/2 \/ 3/);await go('.matrix button[aria-label="Person B, Termin 2"]');assert.match(await get('#inside output'),/gemeinsamer Plan/);await close();
  await go('#previous');assert.equal(await get('#nn'),'480');await go('#save');await p.reload();
  await go('#lang');await go('#saved');assert.equal(await p.locator('.item').count(),1);await go('.item');
  assert.equal(await get('#nn'),'480');assert.equal(await get('#save'),'Saved');await go('#save');await go('#lang');
  await p.keyboard.press('/');assert.equal(await p.locator('.item').count(),480);
  await p.locator('input[type=search]').fill('N023');await go('.item');await go('#inspect');
  await p.locator('textarea').first().fill('Test123');
  let done=p.waitForEvent('download');await p.getByText('Als Arbeitsblatt speichern').click();
  const d=await done; assert.equal(d.suggestedFilename(),'November-N023.txt');assert(fs.readFileSync(await d.path(),'utf8').includes('Test123'));await close();
  await go('#work');await p.getByText('Zu zweit lesen').click();await go('.solid');assert.match(await get('[role=status]'),/Perspektiven/);
  await p.locator('textarea').nth(0).fill('alpha');await p.locator('textarea').nth(1).fill('beta');await go('.solid');
  for(let i=0;i<2;i++){await p.locator('textarea').nth(i+2).fill('spiegel');await p.locator('.check input').nth(i).check()}
  assert.match(await get('#inside > div p.outcome:last-child'),/weiterhin/);await p.locator('textarea').nth(2).fill('verändert');assert(!(await p.locator('.check input').nth(0).isChecked()));await close();
  await go('#work');await go('.item:nth-child(2)');await p.locator('textarea').first().fill('Wie viel Zustimmung genügt für eine politische Entscheidung?');done=p.waitForEvent('download');await p.getByText('Entwurf als Text herunterladen').click();
  assert(fs.readFileSync(await (await done).path(),'utf8').includes('politische'));await close();
  await go('#work');await go('.item:nth-child(4)');
  await p.locator('select').nth(1).selectOption({index:1});await go('.item');assert.equal(await ev(()=>panel.open),false);
  await go('#work');await go('.item:nth-child(6)');await go('.demo button');assert.match(await get('.outcome'),/widersprechen/);await p.getByText('Mira widerruft',{exact:true}).click();
  await p.getByText('Aushang berichtigen',{exact:true}).click();assert.equal(await p.locator('ol li').count(),4);await close();
  for(const lang of ['de','en']){
   if(lang==='en')await go('#lang');
   await go('#film');
   for(let c=0;c<3;c++){
    await p.locator('.filmNav button').nth(c).click();
    assert.equal(await get('.screenControls span'),'000 ms');
    await p.locator('.chapters button').nth(3).click();
    assert.equal(await get('.screenControls span'),'600 ms');
    await p.locator('.screenControls select').selectOption('1');await go('.screenControls button');
    await p.waitForFunction(()=>document.querySelector('.screenControls span').textContent==='800 ms');
    await go('.cinema summary');assert((await get('.cinema details')).length>300);
   }
   await close();
   await go('#tests');assert.equal(await p.locator('.item').count(),12);
   for(let j=0;j<12;j++){
    await p.locator('.item').nth(j).click();
    assert((await get('h3')).length>2);
    if(j>=3){
     const n=await ev(()=>{const s=$('parameter');let k=0;
      for(let v=+s.min;v<=+s.max;v++){s.value=v;s.oninput();if(document.querySelectorAll('.metrics>div').length!==3||inside.innerText.includes('NaN'))throw Error(v);k++}return k});
     assert(n>0)
    }
    await go('.jump .link');
   }
   await close();await go('#home');
   for(const [width,height] of [[1440,900],[1024,768],[780,600],[640,400],[390,844],[320,568]]){
    await p.setViewportSize({width,height});
    const result=await ev(()=>{
     const too=[];
     function check(name){
      if(panel.open&&panel.scrollWidth>panel.clientWidth+1)too.push(name+' dialog '+(panel.scrollWidth-panel.clientWidth));
      if(document.body.scrollWidth>innerWidth+1)too.push(name+' page');
      if(!panel.open)for(const e of document.querySelectorAll('button:not([hidden])')){const rect=e.getBoundingClientRect();if(rect.width&&(rect.right>innerWidth+1||rect.left<0))too.push(name+':'+e.id)}
     }
     check('home');
     for(const fn of [wacheOeffnen,spielStart,elfteStimme,()=>kino(0),()=>kino(1),()=>kino(2),mandat,grenze,werkstatt,methode,eingabe,quellenProbe,()=>dialogZuZweit(0),()=>forschungsbuch(0),()=>atlas(fragen[0][1]),()=>vertiefen(43),()=>liste(),()=>proben(),...(typeof revision==='function'?[revision]:[])]){fn();check(fn.name||fn.toString())}
     for(let i=1;i<=12;i++){proben(i);check(i)}
     panel.close();return too
    });
    if(result.length)console.log(width,lang,result);assert.deepEqual(result,[]);
   }
   await p.setViewportSize({width:1366,height:768});
  }
  assert.deepEqual(errs,[]); console.log('Navigation, 2 languages, 12 experiments, all slider values, vote, learning, sources, search, archive, downloads, reset, no network, reflow PASS')
 }finally{await b.close()}
})()
