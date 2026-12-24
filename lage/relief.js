// Orthografische Geländekamera. Alle Ansichten greifen auf dieselbe Weltposition zu.
// Geländehöhen in m, horizontale Rechnung in einem regionalen Tangentialraster in km.
function muldeBild(daten,geo,grenze,sat,t){
  const [land,tal]=daten, rad=Math.PI/180, E=69.6,N=111.2;
  const {min,max,round,floor,sin,cos,hypot}=Math;
  const xy=(d,x,y)=>[(x-d.west)/d.dx,(d.north-y)/d.dy];
  const welt=(d,x,y)=>[d.west+x*d.dx,d.north-y*d.dy];
  const ort=(d,x,y)=>x>=0&&y>=0&&x<d.width-1&&y<d.height-1;
  function hoehe(d,x,y){
    x=max(0,min(d.width-1.001,x));y=max(0,min(d.height-1.001,y));
    const a=floor(x),b=floor(y),w=d.width,k=a+b*w,z=d.z;
    x-=a;y-=b;
    return (z[k]+(z[k+1]-z[k])*x)*(1-y)+(z[k+w]+(z[k+w+1]-z[k+w])*x)*y;
  }
  // Rasterisieren der Landesgrenze ohne Karte oder Netzzugriff von außen.
  const innen=new Uint8Array(land.width*land.height);
  const rand=grenze.ring.map(p=>xy(land,...p));
  for(let y=0;y<land.height;y++){
    const hits=[];
    for(let i=1;i<rand.length;i++){
      const [x0,y0]=rand[i-1],[x1,y1]=rand[i];
      if((y0>y)!==(y1>y))hits.push(x0+(y-y0)*(x1-x0)/(y1-y0));
    }
    hits.sort((a,b)=>a-b);
    for(let j=1;j<hits.length;j+=2)innen.fill(1,y*land.width+Math.ceil(hits[j-1]),y*land.width+Math.ceil(hits[j]));
  }
  for(const d of daten){
    const w=d.width,h=d.height,z=d.z;
    d.licht=new Float32Array(w*h);
    for(let k=w;k<z.length-w;k++){
      const a=(z[k+1]-z[k-1])/(2*E*d.dx*1000),b=(z[k+w]-z[k-w])/(2*N*d.dy*1000);
      const f=d===tal?12:9;
      d.licht[k]=max(.2,min(1.7,(1+f*(.9*a+.54*b))/hypot(1,a*f,b*f)));
    }
  }
  function kamera(w,h,opt){
    const {lon,lat,yaw,tilt,span,valley}=opt,d=valley?tal:land;
    const c=cos(yaw*rad),s=sin(yaw*rad),a=sin(tilt*rad),b=cos(tilt*rad),k=w/span;
    const z0=hoehe(d,...xy(d,lon,lat)),f=opt.exag/1000;
    function punkt(lon2,lat2,z){
      const x=(lon2-lon)*E,y=(lat2-lat)*N;
      if(z===undefined)z=hoehe(d,...xy(d,lon2,lat2));
      return [w*.5+k*(c*x+s*y),h*.51-k*((c*y-s*x)*a+(z-z0)*f*b)];
    }
    return {d,c,s,a,b,k,f,z0,punkt};
  }
  // Je Bildspalte von der Kamera in die Tiefe laufen. Nur erstmals sichtbare
  // Pixel füllen. Eingeschobene Hangflächen verdecken dahinter liegende Zellen.
  function raster(ctx,opt){
    const {width:w,height:h}=ctx.canvas,{lon,lat,valley,layer}=opt;
    const cam=kamera(w,h,opt),{d,c,s,a,b,k,f,z0,punkt}=cam;
    const img=ctx.createImageData(w,h),rgba=img.data;
    const cells=new Int32Array(w*h).fill(-1),ground=valley?cells:new Int32Array(w*h).fill(-1),seen=new Set();
    const tex=valley?sat[1]:sat[0],tw=tex.width,th=tex.height,src=tex.data;
    const [x0,y0]=xy(d,lon,lat),dx=E*d.dx,dy=N*d.dy;
    const u0=(d.west-tex.west)*tw/tex.sx,v0=(tex.north-d.north)*th/tex.sy;
    const du=d.dx*tw/tex.sx,dv=d.dy*th/tex.sy;
    const dr=min(.94/k/a,.82*min(dx,dy));
    const near=-min(320,h*.55/k/a+(valley?9:60)),far=min(320,h*.55/k/a+12);
    const stepX=-s*dr/dx,stepY=-c*dr/dy;
    const dz=f*b;
    for(let col=0;col<w;col++){
      const u=(col-w*.5)/k;
      let x=x0+(u*c-near*s)/dx,y=y0-(u*s+near*c)/dy,edge=h;
      let prev=-1;
      for(let v=near;v<far&&edge>0;v+=dr,x+=stepX,y+=stepY){
        if(!ort(d,x,y)){prev=-1;continue}
        const m=round(x)+round(y)*d.width;
        const z=hoehe(d,x,y),sy=round(h*.51-k*(v*a+(z-z0)*dz));
        const first=prev===-1;prev=m;
        if(!valley&&!innen[m]){prev=-1;continue}
        if(sy>=edge)continue;
        if(first&&sy<h-1){
          const foot=min(edge,round(h*.51-k*(v*a+(-55-z0)*dz))+5);
          for(let row=max(sy,0);row<foot;row++){
            const l=(row*w+col)*4,vv=max(0,1-(row-sy)/max(1,foot-sy));
            rgba[l]=9+vv*14;rgba[l+1]=20+vv*24;rgba[l+2]=25+vv*28;rgba[l+3]=255;
          }
          edge=min(edge,sy+1);
        }
        const light=d.licht[m],line=(z%(valley?10:50))<(valley?.6:3.2);
        let R,G,B;
        if(layer===0){
          const p=4*(floor(u0+x*du)+tw*floor(v0+y*dv)),grey=(src[p]*.3+src[p+1]*.6+src[p+2]*.1);
          const L=.55+.79*light;
          R=4+L*(src[p]*.63+grey*.33);G=9+L*(src[p+1]*.59+grey*.43);B=13+L*(src[p+2]*.53+grey*.53);
        }else{
          const altitude=min(1,max(0,(z-(valley?75:80))/(valley?165:980)));
          const L=light*(.42+.71*altitude),j=line?21:0;
          R=8+L*116+j;G=22+L*137+j;B=30+L*142+j;
        }
        const tx=valley?x:((d.west+x*d.dx)-tal.west)/tal.dx;
        const ty=valley?y:(tal.north-(d.north-y*d.dy))/tal.dy;
        const cell=ort(tal,tx,ty)?round(tx)+round(ty)*tal.width:-1;
        // Eine angeschnittene Randzelle zählt nur mit mindestens einem Bildpixel.
        if(opt.count&&max(0,sy)<edge)seen.add(m);
        const point=layer===2;
        for(let row=max(0,sy);row<edge;row++){
          const idx=row*w+col,p=4*idx;
          cells[idx]=cell;if(!valley)ground[idx]=m;
          const q=point?(Math.abs(x-round(x))<.17&&Math.abs(y-round(y))<.17?1.95:.18):1;
          rgba[p]=R*q;rgba[p+1]=G*q;rgba[p+2]=B*q;rgba[p+3]=255;
        }
        edge=sy;
      }
    }
    const back=new Uint32Array(img.data.buffer.slice(0)),pix=new Uint32Array(img.data.buffer);
    const indices=[],ids=[];
    for(let i=0;i<cells.length;i++)if(cells[i]>=0){indices.push(i);ids.push(cells[i])}
    // Pixelmaske bleibt während des Zeitlaufs an derselben Zelle befestigt.
    function wasser(maske,ab){
      pix.set(back);
      if(ab)for(let i=0;i<ids.length;i++){
        const p=indices[i]*4,v=ab[ids[i]];
        if(v===1)rgba[p]+=68;
        if(v===2){rgba[p+1]+=48;rgba[p+2]+=93}
        if(v===3){rgba[p]+=54;rgba[p+1]+=54;rgba[p+2]+=54}
      }
      for(let i=0;i<indices.length;i++)if(maske[ids[i]]){
        const p=indices[i]*4;
        rgba[p]=8;rgba[p+1]=150+rgba[p+1]*.66;rgba[p+2]=158+rgba[p+2]*.53;
      }
      ctx.putImageData(img,0,0);
    }
    function an(x,y){
      const id=ground[floor(y)*w+floor(x)];
      return id>=0?welt(d,id%d.width,floor(id/d.width)):null;
    }
    return {wasser,an,seen,punkt,cam,w,h};
  }
  function marken(ctx,bild,opt,stand,ratio,mini=false){
    const {punkt,w,h,cam}=bild,r=ratio;
    const {valley,yaw,tilt}=opt;
    const path=(line,geschlossen=false)=>{
      ctx.beginPath();let start=true;
      for(const p of line){
        if(!ort(cam.d,...xy(cam.d,...p))){start=true;continue}
        const [u,v]=punkt(...p);
        if(start)ctx.moveTo(u,v);else ctx.lineTo(u,v);start=false;
      }
      if(geschlossen)ctx.closePath();
    };
    ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
    if(!valley){
      path(grenze.ring,true);ctx.lineWidth=1.15*r;ctx.strokeStyle='#acc7d7ac';ctx.stroke();ctx.clip();
    }
    for(const [name,lines] of Object.entries(geo.lines)){
      if(valley&&name!=='Mulde')continue;
      ctx.lineWidth=r*(valley?2.3:name.includes('Mulde')?1.55:.95);
      ctx.strokeStyle=name.includes('Mulde')?'#8ed8ff':'#8fc6e5ad';
      for(const l of lines){path(l);ctx.stroke()}
    }
    const q=welt(tal,...stand.kamm),[X,Y]=punkt(...q);
    // Aufgespannte Profilkurve. Ihre Bildhöhe ist eine eigene Diagrammachse.
    if(opt.wire&&opt.hub>0&&opt.tilt<86&&!mini){
      const size=min(h*.21,w*.17)*opt.hub/5*cam.b;
      const top=[],base=[];
      for(let j=0;j<geo.reach.length;j++){
        const [x,y]=punkt(...geo.reach[j]),v=opt.profile[j];
        const e=Math.exp(-.5*((opt.time-v*opt.lag)/5)**2);
        base.push([x,y]);top.push([x,y-e*size]);
        if(e<.02)continue;
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-size*e);
        ctx.strokeStyle=e>.94?'#ffab7670':'#67edfc50';ctx.lineWidth=r*.76;ctx.stroke();
      }
      ctx.save();ctx.globalCompositeOperation='lighter';
      for(let j=1;j<top.length;j++){
        const [x,y]=top[j];
        if(base[j][1]-y<1)continue;
        ctx.beginPath();ctx.moveTo(...top[j-1]);ctx.lineTo(x,y);
        ctx.strokeStyle=base[j][1]-y>size*.94?'#ff905c':'#56cfe7';
        ctx.lineWidth=r*1.35;ctx.stroke();
      }
      ctx.restore();
    }
    
    if(opt.hub>0&&opt.time<=opt.lag){
      const gradient=ctx.createRadialGradient(X,Y,0,X,Y,(valley?78:35)*r);
      gradient.addColorStop(0,'#ffd3a9');gradient.addColorStop(.15,'#ff9348');gradient.addColorStop(.6,'#ff91402e');gradient.addColorStop(1,'#ff843000');
      path(geo.reach);ctx.strokeStyle=gradient;ctx.lineWidth=r*(valley?4:2.5);ctx.stroke();
      ctx.shadowColor='#ff8245';ctx.shadowBlur=15*r;ctx.fillStyle='#ff995c';ctx.strokeStyle='#fff4db';
      ctx.beginPath();ctx.arc(X,Y,4*r,0,Math.PI*2);ctx.fill();ctx.lineWidth=1.4*r;ctx.stroke();
      ctx.shadowBlur=0;ctx.strokeStyle='#ffb079ca';ctx.lineWidth=r;
      for(const a of [10,17]){ctx.beginPath();ctx.ellipse(X,Y,a*r,a*r*cam.a,0,0,Math.PI*2);ctx.stroke()}
    }
    ctx.restore();
    if(mini)return;
    const labels=valley?[[12.637,51.46,'Eilenburg'],[12.7774,51.253,'Golzern 1'],[12.5807,51.5908,'Bad Düben 1'],[12.731,51.37,'Wurzen']]:
      [[12.637,51.46,'Eilenburg'],[13.738,51.05,'Dresden'],[12.373,51.34,'Leipzig'],[12.92,50.83,'Chemnitz'],[14.99,51.15,'Görlitz'],[12.49,50.72,'Zwickau'],[14.42,51.18,'Bautzen'],[12.7774,51.253,'Golzern 1'],[12.5807,51.5908,'Bad Düben 1']];
    ctx.save();ctx.scale(r,r);
    const W=w/r,H=h/r,occ=[[0,0,Math.min(W-50,254),42],[W-63,0,W,185],[0,H-(W<600?42:25),W,H]];
    const small=W<600;
    for(const [lon,lat,name] of labels){
      const [x,y]=punkt(lon,lat).map(q=>q/r);
      if(x<4||y<5||x>W-4||y>H-6)continue;
      const gauge=name.endsWith('1');
      ctx.font=(gauge?'600 ':'500 ')+(small?11:13)+'px Inter, Arial, sans-serif';
      const l=ctx.measureText(name).width+16;
      ctx.fillStyle=gauge?'#b0eaff':'#f1f8f6';
      ctx.beginPath();ctx.arc(x,y,gauge?3:2,0,Math.PI*2);ctx.fill();
      let v=null;
      for(const off of (name==='Eilenburg'?[-40,42,-72,74]:[34,-33,64,-68,88,-90])){
        const a=max(6,min(W-l-6,x-l/2)),b=y+off-12;
        if(b<5||b+24>H||occ.some(([x1,y1,x2,y2])=>a+l+3>x1&&a-3<x2&&b+27>y1&&b-3<y2))continue;
        v=[a,b];break;
      }
      if(!v)continue;
      const [a,b]=v;
      occ.push([a,b,a+l,b+24]);
      ctx.strokeStyle='#d5efffc0';ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a+l/2,b+12);ctx.stroke();
      ctx.fillStyle='#09141bea';ctx.fillRect(a,b,l,24);
      ctx.fillStyle=gauge?'#addef8':'#fff';ctx.fillText(name,a+8,b+16);
    }
    // Richtungsrose und lokaler horizontaler Maßstab.
    const bottom=H-(W<600?54:39);
    ctx.translate(23,bottom-12);ctx.save();ctx.rotate(Math.atan2(cam.s,cam.c*cam.a));
    ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();
    ctx.fillStyle='#edfbff';ctx.fill();ctx.restore();
    ctx.font='11px monospace';ctx.fillStyle='#fff';ctx.shadowColor='#000';ctx.shadowBlur=1;ctx.fillText('N',-3,21);
    const km=[.2,.5,1,2,5,10,20,50].filter(k=>k*cam.k/r<85).at(-1)||.1;
    const len=km*cam.k/r;
    ctx.fillRect(23,8,len,1);ctx.fillRect(23,4,1,5);ctx.fillRect(23+len,4,1,5);
    ctx.fillText(km+' km',23,0);
    ctx.restore();
  }
  return {raster,marken,welt,xy,hoehe,kamera};
}
if(typeof module!=='undefined')module.exports=muldeBild;
