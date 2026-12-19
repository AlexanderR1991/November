# Die elfte Stimme

Privater Entwurf · 19. Dezember 2026 · Suche · N223, N024, N015 · Stand `190e415`

**Darf November Zeit sparen, wenn sie dadurch bei einer Frage nach Zugehörigkeit nur noch an Sprache denkt und die Fluchtgeschichte eines Kindes aus ihrer Rückfrage verschwindet?**

May November save time if doing so narrows a question about belonging to language and drops a child’s experience of displacement from the follow-up?

## Die faire Lesart

Fünf Beispiele halten das Lesen überschaubar. Die bisherige Suche geht darüber hinaus und prüft für die Rückfrage auch weniger sichtbare Themen. Dafür berechnet `werkstatt.js` über `suche` und `rueckfrage` in `modell.js` dieselbe Rangfolge zweimal. Könnten die fünf sichtbaren Treffer allein genügen?

## Versuch

Eine fiktive Klasse möchte über Zugehörigkeit sprechen. Ob ein neu angekommenes Kind von seiner Flucht erzählen möchte, bleibt ihm überlassen. Im englischen Modell variiert nur, welche bereits berechneten Treffer die Rückfrage erhält. Schwelle, Reihenfolge und fünf angezeigte Beispiele bleiben gleich.

| Eingabe | Erster Treffer | Erstes anderes Thema | Nur fünf für die Rückfrage |
| --- | --- | --- | --- |
| What is belonging? | N024 · Sprache | Platz 11 · N015 · Flucht | Beide Themen fehlen in der nun allgemeinen Rückfrage |
| Who should decide about my life? | N022 · Privatsphäre | Platz 11 · N018 · Wohnen | Wieder nur die allgemeine Rückfrage |

Beim ersten Fall erreicht N015 einen Rangwert von 8,62482 gegenüber 8,62487 für N024. Alle zehn davor gehören zur selben Rubrik. Die bisherige Rückfrage nennt beide Themen und lässt weitere zu. Dass die zweite Rubrik auftaucht, sagt nichts darüber, ob das Kind darüber sprechen will. Das unabhängige zweite Beispiel belegt denselben Effekt mit anderen Themen. Ob Wohnen hier tatsächlich passt, bleibt offen.

## Kleinste Korrektur

Pro Eingabe einmal die vollständige Rangliste bilden. Zeige deren erste fünf Einträge und leite die bisherige Rückfrage aus derselben vollständigen Liste ab. Verwirf sie anschließend. Die fünf sichtbaren Treffer dürfen die Reichweite der Rückfrage nicht begrenzen.

**Nachprüfung im Speicher.** Beide Sprachmodelle getrennt mit allen 480 Zeilen trainiert. Für jeden Fragetext die ersten fünf IDs, Rangwerte, Wortbelege und den exakten Rückfragetext mit dem bisherigen Ablauf verglichen. 960 von 960 Ausgaben stimmten überein. Das Teilen der vollständigen Liste senkte die gezählten Rangberechnungen von 1.920 auf 960, im Mittel und maximal von zwei auf eine pro Eingabe. Beide freien Beispiele blieben ebenfalls unverändert. Laufzeit und menschliche Lesezeit wurden nicht gemessen.

**Gegenprobe zur Prüfung selbst.** Auch die fehleranfällige Kürzung auf fünf veränderte bei keinem der 960 Katalogtexte die Rückfrage. Erst die freien Beispiele deckten den Unterschied auf. Der Katalog allein wäre hier ein zu leichter Test.

**Wertung und Grenze.** Wer für die gesamte Menschheit da sein will, sollte eine weniger sichtbare Deutung zur Wahl lassen. N223 mahnt zugleich, sie als möglichen Einwand kenntlich zu machen. Eine allgemeinere Rückfrage kann sinnvoll sein, falls vorgegebene Themen die Beteiligten einengen. Für diese Korrektur genügt schon eine veränderte Ausgabe als Gegenbeleg zur Gleichwertigkeit. Ein Zeitvorteil bleibt bis zu einer Laufzeitmessung offen.
