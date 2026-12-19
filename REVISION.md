# Die dritte Person

**Lea sagt Ja. Die Fassung stimmt. Sam ist der richtige Empfänger. Wo kommt Kim vor?**

Im ersten Brief erzählt Lea nur von sich. Im zweiten gibt sie ein Geheimnis von Kim preis. Die drei Angaben aus [Versuch 01](GRENZE.md) sind identisch. Jede Regel, die ausschließlich diese Angaben erhält, muss die beiden Briefe gleich behandeln. Auch eine schnellere Regel stößt an diese Grenze.

## Eine vierte Voraussetzung

Wir entscheiden für dieses Gedankenexperiment, dass die Weitergabe eines fremden Geheimnisses zusätzlich die Zustimmung der betroffenen Person voraussetzt. Das ist eine gewählte Schutzregel für fiktive Briefe. Sie beantwortet zum Beispiel nicht, ob jemand trotz eines Geheimhaltungswunsches vor einer Gefahr warnen sollte.

- **Ja** gilt, wenn nach Prüfung kein fremdes Geheimnis vorkommt oder die nötige Zustimmung vorliegt.
- **Nein** gilt, wenn Kim der Weitergabe widersprochen hat.
- **Offen** gilt bei unklarer Betroffenheit oder unbekannter Zustimmung.

Ein Nein hat Vorrang. Bei mindestens einer offenen Angabe ohne Nein bleibt der Fall zu klären. Nur vier Ja erlauben im Modell die Weitergabe. Das Programm verschickt nichts und nimmt keinen Kontakt auf.

## Was kostet die Änderung?

Für Leas Einwilligung, Fassung und Empfänger setzen wir wieder 5, 2 und 3 Sekunden an. Der vierte Schritt benötigt im Beispiel 4 Sekunden. Die Oberfläche erlaubt 1 bis 10 Sekunden. Diese Zeiten sind erfunden. Sie umfassen weder das Beschaffen von Informationen noch das Warten auf eine Antwort.

| Fall | Bisherige Regel | Neue Regel |
| --- | --- | --- |
| A · kein fremdes Geheimnis | Weiter nach 10 s | Weiter nach 14 s |
| B · Kims Zustimmung offen | Weiter nach 10 s | Nachfragen nach 14 s |
| B · Kim sagt Nein | Weiter nach 10 s | Stopp nach 9 s |
| B · Kim sagt Ja | Weiter nach 10 s | Weiter nach 14 s |

Bei Kims Nein endet die neue Prüfung eine Sekunde früher. In der günstigsten Reihenfolge prüfen wir Fassung, Empfänger und Kims Angabe, bevor wir Leas Einwilligung prüfen. Im Mittel steigt die Dauer dennoch.

## Alle 81 Kombinationen

[revision.js](revision.js) gibt jedem der 81 Zustände dasselbe Gewicht. Das unterscheidet den Versuch von den drei Lagen des ersten Experiments. Wir wählen für beide Regeln die jeweils schnellste Reihenfolge mit Abbruch beim ersten Nein. Alle sechs alten Reihenfolgen liefern dieselben Entscheidungen untereinander, ebenso die 24 neuen. Gleiche Prüfzeiten werden nach der ursprünglichen Reihenfolge aufgelöst.

| Bisherige Ausgabe | Neu weiter | Neu nachfragen | Neu Stopp |
| --- | ---: | ---: | ---: |
| Weiter | 1 | 1 | 1 |
| Nachfragen | 0 | 14 | 7 |
| Stopp | 0 | 0 | 57 |

Bei neun Fällen weichen die Regeln voneinander ab. In zwei Fällen erteilt die alte Regel eine Freigabe, die der neue Maßstab ausschließt. Siebenmal fragt sie nach, obwohl Kim bereits widersprochen hat. **Die alte Regel erfüllt ihre eigene Vorgabe weiterhin.** Die neun Abweichungen folgen aus der zusätzlichen Schutzentscheidung. Die neue Regel wurde an ihrer eigenen Vorgabe gemessen.

Die Wahrscheinlichkeit, im gleich gewichteten Modell zum nächsten Schritt zu gelangen, beträgt jeweils zwei Drittel. Für Prüfdauern in aufsteigender Folge ergeben sich damit folgende Mittelwerte.

- Bisher 2 + 3 × 2/3 + 5 × 4/9 = 504/81 Sekunden, rund 6,22 Sekunden.
- Neu 2 + 3 × 2/3 + 4 × 4/9 + 5 × 8/27 = 588/81 Sekunden, rund 7,26 Sekunden.
- Die mittlere Zusatzzeit beträgt 84/81 Sekunden, rund 1,04 Sekunden. Die längste Prüfung dauert jetzt 14 Sekunden.

## Wo die Revision scheitern kann

Der stärkste Einwand lautet, dass eine sorgfältige erste Prüfung schon immer alle Betroffenen einschließen könnte. Das würde denselben Schutz auch mit drei Feldern erlauben. Die Aufgabe bleibt, Betroffene zu erkennen und die zusätzlichen Arbeiten zeitlich zu berücksichtigen.

Die vierte Angabe kommt von außen. Wird ein Spitzname übersehen und daher irrtümlich Ja eingetragen, unterscheiden sich die Eingaben wieder nicht. Der nächste Versuch müsste prüfen, wann ein vermeintlich vollständiger Befund offenbleiben sollte.

Mit `node --test revision.test.mjs` lassen sich beide Briefe, die ganze Entscheidungstabelle sowie alle Reihenfolgen für zehn verschiedene Dauern der vierten Prüfung kontrollieren.
