// Synthetische Stadt. X nach Osten, Y nach Norden, Z über der Fahrbahn (m).
// Die Karte und der virtuelle Sensor verwenden dieselben, leicht verrauschten Punkte.
function stadtmodell(){
  let seed=247,n=0;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const xyz=new Float32Array(3*2850000), farbe=new Uint32Array(2850000);
  const kanal=a=>a<0?0:a>255?255:a|0;
  function p(x,y,z,v,ton=0){
    const j=n*3;
    xyz[j]=x+(r()-.5)*.095;xyz[j+1]=y+(r()-.5)*.095;xyz[j+2]=z+(r()-.5)*.085;
    const g=v*(.55+r()*.8);
    farbe[n++]=kanal(.86*g+ton)|(kanal(.98*g+3+ton*.14)<<8)|(kanal(1.05*g+7-ton*.48)<<16)|0xff000000;
  }
  function lin(x,y,z,a,b,h,v=185,d=6){
    const k=Math.hypot(a-x,b-y,h-z)*d;
    for(let i=0;i<k;i++){
      const t=(i+r())/k;
      p(x+(a-x)*t,y+(b-y)*t,z+(h-z)*t,v);
    }
  }
  function dach(x,y,z,a,b,v=190,d=5){
    lin(x,y,z,x+a,y,z,v,d);lin(x,y+b,z,x+a,y+b,z,v,d);
    lin(x,y,z,x,y+b,z,v,d);lin(x+a,y,z,x+a,y+b,z,v,d);
  }
  function haus(x,y,a,b,h,hell){
    // Fensterbänder, Gesimse, Brüstungen und geneigte Dächer.
    const first=r()<.45?Math.min(b*.32,4):0;
    for(let i=0;i<a*b*3.1;i++){
      const u=r()*a, v=r()*b;
      p(x+u,y+v,h+(1-Math.abs(2*v/b-1))*first,hell*(v>b*.5?.92:1.35));
    }
    for(let k=0;k<4;k++){
      const dx=[a,0,-a,0][k],dy=[0,b,0,-b][k];
      const X=x+(k===1||k===2?a:0),Y=y+(k>1?b:0),w=Math.abs(dx+dy);
      const f=hell*[.83,.48,.52,1.05][k];
      for(let j=0;j<w*h*2.7;j++){
        const s=r(), u=s*w, v=r()*h, fenster=u%3.8>1.3&&v%3.2>.94&&v%3.2<2.8&&u>1&&u<w-1;
        p(X+dx*s,Y+dy*s,v,fenster?(r()<.07?f*1.72:f*.2):f*(.65+.35*v/h));
      }
      lin(X,Y,0,X,Y,h,hell*1.85);
      for(let l=3.2;l<h;l+=3.2)lin(X,Y,l,X+dx,Y+dy,l,f*1.65,2.1);
      if(first&&dy){
        lin(X,Y,h,X,Y+dy*.5,h+first,165);
        lin(X,Y+dy*.5,h+first,X,Y+dy,h,165);
      }
    }
    dach(x,y,h,a,b,hell*2);
    if(first)lin(x,y+b*.5,h+first,x+a,y+b*.5,h+first,175);
    else{
      dach(x+.5,y+.5,h+.35,a-1,b-1,145);
      for(let i=0;i<3;i++){
        const u=x+2+r()*(a-6),v=y+2+r()*(b-6);
        dach(u,v,h+1.15,2.5,2,160);lin(u,v,h,u,v,h+1.2);
      }
    }
  }
  function baum(x,y,h=5+r()*8){
    lin(x,y,0,x,y,h*.8,75,3);
    const R=h*.34;
    for(let i=0;i<120;i++){
      const t=r()*6.283,s=r()*2-1,w=Math.sqrt(1-s*s),a=R*(.55+.53*r());
      p(x+a*w*Math.cos(t),y+a*w*Math.sin(t),h*.65+a*s,42+38*s+32*r(),-7);
    }
  }
  const ufer=y=>Math.sin(y*.021)*9+Math.sin(y*.038)*4;
  for(let i=0;i<112000;i++){
    const y=r()*640-320, u=r()*110-55;
    p(u+ufer(y),y,-6+r()*.25,16+7*Math.sin(u*1.36),-10);
  }
  for(let j=-54;j<=54;j+=1.75){
    for(let y=-320;y<320;y+=.56)if(r()>.36)
      p(j+ufer(y)+.55*Math.cos(y*.11+j),y,-5.7,23+14*r(),-13);
  }
  for(const s of [-1,1]){
    for(let y=-320;y<320;y+=.14){
      const x=55*s+ufer(y);
      p(x,y,-5.7,90,-15);p(x,y,0,156);
      p(x+s*4,y,0,111);p(x+s*5,y,0,67);
      for(let i=0;i<3;i++)p(x,y,-6*r(),55);
    }
    for(let y=-300;y<300;y+=7+r()*8)if(Math.abs(y)>18&&!(s<0&&y< -60&&y> -180))baum(s*64+ufer(y),y);
    // Promenaden, Häuserzeilen und Stadtwald.
    for(let i=0;i<195000;i++){
      const y=r()*600-300, x=54+r()*280;
      if(x<55+s*ufer(y))continue;
      const strasse=(x+26)%54<10||Math.abs(y)%62<9||Math.abs(y)<13;
      p(s*x,y,0,strasse?42:25);
    }
    for(let x=82;x<325;x+=54){
      for(const d of [0,1.5,8,9.5])lin(s*(x+d),-300,.08,s*(x+d),300,.08,98,3.8);
      for(let y=-300;y<300;y+=6)lin(s*(x+4.7),y,.08,s*(x+4.7),y+2,.08,135);
      for(let y=-248;y<300;y+=62){
        for(const z of [y-6,y+6])lin(s*(x+10),z,0,s*(x+54),z,0,96);
        const west=s<0;
        if(!west&&x<244&&y>=62&&y<=186){
          for(let k=0;k<64;k++)baum(x+10+43*r(),y+8+r()*45);
          continue;
        }
        if(west&&x===82&&y===-124)continue;
        if(west&&x===136&&y===62){
          haus(-183,71,32,12,16,128);haus(-180,97,26,14,18,138);
          continue;
        }
        const count=r()<.48?3:4;
        for(let k=0;k<count;k++){
          const a=12+r()*7,b=11+r()*7;
          const u=x+12+(k%2)*21,v=y+(y===0?16:9)+Math.floor(k/2)*22;
          const hoehe=(2+Math.floor(r()*5))*3.2+(r()<.1?15:0);
          haus(west?-u-a:u,v,a,b,hoehe,68+r()*53);
        }
        for(let k=0;k<4;k++)baum(s*(x+11+r()*40),y+30+r()*4,5+r()*4);
      }
    }
    for(const y of [-12,-10.5,10.5,12])lin(75*s,y,0,334*s,y,0,135);
    for(let x=89;x<320;x+=24)for(const y of [-12,12])baum(x*s,y,8+r()*3);
  }
  for(const y of [-88,-111]){
    const b=y===-88?3:7,z=y===-88?1.4:0;
    for(let i=0;i<2800;i++)p(-134+74*r(),y+b*(r()-.5),z,89);
    for(const s of [-1,1])lin(-134,y+b*s/2,z,-60,y+b*s/2,z,174);
  }
  for(let k=0;k<5;k++)baum(-100-6*k,-74);
  // Bogenbrücke mit Hängern, Geländern und Pfeilern.
  for(let i=0;i<52000;i++)p(r()*154-77,r()*20-10,0,63);
  for(const s of [-1,1]){
    const y=s*9.5;
    for(const h of [-1.6,-.6,0,.7,1.2])lin(-78,y,h,78,y,h,h<0?116:214,15);
    for(let x=-78;x<78;x+=1.6)lin(x,y,-1.6,x,y,1.25,143,10);
    for(const z of [s*2.9,s*7.7])lin(-80,z,.07,80,z,.07,168,10);
    for(let x=-310;x<310;x+=6)lin(x,5*s,.1,x+2.6,5*s,.1,178);
    const bogen=x=>19*(1-(x/48)**2);
    for(let x=-48;x<=48;x+=.065){
      const z=bogen(x);
      for(const h of [0,.9,1.15])p(x,y,z+h,219);
      p(x,y-s*.65,z+.9,170);
    }
    for(let x=-44;x<=44;x+=4)lin(x,y,0,x,y,bogen(x),184,8);
    for(let x=-75;x<80;x+=25){
      lin(x,s*8,0,x,s*8,6,194,10);lin(x,s*8,6,x,s*6.8,6,238,14);
    }
    for(let i=0;i<4200;i++)p(s*48+r()*3-1.5,r()*18-9,-1-r()*5,116);
    for(let z=-6;z<0;z+=.4)dach(s*48-1.6,-9,z,3.2,18,122,5);
  }
  for(const x of [-21,0,21]){
    const z=19*(1-(x/48)**2)+.9;
    lin(x,-9.5,z,x,9.5,z,134,9);
  }
  // Ein Modellfahrzeug quer zur Fahrbahn. Keine Personenortung.
  for(let i=0;i<1200;i++){
    const x=r()*2-1,y=r()*4.6-2.3;
    p(x,y,Math.abs(y)<1.3?1.55:.88,193,78);
    p(i%2?-1:1,y,.25+r()*.69,141,42);
  }
  if(n>farbe.length)throw Error('Stadtmodell / '+n);
  return {xyz:xyz.subarray(0,n*3),farbe:farbe.subarray(0,n),n};
}

