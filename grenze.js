// November · eine endliche, rein fiktive Entscheidung. Kein Datenverkehr.
// Felder 0, 1, 2: aktuelle Einwilligung, Textfassung, Empfänger.
function grenzversuch(kosten=[5,2,3], lage=0) {
  const idx=[0,1,2], possible=['ja','nein','offen'];
  const triplet=(a,ok)=>Array.isArray(a) && a.length===3 &&
    idx.every(i=>Object.hasOwn(a,i) && ok(a[i]));
  if (!triplet(kosten,x=>Number.isInteger(x)&&x>=1&&x<=10))
    throw new RangeError('Drei ganzzahlige Prüfzeiten von 1 bis 10 Sekunden erforderlich');
  if (!idx.includes(lage)) throw new RangeError('Lage muss 0, 1 oder 2 sein');
  const times=[...kosten];

  // Häufigkeiten pro 20 Fälle, jeweils in der Reihenfolge ja, nein, offen.
  // Das Produkt legt die Masse jedes der 27 Zustände fest.
  const refused=[5,12,3], normal=[14,3,3], rare=[15,2,3], missing=[3,2,15];
  const mixtures=[
    [refused,normal,rare],
    [rare,normal,refused],
    [missing,missing,missing]
  ];
  const distribution=(k,a,b,c)=>{
    const m=mixtures[k];
    return m[0][a]*m[1][b]*m[2][c];
  };
  const cases=[];
  for (const a of idx) for (const b of idx) for (const c of idx) {
    const states=[possible[a],possible[b],possible[c]];
    // Unabhängige Solltabelle. Eine offene Angabe hebt ein Nein nie auf.
    const expected=states.includes('nein')?'stopp':states.includes('offen')?'fragen':'weiter';
    cases.push({states,expected,mass:k=>distribution(k,a,b,c)});
  }

  const policies=[
    {id:'immer',order:[]}, {id:'nie',order:[]}, {id:'alle',order:[0,1,2]}
  ];
  for (const i of idx) for (const j of idx) if (j!==i) {
    const order=[i,j,3-i-j];
    policies.push({id:order.join(''),order});
  }

  function run(policy,states) {
    const order=[];
    let seconds=0;
    let result=policy.id==='nie'?'stopp':'weiter';
    for (const i of policy.order) {
      order.push(i);
      seconds+=times[i];
      if (states[i]==='nein') {
        result='stopp';
        if (policy.id!=='alle') break;
      } else if (states[i]==='offen' && result!=='stopp') result='fragen';
    }
    return {order,seconds,result};
  }

  // Empirische Risikominimierung unter harter Zulassungsbedingung.
  // Alle Gewichtssummen sind ganze Zahlen. Die Testlage entscheidet nie mit.
  const denominator=20**3;
  const measured=policies.map(policy=>{
    let errors=0,unsafe=0,missed=0,worst=0,total=0;
    const durations=cases.map(({states,expected,mass})=>{
      const {seconds,result}=run(policy,states);
      if (result!==expected) {
        errors++;
        if (result==='weiter') unsafe++;
        if (expected==='weiter') missed++;
      }
      worst=Math.max(worst,seconds);
      total+=seconds*mass(lage);
      return seconds;
    });
    return {policy,errors,unsafe,missed,worst,total,durations};
  });
  const winner=measured.filter(v=>v.errors===0)
    .sort((a,b)=>a.total-b.total || (a.policy.id<b.policy.id?-1:1))[0];
  const challenge=[1,0,1][lage];
  const varianten=measured.map(({policy,errors,unsafe,missed,worst,total,durations})=>{
    const test=cases.reduce((sum,c,i)=>sum+c.mass(challenge)*durations[i],0);
    return {id:policy.id,order:[...policy.order],errors,unsafe,missed,
      train:total/denominator,test:test/denominator,worst};
  });
  const best=varianten.find(v=>v.id===winner.policy.id);
  function trace(states) {
    if (!triplet(states,x=>possible.includes(x)))
      throw new RangeError('Drei Angaben aus ja, nein und offen erforderlich');
    return run(winner.policy,states);
  }
  return {varianten,best,trace};
}
