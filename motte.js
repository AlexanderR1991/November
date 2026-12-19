/* MOTTE · Eine erfundene Flügelskulptur aus gefalteten, dunklen Flächen.
   Die Farben der beiden offenen Augen kehren sich im Schweif um. */
function motte(m) {
  const tau = 2 * Math.PI;
  const mix = (a,b,f) => a+(b-a)*f;
  const between = (a,b,f) => a.map((v,k)=>mix(v,b[k],f));
  const line = (a,b,c,w) => m.line([a,b],c,w);
  const quad = (a,b,c,d,mat) => m.face([a,b,c,d],mat);
  const lower = (a,h) => [a[0],a[1]-h,a[2]];

  // Die Falten laufen wie Adern über die Flügel. Die äußeren Spitzen
  // lösen sich an den Hinterkanten in drei unabhängige Silhouetten auf.
  const vorn = [
    [.045,.044,.466,-.305], [.137,.046,.388,-.273],
    [.218,.029,.306,-.242], [.300,.026,.246,-.228],
    [.385,.039,.191,-.213], [.470,.057,.136,-.212],
    [.555,.079,.077,-.218], [.640,.105,.018,-.227],
    [.751,.141,-.079,-.251], [.850,.183,-.173,-.318],
    [.936,.234,-.305,-.410], [1,.280,-.473,-.477]
  ];
  const hinten = [
    [.055,-.008,-.099,-.349],[.143,-.019,-.132,-.362],
    [.228,-.013,-.179,-.383],[.321,-.007,-.211,-.437],
    [.424,.011,-.223,-.519],[.545,.043,-.247,-.570],
    [.625,.062,-.259,-.591],[.700,.078,-.300,-.578],
    [.797,.095,-.416,-.521],[.892,.098,-.526,-.53]
  ];
  const schweif = [
    [.066,-.016,-.182,-.419],[.135,-.026,-.289,-.449],
    [.205,-.041,-.372,-.506],[.284,-.055,-.437,-.598],
    [.358,-.083,-.516,-.678],[.409,-.116,-.621,-.734],
    [.421,-.134,-.762,-.767]
  ];

  for (const s of [-1,1]) {
    function fluegel(stations,art) {
      const ft = [0,.032,.075,.22,.52,.84,.945,1];
      const falte = [0,.02,.036,.10,.118,.043,.012,0];
      const f = art===0 ? ft : [0,.054,.21,.65,.93,1];
      const h = art===0 ? falte : [0,.04,.113,.065,.016,0];
      const top = stations.map(([x,y,a,b]) => f.map((v,j)=>
        [s*x,y+(a-b)*h[j],mix(a,b,v)]));
      const boden = top.map((r,i) => r.map((p,j) =>
        lower(p,.002+(stations[i][2]-stations[i][3])*(.024+1.18*h[j]))));
      const anstrich = [
        ['silver','coal','steel','steel','coal','steel','black'],
        ['copper','steel','coal','steel','black'],
        ['steel','coal','steel','coal','black']
      ][art];
      for(let i=0;i<top.length-1;i++){
        const a=top[i],b=top[i+1],u=boden[i],v=boden[i+1];
        const last=f.length-1;
        for(let j=0;j<last;j++){
          if(!art && i>=3 && i<7 && (j===3||j===4))continue;
          let mat=anstrich[j];
          if (!art && j===0 && (i<2||i===7||i>9))mat='copper';
          if (!art && j===5 && (i===6||i===2))mat='coal';
          if (art===1 && j===2 && i===6)mat='steel';
          quad(a[j],b[j],b[j+1],a[j+1],mat);
          if ((!art && j===2 && i>0 && i!==7) ||
              (art===1 && j===3 && i>=3 && i!==5) ||
              (art===2 && j===1 && i<4)) {
            const R=t=>between(a[j],a[j+1],t),S=t=>between(b[j],b[j+1],t);
            line(R(.18),S(.18),art===2?'ember':'ice',art===0?1.12:.84);
            line(R(.40),S(.40),'silver',.46);
          }
          if(i===2||i===7||i===9)line(a[j],a[j+1],'black',.8);
        }
        // Schmale Facetten an den Schnittkanten.
        for (const j of [0,last]) quad(a[j],b[j],v[j],u[j],j?'black':'steel');
        const mid=art===0?4:2;
        quad(u[0],v[0],v[mid],u[mid],'coal');
        quad(u[mid],v[mid],v[last],u[last],'black');
        if(!art&&i>1&&i<10)line(a[6],b[6],i===6?'ember':'copper',.8);
        if(art===1&&i<7)line(a[2],b[2],'silver',.48);
      }
      if(art)return;

      // Ein offenes, in die Haut eingelassenes Auge auf jeder Seite.
      // Kein darübergelegtes Abzeichen – die Ringe sind die Fläche.
      const ort = (u,v,relief=0) => {
        const k=5+2*u, i=Math.max(3,Math.min(6,Math.floor(k)));
        const chord=r=>v<0?between(r[3],r[4],1+v):between(r[4],r[5],v);
        const p=between(chord(top[i]),chord(top[i+1]),k-i);
        p[1]+=relief;
        return p;
      };
      const count=24, augen=[];
      for(let j=0;j<count;j++){
        const t=tau*j/count, c=Math.cos(t), d=Math.sin(t);
        const x=c/Math.max(Math.abs(c),Math.abs(d)),y=d/Math.max(Math.abs(c),Math.abs(d));
        const innen=(r,hoehe)=>ort(c*r,.82*d*r*(1-.39*Math.abs(c))+.13*c*r,hoehe);
        augen.push([ort(x,y),innen(.965,0),innen(.796,.006),innen(.745,.006),
          innen(.708,.003),innen(.540,-.004),innen(.498,-.004),innen(.207,-.013)]);
      }
      for(let j=0;j<count;j++){
        const a=augen[j],b=augen[(j+1)%count];
        const lack=[j<12?'coal':'steel','coal','copper',j>=20&&j<23?'black':'ice','black','steel','coal'];
        for(let k=0;k<7;k++)quad(a[k],b[k],b[k+1],a[k+1],lack[k]);
        m.face([a[7],b[7],ort(0,0,-.013)],j<12?'black':'steel');
        if(j>=20&&j<23)line(a[2],b[2],'ember',1.45);
        if(j%3===0)line(a[5],a[6],'silver',.7);
      }
    }
    fluegel(schweif,2);fluegel(hinten,1);fluegel(vorn,0);
  }

  // Langgezogener, facettierter Mittelkörper.
  const profile=[
    [-.595,.005,.046,.015],[-.424,.048,.083,-.033],
    [-.314,.090,.123,-.058],[-.211,.119,.149,-.081],
    [-.093,.138,.169,-.085],[.059,.155,.184,-.092],
    [.181,.146,.173,-.089],[.295,.123,.149,-.071],
    [.394,.094,.112,-.048],[.483,.066,.081,-.026],
    [.574,.032,.049,-.003],[.650,.003,.026,.023]
  ];
  for (const s of [-1,1]){
    const rippen=profile.map(([z,w,y,b])=>[[0,y,z],[s*w*.29,y*.954,z],[s*w*.75,y*.72,z],
      [s*w,y*.35,z],[s*w*.84,b*.56,z],[0,b,z]]);
    for(let i=0;i<rippen.length-1;i++){
      const a=rippen[i],b=rippen[i+1];
      const farben=[i>=4&&i<9?'black':'steel',i===4||i===7?'steel':'coal','steel','coal','black'];
      for(let k=0;k<5;k++){
        quad(a[k],b[k],b[k+1],a[k+1],farben[k]);
        if(i===3||i===8)line(a[k],a[k+1],'black',.8);
      }
      line(a[1],b[1],i>=4&&i<9?'copper':'silver',.86);
      line(a[2],b[2],i===4||i===5||i===8||i===9?'ember':'black',i===8?1.9:.95);
      if(i>=7)line(a[3],b[3],'ice',1.28);
      if(s>0&&i<4) line(a[0],b[0],'ice',.88);
    }
  }
}
