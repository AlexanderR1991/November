# Wie November zu einer Frage passende Fälle findet

Wenn jemand fragt, ob Eltern ein Tagebuch lesen dürfen, sucht November nach ähnlichen Konflikten im Fragenbuch. Das Modell lernt aus den redaktionellen Themen und dem Wortlaut der Beispiele. Es ordnet vorhandene Fragen. Die Entscheidung, was in einem Fall richtig wäre, bleibt offen.

## Gleich ausprobieren

Im Projektordner mit Node.js 22 oder neuer ausführen. Die Befehle brauchen keine Pakete und keine Verbindung ins Netz.

```sh
node --test modell.test.mjs
node modell-eval.mjs
```

[modell.js](modell.js) läuft auch direkt als klassisches Skript im Browser. Jede Trainingszeile enthält fünf Texte in der Reihenfolge ID, Thema, Wert A, Wert B, Frage. Der Aufrufer entfernt die Kopfzeile und wählt die Sprache der Zeilen. Die folgende Probe braucht nur zwei erfundene Beispiele.

```js
const modell = trainiere([
  ['N001','Vertrauen','Rücksicht','Privatsphäre','Sind Briefe der Kinder privat?'],
  ['N002','Wohnen','Zugang','Bedarf','Wem stehen die Wohnungen zu?']
], 'de')
modell.suche('Wem gehört ein Elternbrief?', 3)  // N001 mit dem Beleg „Briefe“
modell.rueckfrage('Wem gehört ein Elternbrief?')
```

Die Suche gibt je Treffer die vorhandene `id`, eine positive Rangzahl `score` und die Wortbelege `terms` im Wortlaut der gefundenen Zeile zurück. Eine genaue Kennung ist ein Direktaufruf. Ohne Wortbeleg bleibt die Liste leer. Der Standard sind höchstens fünf Treffer. Die Zahl vergleicht Treffer **innerhalb einer Suchanfrage**. Sie ist weder eine Wahrscheinlichkeit noch ein Urteil über die Tragweite eines Konflikts.

Die getrennte Funktion `rueckfrage(text)` bietet bei fehlendem Beleg, bei nur einem passenden Begriff oder bei einer knappen Wahl zwischen zwei Themen eine Nachfrage an. Andernfalls liefert sie `null`. Die Grenze von 82 Prozent des besten Rangs für ein zweites Thema ist eine frei gewählte Heuristik. Eine fehlende Nachfrage garantiert kein Verständnis.

## Was trainiert wird

1. **Wörter erfassen.** Das Programm vereinheitlicht Großschreibung, Akzente und einige Endungen. Es übergeht häufige Funktionswörter. Lange übereinstimmende Wortteile erlauben etwa den Übergang von „Elternbrief“ zu „Briefe“. Die Unicode-Buchstaben der ersten 2.000 Zeichen und höchstens 48 verschiedene Inhaltswörter gehen in die Freitextsuche ein.
2. **Gewichte lernen.** Für jedes Wort zählt das Programm die Zahl der Trainingszeilen, in denen es vorkommt. Bei insgesamt (N) Zeilen und Häufigkeit (d) gilt `idf = ln(1 + (N + 0.5)/(d + 0.5))`. Eine Zeile enthält ein Wort höchstens einmal. Im Themenfeld erhält es Faktor 1,35, in den Werten 1,2 und im Fragetext 1. Der größte passende Faktor mal Quadratwurzel der IDF geht in einen Vektor ein, dessen Länge auf eins normiert wird. Leere Vektoren bleiben leer.
3. **Themen lernen.** Eine multinomiale logistische Regression lernt eine Gewichtsmatrix für Wörter und Themen. Die Zielklasse ist das Thema der Trainingszeile. Alle Gewichte starten bei null. Zwölf Durchläufe wechseln zwischen aufsteigender und absteigender ID-Reihenfolge. Für Eingabevektor `x` und Zielklasse `y` lautet die Aktualisierung `W += η · x · (y − softmax(Wᵀx))ᵀ`, wobei der Vektor `y` an der Stelle der Zielklasse eine Eins und sonst Nullen enthält. Für Durchlauf `e = 0,…,11` gilt `η = 0.85/(1 + 0.12e)`.
4. **Treffer ordnen.** Jede Suchanfrage erhält einen normierten Wortvektor. Volltreffer tragen vor der IDF-Gewichtung Faktor 1, ähnliche Formen 0,35. Pro Suchwort zählt in einer Zeile der höchste Wert aus IDF mal Feldgewicht mal quadrierter Wortähnlichkeit. Die Ähnlichkeit beträgt je nach Regel 1, 0,66 oder 0,62. Die Summe wird mit `exp(0.85 · tanh(z))` multipliziert, wobei `z` der gelernte lineare Wert des Zeilenthemas für die Anfrage ist. Den Ausschlag bei Gleichstand gibt die ID. Das Thema kann die Reihenfolge verändern. Ohne passenden Wortbeleg entsteht kein Treffer.

