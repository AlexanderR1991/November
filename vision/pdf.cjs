// Druck aus denselben eigenständigen HTML-Dateien wie die Website.
// Keine Leitstellendaten, keine externen Ressourcen, keine zusätzlichen npm-Pakete.
const {execFileSync}=require('node:child_process');
const {join,resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {mkdtempSync,readFileSync,writeFileSync,rmSync}=require('node:fs');
const {tmpdir}=require('node:os');
const assert=require('node:assert/strict');
const dist=resolve(__dirname,'../dist');
const browser=process.env.CHROMIUM || 'google-chrome';
const root='https://alexanderr1991.github.io/November/';
for(const [file,lang,name,pages] of [
  ['vision/index.html','de','November-Visionspapier.pdf',12],
  ['vision/index.html','en','November-Vision.pdf',12],
  ['militaer/index.html','de','November-Ministervorlage.pdf',1],
  ['militaer/index.html','en','November-Minister-Brief.pdf',1],
  ['feuerwehr.html','de','November-Entscheidungsvorlage.pdf',5]
]){
  const dir=mkdtempSync(join(tmpdir(),'november-print-'));
  try{
    // Interne Verweise schon im Druck-HTML auf ihre öffentliche Adresse setzen.
    const html=readFileSync(join(dist,file),'utf8').replace(/(<a\b[^>]*?\shref=")(\.\.?\/[^"]*)"/g,
      (_,start,href)=>start+new URL(href,root+file).href+'"');
    const page=join(dir,lang+'.html');
    writeFileSync(page,html);
    const url=pathToFileURL(page);
    url.searchParams.set('lang',lang);
    const target=join(dir,name);
    execFileSync(browser,['--headless','--disable-background-networking','--no-first-run',
      '--user-data-dir='+join(dir,'profile'),'--no-pdf-header-footer','--print-to-pdf='+target,url.href],
      {timeout:60000,stdio:['ignore','ignore','pipe']});
    const pdf=readFileSync(target),str=pdf.toString('latin1');
    assert(str.startsWith('%PDF-'),name);
    const count=(str.match(/\/Type\s*\/Page\b/g)||[]).length;
    console.log(name,count,'Seiten');
    assert.equal(count,pages,name);
    if(file.startsWith('vision/'))assert(str.includes(lang==='en'?'?lang=en#stimme':'/November/#stimme'),name+' Sprache');
    writeFileSync(join(dist,name),pdf);
  }finally{rmSync(dir,{recursive:true,force:true,maxRetries:3})}
}
