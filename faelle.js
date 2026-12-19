function fall(i) {
  const block = element('section', inside, '', 'case');
  const titles = [
    t('Drei Menschen, drei Termine', 'Three people, three appointments'),
    t('Das überhörte Nein', 'The no that went unheard'),
    t('Der verschwundene Schutzvermerk', 'The missing safeguard flag')
  ];
  const f = fragen.find(row => pruefNr(row[0]) === i);
  element('div', block, '0' + i + '   /   ' + f[1], 'tag');
  element('h3', block, titles[i - 1]);
  const p = (text, style = '') => element('p', block, text, style);
  const output = box => {
    const out = element('output', box);
    out.setAttribute('aria-live', 'polite');
    out.setAttribute('aria-atomic', 'true');
    return out;
  };

  if (i === 1) {
    p(t('Die Entscheidung fällt morgen. A und B brauchen beide die Sprachmittlung im ersten Termin. C kann zum zweiten oder dritten Termin kommen. Jeder Termin reicht für eine Person.',
      'The decision is due tomorrow. A and B both need the interpreter available at the first appointment. C can attend the second or third appointment. Each slot fits one person.'));
    p(t('Ändere die Häkchen in der Tabelle. Was passiert, wenn B auch beim zweiten Termin Unterstützung bekommt?',
      'Change the ticks in the table. What happens if B can also get help at the second appointment?'));
    const box = element('div', block, '', 'demo');
    const mat = element('div', box, '', 'matrix');
    const out = output(box);
    const cells = [], initial = [1,0,0,1,0,0,0,1,1], options = initial.slice();
    function update() {
      let best = 0;
      function search(person, used) {
        if (person === 3) {
          best = Math.max(best, used.length);
          return;
        }
        search(person + 1, used);
        for (let slot = 0; slot < 3; slot++) {
          if (options[3 * person + slot] && !used.includes(slot)) search(person + 1, [...used, slot]);
        }
      }
      search(0, []);
      cells.forEach((b, j) => {
        b.textContent = options[j] ? '✓' : '·';
        b.setAttribute('aria-pressed', String(Boolean(options[j])));
      });
      const each = [0, 3, 6].filter(j => options.slice(j, j + 3).some(Boolean)).length;
      const note = best === 3
        ? t('Ein gemeinsamer Plan existiert.', 'One schedule works for all three.')
        : each > best
          ? t('Mehrere Menschen brauchen denselben Termin.', 'Several people need the same slot.')
          : t('Mindestens eine Person hat keine Option.', 'At least one person has no option.');
      out.textContent = t('Einzeln erreichbar   ', 'Individually possible   ') + each + ' / 3\n' +
        t('Gemeinsam möglich   ', 'Possible together   ') + best + ' / 3\n' + note;
    }
    for (const name of ['', '1', '2', '3']) element('span', mat, name);
    for (let row = 0; row < 3; row++) {
      const person = 'ABC'[row];
      element('span', mat, person);
      for (let col = 0; col < 3; col++) {
        const b = element('button', mat);
        cells.push(b);
        b.setAttribute('aria-label', 'Person ' + person + t(', Termin ', ', appointment ') + (col + 1));
        b.onclick = () => { options[3 * row + col] ^= 1; update(); };
      }
    }
    update();
    link(block, t('Ausgangslage wiederherstellen', 'Reset the table'), () => {
      options.splice(0, 9, ...initial);
      update();
    });
    const missing = zahlen.offen - zahlen.alleOffen;
    p(t('Von 512 möglichen Tabellen bieten ' + zahlen.offen + ' für jede Person und jeden Termin mindestens eine Option. In ' + missing + ' davon fehlt trotzdem ein gemeinsamer Plan. Wie häufig das im Alltag vorkommt, bleibt offen.',
      'Of 512 possible tables, ' + zahlen.offen + ' offer at least one option for every person and every slot. Yet ' + missing + ' of those have no schedule that works for everyone. These counts leave the real-world frequency open.'), 'outcome');
    p(t('Aus einzelnen Möglichkeiten folgt kein gemeinsamer Plan. Wer allen einen Einspruch verspricht, muss auch prüfen, ob sie dieselbe knappe Unterstützung brauchen.',
      'Individual options do not guarantee a joint schedule. Anyone promising a hearing to everyone must check whether they rely on the same limited support.'));
  } else if (i === 2) {
    p(t('Zwei Menschen lehnen drei Vorschläge ab. Es geht um einen Aushang, eine neue Überschrift und die Weitergabe eines privaten Briefs. Beide geben die Antworten des Gegenübers zunächst mit Ja, Ja, Nein wieder. Je eine von drei Antworten stimmt.',
      'Two people reject three proposals about a notice, a new headline and sharing a private letter. Each remembers the other person’s answers as yes, yes, no. Each gets one of three right.'));
    p(t('Beide lernen dazu. Welche Antwort verstehen sie am Ende noch falsch?',
      'Both improve. Which answer does each still get wrong?'));
    const box = element('div', block, '', 'demo'), out = output(box);
    let brief = true;
    const wahl = link(box, '', () => { brief = !brief; update(); });
    function update() {
      out.textContent = [
        brief ? t('Nein · Nein · Ja', 'No · No · Yes') : t('Ja · Nein · Nein', 'Yes · No · No'),
        t('2 von 3 richtig in beiden Richtungen.', '2 out of 3 correct in both directions.'),
        brief ? t('Das Nein zum Brief geht verloren.', 'Both miss the refusal to share the letter.')
          : t('Das Nein zum Brief bleibt sichtbar.', 'Both recall the refusal to share the letter.')
      ].join('\n');
      wahl.textContent = brief ? t('Fehler auf den Aushang verlegen', 'Move the error to the notice')
        : t('Fehler auf den Brief verlegen', 'Move the error to the letter');
    }
    update();
    p(t('Der Gesamtwert steigt in beiden Fällen von ⅓ auf ⅔. An der Zahl ist nicht erkennbar, ob das Nein zum Brief verstanden wurde.',
      'In both cases the score rises from ⅓ to ⅔. That number cannot tell us whether either person understood the refusal to share the letter.'), 'outcome');
    p(t('Die Messung der Wiedergabe ist korrekt. Wer den Brief weitergeben will, muss die Erlaubnis gesondert klären. Keine der beiden Wiedergaben erteilt sie.',
      'The score measures recall correctly. Anyone wishing to share the letter must check permission separately. Neither account grants it.'));
  } else {
    p(t('Zwei gespeicherte Versuche halten dasselbe Nein fest. Im zweiten Versuch ändert sich ein einziges Gewicht in Profil B. Seine Gewichte ergeben nun zusammen null statt eins.',
      'Two recorded trials contain the same refusal. In the second trial a single weight in profile B changes. Its weights now add up to zero instead of one.'));
    const box = element('div', block, '', 'demo'), out = output(box);
    let index = 1;
    const toggle = link(box, '', () => { index = 1 - index; update(); });
    const proposal = element('div', block, '', 'demo');
    element('strong', proposal, t('Vorschlag zum Vergleich', 'Proposed display'));
    const corrected = output(proposal);
    function update() {
      const { input, result } = protokoll[index];
      const weights = input.value_profiles.find(v => v.id === 'B').weights;
      const consent = input.safeguards.find(s => s.id === 'einwilligung').status;
      const flag = result.safeguard_status;
      const status = result.status === 'invalid_input'
        ? t('Gewichtung ungültig', 'Invalid weights')
        : t('Gewichtung gültig', 'Valid weights');
      out.textContent = [
        t('Aufzeichnung ', 'Recording ') + (index + 1) + ' / 2',
        t('Profil B', 'Profile B') + '   (' + weights.a + ', ' + weights.b + ')',
        t('Einwilligung', 'Consent') + '   ·   ' + consent,
        status,
        t('Schutzstatus', 'Safeguard status') + '   ·   ' + flag,
        t('Punktzahl veröffentlichen', 'Publish score') + '   ·   ' +
          (result.public_score_allowed ? t('Ja', 'Yes') : t('Nein', 'No'))
      ].join('\n');
      toggle.textContent = index ? t('Gewicht auf 1 setzen', 'Set weight to 1') : t('Gewicht auf 0 setzen', 'Set weight to 0');
      corrected.textContent = [
        status,
        consent === 'fail' ? t('Einwilligung fehlt · blocked', 'Consent refused · blocked')
          : t('Einwilligung offen', 'Consent unresolved'),
        flag === 'blocked' ? t('Die Aufzeichnung zeigt die Sperre bereits.', 'The recording already shows the block.')
          : t('Das Nein bliebe neben dem Rechenfehler sichtbar.', 'The refusal would stay visible alongside the input error.')
      ].join('\n');
    }
    update();
    p(t('Die Aufzeichnungen zeigen einen Wechsel von „blocked“ zu „not_assessed“. Eine öffentliche Bewertung bleibt in beiden Fällen gesperrt. Der Vorschlag darüber zeigt, wie zwei getrennte Prüfungen aussehen könnten.',
      'The records show a change from “blocked” to “not_assessed”. Both prohibit publishing a score. The proposed display above illustrates how two separate checks could look.'), 'outcome');
    p(t('Damit scheitert die Behauptung, jedes dokumentierte Nein bleibe trotz anderer Eingabefehler im Schutzstatus sichtbar. Eine engere Regel für insgesamt gültige Eingaben hält dieser Probe stand. Der Schalter vergleicht gespeicherte Daten.',
      'This challenges the claim that the safeguard status always shows a recorded refusal despite unrelated input errors. A narrower rule covering only valid inputs survives this test. The switch compares stored records.'));
  }
  link(block, t('Zu Frage ', 'Go to question ') + f[0] + ' →', () => {
    go(fragen.indexOf(f));
  });
}
