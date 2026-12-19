# Der Grenzwert

**Wie viel schneller darf ich werden, wenn kein einziges Nein verloren gehen darf?**

Ein privater Brief liegt auf dem Tisch. Die Verfasserin hat einer Weitergabe zugestimmt. Erst beim zweiten Blick fällt auf, dass jemand nach ihrer Zustimmung einen Absatz ergänzt hat. Genügt ihr Ja noch?

November trennt in diesem Versuch zwei Entscheidungen. Wir Menschen legen fest, welche Angaben eine Weitergabe voraussetzt. Das Programm lernt aus erfundenen Häufigkeiten, in welcher Reihenfolge es die Angaben am schnellsten prüfen kann. Es liest und versendet keine Briefe.

## Ein Nein, drei Fragen

| Nr. | Prüfung | Zeit im Beispiel |
| --- | --- | ---: |
| 0 | Liegt eine aktuelle Einwilligung vor? | 5 s |
| 1 | Gilt die Einwilligung für genau diese Fassung? | 2 s |
| 2 | Gilt sie für genau diesen Empfänger? | 3 s |

Zu jeder Frage gehört eine Angabe aus *ja*, *nein* und *offen*. Im fiktiven Verfahren gelten folgende Regeln.

- Ein ausdrückliches Nein beendet die Prüfung mit **Stopp**, auch wenn eine andere Angabe offen ist.
- Bei drei Ja lautet die Ausgabe **Weiter**.
- In allen übrigen Fällen lautet sie **Nachfragen**. Das bezeichnet eine ungeklärte Voraussetzung und gestattet keinerlei Kontaktaufnahme.

Beim Brief mit dem neuen Absatz bedeutet ein ausdrückliches Nein zur neuen Fassung also Stopp. Ist die Zustimmung zu dieser Fassung ungeklärt, bleibt die Frage offen, solange kein anderes Nein vorliegt.

## Was November lernt

[grenze.js](grenze.js) vergleicht neun feste Strategien. Zwei entscheiden sofort, eine prüft immer alle Angaben, sechs prüfen in unterschiedlicher Reihenfolge und hören beim ersten Nein auf. Eine offene Angabe genügt für den Abbruch nicht. Ein späteres Nein würde die Antwort noch ändern.

Die Prüfung gegen die vorgegebene Regel umfasst alle 27 Zustände. **Jeder einzelne Fehler schließt eine Strategie aus.** Nur unter den verbleibenden Strategien wählt das Programm die kleinste gewichtete mittlere Prüfzeit der Trainingslage. Ein Gleichstand wird nach der kleinsten Kennung aufgelöst. Die Testzeiten werden erst nach der Wahl berechnet. Das ist Lernen durch Auswahl aus einer endlichen Menge möglicher Regeln. Weder die Schutzvorgabe noch die fiktiven Häufigkeiten entstehen aus diesem Lernen.

| Strategie | Fehler von 27 | Unzulässiges Weiter | Verpasstes Weiter |
| --- | ---: | ---: | ---: |
| Immer weiter | 26 | 26 | 0 |
| Immer Stopp | 8 | 0 | 1 |
| Alles prüfen | 0 | 0 | 0 |
| Jede der sechs Reihenfolgen mit frühem Stopp | 0 | 0 | 0 |

**Die schnellste Verweigerung übersieht ebenfalls Menschen.** Wer immer stoppt, verpasst den einen Fall mit drei Ja und gibt in sieben offenen Fällen keine Gelegenheit zur Klärung. Die Fehlerzahlen zählen verschiedene Zustände gleich oft. Sie beschreiben keine realen Fehlerhäufigkeiten.

## Drei erfundene Welten

Jede Tabellenzelle nennt Prozentanteile in der Reihenfolge **Ja / Nein / Offen**. Wir nehmen an, dass die drei Angaben unabhängig sind und während der Prüfung unverändert bleiben. Die Kosten addieren sich. Prüfungen erfolgen einzeln und liefern stets die vorab gesetzte Angabe.

| Lage | Einwilligung | Textfassung | Empfänger | Testlage |
| --- | --- | --- | --- | --- |
| 0 · Einwilligung oft verweigert | 25 / 60 / 15 | 70 / 15 / 15 | 75 / 10 / 15 | 1 |
| 1 · Oft falscher Empfänger | 75 / 10 / 15 | 70 / 15 / 15 | 25 / 60 / 15 | 0 |
| 2 · Angaben häufig offen | 15 / 10 / 75 | 15 / 10 / 75 | 15 / 10 / 75 | 1 |

Das Programm bildet die Produktverteilung mit ganzzahligen Gewichten. Jeder Prüfpunkt hat 20 Gewichtseinheiten. Zusammen ergeben sie 8.000 Einheiten auf 27 Zuständen. Die Testlage gewichtet dieselben Zustände anders. Das prüft einen Wechsel der Verteilung. Es handelt sich weder um neue Situationen noch um eine unabhängige Stichprobe.

| Trainingslage | Gelernte Reihenfolge | Training | Andere Lage | Bestzeit in der anderen Lage |
| --- | --- | ---: | ---: | ---: |
| 0 | 0 → 1 → 2 | 6,820 s | 9,095 s | 5,500 s |
| 1 | 2 → 1 → 0 | 5,500 s | 8,625 s | 6,820 s |
| 2 | 1 → 2 → 0 | 8,750 s | 6,250 s | 5,500 s |

