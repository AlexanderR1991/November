function dilemmata(lang) {
  const t = (de, en) => lang === 'en' ? en : de;
  const frage = (de, en, links, rechts) => ({
    question: t(de, en),
    options: [t(...links), t(...rechts)]
  });
  return [
    {
      name: 'MOTTE',
      type: t('Der stille Hof', 'The quiet courtyard'),
      scene: t(
        'Ein unbemannter Gleiter stürzt auf einen vollen Schulhof zu. Ein Abschuss könnte die Kinder retten. Trümmer könnten in den stillen Nachbarhof fallen. Wer dort spielt, wissen wir nicht.',
        'An uncrewed glider is falling towards a crowded schoolyard. Shooting it down could save the children. Debris could land in the quiet courtyard next door. We don’t know who’s playing there.'
      ),
      reasons: [
        t('Wir müssen die Kinder schützen, die wir in Gefahr sehen.', 'We have a duty to protect the children we can see in danger.'),
        t('Auch die Kinder außer Sicht haben Anspruch auf unseren Schutz.', 'Children out of sight have an equal claim to our protection.')
      ],
      after: [
        frage(
          'Ein Vater aus dem Nachbarhof fragt, warum die Stille gegen sein Kind zählte. Was antworten wir?',
          'A father next door asks why the silence counted against his child. What do we tell him?',
          ['Die erkennbare Gefahr gab für uns den Ausschlag.', 'We gave priority to the danger we could see.'],
          ['Wir haben der Stille zu viel Bedeutung gegeben.', 'We read too much into the silence.']
        ),
        frage(
          'Was sagen wir der Lehrerin, die alle Kinder auf dem Schulhof beim Namen kennt?',
          'What do we tell the teacher who knows every child in the schoolyard by name?',
          ['Wir durften kein anderes Kind an ihre Stelle setzen.', 'We could not put another child in their place.'],
          ['Wir hätten der sichtbaren Not mehr Gewicht geben sollen.', 'The danger in front of us deserved more weight.']
        )
      ],
      repeat: [
        frage(
          'Wenn immer der vollere Hof geschützt wird, was versprechen wir dem einzigen Kind im anderen?',
          'If the busier yard always gets protection, what can we promise the one child in the other yard?',
          ['Auch für ein einziges Kind gilt eine Grenze des Risikos.', 'There is a limit to the risk we can impose on even one child.'],
          ['Wir zählen jedes Kind gleich, auch wenn die größere Gruppe gewinnt.', 'Every child counts equally, even if the larger group prevails.']
        ),
        frage(
          'Wenn ein unbekanntes Risiko immer genügt, wer kann dann noch auf Hilfe zählen?',
          'If an unknown risk is always enough to stop us, who can still count on help?',
          ['Wer Hilfe braucht, darf verlangen, dass wir die Gefahr abwägen.', 'Anyone in danger can ask us to weigh the risks.'],
          ['Niemand darf Hilfe auf Kosten unbeteiligter Kinder erwarten.', 'No one can expect help at the expense of uninvolved children.']
        )
      ]
    },
    {
      name: 'GEZEIT',
      type: t('Die nächste Ernte', 'The next harvest'),
      scene: t(
        'Ein unbemannter Frachter treibt auf den vollen Fähranleger zu. Wenn er in der Bucht sinkt, könnte sein Öl die Muschelbänke vernichten, von denen das Dorf lebt.',
        'A runaway cargo ship is drifting towards a crowded ferry pier. If it sinks in the bay, its oil could destroy the shellfish beds that sustain the village.'
      ),
      reasons: [
        t('Die Menschen am Anleger brauchen jetzt Schutz.', 'The people on the pier need protection now.'),
        t('Wir dürfen dem Dorf seine Lebensgrundlage nicht nehmen.', 'We must not take away the village’s livelihood.')
      ],
      after: [
        frage(
          'Wer schuldet den Muschelsammlerinnen die erste ausgefallene Ernte, falls das Öl die Bänke erreicht?',
          'If the oil reaches the beds, who owes the shellfish gatherers their first lost harvest?',
          ['Die Gemeinschaft, in deren Namen wir entschieden haben.', 'The community on whose behalf we made the decision.'],
          ['Die Reederei, deren Frachter die Gefahr verursacht hat.', 'The company whose ship created the danger.']
        ),
        frage(
          'Eine Muschelsammlerin steht selbst am Anleger. Wer durfte für sie entscheiden, was sie zu verlieren bereit ist?',
          'A shellfish gatherer is on the pier herself. Who could decide what she was willing to lose?',
          ['Nur sie selbst konnte diese Grenze ziehen.', 'Only she could draw that line.'],
          ['Über die gemeinsame Bucht durfte das Dorf entscheiden.', 'The village had a say over the bay it shares.']
        )
      ],
      repeat: [
        frage(
          'Wenn immer dasselbe Dorf den Preis für die Sicherheit des Hafens zahlt, reicht dann eine volle Entschädigung?',
          'If the same village always pays for the port’s safety, is full compensation enough?',
          ['Ja, wenn auch künftige Verluste gedeckt sind.', 'Yes, if future losses are covered too.'],
          ['Nein, das Dorf braucht ein Recht auf Widerspruch.', 'No, the village needs a right to object.']
        ),
        frage(
          'Würden wir die Bucht auch dann schonen, wenn heute unsere eigenen Familien am Anleger warteten?',
          'Would we still spare the bay if our own families were waiting on the pier today?',
          ['Ja, Verwandtschaft darf den Maßstab nicht ändern.', 'Yes, family ties must not change the standard.'],
          ['Nein, unseren Angehörigen schulden wir besonderen Schutz.', 'No, we owe our families special protection.']
        )
      ]
    },
    {
      name: 'HALO',
      type: t('Die letzte Abschrift', 'The last copy'),
      scene: t(
        'Eine unbemannte Raumkapsel stürzt auf eine volle Tribüne zu. Ein Abschuss könnte die einzige Liste zerstören, die nach der Flut getrennte Kinder ihren Familien zuordnet.',
        'An uncrewed space capsule is falling towards a packed grandstand. Shooting it down could destroy the last surviving list linking children separated by the flood to their families.'
      ),
      reasons: [
        t('Wir müssen die Menschen auf der Tribüne vor dem Aufprall schützen.', 'We have a duty to protect the crowd from the impact.'),
        t('Die Kinder könnten ihre letzte Spur nach Hause verlieren.', 'The children could lose their last link to home.')
      ],
      after: [
        frage(
          'Eine Mutter sucht seit Jahren ihren Sohn. Was schulden wir ihr, falls die Liste verloren ist?',
          'A mother has spent years looking for her son. What do we owe her if the list is lost?',
          ['Wir übernehmen die Suche, solange sie es wünscht.', 'We take on the search for as long as she wants us to.'],
          ['Sie entscheidet selbst, wie sie unsere Mittel für die Suche nutzt.', 'She decides how to use the resources we offer for the search.']
        ),
        frage(
          'Dürfen wir den Menschen auf der Tribüne sagen, sie hätten für die Kinder ein Opfer gebracht?',
          'May we tell the people in the stands that they made a sacrifice for the children?',
          ['Ja, wenn sie selbst darin einen Sinn sehen.', 'Yes, if they find meaning in it themselves.'],
          ['Nein, wir haben ihnen das Risiko auferlegt.', 'No, we imposed that risk on them.']
        )
      ],
      repeat: [
        frage(
          'Wenn bei jeder Rettung Namen verloren gehen, wer darf die Suche nach den Vermissten für beendet erklären?',
          'If names are lost with every rescue, who may call off the search for the missing?',
          ['Die Familien entscheiden, wann sie aufhören.', 'The families decide when to stop.'],
          ['Eine unabhängige Stelle muss auch andere Suchende berücksichtigen.', 'An independent body must consider other families searching too.']
        ),
        frage(
          'Wie oft dürfen wir andere für ein Versprechen gefährden, das allein wir den Familien gegeben haben?',
          'How often may we put others at risk for a promise only we made to the families?',
          ['Jedes Mal, wenn der mögliche Verlust schwerer wiegt.', 'Whenever the potential loss outweighs the risk.'],
          ['Kein weiteres Mal ohne die Zustimmung der Betroffenen.', 'Never again without the consent of those at risk.']
        )
      ]
    }
  ];
}