Bei geänderten Zeilen baut ein erneuter Aufruf von `trainiere` Wortschatz und Gewichte vollständig neu auf. Deutsch und Englisch verwenden eigene Trainingsläufe. Das Modell übersetzt nicht. Suchanfragen ändern die Gewichte nicht und werden von der Modellfunktion weder gespeichert noch versendet.

## Der Test, bei dem die gesuchte Frage fehlt

[modell-eval.mjs](modell-eval.mjs) verteilt die nach Kennung sortierten Fragen jedes Themas reihum auf fünf Gruppen. Vier Gruppen dienen dem Training, eine der Prüfung. Das wechselt fünfmal. In jedem Lauf fehlen die Testzeilen vollständig im Suchindex, in der Häufigkeitszählung und im Training der Gewichte. Nur der Fragetext geht als Suchanfrage ein. Die wahre Themenangabe dient der Aufteilung und Auswertung. Englische Übersetzungen bleiben bei derselben Kennung in derselben Gruppe und werden in einer eigenen Sprache geprüft.

Als Treffer zählt eine andere Frage aus dem redaktionell gewählten Thema der Testfrage. „Unter den ersten drei“ zählt drei Fragen, auch wenn sie dasselbe Thema haben. Eine leere Antwort zählt als Fehlschlag. Die Wortsuche verwendet dieselben Wortformen, Felder, Häufigkeiten und Gleichstandsregeln. Nur der gelernte Themenfaktor entfällt. Der zweite Vergleich nennt stets das häufigste Trainingsthema, bei Gleichstand das alphabetisch erste.

### Stand mit 480 Fällen in 48 Themen

Je Durchgang stehen pro Sprache 384 Beispiele zum Lernen und 96 zum Prüfen bereit. Die Übersetzung verdoppelt die Zahl der Texte. Inhaltlich bleiben es dieselben 480 Fälle. Der Befehl `node modell-eval.mjs` wertet die jeweils vorliegenden Dateien neu aus.

| Verfahren | Deutsch Platz 1 | Deutsch Plätze 1–3 | Englisch Platz 1 | Englisch Plätze 1–3 |
| --- | ---: | ---: | ---: | ---: |
| Häufigstes Thema | 10 | — | 10 | — |
| Wortsuche | 43 | 99 | 79 | 160 |
| Wortsuche mit gelerntem Thema | 68 | 112 | 97 | 176 |

**Bei 412 von 480 deutschen Fragen lag auf Platz eins ein anderes Thema.** Auf Englisch geschah das 383-mal. Beide Varianten lieferten bei jeder Frage mindestens einen Vorschlag. Bei 17 deutschen und 11 englischen Themen fand das Modell kein einziges Mal das passende Thema auf Platz eins.

