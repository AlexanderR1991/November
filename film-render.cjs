/* Optionaler lokaler Filmexport. Gedacht für November.html im selben
   Ordner. Playwright mit Chromium und ffmpeg werden separat benötigt. */
const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {once}=require('node:events');
const fs=require('node:fs');
const outName=process.argv[2]||'November-800ms.mp4';
const fps=25,length=58;
(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{});
 try{
  const p=await b.newPage({viewport:{width:1600,height:1000},reducedMotion:'reduce'});
  await p.goto(pathToFileURL(path.resolve(__dirname,'November.html')).href);
  await p.evaluate(async()=>{
   await document.fonts.ready;
   await Promise.all(['114px Titel','32px Text','600 28px Text'].map(f=>document.fonts.load(f)));
   const cv=document.createElement('canvas');cv.width=1920;cv.height=1080;
   const draw=filmZeichner(cv,'de');
   window.movie=time=>{
    draw(time);
    return cv.toDataURL('image/jpeg',.965).split(',')[1];
   };
  });
  const gen=async t=>Buffer.from(await p.evaluate(v=>movie(v),t),'base64');
  if(process.argv.includes('--preview')){
   for(const time of [1,6,14,24,35,51,56])fs.writeFileSync(outName+time+'.jpg',await gen(time));
   return;
  }
  const ff=spawn('ffmpeg',['-hide_banner','-loglevel','error','-n','-f','image2pipe','-c:v','mjpeg','-framerate',String(fps),'-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-threads','4','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',outName],{stdio:['pipe','inherit','inherit']});
  const done=once(ff,'exit');
  for(let i=0;i<length*fps;i++)if(!ff.stdin.write(await gen(i/fps)))await once(ff.stdin,'drain');
  ff.stdin.end();const [status]=await done;
  if(status!==0)throw Error('ffmpeg '+status);
 }finally{await b.close()}
})()
