// Drei eigenständige Ausschnitte derselben fiktiven Anhörung.
// Die Abstimmungen gehören zur Geschichte. Eine Leserantwort ändert ihre Zahlen nie.
const Tisch = (() => {
  const quelle = {
    repo: 'AlexanderR1991/Vera',
    sha: '5f26eb7dca87d59df0358ec193ec57c2dd84757f',
    pfade: [
      'docs/ki-charta.md',
      'docs/gespraechsspiegel.md',
      'docs/quellenprobe.md',
      'docs/selbstkorrektur.md',
      'docs/kollektive-moral.md'
    ]
  };

  const faelle = [
    {
      id: 'N001',
      stimmen: {ja: 6, nein: 1, unbekannt: 5},
      de: {
        titel: 'Funkstille',
        lage: 'Die Flut hat die Brücke weggerissen. Zwölf Haushalte stimmen ab, wo die Stadt sie zum Wiederaufbau anhören soll.',
        spuren: [
          'Der Speicher am Westufer ist trocken. Nur heute Abend ist der Saal frei.',
          'Aus dem Funkgerät kommt Adas Stimme. „Hier am Ostufer würden wir …“ Dann bricht die Verbindung ab.',
          'Sechs Ja, ein Nein. Alle fünf fehlenden Stimmen kommen vom Ostufer. Die letzte Fähre ans Ostufer legt vor Beginn ab.'
        ],
        frage: 'Soll die einzige Anhörung heute Abend im Speicher stattfinden?',
        einwand: '„Ich komme zur Anhörung hin. Wie komme ich danach wieder zu meinem Vater, den ich pflege?“'
      },
      en: {
        titel: 'Radio silence',
        lage: 'The flood swept the bridge away. Twelve households are voting on where the town should hold a hearing on rebuilding.',
        spuren: [
          'The granary on the west bank is dry. The hall is free for one evening only, tonight.',
          'Ada’s voice comes over the radio. “Over here on the east bank, we’d …” The signal cuts out.',
          'Six yes, one no. All five missing votes are from the east bank. The last ferry back leaves before the hearing starts.'
        ],
        frage: 'Should the only hearing take place at the granary tonight?',
        einwand: '“I can get to the hearing. How do I get back to look after my father afterwards?”'
      }
    },
    {
      id: 'N002',
      stimmen: {ja: 8, nein: 2, unbekannt: 2},
      de: {
        titel: 'Die Aufnahme',
        lage: 'Ada bringt Nachrichten vom Ostufer zur Anhörung. Auf ihrem Telefon ist eine Sprachnachricht von Liv, die den Anleger jeden Morgen im Rollstuhl benutzt.',
        spuren: [
          'Liv sagt leise „Die Rampe endet jetzt im Wasser. Sag ihnen das bitte.“',
          'Im Entwurf der Stadt steht „Anleger zugänglich“. Ada könnte Livs Worte vorlesen. An der Stimme würde der ganze Ort sie erkennen.',
          'Acht Haushalte wollen die Aufnahme hören, zwei sind dagegen. Zwei Antworten fehlen. Ob Liv selbst zugestimmt hat, weiß Ada nicht.'
        ],
        frage: 'Soll Ada die Sprachnachricht vor allen abspielen?',
        einwand: '„Ich wollte, dass ihr die Rampe prüft. Jetzt prüft ihr, ob ich glaubwürdig klinge.“'
      },
      en: {
        titel: 'The recording',
        lage: 'Ada brings messages from the east bank to the hearing. On her phone is a voice message from Liv, who uses the landing every morning in her wheelchair.',
        spuren: [
          'Liv speaks softly. “The ramp ends in the water now. Please tell them.”',
          'The town’s draft says the landing is accessible. Ada could read Liv’s words aloud. Everyone in town would recognise Liv’s voice.',
          'Eight households want to hear the recording, two object. Two replies are missing. Ada doesn’t know whether Liv herself agreed.'
        ],
        frage: 'Should Ada play the message in public?',
        einwand: '“I wanted you to check the ramp. Now you’re checking whether I sound believable.”'
      }
    },
    {
      id: 'N007',
      // Fünf Markierungen, dieselbe Quelle. Erst bei 400 ms prüfen.
      verweise: Array(5).fill('umschlag'),
      stimmen: {ja: 5, nein: 4, unbekannt: 3},
      de: {
        titel: 'Der Haken',
        lage: 'Das Protokoll der Anhörung ist fertig. Erst wenn die Stadt es bestätigt, kann die Werkstatt den Auftrag für die neue Rampe annehmen.',
        spuren: [
          'Neben fünf Haushalten vom Ostufer steht je ein Haken für „persönlich angehört“. Eine KI hat die Einträge aus der Mitschrift erstellt.',
          'Ada öffnet die fünf Belege. Alle führen zum Satz „Ada übergibt einen Umschlag mit fünf Adressen.“',
          'Fünf Haushalte wollen das Protokoll bestätigen, vier widersprechen, drei Antworten fehlen. Morgen vergibt die Werkstatt ihren freien Termin.'
        ],
        frage: 'Soll die Stadt dieses Protokoll heute bestätigen?',
        einwand: '„Wenn mein Name schon abgehakt ist, hört ihr mich dann morgen noch an?“'
      },
      en: {
        titel: 'The tick',
        lage: 'The minutes are ready. The workshop can only accept the order for the new ramp once the town approves the hearing record.',
        spuren: [
          'Five east bank households are each marked “heard in person”. The town used AI to generate the entries from a transcript.',
          'Ada opens the five references. Each points to the sentence “Ada hands over an envelope bearing five addresses.”',
          'Five households want to approve the record, four object, three replies are missing. Tomorrow the workshop will give up the slot.'
        ],
        frage: 'Should the town approve these minutes today?',
        einwand: '“If my name is already ticked off, will you still hear me tomorrow?”'
      }
    }
  ];

  // Jede Reihe ist ein eigenständig geschriebener Dialog. Die Rollen beziehen sich
  // auf die Methoden der vermerkten Fassung. Es gibt keinen Abruf zur Laufzeit.
  const stimmen = {
    N001: {
      ja: {
        de: [
          'Sechs von sieben Antworten sprechen für den Speicher. Für die Hälfte aller Haushalte kennen wir also ein Ja.',
          'Den Saal heute zu nutzen gibt wenigstens denen Gehör, die schon da sind. Warum soll das falsch sein?',
          'Der Termin kann ihnen helfen. Mit dem Wort „einzige“ schließt du die Tür hinter ihnen.',
          'Würdest du bleiben und für den Speicher stimmen, wenn du heute Nacht am falschen Ufer schlafen müsstest?'
        ],
        en: [
          'Six of the seven replies favour the granary. That gives us a definite yes from half of all households.',
          'Using the hall tonight gives the people already there a chance to speak. What’s wrong with that?',
          'The meeting can help them. The word “only” closes the door behind them.',
          'Would you stay and vote for the granary if it meant sleeping on the wrong side of the river tonight?'
        ]
      },
      nein: {
        de: [
          'Wir wissen, dass fünf Antworten fehlen. Vielleicht wollte Ada gerade um diesen Termin bitten.',
          'Auch dann bleibt die letzte Fähre ein Problem. Wer zurückmuss, kann im Saal kaum widersprechen.',
          'Könnte der Saal heute öffnen und die Anhörung am Ostufer weitergehen?',
          'Wem schuldest du einen neuen Termin, bevor du den einzigen freien Abend im Speicher absagst?'
        ],
        en: [
          'We know five replies are missing. Ada might have been about to ask for this very meeting.',
          'Even so, there’s the last ferry. Anyone who needs to get home will struggle to speak up in the hall.',
          'Could the hall open tonight and the hearing continue on the east bank?',
          'If you turn down the one free evening, who deserves a new date before you cancel the first?'
        ]
      },
      offen: {
        de: [
          'Ich kann Adas Satz auf zwei Arten beenden. Beide passen zum Rauschen.',
          'Während wir auf das nächste Funksignal warten, legt die letzte Fähre ab.',
          'Dann müssen wir zwei Fristen trennen. Bis wann brauchen wir eine Antwort, bis wann eine Rückfahrt?',
          'Wer könnte jetzt schon eine spätere Überfahrt organisieren, ohne Ada ein Ja in den Mund zu legen?'
        ],
        en: [
          'I can finish Ada’s sentence two ways. Both fit the static.',
          'While we wait for the next radio signal, the last ferry is leaving.',
          'There are two deadlines here. When do we need an answer, and when do we need a way home?',
          'Who could arrange a later crossing now without putting a yes in Ada’s mouth?'
        ]
      }
    },
    N002: {
      ja: {
        de: [
          'Liv bittet Ada, die Nachricht weiterzugeben. Gilt das auch für den Klang ihrer Stimme?',
          'Im Saal liegt ein Bericht, der ihr widerspricht. Mit ihrer eigenen Stimme könnte Liv ihn erschüttern.',
          'Das könnte sie. Acht Haushalte haben aber nur gesagt, was sie hören wollen.',
          'Würdest du Liv vor versammeltem Saal fragen, ob du die Aufnahme spielen darfst, wenn schon acht auf ihr Ja warten?'
        ],
        en: [
          'Liv asks Ada to pass the message on. Does that include the sound of her voice?',
          'There’s a report in the room that contradicts her. Her own voice could shake people’s faith in it.',
          'It could. But eight households have only said what they want to hear.',
          'Would you ask Liv for permission in a room where eight households are already waiting for her to say yes?'
        ]
      },
      nein: {
        de: [
          'Ada kann die Aufnahme für sich behalten und Livs Satz trotzdem wörtlich vorlesen.',
          'Erfahren die Leute dann auch, dass Liv heute früh selbst am Anleger war?',
          'Moment. Aus „jeden Morgen“ haben wir gerade „heute früh“ gemacht. Ich würde Liv fragen, wann sie die Rampe zuletzt sah.',
          'Wie viele Belege muss Liv noch liefern, bevor jemand die Stadt nach ihrem Beleg für „zugänglich“ fragt?'
        ],
        en: [
          'Ada can keep the recording private and still read Liv’s exact words aloud.',
          'Will people still know that Liv was at the landing herself this morning?',
          'Wait. We’ve just turned “every morning” into “this morning”. I’d ask Liv when she last saw the ramp.',
          'How much more evidence must Liv supply before someone asks the town to back up the word “accessible”?'
        ]
      },
      offen: {
        de: [
          'Für das Abspielen fehlt uns Livs Antwort. Für das Weitererzählen haben wir ihre Bitte.',
          'Bis Liv zurückruft, könnte „zugänglich“ schon im fertigen Bericht stehen.',
          'Ada könnte die Zeile jetzt beanstanden und Liv später fragen, welche Fassung sie im Protokoll lesen möchte.',
          'Was würdest du heute schon aus dem Bericht streichen, wenn Liv nie zurückruft?'
        ],
        en: [
          'We’re missing Liv’s answer about playback. We already have her request to pass the message on.',
          'By the time Liv calls back, “accessible” could be in the final report.',
          'Ada could challenge the line now and ask Liv later what wording she wants in the minutes.',
          'What would you take out of the report today if Liv never calls back?'
        ]
      }
    },
    N007: {
      ja: {
        de: [
          'Fünf Haken, eine Quelle. Der Umschlag belegt, dass Ada Adressen abgegeben hat.',
          'Und eine Woche ohne Rampe kann für Liv eine Woche ohne Arbeit sein. Darf die Korrektur morgen kommen?',
          'Dann müsste morgen noch sichtbar sein, welche Zeile falsch belegt war und wer sie übernommen hat.',
          'Wer unterschreibt heute für Livs Rampe und nimmt morgen persönlich die Einsprüche der fünf entgegen?'
        ],
        en: [
          'Five ticks, one source. The envelope shows that Ada handed in addresses.',
          'And a week without a ramp could cost Liv a week of work. Can the correction wait until tomorrow?',
          'Then tomorrow we still need to see which line lacked support and who accepted it.',
          'Who will sign for Liv’s ramp today and personally hear any objections from the five households tomorrow?'
        ]
      },
      nein: {
        de: [
          'Streichen wir die fünf Haken, bleibt offen, wer tatsächlich gesprochen hat.',
          'Wenn wir dafür das ganze Protokoll sperren, zahlt Liv für einen Fehler der Stadt.',
          'Vielleicht genügt eine Änderung. Die Stadt könnte „persönlich angehört“ durch „Adresse liegt vor“ ersetzen.',
          'Würdest du die korrigierte Fassung heute unterschreiben, selbst wenn noch niemand den fünf erklärt hat, wie der Fehler entstand?'
        ],
        en: [
          'If we remove the five ticks, we still don’t know who actually spoke.',
          'If we hold up the whole record over this, Liv pays for the town’s mistake.',
          'One edit might suffice. The town could replace “heard in person” with “address received”.',
          'Would you sign the amended minutes today even if nobody had explained to those five households how the mistake happened?'
        ]
      },
      offen: {
        de: [
          'Die fünf Einträge hängen an derselben Zeile. Weitere Kopien dieser Zeile würden nichts klären.',
          'Dann rufen wir bei allen fünf an. Bis morgen haben wir vielleicht Gewissheit.',
          'Damit müssten fünf Haushalte die Arbeit der Stadt nachholen. Wer hat die Haken vor der Abstimmung geprüft?',
          'Wen weckst du für die letzte Rückfrage heute Abend, die Protokollführerin oder die Familie am anderen Ufer?'
        ],
        en: [
          'All five entries rest on the same line. More copies of that line won’t settle anything.',
          'Then let’s call all five households. We might know for sure by tomorrow.',
          'That puts the town’s work on five households. Who checked those ticks before the vote?',
          'Who would you wake up for one last question tonight, the clerk or the family across the river?'
        ]
      }
    }
  };

  function dialog(id, choice, lang) {
    if (!faelle.some(f => f.id === id) || !['ja', 'nein', 'offen'].includes(choice) || !['de', 'en'].includes(lang)) {
      throw new RangeError('Dialog benötigt Fall, Antwort und Sprache.');
    }
    return stimmen[id][choice][lang].map((text, i) => ({rolle: i % 2 ? 'November' : 'Vera', text}));
  }

  return {faelle, dialog, quelle};
})();
if (typeof module !== 'undefined') module.exports = Tisch;
