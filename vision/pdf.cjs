// Optionaler Neuaufbau der beiden freigegebenen Druckfassungen nach node vision/bauen.mjs.
// Lokale Eingabedatei, öffentliche Basisadresse für die Links im PDF, kein Netzabruf.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const root=path.resolve(__dirname,'..');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
   for(const [lang,name] of [['de','November-Visionspapier.pdf'],['en','November-Vision.pdf']]){
     const p=await browser.newPage({reducedMotion:'reduce'});
     const url='https://alexanderr1991.github.io/November/vision/'+(lang==='de'?'':'?lang=en');
     await p.route('**/*',r=>r.request().url()===url?
       r.fulfill({path:path.join(root,'dist/vision/index.html'),contentType:'text/html; charset=utf-8'}):r.abort());
     await p.goto(url);
     await p.evaluate(()=>document.fonts.ready);
     assert.equal(await p.locator('html').getAttribute('lang'),lang);
     const data=await p.pdf({preferCSSPageSize:true,tagged:true,outline:true});
     assert.equal((data.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length,12);
     fs.writeFileSync(path.join(root,name),data);
     await p.close();
   }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
