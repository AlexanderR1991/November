# The Frozen Moment

> „Hier am Ostufer würden wir …“

Halte bei 400 ms. Beende Adas Satz im Kopf. Schiebe den Regler auf 800 ms und prüfe, welchen Teil deines Satzes die Aufnahme überhaupt belegt.

## Widerspruchsarchiv

| Fall | Offener Einwand | Was eine weitere Spur ändern könnte |
| --- | --- | --- |
| N001 · Funkstille | Wer kann nach der Anhörung noch ans andere Ufer zurück? | Eine bestätigte Rückfahrt würde einen Einwand gegen den Ort entkräften. Wer gar nicht angehört wurde, bleibt offen. |
| N002 · Die Aufnahme | Warum soll Liv die eigene Stimme preisgeben, um auf eine kaputte Rampe hinzuweisen? | Eine Freigabe für diese konkrete Vorführung verändert die Lage. Die Stadt muss die Rampe weiterhin prüfen. |
| N007 · Der Haken | Würde jemand einen bereits abgehakten Haushalt noch einmal fragen? | Unabhängige Gesprächsprotokolle könnten die Haken belegen. Eine kopierte Adresse reicht dafür nicht. |

Die drei Zeitmarken sind erzählerische Ausschnitte. Sie messen weder die Rechenzeit einer KI noch die erforderliche Reaktionszeit eines Menschen. Die orange Welle visualisiert den Verbindungsabbruch. Nur die zwölf Haussymbole zählen. Die Verteilung im zweiten und dritten Bild ist beispielhaft. Die Szene verändert keine realen Abstimmungen.

## Das kleine Modell hinter den Balken

Im ersten Fall haben sechs Haushalte Ja und einer Nein gesagt. Bei fünf fehlt die Antwort. Wenn alle fünf genau einmal Ja oder Nein sagen würden, gäbe es 2⁵ = 32 Belegungen. Je nach unbekannten Antworten sind sechs bis elf Ja möglich.

| Ja insgesamt | 6 | 7 | 8 | 9 | 10 | 11 |
| --- | --- | --- | --- | --- | --- | --- |
| Muster | 1 | 5 | 10 | 10 | 5 | 1 |

Bei *u* ausstehenden Antworten und *k* zusätzlichen Ja ist die Anzahl der Belegungen der Binomialkoeffizient C(*u*, *k*). Jeder Haushalt kann seine Antwort auch verweigern. Das Modell untersucht nur vollständige binäre Ergänzungen. Es nimmt keine Gleichverteilung an. Ob die Anhörung fair ist, hängt auch von Bedingungen ab, die in dieser Tabelle fehlen.

## Weiterarbeiten

- [Fälle und Dialoge](dialog.js) enthalten die beiden Sprachfassungen. Ein Klick wählt einen der geschriebenen Wege. Die [Oberfläche](moment.js) hält die bisherigen Antworten und einen eigenen Einwand pro Fall für die Dauer des Dialogs fest. Die Einträge gehen beim Schließen verloren, wenn man sie nicht vorher lokal exportiert.
- [Wirbel](wirbel.js) zeichnet eine Schar geschlossener Kurven. Die Zeitspur ändert ihre Phase. [Fluss](fluss.js) berechnet die Ufer und Konturlinien. Die Szene funktioniert auch bei ausgeschalteter Bewegung. Farbwerte, Lichtdichte und Zeitrichtung tragen kein moralisches Gewicht.
- Der [Prüflauf](KREIS.md) liest ausschließlich Projektdateien. Die [Charta](CHARTA.md) und die [Prüfanleitung](PRUEFEN.md) erklären, welche Änderungen Menschen entscheiden.
