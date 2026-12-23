const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {createServer}=require('node:http');
const {once}=require('node:events');
const {join}=require('node:path');
const prefix='/November/';
const server=createServer((req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/favicon.ico')return res.writeHead(204).end();
  if(!path.startsWith(prefix))return res.writeHead(404).end();
  const part=path.slice(prefix.length)+(path.endsWith('/')?'index.html':'');
  if(!/^[a-zA-Z0-9._/-]+$/.test(part)||part.includes('..'))return res.writeHead(400).end();
  try{
    const body=readFileSync(join(__dirname,'dist',part));
    res.writeHead(200,{'Content-Type':part.endsWith('.html')?'text/html; charset=utf-8':part.endsWith('.pdf')?'application/pdf':part.endsWith('.zip')?'application/zip':'text/plain; charset=utf-8'}).end(body);
  }catch{res.writeHead(404).end()}
});
(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});
 try{
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const root='http://127.0.0.1:'+server.address().port+prefix;
  const p=await b.newPage({reducedMotion:'reduce'}), errors=[];
  p.setDefaultTimeout(5000);
  p.on('pageerror',err=>errors.push(err.message));
  p.on('request',req=>{
    if(!req.url().startsWith(root)||req.method()!=='GET'||req.url().includes('/api/'))errors.push(req.url());
  });
  p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])});
  const q=selector=>p.locator(selector), enter=s=>q(s).first().press('Enter');
  // Bildkontrolle der fiktiven Szene im PR, ausschließlich lokale Testseite
  const proof=async (name,sel)=>{
    const jpg=await q(sel).screenshot({type:'jpeg',quality:86,animations:'disabled'});
    for(const part of jpg.toString('base64').match(/.{1,4096}/g))console.log('BRANDQA_'+name+' '+part);
  };
  await p.setViewportSize({width:1400,height:1000});
  await p.goto(root+'#brand');
  await p.evaluate(()=>document.fonts.ready);
  await proof('desktop','#brand');
  await enter('#weiterBrand');
  await proof('nachher','#brand');
  await p.setViewportSize({width:320,height:760});
  await p.goto(root+'?lang=en#brand');
  await enter('[data-akt="1"]');
  await proof('mobileEN','#brand');
  await p.setViewportSize({width:390,height:844});
  await p.goto(root+'#brand');
  await proof('handy','#brand');
  const fit=async name=>{
    await p.evaluate(()=>document.fonts.ready);
    const bad=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('dialog[open],#wege,.wegeListe')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>[e.id,e.scrollWidth,e.clientWidth]));
    assert.deepEqual(bad,[],name);
    assert.deepEqual(errors,[]);
  };
  const nav=async s=>Promise.all([p.waitForEvent('load'),enter(s)]);
  for(const width of [320,390,768,1280]){
   await p.setViewportSize({width,height:width<360?568:850});
   for(const lang of ['de','en']){
    console.log('Pages',width,lang);
    const suffix=lang==='en'?'?lang=en':'';
    const labor=root+'labor.html'+suffix;
    const labTitle=lang==='de'?'Ethiklabor':'Ethics lab';
    const home=async()=>{
      assert.equal(p.url().split('#')[0],labor);
      assert.equal(await q('html').getAttribute('lang'),lang);
      assert.equal(await p.title(),'November · '+labTitle);
      assert.equal(await q('.punkte i').count(),480);
      assert.equal(await q('.punkte .frei').count(),25);
      assert.equal(await q('#zivil').getAttribute('href'),'./'+suffix);
      assert.equal(await q('#lagebild').getAttribute('href'),'./'+suffix+'#lage');
      await fit('lab');
    };
    const backToLab=async()=>{
      assert.equal(await q('#home').getAttribute('href'),'../'+suffix);
      await nav('#labor');await home();
    };
    await p.goto(labor);await home();
    assert.equal(await q('meta[property="og:url"]').getAttribute('content'),'https://alexanderr1991.github.io/November/labor.html');
    assert.equal(await q('meta[property="og:image"]').getAttribute('content'),'https://alexanderr1991.github.io/November/teilen.png');
    assert.equal(await q('#projekt').getAttribute('href'),'https://github.com/AlexanderR1991/November');
    assert.equal(await q('#question').textContent(),labTitle+'.');
    assert.equal(await q('#rettung').getAttribute('href'),'./einsatz/'+suffix);
    assert.equal(await q('#weg-einsatz #sz-pkw').count(),1);
    assert.equal(await q('#positionspapier').getAttribute('href'),'./feuerwehr.html');
    assert.equal(await q('#kurzfassung').getAttribute('href'),'./November-Entscheidungsvorlage.pdf');
    const heutige=(await q('#heute').getAttribute('href')).split('#')[1];
    assert.match(heutige,/^N[0-9]{3}$/);
    await enter('#heute');
    await q('body:not(.intro)').waitFor();
    assert.equal((await q('#code').innerText()).replace(' / ',''),heutige);
    await enter('#home');
    await enter('#heute');
    await q('body:not(.intro)').waitFor();
    await enter('#home');
    await enter('#luecken');
    assert((await q('#inside .item em b').allTextContents()).includes(heutige));
    await p.keyboard.press('Escape');
    await enter('#zweiUfer');
    await enter('#ufer [data-ziel=ost]');
    await enter('#ufer [data-ziel=west]');
    await enter('#ufer [data-ziel=dialog]');
    await enter('#ufer [data-ziel=macht]');await fit('dialog');
    await enter('#lang');
    assert.equal(await q('#ufer').getAttribute('data-szene'),'macht');
    assert.equal(new URL(p.url()).search,lang==='de'?'?lang=en':'');
    await enter('#lang');
    await enter('#home');await home();
    if(width===390){
      const [download]=await Promise.all([p.waitForEvent('download'),enter('#quellcode')]);
      assert.equal(download.suggestedFilename(),'November-Quellcode.zip');
      assert.deepEqual(readFileSync(await download.path()),readFileSync('dist/November-Quellcode.zip'));
    }
    await enter('#mehr');await enter('#luecken');assert.equal(await q('#inside .item').count(),25);
    await enter('#inside .item');assert.match(await q('#code').innerText(),/007/);
    await enter('#home');await enter('#daten');await fit('privacy');await p.keyboard.press('Escape');
    await enter('#film');await enter('.filmNav .screening');await fit('cinema');
    assert.equal(await q('#filmSeek').getAttribute('max'),'58');
    await q('#filmSeek').press('End');assert.equal(await q('#filmSeek').inputValue(),'58');
    await enter('#filmBeginning');assert.equal(await q('#filmSeek').inputValue(),'0');
    const before=await q('#filmAudio').getAttribute('aria-pressed');await enter('#filmAudio');
    assert.notEqual(await q('#filmAudio').getAttribute('aria-pressed'),before);
    await enter('#filmPlay');await enter('#filmPlay');await enter('#filmBack');await p.keyboard.press('Escape');
    await nav('#weg-aufmerksamkeit');await fit('attention');
    assert.equal(await q('html').getAttribute('lang'),lang);
    for(const [selector,expected] of [['#next','conflict'],['#check','checked'],['#accept','accepted'],['#withdraw','revoked'],['#withdraw','checked'],['#object','objected'],['#reset','report']]){
      await enter(selector);
      assert.equal(await q('#memory').getAttribute('data-state'),expected);
      await fit(expected);
    }
    if(lang==='de'){
      await nav('#paper');await fit('paper');
      assert.equal(await q('table').count(),4);
      assert.equal(await q('article section').count(),5);
      if(width===1280){
        const print=await p.pdf({preferCSSPageSize:true});
        const pages=(print.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;
        console.log('Druckfassung des Positionspapiers',pages,'Seiten');
        assert.equal(pages,5);
      }
      assert.match(await q('body').innerText(),/13\.461\.791/);
      assert.equal(await q('article a[href^="https:"]').count()>2,true);
      await nav('nav a:first-child');
    }
    await backToLab();
    await nav('#weg-angebot');await fit('offer');
    assert.equal(await q('html').getAttribute('lang'),lang);
    if(lang==='en'){
     for(const name of ['November · Invite','November · Accept','Council · Invite','Council · Accept'])await p.getByRole('button',{name,exact:true}).press('Enter');
     assert.match(await q('#urteil').innerText(),/None/);
     await q('input[value=konto]').press('Space');
     assert.match(await q('#count').innerText(),/^3 of 3/);
     await fit('paths');
    }
    await backToLab();await nav('#weg-forschung');await fit('research');
    assert.equal(await q('html').getAttribute('lang'),lang);
    assert.equal(await q('details.probe').count(),17);
    for(const [s,n] of [['#lift-open',4],['#lift-closed',3]]){await enter(s);assert.equal(await q('#score').textContent(),n+' / 4')}
    await enter('#N435 summary');await fit('N435');
    assert.equal(await q('#back').getAttribute('href'),'../'+suffix);
    assert.equal(await q('#labor').getAttribute('href'),'../labor.html'+suffix);
    await nav('#N435 .more a:last-child');
    assert.equal(p.url(),labor+'#N435');
    assert.match(await q('#code').innerText(),/435/);await fit('question');
    await nav('#zivil');assert.equal(p.url(),root+suffix);
   }
  }
  await require('./medizin/browser.cjs')(p,root);
  await require('./lage/browser.cjs')(p,root);
  await require('./ausbau/browser.cjs')(p,root);
  await require('./einsatz/browser.cjs')(p,root);
  assert.deepEqual(errors,[]);
  console.log('Pages · DE/EN, 4 Breiten, Unterpfad, Rückwege, 25 Verweise, 17 Befunde, Film und Widerruf geprüft.');
 }finally{server.close();await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