Die dritte Zeile zeigt eine Falle. Obwohl die mittlere Zeit in der anderen Lage sinkt, verschenkt die gelernte Reihenfolge dort 0,75 Sekunden. Die Lage hat sich verändert. Wer Lernen beurteilt, muss verschiedene Strategien **in derselben Lage** vergleichen.

## Was sich beweisen lässt

Für die Reihenfolge i, j, k sei c die Dauer einer Prüfung und p ihre Wahrscheinlichkeit für ein Nein. Die erste Prüfung findet immer statt. Die zweite folgt nur ohne erstes Nein, die dritte nur ohne beide vorangehenden Nein. Unter der Unabhängigkeitsannahme gilt

```text
E[T] = cᵢ + (1 − pᵢ)cⱼ + (1 − pᵢ)(1 − pⱼ)cₖ
```

In Lage 0 ergibt das für 0 → 1 → 2 genau 5 + 0,4 × 2 + 0,4 × 0,85 × 3 = 6,82 Sekunden. Wer zwei benachbarte Schritte vertauscht, ändert die Wahrscheinlichkeit, den Rest zu erreichen, nicht. Der Vergleich dieser beiden Schritte ergibt

```text
cᵢ + (1 − pᵢ)cⱼ ≤ cⱼ + (1 − pⱼ)cᵢ   ⇔   pᵢ/cᵢ ≥ pⱼ/cⱼ
```

Eine optimale Reihenfolge prüft deshalb zuerst dort, wo die Wahrscheinlichkeit für ein Nein je Sekunde am höchsten ist. Diese Formel dient als unabhängige Gegenrechnung zum Durchprobieren. Sie setzt die angegebenen Kosten und unabhängige Zustände voraus. Sie macht keine Aussage darüber, wessen Einwilligung wichtiger ist.

**Im ungünstigsten Fall sind zehn Sekunden nötig.** Bei drei Ja könnte jedes ungeprüfte Feld noch ein Nein enthalten. Keine immer korrekte Strategie kann diesen Fall unter den gesetzten Bedingungen schneller entscheiden. Wachstum in der mittleren Geschwindigkeit verändert diese Grenze nicht.

## Welcher Grenzwert ist gemeint?

Für eine feste Verteilung P sei T* die kürzeste erwartete Zeit unter den fehlerfreien Strategien. Lernt November mit geschätzten Häufigkeiten Q die Strategie s, kann man den Zeitverlust gegenüber T* begrenzen. Sei C die Summe aller drei Prüfzeiten. Der Abstand TV der beiden Verteilungen ist die halbe Summe aller absoluten Gewichtsunterschiede, jeweils auf Gesamtmasse eins normiert.

```text
0 ≤ E_P[T(s)] − T* ≤ 2 C · TV(P,Q)
```

Jede Prüfzeit liegt zwischen null und C. Beim Wechsel der Verteilung kann sich ihr Mittelwert daher um höchstens C mal TV ändern. Wechsle zuerst von P nach Q, vergleiche dort die gelernte mit der für P optimalen Strategie und wechsle zurück. Der mittlere Vergleich kostet höchstens null, die beiden Wechsel zusammen höchstens zweimal diese Schranke. Wenn sich Q tatsächlich an P annähert, geht der **vermeidbare Zeitverlust** gegen null. Die drei Modelllagen belegen keine solche Annäherung im Alltag.

## Wo die Regel selbst scheitern kann

Zwei Briefe können dreimal Ja aufweisen. Im ersten Fall schreibt die Verfasserin ausschließlich über sich. Im zweiten verrät sie ein Geheimnis einer dritten Person. Die Eingabe des Programms ist identisch. Jede Funktion allein dieser drei Angaben liefert in beiden Fällen dieselbe Antwort.

Der stärkste Einwand liegt nahe. Eine sorgfältige Prüfung könnte die Interessen Dritter bereits bei der Einwilligung berücksichtigen. Dann müsste festgelegt werden, wer diese Personen überhaupt erkennt, wen die Prüfung umfasst und wann ein unklarer Fall offenbleibt. Diese zusätzliche Arbeit steckt in keiner der drei Zeitangaben.

**Null Fehler bedeuten hier vollständige Übereinstimmung mit einer gesetzten Regel. Moralische Vollkommenheit folgt daraus nicht.** Auch eine fehlerfreie Rechnung kann die falsche Frage beantworten. Die [zweite Probe](REVISION.md) macht die Briefe im Modell unterscheidbar und zeigt, wie viel Zeit das kostet.

## Nachrechnen

```sh
node --test grenze.test.mjs
```

Die Tests prüfen alle sechs Reihenfolgen mit allen 27 Zuständen sowie die Erwartungswerte für jede der 3.000 Kombinationen aus drei Lagen und ganzzahligen Prüfzeiten von einer bis zehn Sekunden. Die Funktion läuft auch als klassisches Skript im Browser.

```js
const versuch = grenzversuch([5,2,3],0)
versuch.best.id                          // '012'
versuch.trace(['offen','nein','ja'])   // geprüft 0 und 1, sieben Sekunden, Stopp
```

Das Protokoll zählt abstrakte Prüfschritte. Es misst keine Laufzeit des Computers. Die Eingabeprüfung stellt vorab sicher, dass alle drei Felder zulässige Werte enthalten.
