'use strict';
function WachAnsicht(root, sprache = 'de', anschluss = null, wechsel = null) {
  const solo = !anschluss;
  const {neu, pruefe, schritt, werte, bilanz} = WachProbe;
  const text = (de,en) => sprache === 'de' ? de : en;
  let faelle = WachFaelle(sprache), i = 0, seite = 'fall';
  let akten = faelle.map(neu);
  const wahlen = f => [...f.wahl, text('Ich lasse es offen','I leave it open')];
  const beschriftung = () => text({ja:'Regel erfüllt',nein:'Bedingung fehlt',offen:'Ungeklärt'},
                                    {ja:'Rule met',nein:'Condition unmet',offen:'Unknown'});
  function zeile(parent, tag, content = '', css = '') {
    const e = document.createElement(tag);
    if (css) e.className = css;
    e.textContent = content;
    parent.append(e);
    return e;
  }
  function knopf(parent, name, fn, css = '') {
    const b = zeile(parent, 'button', name, css);
    b.type = 'button';
    b.onclick = e => { if (b.isConnected && e.detail < 2) fn() };
    return b;
  }
  function setze(feld, wert) { akten[i] = schritt(akten[i],feld,wert) }
  function zeige(ziel, nr = i) { i = nr; seite = ziel; male() }
  function zurAkte(j) {
    const z = akten[j];
    zeige(z.erst === null ? 'fall' : z.zuletzt === null ? 'probe' : 'antwort', j);
  }
  function titel(box, s) {
    const h = zeile(box,solo ? 'h1' : 'h3',s,'wTitel');
    h.tabIndex = -1;
  }
  function marke(box, s) { return zeile(box,'div',s,'wMarke') }
  function anzeigen(nurSprache = false) {
    const bar = zeile(root,'div','','wBar');
    const status = bilanz(akten);
    if (solo) zeile(bar,'strong',text('November  /  Die Wache','November  /  The Watch'),'wBrand');
    else zeile(bar,'span',text('Militär und Gewissen','Military service and conscience'),'wBrand');
    knopf(bar,text('Protokoll','Record')+'  '+status.gelesen+'/'+akten.length,()=>zeige('buch'),'wBuch');
    knopf(bar,text('EN','DE'),()=>{
      sprache = text('en','de');
      if (wechsel) wechsel(sprache);
      faelle = WachFaelle(sprache);
      male(true);
    },'wSprache').setAttribute('aria-label', text('Switch to English','Auf Deutsch wechseln'));
    const abschnitte = zeile(root,'div','','wSpur');
    abschnitte.setAttribute('role','group');
    abschnitte.setAttribute('aria-label',text('Fall wählen','Choose a case'));
    faelle.forEach((f,j)=>{
      const b = knopf(abschnitte,'',()=>zurAkte(j));
      const fertig = akten[j].zuletzt !== null;
      zeile(b,'span',(fertig ? '✓ ' : '') + '0'+(j+1),'wNum');
      zeile(b,'span',f.name);
      if (j === i && seite !== 'buch') b.setAttribute('aria-current','step');
      if (fertig) b.setAttribute('aria-label', f.name + text(' · durchgespielt',' · completed'));
    });
    if (nurSprache) root.querySelector('.wSprache').focus();
  }
  function entscheidung(box, f, erneut) {
    const k = erneut ? 'zuletzt' : 'erst';
    const feld = zeile(box,'div','','wWahl');
    feld.setAttribute('role','group');
    feld.setAttribute('aria-label',erneut ? text('Zweite Antwort','Second response') : text('Erste Antwort','First response'));
    wahlen(f).forEach((satz,j)=>{
      const b = knopf(feld,'',()=>{
        setze(k,j);
        zeige(erneut ? 'antwort' : 'probe');
      });
      zeile(b,'span',['A','B','·'][j],'wNum');
      zeile(b,'span',satz);
    });
  }
  function fall(box, f) {
    const bild = zeile(box,'div','','wAuftakt');
    const info = zeile(bild,'div');
    marke(info,f.ort);
    titel(info,f.frage);
    zeile(info,'p',f.lage);
    const art = zeile(bild,'div','','wZeichen');
    art.setAttribute('aria-hidden','true');
    // Vier eigenständige Liniensymbole für die Kapitel.
    const motiv = [
      '<path d="M75 143V82Q75 72 85 72H135Q145 72 145 82V143M75 116H145M75 122H145L154 158M75 122L66 158M84 123L90 149M136 123L130 149M76 102H144M86 78V96M95 78V96M105 78V96M115 78V96M125 78V96M134 78V96M52 159H168"/>',
      '<g transform="rotate(32 110 110)"><circle cx="92" cy="80" r="18"/><circle cx="92" cy="80" r="11"/><path d="M88 98V155H105V148H99V140H104V133H96V98M92 101V151"/><circle cx="127" cy="91" r="15"/><path d="M124 106V148H137V142H131V135H135V130H130V106M91 80Q102 29 128 91"/></g>',
      '<g transform="rotate(-10 110 110)"><path d="M55 66H165V154H55ZM62 73H158V137H62ZM62 122L93 96 114 116 126 107 158 130M96 137L133 107"/><circle cx="135" cy="87" r="7"/><path d="M77 88H105M74 91H110M76 94H106"/></g>',
      '<path d="M54 158H166M67 158V63H153V158M76 158V73H144V158M76 73L126 89V166L76 158ZM83 84L118 96V155L83 150ZM133 122H140M136 122V157M112 123H118M126 166L182 182M144 158L192 167"/>'
    ][i];
    art.innerHTML = '<svg viewBox="0 0 220 220" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><circle opacity=".45" cx="110" cy="110" r="100" stroke-width=".65"/><circle opacity=".6" cx="110" cy="110" r="92" stroke-dasharray=".1 7.12"/><path d="M110 3V19M110 201V217M3 110H19M201 110H217"/>'+motiv+'</svg>';
    entscheidung(box,f,false);
  }
  function probe(box,f,z) {
    marke(box,text('Deine erste Antwort','Your first response')+'  /  '+wahlen(f)[z.erst]);
    titel(box,text('„'+f.zitat+'“','“'+f.zitat+'”'));
    zeile(box,'div',f.stimme+text(' · im Ausgangsfall',' · in the original case'),'wZeuge');
    zeile(box,'p',f.kosten[z.erst]);
    const feld = zeile(box,'div','','wPruefung');
    marke(feld,text('Novembers Behauptung','November’s claim'));
    zeile(feld,'p',f.behauptung,'wThese');
    zeile(feld,'p',text('In der Akte steht nur „'+f.akte+'“','The file says only “'+f.akte+'”'));
    zeile(feld,'strong',f.kriterium);
    const gruppe = zeile(feld,'div','','wSchalter');
    gruppe.setAttribute('role','group');
    gruppe.setAttribute('aria-label',text('Eine Bedingung ändern','Change one condition'));
    const zeugnis = zeile(feld,'div','','wFakt');
    zeugnis.setAttribute('aria-live','polite');
    const schalter = werte.map((w,j)=>knopf(gruppe,text(['Nein','Unbekannt','Ja'],['No','Unknown','Yes'])[j],()=>{
      setze('beleg',w); update();
    }));
    function update() {
      const beleg = akten[i].beleg;
      schalter.forEach((b,j)=>b.setAttribute('aria-pressed',String(werte[j] === beleg)));
      zeugnis.replaceChildren();
      zeile(zeugnis,'p',(beleg === 'nein' ? text('Ausgangsfall','Original case') : text('Gedankenexperiment','What if'))+'  ·  '+f.belege[beleg]);
      const erg = pruefe('ja',beleg);
      const vergleich = zeile(zeugnis,'div','','wVergleich');
      for (const [label,key] of [[text('Nur die Akte','File only'),erg.vorher],[text('Mit Zusatzfrage','With the extra check'),erg.nachher]]) {
        const d = zeile(vergleich,'div');
        zeile(d,'span',label);
        zeile(d,'strong',beschriftung()[key]);
      }
    }
    update();
    const detail = zeile(feld,'details');
    zeile(detail,'summary',text('Wie prüft November?','How does November check?'));
    zeile(detail,'p',text('Die alte Regel hält den Akteneintrag allein für ausreichend. Die neue verlangt zusätzlich ein Ja auf die Frage darüber. Ein Nein verletzt die Bedingung. Bei fehlender Auskunft bleibt sie offen. Beide Regeln können etwas übersehen.','The old rule treats the file entry as sufficient. The new one also requires a yes to the question above. No means an unmet condition. Missing evidence leaves it open. Either rule can miss something.'));
    zeile(feld,'p',f.grenze,'wGrenze');
    zeile(box,'p',text('Wie antwortest du jetzt?','How do you answer now?'),'wThese');
    entscheidung(box,f,true);
    knopf(box,text('Situation nachlesen','Read the situation again'),()=>zeige('lesen'),'wText');
  }
  function antwort(box,f,z) {
    marke(box,f.ort);
    titel(box,f.zustand[z.zuletzt]);
    const pair = zeile(box,'div','','wVergleich');
    for (const [label,k] of [[text('Zuerst','First'),z.erst],[text('Jetzt','Now'),z.zuletzt]]) {
      const d = zeile(pair,'div');
      zeile(d,'span',label); zeile(d,'strong',wahlen(f)[k]);
    }
    zeile(box,'p',(z.beleg === 'nein' ? text('Ausgangsfall','Original case') : text('Annahme','Assumption')) + ' · ' + f.belege[z.beleg]);
    zeile(box,'p',f.last,'wGrenze');
    const kritik = zeile(box,'label','','wKritik');
    const check = zeile(kritik,'input');
    check.type = 'checkbox'; check.checked = z.widerspruch;
    zeile(kritik,'span',text('Ich widerspreche Novembers Prüfregel.','I challenge November’s rule.'));
    check.onchange = () => setze('widerspruch',check.checked);
    const label = zeile(box,'label',text('Was hat November übersehen?','What did November miss?'),'wNotiz');
    const input = zeile(label,'textarea');
    input.rows = 2; input.maxLength = 800; input.autocomplete = 'off'; input.spellcheck = false;
    input.value = z.einwand;
    input.placeholder = text('Freiwillig. Bitte nur Erfundenes eintragen.','Optional. Use only fictional details.');
    input.oninput = () => setze('einwand',input.value);
    const row = zeile(box,'div','','wLeiste');
    const next = faelle.map((_,j)=>(i+1+j)%akten.length).find(j => akten[j].zuletzt === null);
    knopf(row,next === undefined ? text('Protokoll lesen','Read record') : text('Nächster Fall','Next case'),
      ()=>next === undefined ? zeige('buch') : zurAkte(next),'wWeiter');
    knopf(row,text('Gegenprobe wiederholen','Repeat the test'),()=>zeige('probe'),'wText');
  }
  function glossar(f,z) {
    const b = beschriftung(), w = wahlen(f);
    const zeilen = [f.name+'  /  '+f.ort,f.frage,f.lage];
    if (z.erst === null) return [...zeilen,text('Noch nicht begonnen','Not started')];
    const erg = pruefe('ja',z.beleg);
    zeilen.push(text('Zuerst','First')+' · '+w[z.erst], f.kosten[z.erst],
      text('Ausgangsfall','Original case')+' · '+f.stimme+' — '+f.zitat,
      f.akte, text('Behauptung','Claim')+' · '+f.behauptung, f.kriterium,
      (z.beleg === 'nein' ? text('Ausgangsfall','Original case') : text('Annahme','Assumption'))+' · '+f.belege[z.beleg],
      text('Nur die Akte','File only')+' · '+b[erg.vorher],text('Mit Zusatzfrage','With the extra check')+' · '+b[erg.nachher], f.grenze);
    if (z.zuletzt !== null) zeilen.push(text('Jetzt','Now')+' · '+w[z.zuletzt], f.zustand[z.zuletzt],f.last);
    else zeilen.push(text('Zweite Antwort steht aus.','Awaiting a second response.'));
    if (z.widerspruch) zeilen.push(text('Ich widerspreche Novembers Prüfregel.','I challenge November’s rule.'));
    if (z.einwand.trim()) zeilen.push(text('Meine Notiz','My note')+' · '+z.einwand);
    return zeilen;
  }
  function buch(box) {
    const daten = bilanz(akten);
    const ende = daten.gelesen === akten.length;
    const hinweis = text('Geänderte Antworten messen keinen moralischen Fortschritt. Auch meine Zusatzfrage kannst du bestreiten.','Changing your mind is no measure of moral progress. You can challenge my extra question too.');
    marke(box,text('Persönliches Protokoll','Personal record'));
    titel(box,ende ? text('Wer prüft die Wache?','Who reviews the watch?') : text('Was bleibt offen?','What remains open?'));
    zeile(box,'p',ende ? text('Am Montag brachte Mira einen Brief mit. Am Donnerstag stand sie vor der Tür. An welchem Tag hätte sie dir am leichtesten widersprechen können?','On Monday Mira brought a letter. On Thursday she stood at the door. Which day would have made it easiest for her to challenge you?') : text('Du kannst jeden Fall wieder aufrufen und deine Antwort überdenken.','Return to any case to reconsider your response.'));
    const zahlen = zeile(box,'div','','wBilanz');
    for (const [name,n] of [[text('Abgeschlossen','Completed'),daten.gelesen],[text('Antwort geändert','Changed response'),daten.bewegt],[text('Bewusst offen','Left open'),daten.offen],[text('Beleglücken','Evidence gaps'),daten.luecken]]) {
      const teil = zeile(zahlen,'div');zeile(teil,'strong',String(n));zeile(teil,'span',name);
    }
    zeile(box,'p',hinweis);
    const kritik = faelle.filter((f,j)=>akten[j].widerspruch);
    const hinweisKritik = kritik.length
      ? text('Diese Regeln hast du angefochten','You challenged these rules')+' · '+kritik.map(f=>f.name).join(' / ')
      : text('Kein Widerspruch gegen die Regel markiert. Zustimmung bleibt offen.','No challenge to the rule was marked. Consent remains open.');
    const notizen = faelle.filter((f,j)=>akten[j].einwand.trim());
    const notizText = notizen.length
      ? text('Notizen zu','Notes on')+' · '+notizen.map(f=>f.name).join(' / ')
      : text('Keine Notizen.','No notes.');
    zeile(box,'p',hinweisKritik,'wGrenze');
    zeile(box,'p',notizText,'wGrenze');
    const ausgabe = [text('November · Die Wache · Fiktion','November · The Watch · Fiction'),hinweis,hinweisKritik,notizText];
    faelle.forEach((f,j)=>{
      const z = akten[j], zeilen = glossar(f,z);
      ausgabe.push(zeilen.join('\n'));
      const d = zeile(box,'details','','wEintrag');
      zeile(d,'summary',f.name + '  ·  ' + (z.zuletzt === null ? text('Unvollständig','Incomplete') : wahlen(f)[z.zuletzt]));
      zeile(d,'p',zeilen.slice(1).join('\n'));
      knopf(d,text('Fall öffnen','Open case'),()=>zurAkte(j),'wText');
      if (anschluss) knopf(d,text('Verwandte Frage im Archiv','Related question in the archive'),()=>anschluss(f.id),'wText');
    });
    const row = zeile(box,'div','','wLeiste');
    if (!ende) knopf(row,text('Weiterlesen','Continue'),()=>zurAkte(akten.findIndex(z=>z.zuletzt===null)),'wWeiter');
    knopf(row,text('Protokoll speichern (.txt)','Save record (.txt)'),()=>{
      const a = zeile(box,'a');
      a.href = URL.createObjectURL(new Blob([ausgabe.join('\n\n')+'\n'],{type:'text/plain;charset=utf-8'}));
      a.download = text('November-Wache.txt','November-Watch.txt');
      a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    },ende ? 'wWeiter' : 'wText');
    knopf(row,text('Neu beginnen','Restart'),()=>zeige('reset'),'wText');
  }
  function male(nurSprache = false) {
    root.lang = sprache;
    if (solo) {
      document.documentElement.lang = sprache;
      document.title = text('November · Die Wache','November · The Watch');
    }
    root.replaceChildren();
    anzeigen(nurSprache);
    const box = zeile(root,'section','','wInhalt w-'+seite);
    const f = faelle[i], z = akten[i];
    if (seite === 'fall') fall(box,f);
    if (seite === 'probe') probe(box,f,z);
    if (seite === 'antwort') antwort(box,f,z);
    if (seite === 'buch') buch(box);
    if (seite === 'lesen') {
      marke(box,f.ort); titel(box,f.frage); zeile(box,'p',f.lage);
      knopf(box,text('Zur Gegenprobe','Back to the test'),()=>zeige('probe'),'wWeiter');
    }
    if (seite === 'reset') {
      titel(box,text('Alle Antworten und Notizen aus dieser Runde löschen?','Clear all answers and notes from this round?'));
      knopf(box,text('Zurück zum Protokoll','Back to record'),()=>zeige('buch'),'wWeiter');
      knopf(box,text('Runde löschen','Clear round'),()=>{akten=faelle.map(neu);zeige('fall',0)},'wText');
    }
    zeile(root,'div',text('Fiktion · Beim Schließen gehen Eingaben verloren. Ein Download enthält auch deine Notizen.','Fiction · Closing clears your answers. Downloads include your notes.'),'wPrivat');
    if (!nurSprache) box.querySelector('.wTitel').focus({preventScroll:true});
    const dialog = root.closest('dialog');
    if (dialog) dialog.scrollTop = 0;
    else window.scrollTo(0,0);
  }
  male();
}
if (document.getElementById('wache-solo')) WachAnsicht(document.getElementById('wache-solo'));
