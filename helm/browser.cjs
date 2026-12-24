const assert=require('node:assert/strict');

module.exports=async function pruefeHelm(p,root){
  const q=s=>p.locator(s);
  const nav=(s,url)=>Promise.all([p.waitForURL(url),q(s).press('Enter')]);
  const text=async s=>(await q(s).innerText()).trim().replace(/\s+/g,' ');
  const fit=async name=>{
    await p.evaluate(()=>document.fonts.ready);
    const bad=await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('details,summary,h1,h2,nav,button')]
      .filter(n=>n.clientWidth&&n.scrollWidth>n.clientWidth+1).map(n=>[n.id||n.tagName,n.scrollWidth,n.clientWidth]));
    assert.deepEqual(bad,[],name);
  };
  for(const width of [320,390,768,1280]){
    await p.setViewportSize({width,height:width===320?568:850});
    for(const lang of ['de','en']){
      const de=lang==='de', suffix=de?'':'?lang=en', name='Helm '+width+' '+lang;
      const study=root+'helm/', link='#brand .helm figcaption a';
      await p.goto(root+suffix);
      assert.equal(await q('a[href]').evaluateAll((as,url)=>as.filter(a=>a.href.split(/[?#]/)[0]===url).length,study),1,name);
      assert(await q(link).isVisible());
      assert.equal(await q(link).getAttribute('href'),'./helm/'+suffix);
      await nav(link,study+suffix);
      assert.equal(await q('html').getAttribute('lang'),lang);
      assert(await q('#portrait').isVisible());
      assert(await q('#portrait').evaluate(async img=>{await img.decode();return img.naturalWidth>0}));
      await fit(name);
      for(const d of await q('details').all()){
        if(!await d.evaluate(n=>n.open))await d.locator(':scope > summary').press('Enter');
        assert(await d.evaluate(n=>n.open));
      }
      await fit(name+' Details');
      const sliders=p.getByRole('slider');
      assert.equal(await sliders.count(),12);
      assert.equal(await p.getByRole('slider',{name:de?'Verzögerung':'Latency',exact:true}).count(),1);
      assert(await sliders.evaluateAll(list=>list.every(n=>n.labels.length===1&&n.labels[0].htmlFor===n.id&&n.getAttribute('aria-valuetext'))));
      const defaults=async()=>{
        for(const [id,n] of [['#delay',100],['#distance',5],['#speed',60]])assert.equal(Number(await q(id).inputValue()),n,id);
        assert.equal(await text('#offset'),de?'52,6 cm':'52.6 cm');
        assert(await q('#thermal').isChecked());
        assert.equal(await text('#parts'),de?'276,25 €':'€276.25');
      };
      await defaults();
      assert.deepEqual(await q('#delay').evaluate(n=>[n.min,n.max,n.step]),['0','250','10']);
      await q('#delay').press('Home');
      assert.equal(await text('#offset'),de?'0,0 cm':'0.0 cm');
      await q('#distance').press('ArrowRight');
      await q('#speed').press('ArrowRight');
      await q('#thermal').press('Space');
      assert(!await q('#thermal').isChecked());
      assert.equal(await text('#parts'),de?'197,60 €':'€197.60');
      await q('#reset').press('Enter');
      await defaults();
      assert.equal(await q('#back').getAttribute('href'),'../'+suffix+'#brand');
      await nav('#back',root+suffix+'#brand');
      await p.goto(study+suffix+'#delay');
      await nav('#lang',study+(de?'?lang=en':'')+'#delay');
      assert.equal(await q('html').getAttribute('lang'),de?'en':'de');
      console.log(name,'Bildlink, Rechner, Rückweg und Sprachwechsel geprüft');
    }
  }
};
