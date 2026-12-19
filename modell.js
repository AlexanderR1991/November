// November · lokale Textsuche. Die Klassen sind die redaktionellen Themen.
// Dieselbe Funktion läuft im Browser und in den isolierten Node-Prüfungen.
function trainiere(rows, lang) {
  'use strict';
  if (lang === undefined) lang = 'de';
  if (!['de','en'].includes(lang) || !Array.isArray(rows)) throw new TypeError('rows / lang');
  const de = lang === 'de';
  const compare = (a,b) => a < b ? -1 : a > b ? 1 : 0;
  const simplify = word => {
    const s = word.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ß/g,'ss');
    return de ? s.replace(/ae/g,'a').replace(/oe/g,'o').replace(/ue/g,'u') : s;
  };
  const stop = new Set((de ? `
    aber als also am an auch auf aus bei beim bin bis bist da dabei dadurch darf darfst dürfen dürfte
    das dass dem den denn der deren des die diese diesem diesen dieser dieses doch du durch ein eine
    einem einen einer eines er es etwas für geben gegen gibt haben habe hat hätte ich ihm ihn ihnen ihr
    ihre ihren ihrem ihrer ihres im in ist ja kann könnte können könnten kein keine keinen lassen machen
    man mehr mein meine meinem meinen meiner meines mich mir mit muss müsste müssen nach noch nur nicht ob oder
    ohne sein seine seinen seiner sich sie sind so soll sollen sollte sollten über um und uns unser unsere
    unter vom von vor wann warum was welche welchem welchen welcher welches wem wen wenn wer werde werden
    wie wir wird würde würden wo will wollen zu zum zur zwischen frage fragen ethik ethische ethischen moral
    moralische moralischen wäre war waren hatte dann schon wirklich immer
  ` : `
    a an and am are as at be been being both but by can could did do does for from had has have he her hers
    him his how i if in into is it its may me might more most must my of on one or our out over she should
    so some than that the their them then there these they this those to under us was we were what when
    where which who whom why will with would you your question questions ethical ethics moral about also
    just make get any another much very only really want not ought
  `).trim().split(/\s+/).map(simplify));

  // Bewusst kleine Flexionsregeln, keine vollständige Morphologie.
  function stem(s) {
    if (de) {
      const t = s.replace(/(.{4})(innen|ern|en|er|es|em|e|s)$/u,'$1');
      return t.length >= 8 && t.endsWith('licht') ? t.slice(0,-1) : t;
    }
    return s.replace(/(.{3})ies$/u,'$1y').replace(/(.{3})(?:ing|ed|s)$/u,'$1');
  }
  function words(text) {
    const result = new Map();
    for (const raw of text.match(/[\p{L}\p{M}]+/gu) || []) {
      const word = simplify(raw);
      if (stop.has(word) || (word.length < 3 && word !== (de ? 'ki' : 'ai'))) continue;
      const key = stem(word);
      if (!result.has(key)) result.set(key,raw);
    }
    return result;
  }

  const ids = new Set();
  for (const r of rows) {
    if (!Array.isArray(r) || r.length !== 5 || !r.every(s => typeof s === 'string' && s.trim())
        || ids.has(r[0])) throw new TypeError('ID / Thema / A / B / Frage');
    ids.add(r[0]);
  }
  const input = rows.slice().sort((a,b) => compare(a[0],b[0]));
  const labels = [...new Set(input.map(r=>r[1]))].sort(compare);
  const K = labels.length;
  const vocab = new Map();
  const docs = input.map(([id,label,a,b,q]) => {
    const tokens = new Map();
    // Ein mehrfach genanntes Wort zählt pro Dokument nur einmal.
    for (const [field,weight] of [[label,1.35],[a,1.2],[b,1.2],[q,1]]) {
      for (const [key,raw] of words(field)) {
        if (tokens.has(key)) continue;
        if (!vocab.has(key)) vocab.set(key,{df:0,w:new Float64Array(K)});
        const feat = vocab.get(key);
        feat.df++;
        tokens.set(key,{feat,weight,raw});
      }
    }
    return {id,label:labels.indexOf(label),tokens};
  });
  for (const feat of vocab.values()) feat.idf = Math.log(1+(docs.length+.5)/(feat.df+.5));

  function vector(tokens) {
    let n2 = 0;
    for (const t of tokens) {
      t.x = t.weight * Math.sqrt(t.feat.idf);
      n2 += t.x*t.x;
    }
    for (const t of tokens) t.x /= Math.sqrt(n2);
    return tokens;
  }
  for (const d of docs) d.vector = vector([...d.tokens.values()]);
  function logits(features) {
    const z = new Float64Array(K);
    for (const {feat,x} of features)
      for (let k=0;k<K;k++) z[k] += feat.w[k]*x;
    return z;
  }
  // Multinomiale logistische Regression, 12 feste Durchläufe. Wechselnde
  // Reihenfolge ohne Zufallsquelle. Die Verlustfunktion ist die Kreuzentropie.
  for (let epoch=0;epoch<12;epoch++) {
    const eta = .85 / (1+.12*epoch);
    for (let i=0;i<docs.length;i++) {
      const d = docs[epoch%2 ? docs.length-1-i : i];
      const p = logits(d.vector);
      const maximum = Math.max(...p);
      let sum = 0;
      for (let k=0;k<K;k++) sum += p[k] = Math.exp(p[k]-maximum);
      for (let k=0;k<K;k++) p[k] = eta*((d.label===k?1:0)-p[k]/sum);
      for (const {feat,x} of d.vector)
        for (let k=0;k<K;k++) feat.w[k] += x*p[k];
    }
  }

  // Komposita und nahe Wortformen nur bei langem gemeinsamen Teil.
  function related(a,b) {
    if (a === b) return 1;
    const [s,l] = a.length<=b.length ? [a,b] : [b,a];
    if (s.length<4) return 0;
    if (de && (l.startsWith(s)||l.endsWith(s)) && (s.length>=5||s.length/l.length>=.45)) return .66;
    let shared=0;
    while (shared<s.length && s[shared]===l[shared]) shared++;
    return shared>=5 && shared>=.74*l.length ? .62 : 0;
  }

  const byID = new Map(docs.map(d=>[d.id,d]));
  function rank(text,limit,useLabels) {
    if (typeof text!=='string' || !Number.isSafeInteger(limit) || limit<=0 || !K) return [];
    const key = text.trim().toUpperCase();
    if (byID.has(key)) return [{id:key,score:1,terms:[key]}];
    const query = [...words(text.slice(0,2000)).keys()].slice(0,48);
    if (!query.length) return [];
    const matches = new Map(), features = [];
    for (const [token,feat] of vocab) {
      let best = 0, index = -1;
      for (let j=0;j<query.length;j++) {
        const similarity = related(token,query[j]);
        if (similarity>best) { best=similarity; index=j; }
      }
      if (!best) continue;
      matches.set(token,{index,best});
      features.push({feat,weight:best===1 ? 1 : .35});
    }
    if (!features.length) return [];
    const z = useLabels ? logits(vector(features)) : new Float64Array(K);
    const hits = [];
    for (const d of docs) {
      // Pro Suchbegriff höchstens der stärkste Beleg in dieser Zeile.
      const evidence = new Map();
      for (const [token,t] of d.tokens) {
        const m = matches.get(token);
        if (!m) continue;
        const value = t.feat.idf*t.weight*m.best*m.best;
        if (value>(evidence.get(m.index)?.value || 0))
          evidence.set(m.index,{raw:t.raw,value});
      }
      if (!evidence.size) continue;
      const found = [...evidence.values()].sort((a,b)=>b.value-a.value);
      const lexical = found.reduce((s,v)=>s+v.value,0);
      const score = lexical * Math.exp(.85*Math.tanh(z[d.label]));
      hits.push({id:d.id, score, terms:found.map(v=>v.raw)});
    }
    return hits.sort((a,b)=>b.score-a.score || compare(a.id,b.id)).slice(0,limit);
  }

  function suche(text,limit=5) { return rank(text,limit,true); }
  function nachfrage(text,hits) {
    if (!hits.length) return de
      ? 'Wer ist betroffen und zwischen welchen Möglichkeiten steht die Person?'
      : 'Who is affected and what choices do they face?';
    const first = byID.get(hits[0].id);
    const other = hits.find(h=>byID.get(h.id).label!==first.label);
    if (other && other.score>=.82*hits[0].score) {
      const a = labels[first.label], b = labels[byID.get(other.id).label];
      return de ? 'Geht es eher um „'+a+'“, um „'+b+'“ oder um etwas anderes?'
        : 'Is this about “'+a+'”, “'+b+'”, or something else?';
    }
    if (hits[0].terms.length===1 && !ids.has(text.trim().toUpperCase()))
      return de ? 'Welche Entscheidung steht für die Beteiligten auf dem Spiel?'
        : 'What decision is at stake for those involved?';
    return null;
  }
  // Vor dem Kürzen der Anzeige alle Themen für die Rückfrage berücksichtigen.
  function antwort(text) {
    const treffer=suche(text,docs.length);
    return {treffer,frage:nachfrage(text,treffer)};
  }
  function rueckfrage(text){return antwort(text).frage}
  return {suche,rueckfrage,antwort,ohneThemen:(text,limit=5)=>rank(text,limit,false)};
}
