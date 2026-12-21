const assert = require('node:assert/strict');
module.exports = async function medizin(p, root) {
  const q = s=>p.locator(s);
  for(const width of [320,390,768,1280]) {
    await p.setViewportSize({width,height:800});
    for(const lang of ['de','en']) {
      const suffix=lang==='en'?'?lang=en':'';
      await p.goto(root+suffix);
      assert.equal(await q('#medizin').getAttribute('href'),'./medizin/'+suffix);
      await Promise.all([p.waitForEvent('load'),q('#medizin').press('Enter')]);
      assert.equal(await q('html').getAttribute('lang'),lang);
      const fit=async()=>{
        await p.evaluate(()=>document.fonts.ready);
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      };
      await q('.action').press('Enter');
      await fit();
      const unbekannt=lang==='de'?'Unbekannt':'Unknown';
      assert.equal(await q('#nachEingang').innerText(),'08:10');
      assert.equal(await q('#nachFassung').innerText(),unbekannt);
      assert.equal(await q('#zahlB').innerText(),'6 / 6');
      await q('#tausch').press('Space');
      assert.equal(await q('#nachEingang').innerText(),unbekannt);
      await q('#reset').press('Enter');
      assert.equal(await q('#nachEingang').innerText(),'08:10');
      for (const [i,wert] of ['08:02','08:10',lang==='de'?'Widerspruch':'Disputed'].entries()) {
        await q('#auswahl button').nth(i+1).press('Enter');
        assert.equal(await q('#nachFassung').innerText(),wert);
        await fit();
      }
      await q('summary').press('Enter');await fit();
      await Promise.all([p.waitForEvent('load'),q('#lang').press('Enter')]);
      assert.equal(await q('#nachFassung').innerText(),lang==='en'?'Widerspruch':'Disputed');
      await Promise.all([p.waitForEvent('load'),q('#back').press('Enter')]);
      assert.equal(p.url(),root+(lang==='de'?'?lang=en':'')+'#medizin');
    }
  }
  console.log('MED-01 · Sprachwechsel, Gegenproben, Tastatur, 4 Breiten und Rückweg geprüft.');
};
