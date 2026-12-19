/* November. Eine Fläche aus Längengrad, Höhe und lokalem Relief.
   Die Linien entstehen vollständig aus Funktionen. Keine Bildvorlage,
   Messdaten, Texturen oder Zuordnung zu einer realen Person. */
function maske(){
 const {sin,cos,sqrt,exp,PI,abs,pow}=Math;
 // Höhe, halbe Breite, vorderer Radius, Versatz zur Drehachse
 const knoten=[[-239,1,1,-2],[-232,50,45,-1],[-213,94,83,4],[-175,134,119,4],[-120,154,144,6],[-68,159,153,5],[-31,156,151,1],[9,159,147,1],[40,153,144,0],[84,137,142,-5],[130,119,141,-12],[167,100,142,-14],[194,72,131,-4],[215,42,99,29],[226,5,21,106]];
 function forme(h){
  const k=knoten.findIndex(v=>v[0]>=h),l=knoten[k-1],r=knoten[k],a=knoten[Math.max(0,k-2)],d=knoten[Math.min(k+1,knoten.length-1)];
  const v=(h-l[0])/(r[0]-l[0]),u=1-v;
  return [1,2,3].map(i=>l[i]*u*u*(1+2*v)+r[i]*v*v*(3-2*v)+v*u*(r[0]-l[0])*(u*(r[i]-a[i])/(r[0]-a[0])-v*(d[i]-l[i])/(d[0]-l[0])));
 }
 function relief(x,y){
  const a=abs(x),e=a-64;
  const g=(dx,dy,w,h)=>exp(-((dx/w)**2+(dy/h)**2));
  const eye=y+24+.115*e, lip=y-118+.085*a+2*cos(a*.19)*exp(-a*a/580);
  return 15*g(e,eye+35+.006*e*e,51,17)-22*g(e,eye,46,26)
   +10*g(e,eye,31,14)-10*g(e,eye+6-.008*e*e,32,3.8)+4*g(e,eye-9+.005*e*e,28,5)
   +18*g(a-79,y-25+.28*e,49,32)-9*g(a-100,y-83,43,41)
   +35*g(a,y-16,20,65)+37*g(a,y-55,25,23)+15*g(a-21,y-62,13,12)
   -12*g(a-14,y-70+.23*(a-13),8,4)-6*g(a,y-78,19,6)
   +10*g(a,y-106,61,44)-4*g(a,y-89,6,14)+9*g(a-11,lip+7,27,6)
   -8*g(a,lip,44,2.4)+14*g(a,lip-9,33,8)-7*g(a,lip-25,33,8)
   -6*g(a-45,lip,8,7)+12*g(a,y-182,52,29);
 }
 const rows=[], strands=[];
 for(let i=0;i<148;i++){
  const h=-238+463*i/147, [w,reach,off]=forme(h), pts=[];
  for(let j=0;j<=176;j++){
   const a=(j/176-.5)*3.95,u=cos(a),x=w*sin(a);
   const y=h+(1-u)*(-18*exp(-((h-152)**2)/3600)+7*sin(h*.035));
   const z=off+reach*Math.sign(u)*pow(abs(u),.82)+Math.max(u,0)*relief(x,y);
   pts.push([x,y,z,a]);
  }
  rows.push(pts);
 }
 for(let j=2;j<=174;j+=3)strands.push(rows.map(row=>row[j]));
 return function dessine(c,time){
  const turn=-.53+.22*sin(time*.45),ca=cos(turn),sa=sin(turn),pitch=.015+.068*cos(time*.46),cp=cos(pitch),sp=sin(pitch);
  const breath=.5+.5*cos(time*.62);
  function stroke(points,from,to,key,opacity,width){
   c.beginPath();
   for(let j=from;j<=to;j++){
    const [x,y,z,a]=points[j],tail=Math.max(0,(a-.81)/1.21)**2;
    const wave=sin(y*.036+a*3+time*.83)+.68*sin(y*.048-time*.51);
    const dx=x+tail*(34+13*wave),dz=z-tail*(9+10*wave);
    const X=dx*ca+dz*sa,Y=y*cp-(dz*ca-dx*sa)*sp,depth=(dx*sa*-1+dz*ca)*cp+y*sp;
    const f=1.045+.00047*depth;
    const px=320+f*(X+.05*Y),py=322+f*(Y-.05*X)+tail*13*wave;
    if(j===from)c.moveTo(px,py);else c.lineTo(px,py);
   }
   c.globalAlpha=opacity;c.strokeStyle=key;c.lineWidth=width;c.stroke();
  }
  const steel=c.createLinearGradient(98,180,510,460);
  for(const [x,color] of [[0,'#527d9d'],[.32,'#bcdef1'],[.52,'#d7e6ea'],[.74,'#6d93b1'],[1,'#36516b']])steel.addColorStop(x,color);
  const sun=c.createLinearGradient(270,165,490,470);
  for(const [x,color] of [[0,'#6b4c40'],[.28,'#fdac7f'],[.59,'#f88750'],[1,'#a43d22']])sun.addColorStop(x,color);
  for(const [i,row] of rows.entries()){
   const p=i/(rows.length-1), intensity=pow(sin(PI*p),.43), hit=exp(-(((i-66)/7)**2))+.5*exp(-(((i-113)/6)**2));
   stroke(row,9,38,steel,.10*intensity,.7);
   stroke(row,38,124,steel,(.53+.06*breath+.2*hit+.12*cos(i*.118+time*.65))*intensity,i%13===0?1.38:.87);
   stroke(row,124,176,sun,(.34+.16*sin(.104*i-time*.6))*intensity,i%13===0?1.28:.89);
  }
  for(const [j,line] of strands.entries()){
   if(j<10)continue;
   stroke(line,0,line.length-1,j<41?steel:sun,(j%4===0?.34:.145),j%4===0?.83:.62);
  }
  c.globalAlpha=1;
 };
}
