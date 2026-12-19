// GEZEIT · Fiktive Filmminiatur. Freie Silhouette in dimensionslosen Bildkoordinaten.
// Die gespaltene Spitze, die zwei Lichtbögen und die Stufen der Krone wiederholen
// dieselbe Form auf drei Maßstäben. Sämtliche Flächen sind rein dekorativ.
function gezeit(m) {
  'use strict';
  const face = (points, c) => m.face(points, c);
  const stroke = (a,b,c,w=1) => m.line([a,b],c,w);
  const between = (a,b,t) => a.map((v,k) => v+(b[k]-v)*t);
  const rim = (p,c,w) => p.forEach((a,i)=>stroke(a,p[(i+1)%p.length],c,w));
  const skin = (p,q,colors) => p.forEach((a,i)=>{
    const j=(i+1)%p.length;
    face([a,p[j],q[j],q[i]],typeof colors==='string'?colors:colors[i]);
  });

  // Longitudinal facets. The centre seam keeps the deck readable at grazing angles.
  function shell(rows,sign,colors,bands,breaks=[]) {
    const sections=rows.map(([z,x,w,y,h])=>
      [[0,1.04],[.64,1],[.94,.76],[1,.34],[.93,-.33],[.54,-.84],[0,-1],
       [-.54,-.84],[-.93,-.33],[-1,.34],[-.94,.76],[-.64,1]]
        .map(([u,v])=>[sign*(x+u*w),y+v*h,z]));
    face(sections[0],'coal');
    for(let i=1;i<sections.length;i++){
      const a=sections[i-1],b=sections[i];
      skin(a,b,colors);
      for(const [side,t,color,width,start=0,end=rows.length] of bands) {
        if(i<=start||i>end)continue;
        const j=(side+1)%a.length;
        const p=between(a[side],a[j],t),q=between(b[side],b[j],t);
        stroke(between(p,q,.022),between(p,q,.978),color,width);
      }
      if(breaks.includes(i))rim(b,'coal',.74);
    }
    face(sections.at(-1), 'steel');
    return sections;
  }
  const armour=['steel','silver','steel','coal','steel','coal','coal','steel','coal','steel','silver','steel'];
  const hull=shell([
    [-.98,0,.108,.008,.072],[-.87,0,.149,.006,.097],[-.71,0,.159,.001,.108],
    [-.54,0,.163,-.006,.115],[-.36,0,.184,-.011,.125],[-.18,0,.197,-.012,.133],
    [0,0,.187,-.015,.128],[.17,0,.172,-.022,.117],[.34,0,.161,-.027,.100],
    [.46,0,.139,-.030,.077],[.52,0,.067,-.052,.049]
  ],1,armour,[[3,.31,'copper',1.45],[8,.69,'copper',1.45],[2,.47,'ice',.8,0,6],[9,.53,'ice',.8,0,6]],[1,3,5,7,9]);
  rim(hull[0],'copper',1.1);
  // Side planes swept in opposite directions, leaving two long openings to the water.
  function blade(s,rows,cap,edge) {
    const r=rows.map(([x,y,z,depth,h])=>[
      [s*x,y+h,z-depth],[s*x,y+h*.81,z+depth*.46],[s*x,y+h*.25,z+depth],
      [s*x,y-h*.60,z+depth*.88],[s*x,y-h,z-depth*.87]]);
    for(let i=1;i<r.length;i++){
      skin(r[i-1],r[i],[cap,'steel','coal','coal','steel']);
      stroke(r[i-1][2],r[i][2],edge,1.05);
    }
    face(r.at(-1),'steel');
  }
  for(const s of [-1,1]){
    blade(s,[[.09,.041,-.69,.105,.054],[.185,.044,-.72,.095,.044],
             [.26,.017,-.75,.074,.035],[.352,.011,-.77,.052,.026]],'steel','copper');
    blade(s,[[.1,.049,-.27,.152,.064],[.19,.058,-.22,.134,.056],
             [.273,.047,-.15,.095,.043],[.36,.026,-.09,.068,.035]],'silver','ice');
    blade(s,[[.106,.013,.285,.109,.052],[.191,.014,.244,.092,.046],
             [.274,.006,.172,.074,.038],[.352,-.005,.098,.056,.031]],'steel','copper');

    // Raised shoulders, dark undercut, interrupted luminous waterline.
    const fin=shell([
      [-.865,.36,.041,-.022,.052],[-.76,.359,.067,-.018,.081],
      [-.59,.357,.071,-.014,.091],[-.42,.351,.065,-.028,.079],
      [-.25,.347,.059,-.046,.072],[-.1,.344,.068,-.035,.090],
      [.07,.349,.075,-.028,.104],[.23,.355,.072,-.023,.098],
      [.39,.361,.061,-.021,.088],[.54,.369,.048,-.008,.076],
      [.68,.376,.028,.013,.052],[.815,.381,.004,.046,.017]
    ],s,['steel','bone','steel','coal','steel','coal','coal','coal','coal','steel','silver','steel'],
      [[3,.20,'ice',1.5,0,3],[3,.20,'ice',1.5,4,11],[3,.71,'copper',.87,2,11],
       [1,.62,'copper',.8,1,7],[9,.9,'ice',.89,6,11]],[1,3,5,7,9]);
    for(const i of [1,2,5,6,7,8]){
      const a=fin[i],b=fin[i+1];
      face([a[0],between(a[0],a[1],.73),between(b[0],b[1],.54),b[0]],i===5?'copper':'silver');
      stroke(a[0],b[0],'coal',1);
    }
    // A small rake of copper across the shoulders echoes the upper crown.
    for(let k=0;k<5;k++){
      const t=.14+k*.15,a=fin[2],b=fin[3];
      const p=between(a[1],b[1],t),q=between(a[2],b[2],t+.05);
      stroke(p,q,k===4?'ember':'coal',k===4?1.18:.88);
    }
    // Two unequal edges on each prong leave a cut of negative space at the prow.
    const tip=shell([
      [.145,.082,.084,-.023,.109],[.262,.087,.085,-.020,.110],
      [.381,.095,.080,-.020,.108],[.501,.106,.075,-.015,.102],
      [.623,.112,.063,-.004,.095],[.749,.105,.051,.011,.078],
      [.857,.094,.035,.026,.067],[.943,.078,.018,.047,.045],
      [1,.068,.003,.077,.022]
    ],s,['silver','bone','steel','coal','steel','coal','coal','black','coal','steel','copper','steel'],
      [[3,.22,'ice',1.32,1,8],[9,.6,'ice',1.05,3,8],[1,.1,'copper',.7,2,8],[5,.32,'copper',.75,2,7]],[2,4,6]);
    for(let i=1;i<tip.length;i++){
      stroke(tip[i-1][0],tip[i][0],i>5?'ice':'coal',.96);
      if(i<6)stroke(tip[i-1][11],tip[i][11],'ice',.81);
    }
    // Flush decorative plates on the afterdeck.
    for(let j=0;j<5;j++){
      const z=-.885+j*.045;
      const y=.103+j*.0035;
      const p=[[.015,y,z],[.089,y,z+.016],[.087,y+.003,z+.044],[.015,y+.003,z+.029]]
        .map(([x,h,d])=>[s*x,h,d]);
      face(p,j===0?'copper':'coal');
      stroke(p[0],p[1],j===3?'ice':'silver',.76);
    }
  }

  // Stacked, tapering oblique crowns with a thin band of light between layers.
  function oct(y,z,w,d,x=0) {
    return [[-.66,-1],[.66,-1],[1,-.60],[.9,.56],[.32,1],[-.32,1],[-.9,.56],[-1,-.60]]
      .map(([u,v])=>[x+w*u,y,z+d*v]);
  }
  function crown(levels,colors,top) {
    const rr=levels.map(l=>oct(...l));
    for(let i=1;i<rr.length;i++)skin(rr[i-1],rr[i],colors[i-1]);
    const roof=rr.at(-1),centre=[levels.at(-1)[4]||0,levels.at(-1)[0],levels.at(-1)[1]];
    roof.forEach((p,i)=>face([p,roof[(i+1)%8],centre],top));
    return rr;
  }
  const facet=['coal','steel','silver','steel','steel','silver','steel','steel'];
  const skirt=crown([
    [.089,-.118,.164,.466],[.13,-.126,.15,.39],
    [.143,-.132,.151,.365],[.185,-.162,.125,.318]
  ],[facet,'coal',facet],'steel');
  rim(skirt[1],'copper',1.06);
  rim(skirt[3],'coal',.88);
  const tower=crown([
    [.18,-.171,.115,.267],[.236,-.205,.099,.216],
    [.249,-.209,.098,.213],[.29,-.242,.119,.201],
    [.314,-.254,.111,.187],[.329,-.26,.092,.148]
  ],[facet,'black','coal','black',facet],'silver');
  rim(tower[1],'copper',.85);
  rim(tower[3],'ice',1.42);
  rim(tower[4],'copper',.79);
  for(const s of [-1,1]){
    const crownlet=crown([
      [.32,-.268,.038,.129,s*.046],[.356,-.297,.036,.105,s*.05],
      [.397,-.334,.022,.069,s*.062],[.455,-.398,.008,.027,s*.078]
    ],['coal','steel',facet],'copper');
    rim(crownlet[1],'copper',.84);
    const i=s===1?3:6;
    stroke(crownlet[2][i],crownlet[3][i],'ice',1.41);
    // Three inset light bars, also visible on the far-side silhouette.
    for(let k=0;k<3;k++){
      const a=tower[0],b=tower[1],j=s===1?2:6;
      const p=between(a[j],a[j+1],.26+k*.14),q=between(b[j],b[j+1],.29+k*.14);
      stroke(p,q,k===0?'ember':'coal',1.22);
    }
  }
  const crest=crown([[.109,.258,.066,.136],[.134,.25,.055,.103],
                     [.163,.22,.031,.071]],['coal',facet],'steel');
  rim(crest[1],'copper',.89);
  stroke([0,.164,.163],[0,.164,.276],'ice',1.7);
}
