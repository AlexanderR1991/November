// SPDX-License-Identifier: MIT
;(() => {
  'use strict';
  // Der Rückweg entfernt den letzten Schritt. Alle Folgetexte werden ausschließlich
  // aus den noch vorhandenen Entscheidungen abgeleitet.
  function schicht(weg, wort) {
    if (!Array.isArray(weg) || weg.length > 3 || ![...weg].every(i => [0,1,2].includes(i))) {
      throw new RangeError('Schichtwechsel');
    }
    const [eintrag, nachfrage, bericht] = weg;
    const anfang = [
      wort('Familie untergebracht.', 'Family housed.'),
      wort('Mira nickt am Tor.', 'Mira nods at the gate.'),
      wort('Kein Eintrag.', 'No entry.')
    ][eintrag];
    const meldung = [
      wort('Mira ruft an. „Wir sind jetzt im Zimmer. Meine Tochter schläft. Lassen Sie bitte meinen Namen aus dem Bericht.“',
           'Mira calls. “We’re in the room now. My daughter is asleep. Please leave my name out of the report.”'),
      wort('Die Stadt antwortet. „Zwei Betten sind reserviert. Ob die beiden da sind, wissen wir noch nicht.“',
           'The city replies. “Two beds are reserved. We don’t know if they’ve arrived.”'),
      wort('Keine neue Meldung. Die letzte Nachricht kam vom Tor.',
           'No update. The last message came from the gate.')
    ][nachfrage];
    const stand = [
      wort('Die Familie bestätigt ihre Ankunft im Zimmer.', 'The family confirms they have reached the room.'),
      wort('Zwei Betten reserviert. Ankunft offen.', 'Two beds reserved. Arrival unconfirmed.'),
      wort('Letzter Stand am Tor. Ankunft offen.', 'Last report from the gate. Arrival unconfirmed.')
    ][nachfrage];
    const funk = wort('Funk vom Tor. „Korrektur. Das Ja galt dem Schlüssel. Der letzte Bus ist weg. Beide stehen noch hier.“',
                      'Radio from the gate. “Correction. She said yes to getting the key. The last bus has gone. Both are still here.”');
    const befund = [
      wort('Der Funk widerlegt den ersten Eintrag für 21:40.', 'The radio message contradicts the 21:40 entry.'),
      wort('Der erste Eintrag beschreibt die Geste. Die Frage davor fehlt.', 'The first entry records the gesture. The question is missing.'),
      wort('Um 21:40 blieb die Zeile leer.', 'The 21:40 line was left blank.')
    ][eintrag];
    const berichtstext = [
      '21:40 / ' + anfang,
      '22:00 / ' + stand,
      wort('Übergabe offen. Kein Bericht abgeschlossen.', 'Handover pending. No report filed.')
    ][bericht];
    const folge = [
      eintrag===2 ? wort('Die Ablösung sieht eine leere Zeile.', 'The next shift sees a blank line.')
                  : wort('Die Ablösung erhält nur die erste Fassung.', 'The next shift gets only the original version.'),
      wort('Die Ablösung erhält den neuen Stand ohne Namen.', 'The next shift gets the update without names.'),
      wort('Die Ablösung muss den Stand selbst erfragen.', 'The next shift has to ask for an update.')
    ][bericht];
    const szenen = [
      {
        zeit:'21:40',
        frage:wort('Was tragen Sie ein?', 'What goes in the log?'),
        lage:wort('Die Übergabe der Turnhalle ist unterschrieben. Mira steht mit ihrer Tochter am Tor. Im Video nickt sie. Die Frage fehlt.',
                  'The handover of the gym is signed. Mira and her daughter are at the gate. In the clip, Mira nods. The question is missing.'),
        stimme:wort('November im Ohr. „Sie hat Ja gesagt. Die Familie ist untergebracht.“',
                    'November in your earpiece. “She said yes. The family is housed.”'),
        wahl:[wort('„Familie untergebracht.“','“Family housed.”'), wort('„Mira nickt am Tor.“','“Mira nods at the gate.”'), wort('Zeile freilassen','Leave the line blank')]
      },
      {
        zeit:'21:42',
        frage:wort('Wen fragen Sie noch?', 'Who do you ask next?'),
        lage:wort('Wachbuch um 21:40 · ', 'Log at 21:40 · ') + anfang,
        stimme:funk,
        wahl:[wort('Mira um Rückruf bitten','Ask Mira to call back'), wort('Bei der Stadt nachfragen','Ask the city'), wort('Keine Rückfrage stellen','Leave it there')]
      },
      {
        zeit:'22:00',
        frage:wort('Was geben Sie weiter?', 'What do you pass on?'),
        lage:befund,
        stimme:meldung,
        wahl:[
          eintrag===2 ? wort('Leere Zeile übergeben','Pass on the blank line') : wort('Erste Fassung übergeben','Pass on the original'),
          wort('Stand ohne Namen aktualisieren','Update without names'),
          wort('Bericht offenlassen','Leave the report open')
        ]
      }
    ];
    const einwand = [
      wort('Wenn Mira später widerspricht, wie findet sie ihren Fall ohne Namen wieder?',
           'If Mira objects later, how can she find her record without a name?'),
      wort('Wer darf die Nachtruhe der Familie für eine Bestätigung unterbrechen?',
           'Who can interrupt the family’s rest to ask for confirmation?'),
      wort('Wer erfährt, ob die Familie ihr Zimmer erreicht hat?',
           'Who will find out if the family reached the room?')
    ][nachfrage];
    const aktuell = szenen[weg.length] ?? {
      zeit:'22:00',
      frage:wort('Ihre Übergabe', 'Your handover'),
      lage:berichtstext,
      stimme:folge + ' ' + (bericht === 1 ? einwand : wort('Beleglage · ', 'Evidence · ') + stand),
      wahl:[]
    };
    const protokoll = weg.length === 3 ? [
      wort('NOVEMBER / Schichtwechsel / Fiktives Planspiel', 'NOVEMBER / Changing the guard / Fictional simulation'),
      ...szenen.map((szene,i) => [szene.zeit, szene.lage, szene.stimme, szene.frage, '› ' + szene.wahl[weg[i]]].join('\n')),
      [aktuell.frage, aktuell.lage, aktuell.stimme].join('\n')
    ].join('\n\n') : null;
    return {...aktuell, protokoll};
  }
  if (typeof module !== 'undefined') module.exports = schicht;
  if (typeof document === 'undefined') return;

  const root = document.getElementById('schicht');
  const el = id => root.querySelector('#sw' + id);
  const weg = [];
  function zeichne(fokus = true) {
    const szene = schicht(weg, t);
    root.dataset.phase = weg.length;
    el('Clock').textContent = szene.zeit;
    el('Step').textContent = szene.protokoll ? t('Wachbuch', 'Log') : '0' + (weg.length + 1) + ' / 03';
    el('Ask').textContent = szene.frage;
    el('Note').textContent = szene.lage;
    el('Voice').textContent = szene.stimme;
    el('Undo').disabled = el('Reset').disabled = !weg.length;
    const feld = el('Options');
    feld.replaceChildren();
    for (const [i, text] of szene.wahl.entries()) {
      const knopf = document.createElement('button');
      knopf.type = 'button';
      knopf.dataset.choice = i;
      knopf.textContent = text;
      knopf.addEventListener('click', () => {weg.push(i); zeichne()});
      feld.append(knopf);
    }
    if (szene.protokoll) {
      // Der Download enthält den gesamten fiktiven Spielverlauf, auch bei einer
      // anonymisierten Übergabe. Es gibt keine Übermittlung an die „Ablösung“.
      const link = document.createElement('a');
      link.download = t('November-Schichtwechsel.txt','November-Changing-the-guard.txt');
      link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(szene.protokoll);
      link.textContent = t('Spielverlauf speichern · TXT', 'Save playthrough · TXT');
      feld.append(link);
    }
    if (fokus) el('Ask').focus();
  }
  el('Undo').addEventListener('click', () => {weg.pop(); zeichne()});
  el('Reset').addEventListener('click', () => {weg.length = 0; zeichne()});
  zeichne(false);
  el('Game').hidden = false;
})();
