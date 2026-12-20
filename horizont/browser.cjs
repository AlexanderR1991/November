const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {tmpdir} = require('node:os');
const {mkdtempSync, rmSync} = require('node:fs');
const {join} = require('node:path');
const {pathToFileURL} = require('node:url');

module.exports = async function pruefeAngebot(p) {
  const temp = mkdtempSync(join(tmpdir(), 'angebot-'));
  try {
    execFileSync(process.execPath, [join(__dirname, 'bauen.mjs')], {cwd:temp});
    const url = pathToFileURL(join(temp, 'November-Das-Angebot.html')).href;
    for (const width of [320,390,768,1280]) {
      await p.setViewportSize({width,height:820});
      await p.goto(url);
      const druck = name => p.getByRole('button',{name,exact:true}).press('Enter');
      const passt = async () => assert.ok(await p.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 1), 'Angebot '+width);
      await passt();
      await druck('November · Einladen');
      await druck('November · Annehmen');
      await druck('Politik · Einladen');
      await druck('Politik · Nein');
      assert.match(await p.innerText('#urteil'),/fehlen/);
      await druck('Politik · Wieder öffnen');
      await druck('Politik · Einladen');
      await druck('Politik · Annehmen');
      assert.match(await p.innerText('#urteil'),/Keiner/);
      await druck('Fremde KI · Einladen');
      await druck('Fremde KI · Annehmen');
      await druck('Fremde KI · Austreten');
      assert.ok((await p.innerText('#zellen')).includes('letzten Einwand'));
      await passt();
      await druck('Frage ändern');
      assert.equal(await p.locator('#zellen button').allTextContents().then(x=>x.join('/')),
        'Einladen/Einladen/Wieder öffnen');
      assert.match(await p.innerText('#urteil'),/fehlen/);
      await druck('Vera anhalten');
      assert.equal(await p.locator('#zellen button').count(), 0);
      await druck('Von vorn');
      for (const summary of await p.locator('summary').all()) await summary.press('Enter');
      assert.equal(await p.locator('#plans dt').count(),3);
      assert.match(await p.innerText('#count'),/^0 von 3/);
      await p.locator('input[value=konto]').press('Space');
      assert.match(await p.innerText('#count'),/^3 von 3/);
      await druck('Ausgangslage wiederherstellen');
      await passt();
    }
    console.log('Das Angebot · 4 Breiten, Tastatur, Widerruf, neue Frage, Abschaltung und Ausfälle');
  } finally { rmSync(temp,{recursive:true,force:true}); }
};
