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
    const vera=p.getByRole('link',{name:'a Vera Project',exact:true});
    assert(await vera.isVisible());
    assert.equal(await vera.getAttribute('href'),'https://alexanderr1991.github.io/Vera/'+lang+'/');
    assert.equal(await vera.getAttribute('hreflang'),lang);
    await q('header .brand').focus();
    await p.keyboard.press('Tab');
    assert(await vera.evaluate(a=>a.matches(':focus-visible') && a.offsetHeight>=44));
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
      if(width===390||width===1280){
        // Wie beim Sprachwechsel direkt einsteigen, ohne Klick oder scrollIntoView.
        await p.goto(root+'?lang='+lang+'#commander');
        await p.waitForFunction(()=>{
          const m=document.querySelector('#cmMap'),r=m.getBoundingClientRect();
          return m.dataset.state && document.querySelector('#cmLoading').hidden &&
            r.top<innerHeight && r.bottom>0;
        },null,{timeout:10000});
        assert.match(await q('#cmMap').getAttribute('aria-label'),lang==='de'?/Geländemodell/:/Terrain model/);
      }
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
      assert(await q('nav a[href="#pilot"]').isVisible());
      assert.equal(await q('header .pilot-link').getAttribute('href'),'./ausbau/'+suffix);
      assert.equal(await q('#vision h2').innerText(),lang==='de'?'Wer fehlt im Lagebild?':'Who’s missing from the picture?');
      assert(await q('#brand .helm img').evaluate(async img=>{
        await img.decode();
        return img.naturalWidth>=1200 && img.getBoundingClientRect().width>260;
      }));
      assert(await q('.intro #avatar').isVisible());
      assert.equal(await q('#start .helm, #stimmgruss, #stimmprobe, section#stimme').count(),0);
      assert.equal(await q('#start + #halt-finden + #brand + .paperBand + #lernen + .demo #stimme').count(),1);
      assert((await q('#halt-finden').boundingBox()).height <= (width>980?96:146));
      assert.equal(await q('#stimme').evaluate(d=>d.open),false);
      await avatar(lang);
      const einsatzText=lang==='de'?'Der Einsatz aus vielen Blickwinkeln':'One incident, many perspectives';
      assert.equal((await q('.intro .primary').innerText()).trim(),einsatzText);
      assert.equal((await q('.intro a[href="#commander"]').innerText()).trim(),lang==='de'?'Interaktive Hochwasserkarte':'Interactive flood map');
      const perspektive=q('.dreiklang button');
      assert.deepEqual(await perspektive.allTextContents().then(labels=>labels.map(a=>a.trim())),['We are Math','We are Human','We are Rescue']);
      await perspektive.first().press('ArrowRight');
      assert.equal(await q('#start').getAttribute('data-motiv'),'human');
      assert.equal(new URL(p.url()).hash,'#human');
      assert.equal(await q('#lang').getAttribute('href'),(lang==='de'?'?lang=en':'?lang=de')+'#human');
      assert.equal(await q('.intro .primary').getAttribute('href'),'./medizin/'+suffix);
      await perspektive.nth(1).press('End');
      assert.equal(await q('#start').getAttribute('data-motiv'),'rescue');
      assert.equal(new URL(p.url()).hash,'#rescue');
      await enter('.intro .primary');
      assert.equal(new URL(p.url()).hash,'#bergbeispiel');
      assert(await q('#stimme[open] #bergbeispiel[open]').isVisible());
      await enter('#stimme > summary');
      assert.equal(await q('#stimme').evaluate(d=>d.open),false);
      await perspektive.last().press('Home');
      assert.equal(await q('#start').getAttribute('data-motiv'),'math');
      assert.equal(await q('.intro .primary').getAttribute('href'),'#brand');
      assert.equal((await q('.intro .primary').innerText()).trim(),einsatzText);
      assert.match(await q('#halt-finden').innerText(),/Doomsday/);
      assert.match(await q('#halt-finden').innerText(),/Mulde/);
      assert.equal(await q('html').getAttribute('lang'),lang);
      assert.equal(await q('#cases button').count(),4);
      assert.equal(await q('nav a:last-child').getAttribute('href'),'./militaer/'+suffix);
      assert.equal(await q('#vision').getAttribute('href'),'./vision/'+suffix);
      const docs = q('#halt-finden a[download]');
      const pdfs = ["November-Soforthilfe-Eilenburg.pdf", "November-Doomsday-Leitfaden-Eilenburg.pdf", "November-Soforthilfe-Deutschland.pdf"];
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
        assert.equal(await q('h1').textContent(),'Doomsday Leitfaden.');
        await enter('.mulde a[href="#blatt-7"]');
        assert.equal(new URL(p.url()).hash,'#blatt-7');
        assert.equal(await q('nav a').count(),7);
        await enter('nav a[href="#blatt-4"]');
        assert.equal(new URL(p.url()).hash,'#blatt-4');
        assert.match(await q('#blatt-4').innerText(),/03423.685594/);
        assert.deepEqual(await q('#blatt-4 a[href^="tel:"]').evaluateAll(list=>list.map(a=>a.getAttribute('href'))),['tel:+4935179994100','tel:+4935179994400']);
        await Promise.all([p.waitForURL(root+'#halt-finden'),enter('header a')]);
      }
      // Commander Map · alle Schalter mit der Tastatur, in beiden Sprachen.
      assert.match(await q('#cmPublicTitle').innerText(),lang==='de'?/Freiwillige/:/Voluntary/);
      await enter('.intro a[href="#commander"]');
      assert.equal(new URL(p.url()).hash,'#commander');
      await q('#cmMap').scrollIntoViewIfNeeded();
      await p.waitForFunction(()=>document.querySelector('#cmMap').width>100&&document.querySelector('#cmLoading').hidden);
      const zustand=()=>q('#cmMap').getAttribute('data-state');
      await q('#cmMap').press('Shift+ArrowRight');
      assert(await q('#cmCursor').isVisible());
      assert.match(await q('#cmProbe').textContent(),/° N .*° E .* m$/);
      const vorherKarte=await zustand();
      await q('#cmMap').press('ArrowRight');
      await p.waitForFunction(s=>document.querySelector('#cmMap').dataset.state!==s,vorherKarte);
      assert(await q('#cmCursor').isHidden());
      await enter('#cmSax');
      await p.waitForFunction(()=>document.querySelector('#cmSax').getAttribute('aria-pressed')==='true');
      await enter('#cmVal');
      await q('#cmRise').press('Home');
      await p.waitForFunction(()=>document.querySelector('#cmExtent').textContent==='≈ 0 km²');
      await q('#cmRise').press('End');
      await q('#cmTime').press('ArrowRight');
      await enter('#cmCheck');
      assert.match(await q('#cmPrediction').textContent(),/470[,.]25/);
      assert.doesNotMatch(await q('#cmOutcome').textContent(),/498/);
      await enter('#cmReveal');
      assert.match(await q('#cmOutcome').textContent(),/498/);
      await q('#cmDate').press('ArrowRight');
      assert.doesNotMatch(await q('#cmOutcome').textContent(),/595/);
      await enter('#cmReveal');
      assert.match(await q('#cmOutcome').textContent(),/108[,.]5/);
      await fit(name+' Folgetag');
      await enter('#cmModes button:last-child');
      await enter('#cmSame');
      await p.waitForFunction(()=>document.querySelector('#cmGain').textContent==='+ 0');
      await enter('#cmOpp');
      await p.waitForFunction(()=>document.querySelector('#cmGain').textContent!=='+ 0');
      assert.equal(await q('#cmSpan').inputValue(),'14');
      await q('#cmYaw').fill('90');
      await enter('#cmFlyB');
      await p.waitForFunction(()=>document.querySelector('#cmStamp').textContent.startsWith('CAM B'));
      assert.equal(Number((await zustand()).split('/')[4]),270);
      await enter('#cmBoth');
      await p.waitForFunction(()=>!document.querySelector('#cmStamp').textContent.startsWith('CAM'));
      await fit(name+' Kamera');
      await enter('#cmFull');assert(await q('#cmDesk.cmMax').count());
      await p.keyboard.press('Escape');
      assert.equal(await q('#cmDesk.cmMax').count(),0);
      await enter('#cmModes button:first-child');
      await fit(name+' Mulde');
      await enter('.intro a[href="#lernen"]');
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
      // Ein sichtbarer SVG-Rahmen allein beweist noch kein ladbares Einsatzbild.
      const fotos=await q('#brand .sicht svg image').evaluateAll(nodes=>Promise.all(nodes.map(async node=>{
        const src=node.getAttribute('href');
        if(!src.startsWith('data:image/jpeg;base64,'))throw Error('Einsatzbild fehlt');
        const img=new Image();
        img.src=src;
        await img.decode();
        return [img.naturalWidth,img.naturalHeight];
      })));
      assert.equal(fotos.length,3);
      const [[wa,ha],[wm,hm],[wi,hi]]=fotos;
      assert(wa>=1000 && Math.abs(wa/(ha/2)-5/3)<0.01);
      assert(wm>=1000 && Math.abs(wm/hm-5/3)<0.01);
      assert(wi>=1000 && Math.abs(wi/hi-5/3)<0.01);
      // Regressionsprobe für diesen Bildschnitt. Vergleicht helle, warme
      // Bildpunkte in drei Fenstern, ohne Markierungen oder Vordergrundhelm.
      const reihen=await q('#bAussen').evaluate(async node=>{
        const img=new Image();
        img.src=node.getAttribute('href');
        await img.decode();
        const canvas=document.createElement('canvas');
        canvas.width=250;canvas.height=300;
        const c=canvas.getContext('2d',{willReadFrequently:true});
        c.drawImage(img,0,0,250,300);
        return [0,150].map(y=>[38,105,173].map(x=>{
          const pixel=c.getImageData(x,y+53,47,56).data;
          let n=0;
          for(let i=0;i<pixel.length;i+=4){
            if(pixel[i]>220&&pixel[i+1]>80&&pixel[i]-pixel[i+2]>90)n++;
          }
          return n;
        }));
      });
      reihen.push(await q('#bMast').evaluate(async node=>{
        const img=new Image();
        img.src=node.getAttribute('href');
        await img.decode();
        const canvas=document.createElement('canvas');
        canvas.width=250;canvas.height=150;
        const c=canvas.getContext('2d',{willReadFrequently:true});
        c.drawImage(img,0,0,250,150);
        return [39,91,165].map(x=>{
          const pixel=c.getImageData(x,73,30,44).data;
          let n=0;
          for(let i=0;i<pixel.length;i+=4){
            if(pixel[i]>220&&pixel[i+1]>80&&pixel[i]-pixel[i+2]>90)n++;
          }
          return n;
        });
      }));
      for(const [links,mitte,rechts] of reihen){
        assert.ok(rechts>80&&links<10&&mitte<10,JSON.stringify(reihen));
      }
      const wand=q('#brand [data-szene="flur"] image');
      const flur=await wand.getAttribute('href');
      assert(await wand.isVisible());
      const frame=async (i,sec,scene)=>{
        assert.equal(await q('#zeitbild').textContent(),'00:'+sec);
        assert.equal(await q('#brand [aria-pressed=true][data-akt]').getAttribute('data-akt'),String(i));
        assert.deepEqual(await q('#brand [data-szene]').evaluateAll(els=>els.filter(e=>getComputedStyle(e).display!=='none').map(e=>e.dataset.szene)),[scene]);
        assert.equal(await outline.isVisible(),i===2);
        assert.equal(await q('#raumKontur').isVisible(),i===2);
        await fit(name+' Brand '+i);
      };
      assert.equal(await q('#brandTitel').innerText(),lang==='de'?'Wir erweitern die Sinne des Menschen.':'We extend the human senses.');
      await frame(2,'08','flur');
      assert(await q('#raumStart').isVisible());
      assert(await q('#messbild').isHidden());
      assert(await q('#bKontur').evaluate(m=>{
        const hud=m.getBoundingClientRect(),bild=m.closest('.sicht').getBoundingClientRect();
        return hud.top>bild.top+bild.height*.80 && hud.right<=bild.right;
      }));
      const hinweis=lang==='de'?'Fenster B? · Sichtung vor 8 s':'Window B? · Seen 8 s ago';
      assert.equal((await outline.innerText()).trim(),hinweis);
      assert.equal((await q('#beleg').textContent()).trim(),hinweis);
      assert.match(await q('#sichtText').innerText(),lang==='de'?/Hofbild.*Wand.*Plan.*Fenster B.*offen/:/courtyard image.*wall.*plan.*window B.*unknown/);
      assert(await q('.sicht .messwert').isHidden());
      assert.equal(await q('#kurzmeldung').innerText(),lang==='de'?'Eine Hand am Fenster':'A hand at the window');
      assert(await q('#brandwort').isHidden());
      await enter('#wortlaut summary');
      assert(await q('#brandwort').isVisible());
      await enter('#wortlaut summary');
      const linien=q('#raumKontur'),psa=q('#psaSchalter');
      const pruefeSchalter=async (an,gesperrt)=>{
        assert.equal(await psa.isDisabled(),gesperrt);
        assert.equal(await psa.getAttribute('aria-checked'),String(an));
        assert.equal(await q('#psaStand').textContent(),lang==='de'?(an?'An':'Aus'):(an?'On':'Off'));
        assert.equal(await linien.isVisible(),an);
        assert.equal(await outline.isVisible(),an);
      };
      await pruefeSchalter(true,false);
      assert(await linien.evaluate(f=>{
        const rgba=f.getContext('2d').getImageData(0,0,f.width,f.height).data;
        // Gold liegt nur am projizierten Fensterrahmen. Die Mitte und der Boden
        // bleiben frei von einer vermeintlich georteten Person und Zielringen.
        let n=0,gold=0;
        for(let i=3;i<rgba.length;i+=4)if(rgba[i]>8){
          const x=(i>>2)%f.width/f.width,y=Math.floor((i>>2)/f.width)/f.height;
          if(x<.35||x>.677)return false;
          if(rgba[i]>90&&rgba[i-3]>rgba[i-1]+35){
            if(x<.53||y>.74||(x>.58&&y>.36&&y<.64))return false;
            gold++;
          }
          n++;
        }
        return gold>300&&n>2500&&n<f.width*f.height*.05;
      }));
      await psa.press('Space');
      await pruefeSchalter(false,false);
      assert(await linien.isHidden()&&await outline.isHidden());
      await enter('[data-akt="3"]');
      await pruefeSchalter(false,true);
      await enter('[data-akt="2"]');
      await pruefeSchalter(false,false);
      await enter('#psaSchalter');
      assert(await linien.isVisible()&&await outline.isVisible());
      await enter('#projektion summary');
      await q('#bezugFehlt').press('Space');
      await pruefeSchalter(false,true);
      assert(await q('#ausfallHinweis').isVisible()&&await q('#planHinweis').isHidden());
      assert.match(await q('#psaQuelle').innerText(),lang==='de'?/Ortung fehlt/:/Tracking lost/);
      await q('#bezugFehlt').press('Space');
      await pruefeSchalter(true,false);
      assert(await q('#ausfallHinweis').isHidden()&&await q('#planHinweis').isVisible());
      await enter('#projektion summary');
      await enter('#raumStart');
      await p.waitForSelector('#raumBild:focus');
      assert(await q('#raumBild').isVisible());
      assert(await q('#messbild').isHidden());
      assert.match(await q('#versatz').innerText(),/1425[.,]7 px/);
      assert.notEqual(await q('#punktDrei').innerText(),'0');
      assert.match(await q('#abweichung').innerText(),/ 1 cm/);
      const drei=await q('#punktDrei').innerText();
      // Die Übersicht zeigt die rechte Wand. Nur der Mast liefert dort Mint.
      const wandMint=()=>q('#raumBild').evaluate(c=>{
        const d=c.getContext('2d').getImageData(.67*c.width,.32*c.height,.08*c.width,.22*c.height).data;
        let n=0;
        for(let i=0;i<d.length;i+=4)if(d[i+1]>d[i]+28&&d[i+1]>d[i+2]+9)n++;
        return n/(d.length/4);
      });
      assert(await wandMint()>.1);
      for(const id of ['helm','drohne','lf']){
        await enter('[data-detail="'+id+'"]');
        assert(await q('#raumBild').evaluate(c=>{
          const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
          let n=0;
          for(let i=0;i<d.length;i+=4)if(d[i]>30||d[i+1]>40||d[i+2]>45)n++;
          return n>10000;
        }));
        await q('#raumBild').press('ArrowRight');
        await fit(name+' Detail '+id);
      }
      await q('#raumBild').press('Home');
      assert.equal(await q('#punktDrei').innerText(),drei);
      await enter('#sichtDrohne');
      assert.equal(await q('#punktDrei').innerText(),'0');
      await enter('#projektion summary');
      await q('#bezugFehlt').press('Space');
      await q('#bezugFehlt').press('Space');
      await enter('#projektion summary');
      assert.equal(await q('#sichtDrohne').getAttribute('aria-pressed'),'false');
      assert.match(await q('#fensterTiefe').innerText(),/12[.,]0 m/);
      assert.match(await q('#versatz').innerText(),/1368[.,]6 px/);
      await enter('#sichtDrohne');
      await enter('#sichtLF');
      assert(await wandMint()<.01);
      assert.equal(await q('#versatz').innerText(),'750 px');
      assert.match(await q('#eckenHoehe').innerText(),/7[.,]1 m/);
      assert.match(await q('#abweichung').innerText(),/ 2 cm/);
      const gemeinsam=await q('#punktPaar').innerText();
      assert.match(gemeinsam,/\d/);
      assert.notEqual(gemeinsam,'0');
      // Die Erläuterung darf den Kamerastand und die Messwerte nicht ändern.
      const skizze=q('#gaussian-splatting');
      assert(await skizze.isHidden());
      await enter('#splatting summary');
      assert(await skizze.isVisible());
      assert.match(await skizze.innerText(),lang==='de'?/20 Bildern pro Sekunde/:/20 frames per second/);
      assert.match(await skizze.innerText(),lang==='de'?/Live-Rekonstruktion läuft hier noch nicht/:/does not reconstruct live footage/);
      assert.equal(await skizze.locator('a[rel="noreferrer"]').count(),3);
      await fit(name+' Gaussian Splatting');
      await q('#splatting summary').press('Space');
      assert(await skizze.isHidden());
      assert.equal(await q('#punktPaar').innerText(),gemeinsam);
      // Die Rechenprobe ist unabhängig von der frei drehbaren Hofansicht.
      const probe=q('#mathematik');
      await enter('#matheNachweis summary');
      await q('#probeBedienung').waitFor({state:'visible'});
      assert.match(await q('#matheNachweis strong').innerText(),lang==='de'?/Die Mathematik liegt vor\./:/The mathematics is in place\./);
      const pruefeP=async(fall,hoehe,fehler,band)=>{
        await enter('#mathematik [data-probe="'+fall+'"]');
        assert.equal(await probe.locator('button[aria-pressed=true]').count(),1);
        assert(await probe.locator('[data-befund="'+fall+'"]').isVisible());
        const wert=async id=>(await q(id).innerText()).replaceAll(',','.');
        assert.equal(await wert('#probeHoehe'),hoehe);
        assert.equal(await wert('#probeRms'),fehler);
        assert.equal(await wert('#probeBand'),band);
        await fit(name+' P '+fall);
      };
      const offen=lang==='de'?'offen':'unknown',bereich='11.982 – 12.018 m';
      await pruefeP('mast',offen,'4.71 px',lang==='de'?'kein Schnitt':'no overlap');
      await pruefeP('alle','6.90 m','0.00 px',bereich);
      await pruefeP('helm',offen,'—',offen);
      await pruefeP('ideal','7.10 m','0.00 px',bereich);
      assert(await probe.locator('canvas').evaluateAll(canvases=>canvases.length===3&&canvases.every(canvas=>{
        const c=canvas.getContext('2d'),[r,g,b]=c.getImageData(canvas.width/2,canvas.height/2-30,1,1).data;
        return b>180&&b>g&&g>r;
      })));
      await q('#matheNachweis summary').press('Space');
      assert(await probe.isHidden());
      assert.equal(await q('#punktPaar').innerText(),gemeinsam);
      await enter('#sichtHelm');
      assert.equal(await q('#punktPaar').innerText(),'0');
      assert.equal(await q('#eckenHoehe').innerText(),'—');
      await enter('#sichtDrohne');
      assert.match(await q('#punktAnzahl').innerText(),/^0 /);
      await enter('#sichtHelm');
      await enter('#sichtDrohne');
      assert.equal(await q('#punktPaar').innerText(),gemeinsam);
      await q('#abstandBrand').press('Home');
      assert(await q('#sichtDrohne').isDisabled());
      assert.equal(await q('#punktPaar').innerText(),'0');
      assert.equal(await q('#eckenHoehe').innerText(),'—');
      await enter('#sichtLF');
      assert.match(await q('#eckenHoehe').innerText(),/7[.,]1 m/);
      await enter('#sichtLF');
      await q('#abstandBrand').press('ArrowRight');
      assert.match(await q('#abweichung').innerText(),/ 50 cm/);
      await fit(name+' 3D');
      await enter('[data-kamera="dach"]');
      await enter('#massStart');
      await q('#raumBild').press('Enter');
      await q('#raumBild').press('ArrowRight');
      await q('#raumBild').press('ArrowRight');
      await q('#raumBild').press('Enter');
      const dist=await q('#streckeWert').innerText();
      assert.match(dist,/\d[.,]\d m/);
      await enter('[data-kamera="fenster"]');
      assert.equal(await q('#streckeWert').innerText(),dist);
      await enter('#massStart');
      await enter('[data-kamera="gesamt"]');
      await enter('#raumEnde');
      await frame(2,'08','flur');
      // Bereits im Moment der Fokusrückgabe muss das aktive Bild wieder auf der Seite sein.
      await q('#bildGross').evaluate(button=>{
        button.addEventListener('focus',()=>{
          if(document.querySelector('#visierRahmen .buehne'))button.dataset.zuFrueh='true';
        });
      });
      await enter('#bildGross');
      assert(await q('#visierRahmen[open] .sicht').isVisible());
      await frame(2,'08','flur');
      await enter('#gegenprobeBrand');
      await pruefeSchalter(false,true);
      await enter('[data-modus="hilfe"]');
      await pruefeSchalter(true,false);
      await enter('#weiterBrand');
      await frame(3,'12','flur');
      await pruefeSchalter(false,true);
      assert.match(await q('#psaQuelle').innerText(),lang==='de'?/Zurückgezogen/:/Withdrawn/);
      await p.keyboard.press('Escape');
      await p.waitForSelector('#bildGross:focus');
      assert(await q('#visierRahmen').isHidden());
      await frame(3,'12','flur');
      await enter('#bildGross');
      await enter('[data-akt="2"]');
      await enter('#bildKlein');
      await p.waitForSelector('#bildGross:focus');
      assert.equal(await q('#bildGross').getAttribute('data-zu-frueh'),null);
      await frame(2,'08','flur');
      assert.equal(await q('#zweiBrand').innerText(),lang==='de'?'Empfangen':'Received');
      await enter('#wortlaut summary');
      assert.match(await q('#brandwort').innerText(),lang==='de'?/acht Sekunden/:/eight seconds/);
      await enter('#wortlaut summary');
      await enter('#gegenprobeBrand');
      assert(await outline.isHidden());
      assert.match(await q('#sichtText').innerText(),/214/);
      await enter('[data-modus="hilfe"]');
      assert(await outline.isVisible());
      assert.match(await q('#sichtText').innerText(),lang==='de'?/Hofbild/:/courtyard image/);
      await enter('#weiterBrand');
      await frame(3,'12','flur');
      assert(await wand.isVisible());
      assert((await wand.getAttribute('href'))===flur,'Bei Korrektur muss der Flur gleich bleiben');
      assert(await q('[data-modus="hilfe"]').isDisabled());
      assert(await q('#raumTaste').isDisabled());
      assert(await q('#raumStart').isHidden());
      assert(await q('#messbild').isHidden());
      assert.match(await q('#blick').innerText(),/00:08/);
      assert.match(await q('#sichtText').innerText(),/offline/);
      assert.match(await q('#zweiBrand').innerText(),/Offline/);
      assert.equal(await q('#einsBrand').innerText(),lang==='de'?'Empfangen':'Received');
      await enter('#weiterBrand');
      await frame(0,'00','hof');
      assert(await q('#brandTon').isHidden());
      assert.match(await q('#sprechrolle').innerText(),/KI-BILDANALYSE|AI IMAGE ANALYSIS/i);
      assert.match(await q('#sichtText').innerText(),lang==='de'?/Helmkamera des Feuerwehrmanns/:/helmet camera/);
      assert.doesNotMatch(await q('#brand').innerText(),/Kameradin|teammate|Ich sehe jemanden/i);
      await q('#rasterBrand').waitFor();
      await enter('#rasterBrand');
      assert(await q('#messbild').isVisible());
      const treffer=()=>q('#punktzahl').evaluate(n=>parseInt(n.value,10));
      await q('#minKante').press('Home');
      // Orange bedeutet mindestens die doppelte Schwelle. Bei 60 kann
      // selbst die stärkste Kante im Foto unter 120 bleiben.
      const hatFarbe=(r,g,b)=>q('#messbild').evaluate((c,[r,g,b])=>{
        const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
        for(let i=0;i<d.length;i+=4)if(d[i]===r&&d[i+1]===g&&d[i+2]===b)return true;
        return false;
      },[r,g,b]);
      const viele=await treffer();
      assert(await hatFarbe(255,172,98));
      assert.match(await q('.messwert').innerText(),/^\|∇I\| ≥ 4 .* ms$/);
      await q('#minKante').press('End');
      assert(viele>await treffer() && await treffer()>0);
      assert(await hatFarbe(188,241,255));
      assert.match(await q('.messwert').innerText(),/^\|∇I\| ≥ 60 .* ms$/);
      await fit(name+' Raster');
      await enter('#gegenprobeBrand');
      assert(await q('#messbild').isHidden());
      assert(await q('.messwert').isHidden());
      await q('[data-akt="0"]').press('ArrowRight');
      await frame(1,'03','dach');
      assert.match(await q('#sichtText').innerText(),lang==='de'?/Rauch.*mittlere/:/Smoke.*middle/);
      await q('[data-akt="1"]').press('ArrowRight');
      await frame(4,'05','mast');
      assert(await q('#brandTon').isHidden());
      assert.match(await q('#sichtText').innerText(),lang==='de'?/Löschfahrzeugs/:/fire engine/);
      const punkt=q('[data-szene="mast"] use[href="#bPunktOben"]');
      assert(await punkt.isVisible());
      await enter('#gegenprobeBrand');
      assert(await punkt.isHidden());
      await enter('#rasterBrand');
      assert(await q('#messbild').isVisible());
      await enter('[data-modus="hilfe"]');
      await enter('#raumTaste');
      assert.equal(await q('#punktDrei').innerText(),drei);
      await enter('#raumEnde');
      await frame(4,'05','mast');
      await enter('#weiterBrand');
      await frame(2,'08','flur');
      await enter('#zumHof');
      await frame(0,'00','hof');
      await enter('[data-akt="2"]');
      await enter('#projektion summary');
      assert(await q('#planProjektion').isVisible());
      assert.match(await q('#fluchtWerte').innerText(),/258 px.*1615 px/);
      await enter('#fotoFlucht');
      assert(await q('#fotoHinweis').isVisible());
      assert(await q('#kopfWinkel').isHidden());
      assert.match(await q('#fluchtWerte').innerText(),/158, 345.*1590, 450/);
      // Das Foto muss geladen sein. Die Kanten allein enthalten keine Flammen.
      await p.waitForFunction(()=>{
        const data=document.querySelector('#planProjektion').getContext('2d').getImageData(260,432,72,65).data;
        let n=0;
        for(let i=0;i<data.length;i+=4)if(data[i]>95&&data[i]>data[i+2]+45)n++;
        return n>200;
      });
      await fit(name+' Flur');
      await q('#bezugFehlt').press('Space');
      assert.doesNotMatch(await q('#fluchtWerte').innerText(),/1590/);
      assert(await q('#ausfallHinweis').isVisible()&&await q('#fotoHinweis').isHidden());
      await q('#bezugFehlt').press('Space');
      await enter('#fotoFlucht');
      assert(await q('#kopfWinkel').isVisible());
      await q('#kopfWinkel').press('End');
      assert.equal(await q('#winkelWert').innerText(),'38°');
      await q('#bezugFehlt').press('Space');
      assert.doesNotMatch(await q('#fluchtWerte').innerText(),/px/);
      await fit(name+' Projektion');
      await q('#bezugFehlt').press('Space');
      await enter('#projektion summary');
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
      await enter('#stimme > summary');
      assert(await q('#stimme').evaluate(d=>d.open));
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
      await enter('#play');
      await q('#spuren button').first().focus();
      assert.equal(await q('#play').getAttribute('aria-label'),lang==='de'?'Abspielen':'Play');
      await enter('#zoomIn');await enter('#zoomOut');await enter('#resetView');
      await q('#map').scrollIntoViewIfNeeded();
      await p.waitForFunction(()=>document.querySelector('#stadtbild').width>100);
      const lageband=await q('.demo').evaluate(band=>{
        const seite=document.documentElement;
        const raender=[band,band.querySelector('.board')].map(n=>{
          const r=n.getBoundingClientRect();
          return [r.left,seite.clientWidth-r.right];
        });
        const rgb=farbe=>farbe.match(/\d+/g).map(Number);
        return {raender,ueberstand:seite.scrollWidth-seite.clientWidth,
          grund:rgb(getComputedStyle(band).backgroundColor),titel:rgb(getComputedStyle(band.querySelector('h2')).color)};
      });
      assert.equal(lageband.ueberstand,0,name+' · kein horizontales Scrollen');
      assert(lageband.raender.flat().every(x=>Math.abs(x)<=1),name+' · Seitenabstände von Band und Karte '+lageband.raender);
      assert(lageband.grund.length===3&&Math.max(...lageband.grund)<90&&Math.min(...lageband.titel)>170,name+' · heller Titel auf dunklem Band');
      await enter('#modusSicht');
      await p.waitForFunction(()=>document.querySelector('#sichtmeter').textContent.includes('/'));
      const amBoden=await q('#sichtmeter').textContent();
      await q('#flug').press('End');
      await p.waitForFunction(a=>document.querySelector('#sichtmeter').textContent!==a,amBoden);
      const inDerLuft=await q('#sichtmeter').textContent();
      await q('#stadtbild').press('ArrowRight');
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      assert.equal(await q('#sichtmeter').textContent(),inDerLuft);
      assert(await q('#sondenbild').evaluate(n=>n.getContext('2d').getImageData(0,0,n.width,n.height).data.some((v,i)=>i%4===1&&v>140)));
      await fit(name+' Sichtprobe');
      await enter('#zurLage');
      await enter('#modusSpiel');
      await p.waitForFunction(()=>document.querySelector('#gewinn').textContent.length>1);
      assert(await q('.karte-rechts .side').isHidden());
      await enter('#deckung');
      await p.waitForFunction(()=>document.querySelector('#gewinn').textContent==='+0');
      assert.equal(await q('#nurA').textContent(),'0');
      await enter('#gegenblick');
      await p.waitForFunction(()=>document.querySelector('#gewinn').textContent!=='+0');
      const hoehe=Number(await q('#bHoehe').inputValue());
      await q('#stadtbild').press('ArrowUp');
      await p.waitForFunction(h=>Number(document.querySelector('#bHoehe').value)>h,hoehe);
      await enter('#bester');
      await p.waitForFunction(()=>document.querySelector('#gewinn').textContent===document.querySelector('#bestwert').textContent);
      await fit(name+' Sichtspiel');
      await enter('#spielEnde');
      await enter('.lageKopf a');
      assert.equal(new URL(p.url()).hash,'#geodaten');
      for(const nr of [1,2,3,4]){
        await enter('[data-ebene="'+nr+'"]');
        assert(await q('#geo'+nr).isVisible());
        assert.equal(await q('.geoListe button[aria-expanded=true]').count(),1);
        assert.equal(await q('#geoSchema .aktiv').getAttribute('data-lage'),String(nr));
        await fit(name+' Geo '+nr);
      }
      await enter('#geoFall');
      assert.equal(await q('#caseID').textContent(),'NV–249');
      await q('#cases button').first().press('Enter');
      await enter('#messen');
      const karte=q('#stadtbild');
      await karte.press('Enter');
      for(let j=0;j<4;j++)await karte.press('ArrowRight');
      await karte.press('Enter');
      const distanz=await q('#strecke').textContent();
      assert.match(distanz,/3D .*Δz .*XY/);
      await enter('#modusPlan');
      await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      assert.equal(await q('#strecke').textContent(),distanz);
      await enter('#resetView');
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
        await p.waitForFunction(()=>document.querySelector('#units .team2.veraltet'));
        assert(await q('#spot').evaluate(n=>{
          const a=n.getBoundingClientRect();
          return [...document.querySelectorAll('#units .unit .i')].every(e=>{
            const b=e.getBoundingClientRect();
            return b.right<=a.left||a.right<=b.left||b.bottom<=a.top||a.bottom<=b.top;
          });
        }));
        await fit(name+' vor Ort');
        await q('#units button').nth(1).press('Enter');
        assert.equal(await q('#role').inputValue(),'1');
        await enter('#delivery button');
        await q('#delivery button').nth(1).press('Enter');
        await enter('#next');
        assert.equal(await q('#state').getAttribute('data-stand'),'korrigiert');
        assert.equal(await q('#spuren button.spur-anruf.spur-alt').count(),5);
        await q('#spuren button').first().press('End');
        assert.equal(await q('#spuren button:focus').innerText(),'A4');
        await enter('#spuren button:focus');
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
  // Der Browser dekodiert die MP3s selbst. Nur die Systemstimmen sind simuliert.
  const audio=await p.context().browser().newPage({reducedMotion:'reduce'});
  audio.setDefaultTimeout(5000);
  try{
    await audio.addInitScript(()=>{
      const play=HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play=function(){
        window.recording=this;
        this.addEventListener('ended',()=>window.ended++,{once:true});
        return play.call(this);
      };
      window.ended=0;
      let voices=[{name:'Microsoft Katja',lang:'de-DE',localService:false},
                  {name:'Microsoft Aria',lang:'en-US',localService:false}];
      const synth=new EventTarget();
      window.said=[];
      window.cancelled=0;
      synth.getVoices=()=>voices;
      synth.speak=m=>window.said.push(m);
      synth.cancel=()=>window.cancelled++;
      window.offer=(lang,names)=>{
        voices=voices.filter(v=>!v.localService);
        voices.push({lang:lang==='de-DE'?'en-US':'de-DE',localService:true,name:'Other language'});
        for(const name of names)voices.push({name,voiceURI:name,lang,localService:true});
        synth.dispatchEvent(new Event('voiceschanged'));
      };
      Object.defineProperty(window,'speechSynthesis',{value:synth});
      Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}});
    });
    const offer=(lang,...names)=>audio.evaluate(([l,ns])=>window.offer(l,ns),[lang,names]);
    const enter=locator=>locator.press('Enter');
    const count=()=>audio.evaluate(()=>window.said.length);
    const finish=()=>audio.evaluate(()=>window.said.at(-1).onend());
    const recording=async(button,source,id)=>{
      await button.scrollIntoViewIfNeeded();
      const quote=(await source.innerText()).slice(1,-1);
      const n=await audio.evaluate(()=>window.ended);
      await enter(button);
      await audio.waitForFunction(()=>window.recording?.currentTime>0);
      assert.equal(await button.getAttribute('data-spielt'),'ja');
      await audio.evaluate(([id,quote])=>{
        const m=window.recording;
        if(!m||m.paused||m.duration<1||m.duration>10||m.error||
           funk[id].text!==quote||m.currentSrc!=='data:audio/mpeg;base64,'+funk[id].mp3)
          throw Error('Hörprobe passt nicht zum Text '+id);
        m.currentTime=m.duration-.15;
      },[id,quote]);
      await audio.waitForFunction(n=>window.ended===n+1,n);
      assert.equal(await button.getAttribute('data-spielt'),null);
    };
    const all=async(button,source,preferred,lang)=>{
      const start=await count();
      const quote=(await source.innerText()).slice(1,-1);
      const parts=quote.split(/(?<=[.!?])\s+/);
      await enter(button);
      for(const [i,part] of parts.entries()){
        await audio.waitForFunction(n=>window.said.length===n,start+i+1);
        const line=await audio.evaluate(()=>{
          const m=window.said.at(-1);
          return [m.text,m.voice.localService,m.lang,m.voice.name,m.rate,m.pitch];
        });
        assert.deepEqual(line.slice(0,4),[part,true,lang,preferred]);
        assert(line[4]>=0.89&&line[4]<=1&&line[5]>=0.94&&line[5]<=1.05);
        if(part.endsWith('?'))assert(line[5]>1);
        if(i===parts.length-1&&!part.endsWith('?'))assert(line[5]<1);
        await finish();
        if(i<parts.length-1)assert.equal(await button.getAttribute('data-spielt'),'ja');
      }
      assert.equal(await button.getAttribute('data-spielt'),null);
    };
    for(const lang of ['de-DE','en-US']){
      const de=lang==='de-DE', preferred=de?'Microsoft Katja - German (Germany)':'Microsoft Aria - English (United States)';
      const other=de?'Microsoft Stefan':'Microsoft David';
      await audio.setViewportSize({width:320,height:680});
      await audio.goto(root+'?lang='+lang.slice(0,2)+'#stimme');
      const b=audio.locator('.stimmen button').first();
      const visor=audio.locator('#brandTon');
      const choose=audio.locator('#stimme select'),mirror=audio.locator('#brand select');
      for(const btn of [b,visor])assert(await btn.isVisible());
      assert(await choose.isHidden());
      assert.equal(await choose.inputValue(),'studio');
      assert.equal(await audio.evaluate(()=>window.recording),undefined);
      const stories=audio.locator('.stimmen details');
      assert.equal(await audio.evaluate(()=>Object.keys(funk).length),9);
      assert.equal(await audio.evaluate(()=>'gruss' in funk||'hof' in funk),false);
      const cases=['brand','polizei','thw','rettung','berg','see'];
      for(const [i,story] of (await stories.all()).entries()){
        if(!await story.evaluate(el=>el.open))await enter(story.locator('summary'));
        await recording(story.locator('button'),story.locator('blockquote'),cases[i]);
      }
      await enter(audio.locator('[data-akt="0"]'));
      assert(await visor.isHidden());
      for(const [i,id] of [[1,'drohne'],[2,'visier'],[3,'korrektur']]){
        await enter(audio.locator('[data-akt="'+i+'"]'));
        assert.match(await audio.locator('#sprechrolle').innerText(),/November/i);
        if(id==='visier')await enter(audio.locator('#wortlaut summary'));
        assert(await audio.locator('#brandwort').isVisible());
        await recording(visor,audio.locator('#brandwort'),id);
      }
      assert.equal(await audio.evaluate(()=>window.ended),9);
      // Ein Fehler der alten Wiedergabe darf die neue nicht ausschalten.
      await visor.scrollIntoViewIfNeeded();
      await enter(visor);
      await audio.waitForFunction(()=>window.recording.currentTime>0);
      await audio.evaluate(()=>{window.oldError=window.recording.onerror});
      await enter(visor);
      await enter(visor);
      await audio.evaluate(()=>window.oldError());
      await audio.waitForFunction(()=>window.recording.currentTime>0);
      assert.equal(await visor.getAttribute('data-spielt'),'ja');
      await enter(visor);
      await enter(audio.locator('[data-akt="2"]'));
      await visor.scrollIntoViewIfNeeded();
      await enter(visor);
      await audio.waitForFunction(()=>window.recording.currentTime>0);
      await offer(lang,other);
      assert(await choose.isVisible());
      assert.equal(await mirror.inputValue(),'studio');
      assert.equal(await visor.getAttribute('data-spielt'),'ja');
      await enter(audio.locator('#weiterBrand'));
      assert(await audio.evaluate(()=>window.recording.paused&&!window.recording.hasAttribute('src')));
      assert.equal(await visor.getAttribute('data-spielt'),null);
      await enter(audio.locator('[data-akt="2"]'));
      await offer(lang,other,preferred);
      assert.deepEqual(await choose.locator('option').allTextContents(),['November',de?'Gerät · Automatisch':'Device · Automatic',preferred,other]);
      await choose.selectOption({value:''});
      assert.equal(await mirror.inputValue(),'');
      assert.equal(await count(),0);
      assert(await audio.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));

      for(const story of await stories.all()){
        if(!await story.evaluate(el=>el.open))await enter(story.locator('summary'));
        await all(story.locator('button'),story.locator('blockquote'),preferred,lang);
      }
      await visor.scrollIntoViewIfNeeded();
      await enter(audio.locator('#wortlaut summary'));
      await all(visor,audio.locator('#brandwort'),preferred,lang);
      await enter(visor);
      await finish();
      const paused=await count();
      await enter(audio.locator('#weiterBrand'));
      await audio.waitForTimeout(330);
      assert.equal(await count(),paused,'Keine alte Position nach der Korrektur');
      assert.equal(await visor.getAttribute('data-spielt'),null);
      await enter(visor);
      assert.deepEqual(await audio.evaluate(()=>[window.said.at(-1).rate,window.said.at(-1).pitch,window.said.at(-1).voice.name]),[0.99,1,preferred]);
      await audio.keyboard.press('Escape');
      assert.equal(await audio.evaluate(()=>window.cancelled),1);

      await choose.selectOption({label:other});
      await offer(lang,preferred,other);
      assert.equal(await mirror.inputValue(),await choose.inputValue());
      assert.equal(await count(),paused+1,'Stimmenwahl startet keine Wiedergabe');
      await enter(visor);
      assert.equal(await audio.evaluate(()=>window.said.at(-1).voice.name),other);
      await enter(visor);
      assert.equal(await visor.getAttribute('data-spielt'),null);
      await enter(visor);
      await audio.evaluate(()=>{window.said.at(-2).onend();window.said.at(-2).onerror()});
      assert.equal(await visor.getAttribute('data-spielt'),'ja');
      await offer(lang,preferred);
      assert.equal(await visor.getAttribute('data-spielt'),null);
      assert.equal(await choose.inputValue(),'');
      assert.equal(await mirror.inputValue(),'');
      await enter(stories.first().locator('summary'));
      await enter(b);
      await enter(stories.nth(1).locator('summary'));
      await audio.waitForFunction(()=>!document.querySelector('.stimmen [data-spielt]'));
      const second=stories.nth(1).locator('button');
      for(const target of ['#stimme a[href="#lage"]','#expand']){
        await enter(second);
        assert.equal(await second.getAttribute('data-spielt'),'ja');
        await enter(audio.locator(target));
        assert.equal(await second.getAttribute('data-spielt'),null);
        if(target==='#expand')await audio.keyboard.press('Escape');
      }
      await enter(second);
      await enter(audio.locator('#stimme > summary'));
      await audio.waitForFunction(()=>!document.querySelector('.stimmen [data-spielt]'));
      await visor.scrollIntoViewIfNeeded();
      await enter(visor);
      await audio.evaluate(()=>window.said.at(-1).onerror());
      assert.equal(await visor.getAttribute('data-spielt'),null);
      await offer(lang);
      assert(await choose.isHidden());
      assert.equal(await mirror.inputValue(),'studio');
      await enter(visor);
      await audio.waitForFunction(()=>window.recording.currentTime>0);
      await audio.keyboard.press('Escape');
      assert(await audio.evaluate(()=>window.recording.paused));
      assert.equal(await visor.getAttribute('data-spielt'),null);
      console.log('STIMME',lang,'9 MP3s, Visier, Sprecherwahl, Pausen und Abbruch geprüft');
    }
  }finally{await audio.close()}
  await p.goto(root+'?lang=en#N435').catch(e=>{if(!e.message.includes('ERR_ABORTED'))throw e});
  await p.waitForURL(root+'labor.html?lang=en#N435');
  assert.match(await q('#code').innerText(),/435/);
};
