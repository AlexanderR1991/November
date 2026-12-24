'use strict';
// Die Texte sind geschriebene Szenen. Alle Rollen, Orte und Zeiten sind erfunden.
function beispiele(t) {
  const fall = (nummer, name, ort, punkt, symbol, teams, texte, hinweise) => {
    const id = 'NV–' + (240 + nummer);
    const [notruf, zweit, dispo, vorOrt, korrektur, nachtrag, ergebnis] = texte;
    const start = 14 * 60 + nummer;
    const zeit = i => [Math.floor((start+i)/60), (start+i)%60].map(n=>String(n).padStart(2,'0')).join(':');
    const rollen = [t('Leitstelle','Dispatch'), ...teams];
    const a = t('Notruf','Call'), b = t('Rückruf','Call back');
    const eintrag=(phase, minute, ursprung, quelle, text, daten={})=>
      ({id, phase, eingang:zeit(minute), zeit:zeit(minute), ursprung, quelle, text, ...daten});
    const meldungen = [
      eintrag(0,0,'A',a,notruf,{befund:1}),
      eintrag(1,1,'B',rollen[0],zweit),
      eintrag(1,1,'A',t('Gesprächsnotiz','Call notes'),notruf,{zeit:zeit(0)}),
      eintrag(2,2,'C',rollen[0],dispo),
      eintrag(2,2,'A',t('Fahrzeugtablet','Vehicle tablet'),notruf,{zeit:zeit(0)}),
      eintrag(3,6,'D',rollen[1],vorOrt,{befund:2}),
      eintrag(3,6,'A',t('Funkprotokoll','Radio log'),notruf,{zeit:zeit(0)}),
      eintrag(4,9,'E',b,korrektur,{befund:3, ersetzt:['A'], geklaert:true}),
      eintrag(4,10,'F',rollen[2],nachtrag,{befund:3, ersetzt:['D']}),
      eintrag(4,10,'A',t('Später Abgleich','Delayed sync'),notruf,{zeit:zeit(0)}),
      eintrag(5,35,'G',t('Einsatzleitung','Incident command'),ergebnis)
    ];
    // Die Aufklärung benötigt beide Quellen. Kein einzelner Rückruf
    // überstimmt automatisch die Beobachtung vor Ort.
    return {id,name,ort,punkt,symbol,rollen,meldungen,hinweise,
      zeiten:[0,1,2,6,10,35].map(zeit)};
  };
  return [
    fall(7,t('Verkehrsunfall','Road collision'),t('Stadtbrücke','City Bridge'),[0,0,1.3],'auto',
      [t('Feuerwehr','Fire service'),t('Rettungsdienst','Ambulance service')],t([
      '„Auf der Stadtbrücke ist ein Auto verunglückt. Ich glaube, da sind zwei Menschen drin. Einer kommt nicht raus.“',
      'Die Anruferin steht am Westufer. Von dort sieht sie nur die Fahrerseite.',
      'Die Leitstelle alarmiert Feuerwehr und Rettungsdienst. Die Zahl der Insassen bleibt vorläufig.',
      'Am Wagen ist eine Person zu sehen. Der Beifahrersitz ist leer.',
      'Die Anruferin erkennt die zweite Person wieder. Sie kam von der Bushaltestelle zum Auto.',
      'Die zweite Person hat den Unfall beobachtet und bestätigt, dass sie zu Fuß kam.',
      'Eine Person im Wagen, eine außerhalb. Vier Kopien des Notrufs hätten die vermeintlich zweite Person im Auto nie bestätigt.'
      ],[
      '“A car crashed on City Bridge. I think there are two people inside. One can’t get out.”',
      'The caller is on the west bank and can only see the driver’s side.',
      'Dispatch alerts the fire and ambulance services. The number of occupants is provisional.',
      'One person is visible at the car. The passenger seat is empty.',
      'The caller recognises the second person. They approached from the bus stop.',
      'The second person witnessed the crash and confirms they were on foot.',
      'One occupant and one bystander. Four copies of the call could never have confirmed a second occupant.'
      ]),t([
      ['Zwei Insassen vermutet. Die Zahl stammt aus einem einzigen Anruf.','Einklemmung vermutet. Die Sicht vom Westufer ist eingeschränkt.','Die Zahl der Betroffenen ist unbestätigt.'],
      ['Im Protokoll bleiben beide Angaben stehen. Eine Sichtung klärt die zweite Person noch nicht.','Eine Person sichtbar. Die zweite Meldung könnte jemanden außerhalb des Wagens meinen.','Eine Person am Wagen bestätigt. Die zweite ist noch nicht zugeordnet.'],
      ['Die zweite Person war zu Fuß. Die frühere Zahl im Protokoll ist überholt.','Die zweite Person war außerhalb des Wagens. Der erste Hinweis ist zurückgezogen.','Eine Person im Wagen. Der zweite Mensch war Zeuge.']
      ],[
      ['Two occupants suspected on the basis of one call.','Possible entrapment. The view from the west bank is limited.','The number of people involved is unconfirmed.'],
      ['Keep both accounts on record. One sighting does not resolve the second person.','One person visible. The second may have been outside the car.','One person confirmed at the car. The second remains unaccounted for.'],
      ['The second person was on foot. The earlier count is outdated.','The second person was outside. The previous note has been withdrawn.','One occupant. The second person was a witness.']
      ])),
    fall(8,t('Gebäudebrand','Building fire'),t('Lindenhof 8','8 Linden Court'),[-167,104,18],'feuer',
      [t('Feuerwehr','Fire service'),t('Betreuung','Welfare team')],t([
      '„Rauch im Hinterhaus. Die Nachbarin aus der Dachwohnung müsste noch oben sein.“',
      'Im Haus gibt es zwei Eingänge. Beide tragen die Hausnummer 8.',
      'Die Leitstelle alarmiert die Feuerwehr. Das Betreuungsteam führt eine Liste am Sammelplatz.',
      'Eine Bewohnerin der Dachwohnung hat sich am Sammelplatz gemeldet. Die Hausseite fehlt im Eintrag.',
      'Der Anrufer meint die Dachwohnung im Hinterhaus. Er hat die Nachbarin heute nicht gesehen.',
      'Die Bewohnerin am Sammelplatz bestätigt, dass sie im Hinterhaus wohnt. Der Eintrag ist berichtigt.',
      'Der Verdacht bezog sich auf die Frau am Sammelplatz. Die Anwesenheit weiterer Menschen im Haus bleibt ungeklärt.'
      ],[
      '“Smoke in the rear building. I think the neighbour in the attic flat is still upstairs.”',
      'There are two entrances, both numbered 8.',
      'Dispatch alerts the fire service. The welfare team records arrivals at the assembly point.',
      'A resident of an attic flat has checked in. The record does not say which building.',
      'The caller means the rear building. He has not seen the neighbour today.',
      'The resident at the assembly point confirms she lives in the rear building. The entry is corrected.',
      'The missing neighbour was at the assembly point. Whether anyone else remains in the building is unresolved.'
      ]),t([
      ['Aufenthalt der Bewohnerin nur vermutet.','Hinweis betrifft das Hinterhaus. Zwei Eingänge tragen dieselbe Nummer.','Die Hausnummer allein lässt die Wohnung offen.'],
      ['Zwei mögliche Wohnungen. Der Listeneintrag reicht für eine Zuordnung noch nicht aus.','Eine Bewohnerin ist draußen. Das Gebäude ist damit nicht als leer bestätigt.','Im Eintrag am Sammelplatz fehlt die Hausseite.'],
      ['Die Meldung zur einzelnen Bewohnerin ist geklärt.','Die gesuchte Nachbarin ist draußen. Andere Wohnungen bleiben offen.','Zuordnung geklärt. Zur Rückmeldung reicht die Hausseite ohne Namen.']
      ],[
      ['The resident’s whereabouts are an assumption.','Rear building reported. Two doors share the number.','The number alone does not identify a flat.'],
      ['Two possible flats. The entry is still ambiguous.','One resident is outside. This does not confirm an empty building.','The register does not distinguish front from rear.'],
      ['The report about this resident is resolved.','The neighbour is outside. Other flats remain unaccounted for.','The building is confirmed. No name is needed for this update.']
      ])),
    fall(9,t('Hochwasser','Flooding'),t('Uferwiese','River Meadow'),[-70,-98,1],'wasser',
      [t('Wasserrettung','Water rescue'),t('Technisches Hilfswerk','Technical relief')],t([
      '„Der Sammelplatz an der Uferwiese ist erreichbar. Wir sind gerade rübergekommen.“',
      'Auf der Karte führen ein Steg und eine Straße zur Wiese. Der Anruf nennt keinen Zugang.',
      'Die Leitstelle verständigt Wasserrettung und Technisches Hilfswerk. Beide sehen dieselbe Ortsangabe.',
      'Vom Boot aus ist Wasser auf der Zufahrtsstraße zu sehen.',
      'Die Gruppe war zu Fuß auf dem oberen Steg. Ihre Aussage betrifft nur diesen Weg zu diesem Zeitpunkt.',
      'Das Team bestätigt Wasser auf der Straße. Für Fahrzeuge liegt keine bestätigte Zufahrt vor.',
      '„Erreichbar“ verlor bei der Weitergabe zwei wichtige Angaben. Für wen der Weg offen war und zu welcher Zeit, gehört zur Meldung.'
      ],[
      '“The assembly point at River Meadow is accessible. We just came across.”',
      'A footbridge and a road lead to the meadow. The caller did not specify which one.',
      'Dispatch contacts water rescue and technical relief. Both see the same location.',
      'The crew can see water on the access road from their boat.',
      'The group was on the upper footbridge. Their account concerns that crossing at that time only.',
      'The team confirms water on the road. No vehicle access has been confirmed.',
      'The word “accessible” lost two details in transit. Who could get through and when belong in the record.'
      ]),t([
      ['Erreichbarkeit gemeldet. Das Verkehrsmittel fehlt.','Die Meldung nennt keinen der beiden Zugänge.','Aus der Meldung ergibt sich keine bestätigte Zufahrt.'],
      ['Die Berichte könnten verschiedene Wege betreffen. Die pauschale Angabe bleibt offen.','Wasser auf der Straße beobachtet. Zum Steg fehlt eine aktuelle Sichtung.','Eine Gruppe ist angekommen. Ob mit Fahrzeug, ist ungeklärt.'],
      ['Der frühere Bericht gilt nur für Fußgänger zum Zeitpunkt des Anrufs.','Steg und Straße sind getrennt erfasst. Die aktuelle Lage am Steg bleibt offen.','Wasser auf der Straße bestätigt. Keine Freigabe für Fahrzeuge.']
      ],[
      ['Access reported. Mode of travel unknown.','Neither of the two approaches is identified.','Vehicle access is unconfirmed.'],
      ['The accounts could concern different paths. Overall access remains unclear.','Water on the road. No current observation of the footbridge.','A group arrived. How they travelled is unclear.'],
      ['The earlier report concerned pedestrians at the time of the call only.','The crossing and road are separate. Current footbridge conditions are unknown.','Water confirmed on the road. No clearance for vehicles.']
      ])),
    fall(10,t('Vermisstensuche','Missing person'),t('Stadtwald','City Woods'),[135,98,2],'suche',
      [t('Rettungshunde','Search dogs'),t('Polizei','Police')],t([
      '„Die vermisste Person war gerade am Waldrand. Das Foto ist eben in unserer Gruppe angekommen.“',
      'Das Foto ist mehrfach weitergeleitet worden. Bekannt ist nur der Zeitpunkt des Empfangs.',
      'Die Leitstelle informiert Polizei und Hundestaffel. Ein aktueller Aufenthaltsort ist nicht bestätigt.',
      'Die Person auf dem Bild trägt einen Mantel. Die heutige Beschreibung nennt ein helles Hemd.',
      'Die Absenderin meldet sich. Sie hat das Foto gestern aufgenommen und erst heute verschickt.',
      'Ein Abgleich mit der ursprünglichen Nachricht bestätigt das Aufnahmedatum vom Vortag.',
      'Der alte Bildhinweis wurde zurückgezogen. Der heutige Aufenthaltsort bleibt offen. Die Korrektur ist kein Abschluss der Suche.'
      ],[
      '“The missing person was just by the woods. The picture has just reached our group.”',
      'The picture was forwarded several times. Only its arrival time is known.',
      'Dispatch informs the police and dog team. No current location is confirmed.',
      'The photo shows a coat. Today’s description mentions a light shirt.',
      'The sender calls back. She took the picture yesterday and shared it today.',
      'A check of the original message confirms yesterday’s capture date.',
      'The old sighting was withdrawn. The person’s current whereabouts remain unknown. The correction does not end the search.'
      ]),t([
      ['Ankunftszeit des Fotos bekannt. Aufnahmezeit fehlt.','Der Kartenpunkt bezeichnet den Bildort. Die Person könnte längst anderswo sein.','Mehrere Weiterleitungen gehen auf dasselbe Bild zurück.'],
      ['Abweichende Kleidung. Bildzeit und Zeitpunkt des Empfangs sind getrennt zu prüfen.','Die Sichtung ist unbestätigt. Der Unterschied in der Kleidung allein widerlegt sie nicht.','Abweichende Kleidung ist ein Indiz. Die Originalzeit fehlt noch.'],
      ['Der Bildhinweis ist veraltet. Kein aktueller Standort bekannt.','Die Aufnahme stammt von gestern. Der Punkt ist nur noch im Verlauf vermerkt.','Zeitangabe berichtigt. Die Suche bleibt offen.']
      ],[
      ['Arrival time known. Capture time missing.','The pin marks the photo location. The person may have moved.','Several forwards trace back to one image.'],
      ['Clothing differs. Capture and delivery times need separate checks.','The sighting is unconfirmed. Different clothes alone do not rule it out.','Clothing differs. The original time is still missing.'],
      ['The sighting is outdated. No current location known.','The picture is from yesterday. The pin remains in the history only.','Time corrected. The search remains open.']
      ]))
  ];
}
if (typeof module !== 'undefined') module.exports = beispiele;
