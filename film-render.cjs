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
   const c=cv.getContext('2d',{alpha:false});
   const smooth=k=>k<=0?0:k>=1?1:k*k*(3-2*k);
   const paper='#eeece6',fire='#ffa77c',ice='#bad6ee',gray='#b3b9bd';
   function set(size,space,serif){
    c.font=size+'px '+(serif?'Titel':'Text');c.letterSpacing=space+'px';
   }
   function text(s,x,y,size,color,space=0,serif=false){
    set(size,space,serif);c.fillStyle=color;c.fillText(s,x,y);
   }
   function lines(s,width){
    const stack=[];let current='';
    for(const word of s.split(' ')){
     const test=current?current+' '+word:word;
     if(c.measureText(test).width>width&&current){stack.push(current);current=word}
     else current=test;
    }
    stack.push(current);return stack;
   }
   function line(x,y,w,color,h=1){c.fillStyle=color;c.fillRect(x,y,w,h)}
   function paragraph(title,sub,alpha,top=490){
    let size=116;set(size,-3.1,true);let words=lines(title,850);
    while(words.length>2||words.some(w=>c.measureText(w).width>860)){
     size-=2;set(size,-3.1,true);words=lines(title,850);
    }
    const y=top+20*(1-alpha)-.5*(words.length-1)*size;
    c.globalAlpha=alpha;
    words.forEach((s,i)=>text(s,105,y+size*i,size,paper,-3.1,true));
    set(36,-.8,false);lines(sub,774).forEach((s,i)=>text(s,111,y+(words.length-1)*size+94+53*i,36,'#c7c9cb',-.8));
    c.globalAlpha=1;
   }
   const scenes=filmbuch('de');
   window.movie=time=>{
    c.fillStyle='#0b0c0e';c.fillRect(0,0,1920,1080);
    c.lineWidth=1.8;c.strokeStyle=paper;
    for(let i=0;i<3;i++){c.beginPath();c.moveTo(112+6*i,110);c.lineTo(112+6*i,67);c.lineTo(152+6*i,110);c.lineTo(152+6*i,67);c.stroke()}
    text('NOVEMBER',190,99,26,paper,7);
    text('FIKTION    /    ETHIK',1476,99,21,gray,4);
    line(110,164,1700,'#393d40');line(110,906,1700,'#393d40');
    if(time<5||time>=53){
     const intro=time<5,t0=intro?time:time-53;
     const a=intro?1-smooth((t0-4.4)/.6):smooth(t0/.6);
     zeit=intro?time:time-50;zeichnen();
     c.globalAlpha=a;c.drawImage(canvas,1050,174,720,720);
     text(intro?'GEDANKENEXPERIMENT':'MEIN AUFTRAG',112,299,23,fire,4);
     c.globalAlpha=1;
     paragraph(intro?'800 Millisekunden.':'Wer fehlt, wenn ich „wir“ sage?',intro?'Drei Waffensysteme der Zukunft. Was kann Philosophie in einem Augenblick leisten?':'Die Verantwortung bleibt beim Menschen. Auch dann, wenn die Zeit drängt.',a,515);
     text(intro?'DREI FIKTIVE SZENEN':'NOVEMBER     /     FORSCHUNG',110,987,21,ice,3.8);
     text(intro?'ZEITLUPE    × 20':'KEINE EINSATZFREIGABE',intro?1520:1380,987,21,gray,3);
    }else{
     const j=Math.floor((time-5)/16),elapsed=time-(5+j*16),s=elapsed/16;
     const q=zeitschnitt(elapsed*50),scene=scenes[j],i=q.step,k=elapsed-i*4;
     const a=smooth(k/.36)*(1-smooth((k-3.68)/.32));
     const b=smooth(elapsed/.55)*(1-smooth((elapsed-15.56)/.44));
     const [word,title,sub]=scene.steps[i];
     c.save();c.translate(1033,172);c.scale(.909,.909);modellBild(c,j,s);c.restore();
     if(b<1){c.fillStyle='rgba(11,12,14,'+(1-b)+')';c.fillRect(1010,165,796,740)}
     c.globalAlpha=b;text('0'+(j+1)+'   /   '+scene.name,111,270,24,fire,4);
     text(scene.type,111,325,27,gray,.6);c.globalAlpha=1;
     paragraph(title,sub,a,518);
     text(String(Math.round(q.ms)).padStart(3,'0')+' ms',110,986,32,ice,2);
     text(word.toUpperCase(),345,985,22,paper,3);
     line(1030,976,780,'#444a4f',2);line(1030,976,780*s,fire,3);
     for(let i=0;i<5;i++)line(1030+195*i,967,2,i<=s*4?fire:'#7a7f84',20);
     text('ZEITLUPE   × 20',1030,949,17,gray,3);
    }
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
