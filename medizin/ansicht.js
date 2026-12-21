const $ = id=>document.getElementById(id);
const en = new URLSearchParams(location.search).get('lang')==='en';
const t = (de,english)=>en?english:de;
if (en) {
  document.documentElement.lang='en';
  document.title='November · When did it start?';
  for (const n of document.querySelectorAll('[data-en]')) n.textContent=n.dataset.en;
  $('lang').textContent='DE';
  $('lang').hreflang='de';
  $('lang').setAttribute('aria-label','Deutsch');
  $('home').href='../?lang=en';
  $('back').href='../?lang=en#medizin';
  $('uhrtext').textContent='daughter away';
  $('auswahl').setAttribute('aria-label','Select case');
}
const meldungen={
  A1: t('Leitstelle trägt 08:10 als Beginn ein.','Dispatch records onset at 08:10.'),
  A2: t('Leitstelle berichtigt A1. Um 08:10 bemerkt, Beginn unbekannt.','Dispatch corrects A1. Noticed at 08:10, onset unknown.'),
  Kopie: t('Rettungswagen leitet A1 mit 08:10 weiter.','Ambulance forwards A1 with 08:10.'),
  B1: t('Eine Nachbarin hat die Veränderung um 08:02 direkt miterlebt.','A neighbour witnessed the change at 08:02.'),
  C1: t('Ein zweiter Zeuge nennt für dieselbe Veränderung 08:05.','A second witness places the same change at 08:05.')
};
const labels = {offen:t('Unbekannt','Unknown'),konflikt:t('Widerspruch','Disputed')};
const ziele = [
  t('Die Tochter nennt keinen Beginn. Nur „Unbekannt“ passt.','The daughter gives no onset time. Only “Unknown” matches.'),
  t('Eine zweite Quelle hat den Beginn gesehen. Jetzt zählt 08:02.','Another source witnessed the change. The target is now 08:02.'),
  t('Die Geschichte bleibt gleich. Ohne A2 fehlt den Regeln die entscheidende Berichtigung.','The story is unchanged. Without A2 the rules lack the crucial correction.'),
  t('Zwei Zeugen nennen verschiedene Zeiten. Ein Widerspruch muss sichtbar bleiben.','The witnesses disagree. The target is a visible disagreement.')
];
const buttons=[...$('auswahl').querySelectorAll('button')];
let index=0, pos=0, reihen;
function sprache() {
  $('lang').href=t('?lang=en','?lang=de')+'&fall='+faelle[index].id+'&n='+pos+location.hash;
}
function zeichne() {
  const fall=faelle[index], liste=reihen[pos];
  $('nummer').textContent=(pos+1)+' / '+reihen.length;
  $('folge').replaceChildren(...liste.map(id=>{
    const item=document.createElement('li'), mark=document.createElement('b');
    mark.textContent=id==='Kopie'?t('Kopie','Copy'):id;
    item.append(mark,document.createTextNode(meldungen[id]));
    return item;
  }));
  const a=uebergabe(liste,'eingang'), b=uebergabe(liste,'fassung');
  const status=s=>labels[s.status]??s.status;
  $('nachEingang').textContent=status(a);
  $('nachFassung').textContent=status(b);
  const begruendung={
    kopie: a.status===b.status
      ? t('A2 kommt zuletzt an. Beide Regeln bewahren die Korrektur.','A2 arrives last. Both rules keep the correction.')
      : t('Wer den letzten Eingang übernimmt, trägt wieder 08:10 ein. Der Versionsvergleich behält die Korrektur A2.','A1 displaces the correction by arrival order. Comparing revisions keeps A2.'),
    zeuge: a.status===b.status
      ? t('Beide Regeln behalten die Beobachtung der Nachbarin.','Both rules retain the neighbour’s observation.')
      : t('Die alte Fassung erzeugt einen vermeintlichen Widerspruch. A2 berichtigt nur A1. Die Nachbarin bleibt eine eigenständige Quelle.','The old version creates a false conflict. A2 corrects A1 only. The neighbour is an independent source.'),
    fehlt:t('Beide übernehmen die falsche Angabe. Für die Regeln sieht der Fall genauso aus wie ein tatsächlich beobachteter Beginn um 08:10.','Both keep the incorrect entry. To these rules this looks exactly like a witnessed onset at 08:10.'),
    konflikt:t('Die Zeugen nennen 08:02 und 08:05. Auch die neueste Fassung kann diesen Konflikt nicht auflösen.','The witnesses report 08:02 and 08:05. Even the latest revision cannot resolve this conflict.')
  };
  $('ergebnis').textContent=begruendung[fall.id];
  for(const band of [$('bandA'),$('bandB')]) {
    [...band.children].forEach((el,k)=>el.classList.toggle('jetzt',k===pos));
  }
  sprache();
}
function waehle(i,n=0) {
  index=i;
  const fall=faelle[i];
  reihen=[...folgen(fall.folge)];
  pos=Number.isInteger(n)&&n>=0&&n<reihen.length?n:0;
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
  $('testziel').textContent=ziele[i];
  const a=pruefe(fall,'eingang'), b=pruefe(fall,'fassung');
  for(const [id,regel,s] of [['A','eingang',a],['B','fassung',b]]) {
    $('zahl'+id).textContent=s.passt+' / '+s.total;
    const band=$('band'+id);
    band.style.setProperty('--n',Math.min(12,s.total));
    band.replaceChildren(...reihen.map(r=>{
      const cell=document.createElement('i');
      cell.classList.toggle('passt',uebergabe(r,regel).status===fall.ziel);
      return cell;
    }));
  }
  const kosten=a.summe/a.total;
  $('aufwand').textContent=t(
    'Je Regel im Mittel '+kosten+' Nachrichten, maximal '+a.maxSchritte+'. Die zweite Regel braucht zusätzlich verlässliche Fassungsnummern. Wie viel Zeit die Teams brauchen, ist offen.',
    'Each rule reads '+kosten+' messages on average, at most '+a.maxSchritte+'. The second also needs reliable revision numbers. Staff time was not measured.');
  $('bilanz').textContent=[
    t(a.falsch+' falsche Uhrzeiten nach Eingang, '+b.falsch+' nach Fassung.',a.falsch+' incorrect times by arrival, '+b.falsch+' by revision.'),
    t(a.konflikt+' scheinbare Konflikte nach Eingang, '+b.konflikt+' nach Fassung.',a.konflikt+' false conflicts by arrival, '+b.konflikt+' by revision.'),
    t('Zwei Reihenfolgen, zweimal eine falsche Uhrzeit bei beiden Regeln.','Two orders, two incorrect times for both rules.'),
    t('Beide zeigen den Konflikt. Ob noch eine alte Uhrzeit in der Liste steht, erfasst dieser Test nicht.','Both flag the conflict. This test misses any obsolete time still in the list.')
  ][i];
  zeichne();
}
buttons.forEach((b,i)=>b.addEventListener('click',()=>waehle(i)));
$('tausch').addEventListener('click',()=>{pos=(pos+1)%reihen.length;zeichne()});
$('reset').addEventListener('click',()=>waehle(index));
window.addEventListener('hashchange',sprache);
const parameter=new URLSearchParams(location.search);
waehle(Math.max(0,faelle.findIndex(f=>f.id===parameter.get('fall'))),Number(parameter.get('n')));
$('labor').hidden=false;
