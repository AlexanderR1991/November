const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');

module.exports=async function pruefeLage(p,root){
  const q=s=>p.locator(s);
  const enter=s=>q(s).first().press('Enter');
  const marke=async()=>{
    assert.equal(await q('header .brand svg path').getAttribute('d'),'M2 30V2l26 28V2M6 30V2l26 28V2M10 30V2l25 27V2');
    assert.match(await q('link[rel=icon]').getAttribute('href'),/^data:image\/svg\+xml/);
  };
  const avatar=async lang=>{
    await marke();
    const taste=q('#bewegung');
    const status=()=>taste.getAttribute('aria-label');
    const starten=lang==='en'?'Play animation':'Avatar starten';
    const pausieren=lang==='en'?'Pause animation':'Avatar pausieren';
    // Bei reduzierter Bewegung steht das erste Bild, bis jemand es startet.
    assert.equal(await status(),starten);
    assert(await q('#avatar').evaluate(canvas=>{
      const c=canvas.getContext('2d');
      const pixel=c.getImageData(0,0,canvas.width,canvas.height).data;
      if(canvas.width<=200)return false;
      if(document.body.classList.contains('mil'))return pixel.some((v,i)=>i%4===0&&v>160);
      // Ein leeres helles Bild würde die alte Prüfung ebenfalls erfüllen.
      let linien=0,akzente=0;
      for(let i=0;i<pixel.length;i+=4){
        if(pixel[i+3]<80)continue;
        if(pixel[i]<90)linien++;
        if(pixel[i]>170&&pixel[i+1]<130)akzente++;
      }
      return linien>canvas.width && akzente>10;
    }));
    await enter('#bewegung');assert.equal(await status(),pausieren);
    await enter('#bewegung');assert.equal(await status(),starten);
  };
  const fit=async label=>{
    await p.evaluate(()=>document.fonts.ready);
    const bad=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('button:not(.unit),h1,h2,.paper,.side,nav,summary')].filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+2).map(n=>[n.id||n.tagName,n.scrollWidth,n.clientWidth]));
    assert.deepEqual(bad,[],label);
  };
  for (const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:width===320?568:850});
    for(const lang of ['de','en']){
      const suffix=lang==='en'?'?lang=en':'';
      const name='Lage '+width+' '+lang;
      await p.goto(root+suffix);
      await fit(name);
      assert.equal(await q('body').evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(235, 236, 235)');
      const gruss=lang==='de'?'Hi, ich bin November.':'Hi, I am November.';
      assert.equal(await q('h1').textContent(),gruss);
      await p.evaluate(l=>document.documentElement.lang=l,lang==='de'?'de-DE':'en-US');
      assert.equal((await q('h1').innerText()).replace(/\s+/g,' '),gruss);
      await p.evaluate(l=>document.documentElement.lang=l,lang);
      assert.equal(await q('.wort').isVisible(),lang==='de');
      assert.equal(await q('.wort [aria-hidden=true]').textContent(),'r');
      assert(await q('header .pilot-link').isVisible());
      assert.equal(await q('header .pilot-link').getAttribute('href'),'./ausbau/'+suffix);
      assert.equal(await q('#vision h2').innerText(),lang==='de'?'Wer fehlt im Lagebild?':'Who’s missing from the picture?');
      await avatar(lang);
      assert.equal(await q('html').getAttribute('lang'),lang);
      assert.equal(await q('#cases button').count(),4);
      assert.equal(await q('nav a:last-child').getAttribute('href'),'./militaer/'+suffix);
      assert.equal(await q('#vision').getAttribute('href'),'./vision/'+suffix);
      const docs = q('#halt-finden a[download]');
      const pdfs = ["November-Soforthilfe-Eilenburg.pdf", "November-Halt-finden-Eilenburg.pdf", "November-Soforthilfe-Deutschland.pdf"];
      assert.deepEqual(await docs.evaluateAll(a=>a.map(x=>x.getAttribute('href'))),pdfs.map(f=>'./'+f));
      assert.equal(await q('#halt-finden .read').getAttribute('href'),'soforthilfe/');
      assert.equal(await q('#halt-finden .buch img').evaluate(img=>img.naturalWidth>300),true);
      if(width===390){
        for(const [i,file] of pdfs.entries()){
          const [download]=await Promise.all([p.waitForEvent('download'),docs.nth(i).press('Enter')]);
          assert.equal(download.suggestedFilename(),file);
          assert.deepEqual(readFileSync(await download.path()),readFileSync(require('node:path').join(__dirname,'..',file)));
        }
      }
      if(lang==='de'){
        await Promise.all([p.waitForURL(root+'soforthilfe/'),enter('#halt-finden .read')]);
        await fit('Soforthilfe '+width);
        assert.equal(await q('nav a').count(),7);
        await enter('nav a[href="#blatt-4"]');
        assert.equal(new URL(p.url()).hash,'#blatt-4');
        assert.match(await q('#blatt-4').innerText(),/03423.685594/);
        await Promise.all([p.waitForURL(root+'#halt-finden'),enter('header a')]);
      }
      await enter('#stimme a[href="#lernen"]');
      assert.equal(new URL(p.url()).hash,'#lernen');
      assert.equal(await q('#lernfrage').innerText(),lang==='de'?'Was ich lernen möchte':'What I want to learn');
      assert.match(await q('#lernen').innerText(),/Hainichen/);
      assert.equal(await q('#lernen a[href^="https:"]').count(),2);
      assert.equal(await q('.lernziele h3').count(),4);
      await enter('#zur-flut');
      assert.equal(new URL(p.url()).hash,'#lage');
      assert.equal(await q('#caseID').textContent(),'NV–249');
      assert(await q('#cases button:focus').count());
      await q('#cases button').first().press('Enter');
      await enter('.intro .primary');
      assert.equal(new URL(p.url()).hash,'#brand');
      const outline=q('#bKontur');
      const frame=async (i,sec,scene)=>{
        assert.equal(await q('#zeitbild').textContent(),'00:'+sec);
        assert.equal(await q('#brand [aria-pressed=true][data-akt]').getAttribute('data-akt'),String(i));
        assert.deepEqual(await q('#brand [data-szene]').evaluateAll(els=>els.filter(e=>getComputedStyle(e).display!=='none').map(e=>e.dataset.szene)),[scene]);
        assert.equal(await outline.isVisible(),i===2);
        await fit(name+' Brand '+i);
      };
      assert.equal(await q('#brandTitel').innerText(),lang==='de'?'Wir erweitern die Sinne des Menschen.':'We extend the human senses.');
      await frame(2,'08','flur');
      assert.equal(await q('#zweiBrand').innerText(),lang==='de'?'Empfangen':'Received');
      assert.match(await q('#brandwort').innerText(),lang==='de'?/acht Sekunden/:/eight seconds/);
      await enter('#gegenprobeBrand');
      assert(await outline.isHidden());
      assert.match(await q('#sichtText').innerText(),/214/);
      await enter('#gegenprobeBrand');
      assert(await outline.isVisible());
      assert.match(await q('#sichtText').innerText(),lang==='de'?/Symbol/:/symbol/);
      await enter('#weiterBrand');
      await frame(3,'12','flur');
      assert(await q('#gegenprobeBrand').isHidden());
      assert.match(await q('#sichtText').innerText(),/offline/);
      assert.match(await q('#zweiBrand').innerText(),/Offline/);
      assert.equal(await q('#einsBrand').innerText(),lang==='de'?'Empfangen':'Received');
      await enter('#weiterBrand');
      await frame(0,'00','hof');
      await q('[data-akt="0"]').press('ArrowRight');
      await frame(1,'03','dach');
      await enter('[data-akt="2"]');
      await frame(2,'08','flur');
      await enter('#brandTechnik summary');
      assert.equal(await q('#brandTechnik h3:visible').count(),3);
      await fit(name+' Technik');
      await enter('#brandTechnik summary');
      await enter('#ablaufBrand');
      await p.keyboard.press('Escape');
      assert.equal(await q('#brand').getAttribute('data-bild'),'0');
      assert.notEqual(await q('#ablaufBrand').getAttribute('aria-label'),'Pause');
      if(width===390 && lang==='de'){
        await enter('#ablaufBrand');
        await p.waitForFunction(()=>document.querySelector('#brand').dataset.bild==='2',null,{timeout:15000});
        await frame(2,'08','flur');
        assert.equal(await q('#ablaufBrand').getAttribute('aria-label'),'Bis zum Visier abspielen');
      }
      await enter('.intro a[href="#stimme"]');
      assert.equal(new URL(p.url()).hash,'#stimme');
      const stories=q('.stimmen details');
      assert.equal(await stories.count(),6);
      for(let i=0;i<6;i++){
        const story=stories.nth(i);
        if(!await story.evaluate(d=>d.open))await story.locator('summary').press('Enter');
        assert.equal(await q('.stimmen details[open]').count(),1);
        assert.match(await story.locator('blockquote').innerText(),lang==='de'?/^„/:/^“/);
        await fit(name+' Stimme '+i);
      }
      await enter('#stimme a[href="#lage"]');
      assert.equal(new URL(p.url()).hash,'#lage');
      await enter('#expand');assert(await q('#app.expanded').count());
      await p.keyboard.press('Escape');
      assert.equal(await q('#app.expanded').count(),0);
      await enter('#play');await enter('#play');
      await enter('#zoomIn');await enter('#zoomOut');await enter('#resetView');
      for(let i=0;i<4;i++){
        await q('#cases button').nth(i).press('Enter');
        assert.equal(await q('#caseID').textContent(),'NV–'+(247+i));
        assert.equal(await q('#delivery button').count(),0);
        await enter('#next');await enter('#next');
        await q('#tips').press('Space');
        assert(await q('#detail').isHidden());
        await q('#tips').press('Space');
        await q('#role').selectOption('2');
        await enter('#delivery button');
        await enter('#delivery button');
        await enter('#next');
        assert.equal(await q('#state').getAttribute('data-stand'),'offen');
        assert(await q('#compare').isVisible());
        await fit(name+' vor Ort');
        await q('#units button').nth(1).press('Enter');
        assert.equal(await q('#role').inputValue(),'1');
        await enter('#delivery button');
        await q('#delivery button').nth(1).press('Enter');
        await enter('#next');
        assert.equal(await q('#state').getAttribute('data-stand'),'korrigiert');
        assert.equal(await q('#delivery button').count(),1);
        await fit(name+' Korrektur');
        await enter('#delivery button');
        await q('#delivery button').last().press('Enter');
        await enter('#next');
        assert(await q('#review').isVisible());
        assert.equal(await q('#after .outlook').getAttribute('href'),'./vision/'+suffix+'#robotik');
        assert.equal(await q('#log li').count(),17);
        if(width===390&&i===0){
          const [dl]=await Promise.all([p.waitForEvent('download'),enter('#save')]);
          const text=readFileSync(await dl.path(),'utf8');
          assert(text.includes('NV–247'));
          assert(text.includes(lang==='de'?'frühere Fassung':'earlier version'));
          assert(!text.includes('NV–248'));
        }
        await enter('#history summary');await fit(name+' Nachbesprechung');
      }
      await q('#cases button').first().press('Enter');
      assert.equal(await q('#log li').count(),17);
      await enter('#play');
      assert.equal(await q('#log li').count(),1);
      await enter('#burst');
      assert.equal(await q('#result li').count(),4);
      assert.match(await q('#result h3').textContent(),/24.*976/);
      await fit(name+' Stapel');
      await Promise.all([p.waitForEvent('load'),enter('#vision')]);
      assert.equal(await q('article section').count(),12);
      assert.equal(await q('nav a[href="#robotik"]').count(),1);
      assert.equal(await q('html').getAttribute('lang'),lang);
      await fit(name+' Paper');
      await marke();
      if(width===1280){
        const pdf=await p.pdf({preferCSSPageSize:true});
        assert.equal((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,12);
      }
      await Promise.all([p.waitForEvent('load'),enter('article a[href$="#lage"]:visible')]);
      assert.equal(p.url(),root+suffix+'#lage');
      await Promise.all([p.waitForEvent('load'),enter('#robotik')]);
      assert.equal(p.url(),root+'vision/'+suffix+'#robotik');
      assert(await q('#robotik h2:visible').isVisible());
      assert.match(await q('#robotik .note:visible').innerText(),lang==='de'?/keine echten Einsatzdaten/:/no real incident data/);
      await fit(name+' Robotik');
      await Promise.all([p.waitForEvent('load'),enter('header .home')]);
      await Promise.all([p.waitForEvent('load'),enter('nav a:last-child')]);
      assert.equal(p.url(),root+'militaer/'+suffix);
      await fit(name+' Militär');
      await avatar(lang);
      await Promise.all([p.waitForEvent('load'),enter('nav a:first-child')]);
      assert.equal(p.url(),root+suffix);
      console.log(name,'· 4 Fälle, Fassung, Rolle, Übersicht und Rückwege geprüft');
    }
  }
  // Auch ohne Skript bleiben die Szene und die Erklärung zugänglich.
  const staticPage=await p.context().browser().newPage({javaScriptEnabled:false,viewport:{width:320,height:640}});
  try{
    await staticPage.goto(root+'#brand');
    assert(await staticPage.locator('#bKontur').isVisible());
    assert(await staticPage.locator('#brand button:visible').count()===0);
    await staticPage.locator('#brandTechnik summary').press('Enter');
    assert.equal(await staticPage.locator('#brandTechnik h3:visible').count(),3);
  }finally{await staticPage.close()}
  // Ausschließlich Teststimmen. Keine echte Audioausgabe im Prüflauf.
  const audio=await p.context().browser().newPage({reducedMotion:'reduce'});
  audio.setDefaultTimeout(5000);
  try{
    await audio.addInitScript(()=>{
      let voices=[{lang:'de-DE',localService:false},{lang:'en-US',localService:false}];
      const synth=new EventTarget();
      window.calls=[];
      synth.getVoices=()=>voices;
      synth.speak=m=>window.calls.push([m.voice.localService,m.lang,m.text]);
      synth.cancel=()=>window.calls.push('stop');
      window.localVoice=lang=>{
        voices.push({lang,localService:true});
        synth.dispatchEvent(new Event('voiceschanged'));
      };
      Object.defineProperty(window,'speechSynthesis',{value:synth});
      Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}});
    });
    for(const lang of ['de-DE','en-US']){
      await audio.goto(root+'?lang='+lang.slice(0,2)+'#stimme');
      const b=audio.locator('.stimmen button').first();
      const visor=audio.locator('#brandTon');
      assert(await visor.isHidden());
      assert(await b.isHidden());
      await audio.evaluate(l=>window.localVoice(l),lang);
      assert(await b.isVisible());
      const quote=await audio.locator('.stimmen blockquote').first().textContent();
      assert.deepEqual(await audio.evaluate(()=>window.calls),[]);
      await b.press('Enter');
      await audio.keyboard.press('Escape');
      assert.deepEqual(await audio.evaluate(()=>window.calls),[[true,lang,quote],'stop']);
      await b.press('Enter');
      await audio.locator('.stimmen summary').nth(1).press('Enter');
      await audio.waitForFunction(()=>window.calls.length===4,null,{timeout:3000});
      assert.deepEqual(await audio.evaluate(()=>window.calls.slice(2)),[[true,lang,quote],'stop']);
      await visor.scrollIntoViewIfNeeded();
      const lastSeen=await audio.locator('#brandwort').textContent();
      await visor.press('Enter');
      await audio.locator('#weiterBrand').press('Enter');
      assert.deepEqual(await audio.evaluate(()=>window.calls.slice(4)),[[true,lang,lastSeen],'stop']);
    }
  }finally{await audio.close()}
  await p.goto(root+'?lang=en#N435').catch(e=>{if(!e.message.includes('ERR_ABORTED'))throw e});
  await p.waitForURL(root+'labor.html?lang=en#N435');
  assert.match(await q('#code').innerText(),/435/);
};
