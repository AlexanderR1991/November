// Neun endliche Gedankenexperimente. Jede Einstellung verändert nur eine Größe.
// Keine Zufallsquelle, gespeicherten Zustände oder Aufrufe nach außen.
function labor(lang) {
  if (lang !== 'de' && lang !== 'en') throw new RangeError('de / en');
  const t = (de, en) => lang === 'de' ? de : en;
  const pair = (de, en, value) => [t(de, en), String(value)];
  const decimal = tenths => (tenths / 10).toFixed(1).replace('.', t(',', '.'));

  // Vier Plätze an vier Sommern. In jeder Runde haben alle zugelassenen
  // Kinder dieselbe Chance. Die Zahl der Zugelassenen hängt nur von der
  // Runde und der Sperrfrist ab. Alle vollständigen Folgen sind gleich häufig.
  function lottery(wait) {
    let sequences = 0, distinct = 0;
    function draw(previous) {
      if (previous.length === 4) {
        sequences++;
        if (new Set(previous).size === 4) distinct++;
        return;
      }
      const excluded = previous.slice(Math.max(0, previous.length - wait));
      for (let child = 0; child < 4; child++) {
        if (!excluded.includes(child)) draw([...previous, child]);
      }
    }
    draw([]);
    return { sequences, distinct };
  }

  return [
    {
      id: 'N004',
      title: t('Wer noch warten muss', 'Who still has to wait'),
      thesis: t('Solange alle neuen Fragen in die Sitzung passen, kommen auch alle Einwände zur Sprache.',
        'As long as the new questions fit into the meeting, every objection will get a hearing too.'),
      setup: t('Für die Redaktion bleiben 40 Minuten. Vier Menschen warten mit je einem Einwand. Zuerst liest die Runde alle neuen Fragen. Jede Frage und jeder Einwand brauchen je fünf Minuten.',
        'The editors have 40 minutes left. Four people each have one objection. The group reads all new questions first. Each question and each objection takes five minutes.'),
      label: t('Neue Fragen', 'New questions'),
      min: 1, max: 8, start: 5, control: 4,
      evaluate(x) {
        const heard = Math.min(4, 8 - x);
        return {
          numbers: [pair('Lesezeit', 'Reading time', 5 * x + ' min'),
            pair('Einwände gehört', 'Objections heard', heard + '/4'),
            pair('Einwände vertagt', 'Objections deferred', 4 - heard)],
          note: heard === 4
            ? t('Alle vier kommen heute zu Wort.', 'All four can speak today.')
            : t('Die Fragen passen in die Sitzung. Mindestens eine Person muss warten.',
              'The questions fit. At least one person has to wait.')
        };
      },
      finding: t('Ab der fünften Frage bleibt heute mindestens ein Einwand ungehört.',
        'The fifth question takes a slot that one person needed to be heard today.'),
      limit: t('Wer zuerst Zeit für Einwände reserviert, verändert den Fall. Wie dringend die Anliegen sind, bleibt offen.',
        'Reserving time for objections first changes the case. How urgent the concerns are remains open.')
    },
    {
      id: 'N012',
      title: t('Das leere Regal', 'The empty bookshelf'),
      thesis: t('Gleich viel Geld pro Kind bringt in beiden Schulen gleich viele neue Bücher pro Kind.',
        'Equal funding per pupil buys the same number of new books per pupil at both schools.'),
      setup: t('Zwei Schulklassen mit je zehn Kindern erhalten je 100 Euro. Ein Buch kostet zehn Euro. Nur die zweite Klasse muss aus diesem Geld zuerst ein Regal bezahlen.',
        'Two classes of ten pupils each receive 100 euros per class. A book costs ten euros. Only the second class has to pay for a bookshelf from this grant first.'),
      label: t('Preis des Regals in Euro', 'Bookshelf price in euros'),
      min: 0, max: 50, start: 20, control: 0,
      evaluate(x) {
        const books = Math.floor((100 - x) / 10);
        return {
          numbers: [pair('Bücher in Klasse A', 'Books in class A', 10),
            pair('Bücher in Klasse B', 'Books in class B', books),
            pair('Rest in Klasse B', 'Left in class B', (100 - x - 10 * books) + ' €')],
          note: books === 10
            ? t('Das Regal ist geschenkt. Beide Klassen können je zehn Bücher kaufen.',
              'The shelf is a gift. Each class can buy ten books.')
            : t('Schon ein Euro für das Regal nimmt der Klasse das Geld für das zehnte Buch.',
              'Even one euro spent on the shelf puts the tenth book out of reach.')
        };
      },
      finding: t('Der gleiche Zuschuss lässt einmalige Kosten unberücksichtigt.',
        'An equal grant leaves one-off costs out of the picture.'),
      limit: t('Das Regal kann jahrelang nützlich sein. Die Rechnung erfasst nur den heutigen Bücherkauf.',
        'The shelf may be useful for years. This calculation covers only the books bought today.')
    },
    {
      id: 'N036',
      title: t('Die unsichtbare Stunde', 'The invisible hour'),
      thesis: t('Wenn eine Kollegin weniger eigene Aufträge abschließt, schafft auch das Team weniger.',
        'When one colleague completes fewer orders of her own, the team gets less done too.'),
      setup: t('Ohne Hilfe schaffen Ada und Bo zehn und sechs Aufträge. Jede Stunde gemeinsamer Fehlersuche kostet Ada einen eigenen Abschluss und ermöglicht Bo zwei zusätzliche.',
        'Working separately, Ada completes ten orders and Bo six. Each hour of joint troubleshooting costs Ada one order of her own and lets Bo complete two extra orders.'),
      label: t('Stunden gemeinsamer Arbeit', 'Hours spent working together'),
      min: 0, max: 5, start: 1, control: 0,
      evaluate(x) {
        const ada = 10 - x, bo = 6 + 2 * x;
        return {
          numbers: [pair('Ada', 'Ada', ada), pair('Bo', 'Bo', bo), pair('Zusammen', 'Team total', ada + bo)],
          note: x === 0
            ? t('Ohne gemeinsame Arbeit schließen beide zusammen 16 Aufträge ab.',
              'Working separately, the two complete 16 orders in total.')
            : t('Adas Zahl sinkt. Jede gemeinsame Stunde erhöht das Teamergebnis um einen Auftrag.',
              'Ada’s count falls. Each hour together raises the team total by one order.')
        };
      },
      finding: t('Wer nur eigene Abschlüsse zählt, kann einen Beitrag übersehen, der in der Spalte des Kollegen erscheint.',
        'Counting individual completions can hide a contribution recorded in a colleague’s column.'),
      limit: t('Der zusätzliche Ertrag ist eine Annahme. Qualität und faire Anerkennung bleiben eigene Fragen.',
        'The extra output is an assumption. Quality and fair recognition are separate questions.')
    },
    {
      id: 'N060',
      title: t('Der letzte Anschluss', 'The last connection'),
      thesis: t('Wenn die gesamte Reisezeit sinkt, kommt niemand später nach Hause.',
        'If total travel time falls, nobody gets home later.'),
      setup: t('Im neuen Fahrplan sparen 1.000 Menschen je eine Minute. Zehn andere brauchen drei Minuten zum Umsteigen. Verpassen sie den letzten Bus, kostet der Fußweg jede Person 60 Minuten zusätzlich. Sonst bleibt ihre Reisezeit gleich.',
        'The new timetable saves 1,000 people one minute each. Ten others need three minutes to change buses. Missing the last bus means an extra 60 minutes on foot for each. Otherwise their journey time stays the same.'),
      label: t('Minuten zum Umsteigen', 'Minutes available to change buses'),
      min: 0, max: 6, start: 2, control: 3,
      evaluate(x) {
        const late = x < 3 ? 10 : 0;
        return {
          numbers: [pair('Später daheim', 'Home later', late),
            pair('Verlust je Person', 'Loss per delayed rider', (late ? 60 : 0) + ' min'),
            pair('Insgesamt gespart', 'Net time saved', (1000 - 60 * late) + ' min')],
          note: late
            ? t('Die Bilanz bleibt positiv. Zehn Menschen verlieren ihren letzten Bus.',
              'There is a net saving. Ten people miss their last bus.')
            : t('Drei Minuten genügen hier für den Umstieg. Niemand kommt später an.',
              'Three minutes suffice for the transfer here. Nobody arrives later.')
        };
      },
      finding: t('Die Zeitbilanz kann einen Vorteil für viele und einen großen Verlust für wenige gleichzeitig enthalten.',
        'The same total can hide small gains for many and a large loss for a few.'),
      limit: t('Das Beispiel setzt einen möglichen Fußweg voraus. Ob die Änderung zumutbar wäre, entscheidet die Summe nicht.',
        'The example assumes walking is possible. The total leaves open whether the change is acceptable.')
    },
    {
      id: 'N108',
      title: t('Vier Sommer, vier Lose', 'Four summers, four draws'),
      thesis: t('Vier gleichberechtigte Kinder bekommen bei vier fairen Verlosungen zusammen garantiert je einen Platz.',
        'Four children with equal chances at the outset are guaranteed one place each over four fair draws.'),
      setup: t('Vier Kinder wollen jeden Sommer ins Ferienlager. Es gibt jährlich einen Platz. Wer gewinnt, setzt für die gewählte Zahl an Sommern aus. Unter allen übrigen Kindern entscheidet jedes Mal das faire Los.',
        'Four children want to attend camp every summer. There is one place each year. Winners sit out the selected number of summers. Each draw gives all eligible children equal chances.'),
      label: t('Sommer Pause nach einem Gewinn', 'Summers skipped after winning'),
      min: 0, max: 3, start: 0, control: 3,
      evaluate(x) {
        const { sequences, distinct } = lottery(x);
        return {
          numbers: [pair('Mögliche Folgen', 'Possible sequences', sequences),
            pair('Alle vier kommen dran', 'All four get a place', distinct),
            pair('Jemand geht leer aus', 'Someone misses out', sequences - distinct)],
          note: sequences === distinct
            ? t('Die Pause verhindert, dass ein Kind in vier Sommern zweimal gewinnt.',
              'The waiting period prevents anyone from winning twice in four summers.')
            : t('Es gibt gleich wahrscheinliche Folgen mit und ohne Wiederholung.',
              'Equally likely sequences include both repeat winners and four different winners.')
        };
      },
      finding: t('Ohne Pause bekommt jedes Kind im Mittel einen Platz. Nur 24 von 256 möglichen Folgen verteilen alle Plätze auf verschiedene Kinder.',
        'With no waiting period, each child expects one place on average. Only 24 out of 256 sequences give all four children a place.'),
      limit: t('Die vier Kinder bleiben dieselben. Wie neu hinzukommende Kinder oder besondere Wünsche zählen sollen, bleibt offen.',
        'The same four children take part throughout. New applicants and special requests need separate consideration.')
    },
    {
      id: 'N132',
      title: t('Das übergangene Haus', 'The building left out'),
      thesis: t('Wenn 90 Prozent der Befragten zustimmen, steht die Mehrheit im Viertel fest.',
        'If 90 percent of respondents agree, a majority in the neighbourhood is certain.'),
      setup: t('18 von 20 Befragten befürworten den Umbau. Außer den Menschen eines einzigen Hauses hat die Stadt alle erreicht. Über die Stimmen aus diesem Haus ist nichts bekannt.',
        '18 out of 20 respondents support the redesign. The town reached everyone except the residents of one building. Their views are unknown.'),
      label: t('Nicht erreichte Menschen', 'Residents not reached'),
      min: 0, max: 30, start: 16, control: 15,
      evaluate(x) {
        const total = 20 + x;
        return {
          numbers: [pair('Befragte dafür', 'Respondents in favour', '18/20'),
            pair('Mindestens dafür', 'Minimum support', '18/' + total),
            pair('Höchstens dafür', 'Maximum support', (18 + x) + '/' + total)],
          note: 2 * 18 > total
            ? t('Selbst wenn alle fehlenden Stimmen dagegen wären, bliebe eine Mehrheit dafür.',
              'Support stays above half even if all missing residents oppose the plan.')
            : t('Die fehlenden Stimmen lassen sowohl eine Mehrheit dafür als auch ein Ergebnis ohne diese Mehrheit zu.',
              'The missing responses allow both a majority in favour and an outcome without one.')
        };
      },
      finding: t('Bei 16 fehlenden Stimmen ist ein Gleichstand möglich, obwohl die Befragten zu 90 Prozent zustimmen.',
        'With 16 people missing, a tie is possible even though 90 percent of respondents agree.'),
      limit: t('Die Grenzen zeigen mögliche Ergebnisse. Sie unterstellen den Abwesenden keine Meinung.',
        'The bounds show possible outcomes. They assign no opinion to absent residents.')
    },
    {
      id: 'N169',
      title: t('Eine Minute am Mikrofon', 'One minute at the microphone'),
      thesis: t('Die gleiche Redezeit reicht beiden Menschen für denselben vollständigen Antrag.',
        'The same speaking time lets both people deliver the same motion in full.'),
      setup: t('Ein Antrag hat vier kurze Sätze. Beide Personen haben je 60 Sekunden. Eine spricht jeden Satz in zehn Sekunden. Die andere setzt ihre Sätze am Sprachcomputer zusammen. Nur vollständige Sätze zählen.',
        'A motion has four short sentences. Each speaker gets 60 seconds. One takes ten seconds per sentence. The other composes each sentence on a speech device. Only complete sentences count.'),
      label: t('Sekunden je Satz am Gerät', 'Seconds per sentence on the device'),
      min: 10, max: 30, start: 16, control: 15,
      evaluate(x) {
        const complete = Math.min(4, Math.floor(60 / x));
        return {
          numbers: [pair('Ohne Gerät', 'Without device', '4/4'),
            pair('Mit Gerät', 'With device', complete + '/4'),
            pair('Fehlende Zeit', 'Extra time needed', Math.max(0, 4 * x - 60) + ' s')],
          note: complete === 4
            ? t('Beide bringen den ganzen Antrag vor.', 'Both speakers can deliver the whole motion.')
            : t('Mindestens ein Satz bleibt unvollständig oder ganz unausgesprochen.',
              'At least one sentence is left unfinished or entirely unsaid.')
        };
      },
      finding: t('Eine Sekunde mehr pro Satz reicht am Übergang von 15 auf 16 Sekunden aus, damit der vierte Satz fehlt.',
        'Moving from 15 to 16 seconds per sentence leaves the fourth sentence unfinished.'),
      limit: t('Die Zeiten sind frei gewählt. Satzanzahl misst weder Verständlichkeit noch den Einfluss auf eine Debatte.',
        'The times are fictional. Sentence counts measure neither clarity nor influence on a debate.')
    },
    {
      id: 'N180',
      title: t('Zwei Vorspiele, ein Platz', 'Two auditions, one place'),
      thesis: t('Wenn die Jury bei jeder Einzelnote einig ist, steht auch die Siegerin fest.',
        'If the judges agree on every individual mark, the winner is already settled.'),
      setup: t('Für Präzision und Zusammenspiel erhält Mira 9 und 5 Punkte, Noor 6 und 8. Die Jury legt den Anteil der Präzision in Zehnteln fest. Der Rest entfällt auf das Zusammenspiel.',
        'Mira scores 9 for precision and 5 for ensemble playing. Noor scores 6 and 8. The jury sets the weight for precision in tenths. The remainder goes to ensemble playing.'),
      label: t('Gewicht der Präzision von zehn', 'Weight for precision out of ten'),
      min: 1, max: 9, start: 4, control: 6,
      evaluate(x) {
        const mira = 9 * x + 5 * (10 - x);
        const noor = 6 * x + 8 * (10 - x);
        return {
          numbers: [pair('Mira', 'Mira', decimal(mira)),
            pair('Noor', 'Noor', decimal(noor)),
            pair('Vorn', 'In the lead', mira === noor ? t('Gleichstand', 'Tie') : mira > noor ? 'Mira' : 'Noor')],
          note: mira === noor
            ? t('Bei gleichem Gewicht teilen sich beide den ersten Platz.',
              'With equal weights, the two share first place.')
            : mira > noor
              ? t('Miras Vorsprung bei der Präzision gibt den Ausschlag.',
                'Mira’s advantage in precision tips the balance.')
              : t('Noors Vorsprung im Zusammenspiel gibt den Ausschlag.',
                'Noor’s advantage in ensemble playing tips the balance.')
        };
      },
      finding: t('Bei vier Teilen Präzision gewinnt Noor, bei sechs Mira. An den Einzelnoten hat sich nichts geändert.',
        'With four units for precision, Noor wins. With six, Mira wins. Every individual mark stays the same.'),
      limit: t('Eine vorher festgelegte Gewichtung kann die Entscheidung nachvollziehbar machen. Ihre Begründung bleibt Sache der Jury.',
        'Weights fixed in advance can make the decision easier to follow. The jury still has to justify them.')
    },
    {
      id: 'N228',
      title: t('Die leere Fehlerliste', 'The empty error log'),
      thesis: t('Wer bei gleich vielen Aufträgen mehr Fehler meldet, hat auch mehr Fehler gemacht.',
        'Given the same number of orders, the team reporting more errors must have made more errors.'),
      setup: t('Zwei Druckereien bearbeiten je 100 Aufträge. Eine spätere vollständige Prüfung findet acht Fehldrucke bei A und zwölf bei B. A hatte alle acht gemeldet. Bei B variiert die Zahl der Meldungen.',
        'Two print shops each process 100 orders. A later review of all orders finds eight misprints at A and twelve at B. A had reported all eight. The number reported by B varies.'),
      label: t('Von B gemeldete Fehldrucke', 'Misprints reported by B'),
      min: 0, max: 12, start: 3, control: 12,
      evaluate(x) {
        return {
          numbers: [pair('Gemeldet bei A', 'Reported by A', '8/8'),
            pair('Gemeldet bei B', 'Reported by B', x + '/12'),
            pair('Bei B nicht gemeldet', 'Unreported at B', 12 - x)],
          note: x < 8
            ? t('A meldet mehr und hat weniger Fehldrucke.', 'A reports more misprints and has fewer.')
            : x === 8
              ? t('Gleiche Meldezahlen verdecken vier zusätzliche Fehldrucke bei B.',
                'Equal report counts hide four extra misprints at B.')
              : t('Jetzt stimmt die Reihenfolge der Meldungen mit der späteren Prüfung überein.',
                'The order based on reports now matches the later review.')
        };
      },
      finding: t('Mit drei Meldungen steht B in der Statistik besser da, obwohl B vier Fehldrucke mehr hatte.',
        'With three reports, B looks better in the log despite having four more misprints.'),
      limit: t('Hier kennen wir alle Fehldrucke durch die Nachprüfung. Warum eine Meldung fehlt, verrät der Vergleich nicht.',
        'The follow-up review reveals every misprint here. The comparison cannot tell us why a report is missing.')
    }
  ].map(probe => ({
    ...probe,
    evaluate(x) {
      if (!Number.isInteger(x) || x < probe.min || x > probe.max) {
        throw new RangeError(probe.id + ' · ' + probe.min + '–' + probe.max);
      }
      return probe.evaluate(x);
    }
  }));
}
