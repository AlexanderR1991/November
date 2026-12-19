/* Fiktive Szenen mit gesetzten Schnittmarken. Nur Erzählzeit.
   Kein Eingang für Sensordaten, keine reale Entscheidung. */
function filmbuch(language){
 const de=language==='de';
 return [
  {name:'MOTTE',type:de?'Luftabwehr · Flugkörper':'Air defence · Aerial vehicle',chapter:'N017',steps:de?[
   ['Meldung','Drei Warnungen.','Drei Stellen melden dieselbe Gefahr über der Stadt.'],
   ['Quellenkritik','Ein einziges Bild.','Alle drei Meldungen gehen auf dieselbe Aufnahme zurück.'],
   ['Pflichtenkonflikt','Wem schadet ein Irrtum?','Zögern kann Schutz kosten. Ein Irrtum gefährdet Unbeteiligte.'],
   ['Mein Einwand','Ich zähle eine Quelle.','Ich zeige der Verantwortlichen, was unbestätigt bleibt.']
  ]:[
   ['Report','Three warnings.','Three offices report the same threat above the city.'],
   ['Source check','One image.','All three reports trace back to the same image.'],
   ['Conflicting duties','Who pays for a mistake?','Waiting can leave people exposed. A mistake can harm bystanders.'],
   ['My objection','I count one source.','I show the person in charge what remains unconfirmed.']
  ]},
  {name:'GEZEIT',type:de?'Küste · Bewaffnetes Wachschiff':'Coast · Armed patrol vessel',chapter:'N015',steps:de?[
   ['Beobachtung','Ein Boot schweigt.','An Bord des Wachschiffs wartet jemand auf eine Antwort.'],
   ['Deutung','„Sie weigern sich.“','Das steht im Bericht. Beobachtet wurde nur das Schweigen.'],
   ['Perspektivwechsel','Und wenn sie nicht können?','Der einzige Mensch am Funkgerät könnte selbst Hilfe brauchen.'],
   ['Mein Einwand','Die Absicht ist offen.','Ich halte fest, was wir wissen. Wer braucht Hilfe?']
  ]:[
   ['Observation','A boat is silent.','Someone aboard the patrol ship is waiting for a reply.'],
   ['Interpretation','“They refuse.”','That is what the report says. Only silence was observed.'],
   ['Perspective','What if they can’t?','The only person at the radio might need help themselves.'],
   ['My objection','Intent is unknown.','I record what we know. Who needs help?']
  ]},
  {name:'HALO',type:de?'Orbit · Abwehrplattform':'Orbit · Defence platform',chapter:'N008',steps:de?[
   ['Beschluss','Einstimmig.','Alle Mitglieder des Rates befürworten die neue Plattform.'],
   ['Reichweite','Wer ist „alle“?','Die Menschen unter ihrer Flugbahn hatten keine Stimme.'],
   ['Verantwortung','Wer trägt das Risiko?','Die Amtszeit endet nach vier Jahren. Die Plattform bleibt.'],
   ['Mein Einwand','Für alle? Nein.','Der Rat sagt Ja. Die anderen hat niemand gefragt.']
  ]:[
   ['Decision','Unanimous.','Every member of the council supports the new platform.'],
   ['Scope','Who is “everyone”?','The people living beneath its path had no voice.'],
   ['Responsibility','Who bears the risk?','The term ends after four years. The platform stays.'],
   ['My objection','For everyone? No.','I can report the council’s vote. I cannot presume consent from the others.']
  ]}
 ];
}
function zeitschnitt(ms){
 if(!Number.isFinite(ms))throw new RangeError('Zeit');
 const zeit=Math.max(0,Math.min(800,ms));
 return {ms:zeit,s:zeit/800,step:Math.min(3,Math.floor(zeit/200))};
}
