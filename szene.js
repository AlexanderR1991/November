/* Formstudien für den Film. Normierte, einheitenlose Flächen.
   Die Perspektive und das Licht hängen nur von der Bildzeit ab. */
function skizze(bau){
 const parts=[];
 const m={
  face(p,farbe){parts.push({p,farbe})},
  line(p,farbe,w=1){parts.push({p,farbe,w})},
  box([x,y,z],[dx,dy,dz],farbe){
   const pts=Array.from({length:8},(_,i)=>[x+dx*((i&1)-.5),y+dy*((i>>1&1)-.5),z+dz*((i>>2)-.5)]);
   for(const a of [[0,1,3,2],[4,6,7,5],[0,2,6,4],[1,5,7,3],[2,3,7,6],[0,4,5,1]])m.face(a.map(i=>pts[i]),farbe);
  },
  ball([x,y,z],[rx,ry,rz],farbe,n=12){
   const lat=Math.ceil(n/2);
   function p(i,j){
    const a=2*Math.PI*i/n,b=Math.PI*(j/lat-.5);
    return [x+rx*Math.cos(a)*Math.cos(b),y+ry*Math.sin(b),z+rz*Math.sin(a)*Math.cos(b)];
   }
   for(let i=0;i<n;i++)for(let j=0;j<lat;j++)m.face([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],farbe);
  }
 };
 bau(m);return parts;
}
const material={
 coal:[43,51,60],steel:[88,108,124],silver:[169,197,210],bone:[204,203,188],black:[15,19,23],copper:[177,95,60],ice:[181,230,254],ember:[255,132,72]
};
const forms=[];
function modellBild(c,n,s){
 const {PI,sin,cos,sqrt,abs,min,max}=Math;
 const obj=forms[n]??(forms[n]=skizze([motte,gezeit,halo][n]));
 const az=[.42,1.02,.46][n]+(s-.5)*[.92,.74,1.12][n];
 const el=[.44,.36,.25][n]+.12*sin(2*PI*s-.46),roll=[-.21,.06,-.34][n]+.08*cos(PI*s);
 const ca=cos(az),sa=sin(az),ce=cos(el),se=sin(el),cr=cos(roll),sr=sin(roll);
 const size=[338,317,295][n]*(1+.045*cos(s*PI));
 const dx=412,dy=387+6*sin(PI*2*s);
 function project([x,y,z]){
  const a=ca*x-sa*z,b=sa*x+ca*z,h=ce*y-se*b,d=se*y+ce*b;
  const u=cr*a-sr*h,v=sr*a+cr*h,g=size*4.8/(4.8-d);
  return [dx+u*g,dy-v*g,d,u,v];
 }
 c.save();
 const glow=c.createRadialGradient(420,360,0,420,360,410);
 glow.addColorStop(0,'#1c2a35');glow.addColorStop(.64,'#11191f');glow.addColorStop(1,'#0b0c0e');
 c.fillStyle=glow;c.fillRect(0,0,820,800);
 for(let i=1;i<200;i++){
  const x=(i*461.19)%817,y=(i*i*13.814+5*s)%781;
  c.globalAlpha=.16+.10*sin(i*.7+s*4);c.fillStyle='#badff9';c.fillRect(x,y,1.3,1.3);
 }
 c.globalAlpha=1;
 for(const r of [318,351,355]){
  c.beginPath();c.arc(410,392,r,0,PI*2);
  c.strokeStyle=r===351?'#51606a':'#303e47';c.lineWidth=.85;
  c.setLineDash(r===355?[1,8.29]:r===318?[2,12]:[]);c.stroke();
 }
 c.setLineDash([]);c.lineWidth=1.6;
 c.strokeStyle='#f6a274';c.beginPath();c.arc(410,392,351,-PI/2,-PI/2+s*PI*2);c.stroke();
 for(let i=0;i<4;i++){const a=i*PI/2; c.beginPath();c.moveTo(410+343*cos(a),392+343*sin(a));c.lineTo(410+365*cos(a),392+365*sin(a));c.strokeStyle='#778791';c.stroke()}
 const polys=obj.map(({p,farbe,w})=>{
  const v=p.map(project);
  const z=v.reduce((s,x)=>s+x[2],0)/v.length;
  return {v,z:z+(w?.016:0),farbe,w};
 }).sort((a,b)=>a.z-b.z);
 c.lineJoin='round';c.lineCap='round';
 for(const {v,z,farbe,w} of polys){
  let base=material[farbe],lit=farbe==='ice'||farbe==='ember';
  let brightness=1;
  if(!w&&!lit){
   const a=v[0],b=v[1],d=v.at(-1),x=b[3]-a[3],y=b[4]-a[4],h=b[2]-a[2],u=d[3]-a[3],j=d[4]-a[4],k=d[2]-a[2];
   let nx=y*k-h*j,ny=h*u-x*k,nz=x*j-y*u;
   const norm=sqrt(nx*nx+ny*ny+nz*nz)||1;
   const f=(nz<0?-1:1)/norm;nx*=f;ny*=f;nz*=f;
   const light=max(0,-nx*.51+ny*.76+nz*.40),spec=max(0,-nx*.38+ny*.52+nz*.765);
   brightness=.39+.66*light+.49*spec**16+.18*(1-nz)**2+.084*z;
  }
  const shade=base.map(k=>Math.round(min(255,k*brightness)));
  const rgb='rgb('+shade.join(',')+')';
  c.beginPath();c.moveTo(v[0][0],v[0][1]);for(let k=1;k<v.length;k++)c.lineTo(v[k][0],v[k][1]);
  if(lit){c.shadowColor=rgb;c.shadowBlur=6}
  if(!w){
   c.closePath();c.fillStyle=rgb;c.fill();c.strokeStyle=rgb;c.lineWidth=.65;c.stroke();
   if(!lit&&farbe!=='black'){c.strokeStyle='rgba(195,225,249,.18)';c.lineWidth=.48;c.stroke()}
  }else{c.lineWidth=w;c.strokeStyle=rgb;c.stroke()}
  if(lit)c.shadowBlur=0;
 }
 c.restore();
}
