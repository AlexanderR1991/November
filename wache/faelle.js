/* Vier Szenen in derselben fiktiven Stadt. Ein Einwand darf auch die Erzählung treffen. */
'use strict';
function WachFaelle(sprache) {
  if (!['de','en'].includes(sprache)) throw new RangeError('Sprache');
  return sprache === 'de' ? [
    {
      id:'saal', name:'Der leere Stuhl', ort:'Schulturnhalle · Montag',
      frage:'Darf ich „alle gehört“ in den Bericht schreiben?',
      lage:'Seit dem Waffenstillstand betreut die Armee eine Notunterkunft in der Schule. Du leitest die zivile Anhörung zur Rückgabe. Alle Familien haben eine Einladung erhalten. Im Saal wird kein Einwand laut. Die Schulleiterin braucht heute eine Antwort.',
      wahl:['Den Bericht heute abschließen','Die Anhörung noch einmal öffnen'],
      kosten:[
        'Die Schule kann planen. Wie willst du eine Familie erreichen, die deine Einladung nicht lesen konnte?',
        'Ein zweiter Termin gibt Familien Zeit. Wer übernimmt den Unterricht, der dafür wieder ausfällt?',
        'Morgen stehen die Kinder mit ihren Ranzen vor der Tür. Wer sagt ihnen heute, wohin sie gehen können?'
      ],
      stimme:'Mira · Bewohnerin', zitat:'Ich habe den Brief aufgehoben. Ich dachte, es wäre die Rechnung.',
      akte:'Jede Familie hat die Einladung erhalten.',
      behauptung:'Alle hatten Gelegenheit, sich zu äußern.',
      kriterium:'Konnte jede Familie die Einladung verstehen?',
      belege:{nein:'Mira konnte sie nicht lesen.',offen:'Niemand hat nachgefragt.',ja:'Alle Familien bestätigen, dass sie den Brief verstanden haben.'},
      last:'Die Stadt bietet ein Gespräch mit Sprachmittlung an. Wer organisiert es, ohne dass Mira dafür einen Arbeitstag verliert?',
      grenze:'Ein verständlicher Brief hilft wenig, wenn der Termin in die Nachtschicht fällt.',
      zustand:['Welchen Vorbehalt muss die Schulleiterin mitlesen?','Wer legt fest, wann die Anhörung endet?','Wem übergibst du die offene Frage heute?']
    },
    {
      id:'stelle', name:'Der zweite Schlüssel', ort:'Beschwerdestelle · Dienstag',
      frage:'Wem vertraust du die Beschwerde an?',
      lage:'Eine Bewohnerin sagt, der Leiter der Unterkunft habe sie vor anderen erniedrigt. Ein Soldat hat ihre Beschwerde versiegelt. Die örtliche Prüfstelle hat ein eigenes Büro und könnte heute beginnen. Die zivile Ombudsstelle hat erst am Freitag Zeit.',
      wahl:['Örtlich prüfen lassen','Auf die zivile Prüfung warten'],
      kosten:[
        'Heute anzufangen kann die Bewohnerin entlasten. Wem muss der örtliche Prüfer morgen seinen Bericht vorlegen?',
        'Abstand kann helfen. Wer hört der Bewohnerin zu, während sie drei Tage mit dem Vorwurf allein bleibt?',
        'Die Akte kann warten. Die Bewohnerin muss heute wieder an diesem Büro vorbei. Wer ist für sie da?'
      ],
      stimme:'Levin · örtlicher Prüfer', zitat:'Ich habe meinen eigenen Schlüssel. Meine Beurteilung schreibt der Mann, den ich prüfen soll.',
      akte:'Die örtliche Prüfung hat einen eigenen Raum.',
      behauptung:'Die örtliche Stelle kann unabhängig prüfen.',
      kriterium:'Ist die Beurteilung des Prüfers vom Beschuldigten getrennt?',
      belege:{nein:'Der Beschuldigte beurteilt Levin.',offen:'Der Dienstweg ist ungeklärt.',ja:'Eine externe Stelle beurteilt Levin.'},
      last:'Eine unabhängige Vertrauensperson kann das Gespräch begleiten. Muss die Bewohnerin dann alles noch einmal erzählen?',
      grenze:'Eine getrennte Beurteilung schließt eine persönliche Abhängigkeit nicht aus. Auch die zivile Stelle muss sich prüfen lassen.',
      zustand:['Wo kann die Bewohnerin dem Prüfer widersprechen?','Wer überbrückt die Tage bis Freitag?','Wann meldest du dich von dir aus bei ihr?']
    },
    {
      id:'bild', name:'Die offene Akte', ort:'Bürgerrat · Mittwoch',
      frage:'Zeigst du das Foto?',
      lage:'Der Bürgerrat prüft die Unterbringung. Ein Foto zeigt, wie eng die Betten standen. Alle abgebildeten Erwachsenen haben der Aufnahme für die interne Prüfung zugestimmt. Der Rat tagt heute öffentlich. Die Gesichter sind verdeckt.',
      wahl:['Das verdeckte Bild zeigen','Nur den Befund vorlesen'],
      kosten:[
        'Der Saal kann sich selbst ein Bild machen. Wer entscheidet, ob die Menschen im Bild dafür einstehen wollen?',
        'Die Bewohner bleiben aus dem Bild. Wie kann der Rat den Worten der Einrichtung misstrauen, wenn er nur ihren Bericht hört?',
        'Solange deine Antwort offen ist, wer muss die Zustände dann aus eigener Kraft belegen?'
      ],
      stimme:'Sam · ehemaliger Bewohner', zitat:'Ich habe für eure Prüfung unterschrieben. Meine Schwester sitzt heute im Saal.',
      akte:'Alle im Bild stimmten der internen Aufnahme zu.',
      behauptung:'Die Zustimmung deckt auch die öffentliche Vorführung.',
      kriterium:'Haben alle der öffentlichen Vorführung zugestimmt?',
      belege:{nein:'Sam hat die Vorführung abgelehnt.',offen:'Eine Antwort fehlt.',ja:'Alle haben dieser Vorführung ausdrücklich zugestimmt.'},
      last:'Eine unabhängige Person könnte das Bild vertraulich prüfen. Wer darf sie auswählen und ihren Befund anzweifeln?',
      grenze:'Am Bett hängt eine Zeichnung mit einem Namen. Wessen Zustimmung fehlt, obwohl alle im Bild Ja gesagt haben?',
      zustand:['Was kannst du nach der Vorführung noch zurücknehmen?','Wie lässt sich dein Bericht unabhängig prüfen?','Wer setzt dem Schweigen über die Enge ein Ende?']
    },
    {
      id:'ende', name:'Die letzte Nacht', ort:'Schultor · Donnerstag',
      frage:'Wann legst du den Schlüssel aus der Hand?',
      lage:'Heute endet der Auftrag der Armee. Der Stadtrat hat die Rückgabe der Turnhalle unterschrieben. Eine letzte Familie braucht noch ein Bett. Die Kommandantin bittet dich als Ratsmitglied um eine weitere Nacht. Die Schule öffnet morgen.',
      wahl:['Heute an die Stadt übergeben','Eine weitere Nacht beantragen'],
      kosten:[
        'Die zivile Verantwortung ist geklärt. Wem kann die Familie heute Nacht tatsächlich ihre Tasche in die Hand drücken?',
        'Eine Nacht kann entscheidend sein. Wer kann eine zweite Verlängerung ablehnen, wenn du morgen dieselbe Frage stellst?',
        'Die Uhr läuft auch ohne Beschluss. Wer trägt um Mitternacht die Verantwortung?'
      ],
      stimme:'Mira · am Schultor', zitat:'Auf dem Papier sind wir schon umgezogen. Darf ich mich hier noch kurz mit meiner Tochter hinsetzen?',
      akte:'Die Stadt hat die Übernahme unterschrieben.',
      behauptung:'Für die letzte Familie ist die Übergabe gesichert.',
      kriterium:'Hat die Familie einen erreichbaren Platz für heute Nacht bestätigt?',
      belege:{nein:'Mira steht noch ohne Platz da.',offen:'Die Rückmeldung fehlt.',ja:'Mira bestätigt, dass sie und ihre Tochter das Zimmer erreicht haben.'},
      last:'Der Rat kann eine Begleitung anbieten. Wer bezahlt deren Zeit, und kann Mira das Angebot ablehnen?',
      grenze:'Ein Zimmer für heute beantwortet die Frage nach morgen nicht. Ein offener Bedarf verlängert auch kein Mandat von selbst.',
      zustand:['Wer nimmt den Schlüssel und die offene Verpflichtung entgegen?','Wer bestimmt öffentlich, wann die Ausnahme endet?','Wer erfährt noch heute, dass die Frage offen ist?']
    }
  ] : [
    {
      id:'saal', name:'The empty chair', ort:'School gym · Monday',
      frage:'Can I write “everyone was heard”?',
      lage:'Since the ceasefire the army has run a shelter at the school. You chair a civilian hearing on handing it back. Every family received an invitation. No one in the room objects. The head teacher needs an answer today.',
      wahl:['Close the report today','Reopen the hearing'],
      kosten:[
        'The school can make plans. How will you reach a family who could not read your invitation?',
        'Another hearing gives families time. Who teaches the classes that lose their space again?',
        'Tomorrow children will be waiting outside with their bags. Who tells them today where to go?'
      ],
      stimme:'Mira · resident', zitat:'I kept the letter. I thought it was the bill.',
      akte:'Every family received the invitation.',
      behauptung:'Everyone had a chance to speak.',
      kriterium:'Could every family understand the invitation?',
      belege:{nein:'Mira could not read it.',offen:'Nobody asked.',ja:'All families confirm that they understood the letter.'},
      last:'The town offers an interpreter. Who arranges the meeting without making Mira miss a day of work?',
      grenze:'An invitation in plain language is little help if the hearing overlaps a night shift.',
      zustand:['What reservation should the head teacher see in writing?','Who decides when to close the hearing?','Who takes over the open question today?']
    },
    {
      id:'stelle', name:'The second key', ort:'Complaints office · Tuesday',
      frage:'Who should hear the complaint?',
      lage:'A resident says the shelter director humiliated her in front of others. A soldier sealed her complaint. The local review office has a room of its own and could begin today. The civilian ombuds office has no opening until Friday.',
      wahl:['Request a local review','Wait for the civilian review'],
      kosten:[
        'Starting today could be a relief to the resident. Who sees the local reviewer’s report tomorrow?',
        'Distance can help. Who listens to the resident during three days alone with her allegation?',
        'The file can wait. The resident must walk past that office today. Who will be there for her?'
      ],
      stimme:'Levin · local reviewer', zitat:'I have my own key. The man I am meant to investigate writes my performance review.',
      akte:'The local reviewer has a separate room.',
      behauptung:'The local office can review the complaint independently.',
      kriterium:'Is the reviewer’s appraisal independent of the accused?',
      belege:{nein:'The accused evaluates Levin.',offen:'The reporting line is unclear.',ja:'An outside body evaluates Levin.'},
      last:'A trusted independent person could join the interview. Would the resident have to tell the whole story again?',
      grenze:'A separate appraisal does not rule out personal ties. The civilian office deserves scrutiny too.',
      zustand:['Where can the resident challenge the reviewer?','Who will support her until Friday?','When will you contact her without being asked?']
    },
    {
      id:'bild', name:'The open file', ort:'Citizens’ council · Wednesday',
      frage:'Will you show the photograph?',
      lage:'The council is reviewing the shelter. A photograph shows the beds packed together. Every adult pictured agreed to be photographed for the internal review. Today the hearing is public. Faces have been obscured.',
      wahl:['Show the obscured picture','Read out the findings only'],
      kosten:[
        'The room can see for itself. Who decides if the people pictured want to bear the cost of that scrutiny?',
        'The residents remain out of sight. How can the council question the shelter’s account if that is all it hears?',
        'While your decision is pending, who has to prove what happened unaided?'
      ],
      stimme:'Sam · former resident', zitat:'I signed for your review. My sister is in the audience today.',
      akte:'Everyone pictured consented to the internal photograph.',
      behauptung:'Consent also covers showing it in public.',
      kriterium:'Did everyone consent to this public screening?',
      belege:{nein:'Sam declined the screening.',offen:'One answer is missing.',ja:'Everyone explicitly agreed to this screening.'},
      last:'An independent person could review the photograph in private. Who can choose that person and challenge their findings?',
      grenze:'A drawing on a bed bears a name. Whose consent is missing despite everyone in the picture saying yes?',
      zustand:['What could you still take back after the screening?','How could someone check your account independently?','Who ends the silence about the conditions?']
    },
    {
      id:'ende', name:'The last night', ort:'School gate · Thursday',
      frage:'When do you let go of the key?',
      lage:'The army’s mandate ends today. The town council signed for the gym. One family still needs a bed. The commander asks you, a councillor, to request one more night. School starts tomorrow.',
      wahl:['Hand over to the town today','Request one more night'],
      kosten:[
        'Civilian responsibility is clear. Who will actually take the family’s bags tonight?',
        'A night can make a difference. Who can refuse another extension if you ask the same question tomorrow?',
        'Time passes without a decision. Who is responsible at midnight?'
      ],
      stimme:'Mira · at the school gate', zitat:'On paper we have already moved. May I sit here with my daughter for a minute?',
      akte:'The town signed the handover.',
      behauptung:'The handover is secured for the last family.',
      kriterium:'Has the family confirmed a place they can reach tonight?',
      belege:{nein:'Mira still has nowhere to go.',offen:'No response yet.',ja:'Mira confirms that she and her daughter reached their room.'},
      last:'The council could offer to accompany them. Who pays for that time, and can Mira decline?',
      grenze:'A room for tonight leaves tomorrow unanswered. An unmet need does not extend a mandate on its own.',
      zustand:['Who takes the key and the outstanding obligation?','Who publicly sets an end to the exception?','Who will be told today that the question remains open?']
    }
  ];
}
if (typeof module !== 'undefined') module.exports = WachFaelle;