Der gelernte Faktor verbesserte im Deutschen 30 erste Plätze und verschlechterte fünf. Für N008 führte er von einer Frage zur Landschaft zu N080, ebenfalls über die nächste Generation. Bei N266 verdrängte ein Fall zur Wasserverteilung die passende Frage zur humanitären Hilfe N270. „Verteilung“ und „Familien“ waren die sichtbaren Belege für diesen Wechsel. Im Englischen gab es 27 Verbesserungen und neun Verschlechterungen.

**Helfen die Rückfragen beim Erkennen von Unsicherheit?** Bei 212 deutschen Anfragen mit Rückfrage traf der erste Vorschlag 21-mal das Thema. Ohne Rückfrage gelang das in 47 von 268 Fällen. Auf Englisch waren es 29 von 210 mit Rückfrage und 68 von 270 ohne. Selbst in der Gruppe ohne Rückfrage verfehlte die große Mehrheit der ersten Vorschläge das jeweilige Thema. Die Rückfrage ist eine Einladung zur Präzisierung. Ob Menschen davon profitieren, wurde nicht getestet.

### Entwicklung nachvollziehen

`node modell-eval.mjs --stand-240` prüft die Teilmenge N001 bis N240 mit dem aktuellen deutschen Modell. Im ursprünglichen Durchlauf traf der gelernte Faktor auf Platz eins 35-mal das Thema, die Wortsuche 30-mal. Im größeren Katalog gibt es doppelt so viele mögliche Themen. Ein Vergleich bloßer Trefferzahlen zeigt daher keinen Lernfortschritt.

Beim Prüfen der ersten englischen Ausgabe fiel auf, dass „and“ als Wortbeleg zählte. Nach dem Ausschluss dieses Füllworts änderte sich die Zahl der ersten Plätze der Wortsuche von 80 auf 79. Mit Themenfaktor blieb sie bei 97. Diese Änderung erfolgte nach Sichtung erster Ergebnisse, deshalb ist die Messung eine interne Entwicklungsprüfung.

## Was diese Probe offenlässt

- Die Prüfung misst die Übertragung auf weitere Fragen **bekannter** Themen. Redaktionelle Themen sind diskutabel. Ein unerwarteter Querverweis kann nützlich, eine Frage mit gleichem Etikett unbrauchbar sein.
- Die Beispiele kommen aus demselben Bestand. Ein Teil der Texte war bei der Entwicklung bekannt. Die Aufteilung trennt Trainings- und Testzeilen, ähnliche Situationen können in verschiedenen Gruppen stehen. Die Messung ersetzt keine unabhängige Untersuchung mit neuen Fragen.
- Wortteile können täuschen. „Schulden“ kann eine Verpflichtung oder einen Geldbetrag meinen. Verneinung, Ironie, wechselnde Rollen und echte Einwilligung werden nicht zuverlässig erkannt.
- Für eine stärkere Prüfung sollten unabhängige Personen vor der Auswertung neue fiktive Suchfälle und mehrere akzeptable Treffer festlegen. Fälle ganz ohne Entsprechung gehören dazu. Dann ließe sich messen, wann eine Rückfrage hilfreicher ist als eine Rangliste.

## Die elfte Stimme in der Suche

Die Oberfläche und die Konsole nutzen `antwort(text)`. Die Methode berechnet eine vollständige Rangliste und verwendet sie auch für die Rückfrage. Nur die Vorschau der Oberfläche ist auf fünf Treffer begrenzt. Liegt das erste andere Themenfeld weiter hinten, lässt sich die zugehörige Frage gesondert aufklappen. Die Suche behält keine Liste für spätere Anfragen. Ein eingesparter Rechengang ist keine gemessene Halbierung der Laufzeit.

Mit dem englischen Katalog aus 480 Fragen liefert „What is belonging?“ auf Platz eins N024 und auf Platz elf N015. Die Gegenprobe „Who should decide about my life?“ ergibt N022 und N018. Wenn sich der Katalog ändert, müssen diese konkreten Testfälle und der erläuternde Text neu geprüft werden.
