const assert = require('node:assert/strict');

module.exports = async function pruefeEinsatz(p, root) {
  const q = id => p.locator('#' + id);
  const enter = id => q(id).press('Enter');
  const toggle = id => q(id).press('Space');
  const enabled = async id => (await q(id).isVisible()) && (await q(id).isEnabled());
  const state = () => q('ledger').getAttribute('data-state');
  const step = () => p.locator('body').getAttribute('data-step');
  const pressed = id => q(id).getAttribute('aria-pressed');
  try {
    for (const width of [320, 390, 768, 1280]) {
      await p.setViewportSize({width, height:width === 320 ? 568 : 850});
      for (const lang of ['de', 'en']) {
        const label = 'Einsatz ' + width + ' ' + lang;
        const fit = async phase => {
          const overflow = await p.evaluate(() => {
            const view = document.documentElement.clientWidth;
            return [document.documentElement, ...document.querySelectorAll('button, a[href], input')]
              .filter(el => {
                if (el === document.documentElement) return el.scrollWidth > view + 1;
                const r = el.getBoundingClientRect();
                return r.width && (r.left < -1 || r.right > view + 1);
              }).map(el => [el.id || el.tagName, el.scrollWidth, view]);
          });
          assert.deepEqual(overflow, [], label + ' ' + phase);
        };
        const advance = async n => {
          for (let i=1; i<=n; i++) {
            await enter('next');
            assert.equal(await step(), String(i), label);
            await fit('Schritt ' + i);
          }
        };
        await p.goto(root+'einsatz/'+(lang === 'en' ? '?lang=en' : ''));
        await p.evaluate(() => document.fonts.ready);
        assert.equal(await p.locator('html').getAttribute('lang'), lang);
        assert.equal(await step(), '0', label);
        await fit('Beginn');
        await advance(6);
        await enter('prev');
        assert.equal(await step(), '5', label);
        assert.equal(await state(), 'local', label);
        assert.equal(await enabled('send'), false, label);
        if (width === 390) {
          const reset = async () => {
            await enter('reset');
            assert.equal(await step(), '0');
            await advance(5);
            assert.equal(await state(), 'local');
            for (const id of ['server','link','approve']) assert.equal(await pressed(id), 'false', id);
            assert.equal(await enabled('send'), false);
          };
          for (const fault of ['server', 'link']) {
            await toggle('approve');
            assert.equal(await enabled('send'), true);
            await toggle(fault);
            assert.equal(await pressed(fault), 'true');
            assert.equal(await enabled('send'), false);
            assert.equal(await state(), 'local');
            await fit(fault);
            await reset();
          }
          await toggle('approve');
          await enter('send');
          assert.equal(await state(), 'sent');
          await toggle('link');
          assert.equal(await state(), 'uncertain');
          await toggle('link');
          assert.equal(await state(), 'uncertain');
          assert.equal(await enabled('send'), false);
          assert.equal(await enabled('receipt'), false);
          await fit('Empfang ungeklärt');
          await reset();
          await toggle('approve');
          await enter('send');
          assert.equal(await state(), 'sent');
          await toggle('receipt');
          assert.equal(await state(), 'received');
          await fit('Empfang bestätigt');
          await enter('lang');
          assert.equal(await p.locator('html').getAttribute('lang'), lang === 'de' ? 'en' : 'de');
          assert.equal(await state(), 'received');
          await fit('Sprachwechsel');
          await enter('lang');
          await enter('reset');
          await enter('play');
          await enter('play');
        }
        await Promise.all([p.waitForEvent('load'), enter('home')]);
        assert.equal(new URL(p.url()).pathname, new URL(root).pathname, label);
      }
    }
    console.log('Einsatz · 7 Schritte, DE/EN, 4 Breiten, Tastatur, Freigabe, Störungen und Empfang geprüft.');
  } finally { p.setDefaultTimeout(5000); }
};
