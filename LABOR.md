# Neun Gegenproben zum Nachrechnen

[English](#nine-checks-you-can-reproduce)

Die [ersten drei Gegenproben](GEGENPROBEN.md) untersuchen Gehör, Einwilligung und die Sichtbarkeit eines Neins. Die folgenden neun greifen je einen möglichen Schluss aus einer Frage im Katalog an. Alle Zahlen sind erfunden. Eine Einstellung des Reglers ändert genau eine Annahme. Der Kontrollfall zeigt, wann der konkrete Einwand entfällt oder die Reihenfolge kippt. Keine der Rechnungen gibt ein Urteil über einen Menschen ab.

## N004 · Wer noch warten muss

**Behauptung.** Wenn alle neuen Fragen in die Sitzung passen, bleibt Platz für alle vier Einwände. Die Redaktion möchte jede neue Frage ernst nehmen. Doch wessen Zeit verwendet sie dafür?

In 40 Minuten passen acht Beiträge zu je fünf Minuten. Bei $x$ neuen Fragen, die zuerst besprochen werden, bleibt Platz für $\min(4,8-x)$ Einwände. Bei fünf Fragen kommen drei Menschen zu Wort, bei vier alle vier. Eine dringende Frage kann Vorrang verdienen. Wer eine Anhörung am selben Tag verspricht, muss dafür Zeit reservieren oder die Sitzung verlängern.

## N012 · Das leere Regal

**Behauptung.** Gleiche Zuschüsse pro Kind erlauben denselben Bücherkauf. Eine einheitliche Zuteilung ist leicht prüfbar und behandelt beide Klassen nach derselben Formel.

Beide Klassen haben zehn Kinder und 100 Euro. Bücher kosten zehn Euro. Klasse A besitzt ein Regal. Für Klasse B kostet es $x$ Euro. Sie kann $\lfloor(100-x)/10\rfloor$ Bücher kaufen. Bei 20 Euro sind es acht, bei einem geschenkten Regal zehn. Schon ein Euro für das Regal kostet heute ein Buch. Morgen können beide Klassen von einem eigenen Regal profitieren. Welchen Zeitraum der Vergleich erfassen soll, bleibt eine Wertentscheidung.

## N036 · Die unsichtbare Stunde

**Behauptung.** Weniger eigene Abschlüsse bedeuten weniger gemeinsame Arbeitsergebnisse. Die Zahl der Abschlüsse sagt tatsächlich, auf wessen Liste ein Auftrag abgehakt wurde.

Nach $x$ Stunden gemeinsamer Fehlersuche erledigt Ada $10-x$ und Bo $6+2x$ Aufträge. Zusammen sind das $16+x$. Bei einer Stunde sinkt Adas Zahl von zehn auf neun, während die Summe von 16 auf 17 steigt. Die Zusatzleistung ist eine Modellannahme. Wer andere Arbeit untersucht, müsste ihren tatsächlichen Ertrag und ihre Qualität gesondert prüfen.

## N060 · Der letzte Anschluss

**Behauptung.** Ein insgesamt schnellerer Fahrplan bringt niemanden später nach Hause. Die Summe ist für eine Planung mit knappen Mitteln durchaus nützlich.

Tausend Menschen sparen je eine Minute. Zehn weitere brauchen drei Minuten zum Umsteigen. Bei nur zwei Minuten verpassen alle zehn den letzten Bus und gehen zu Fuß. So entstehen je 60 Minuten zusätzliche Reisezeit. Die Ersparnis beträgt immer noch $1000-10·60=400$ Minuten. Bei drei Minuten zum Umsteigen bleiben die vollen 1.000 Minuten. Ob alle zu Fuß gehen können und wem man die zusätzliche Zeit zumuten darf, muss die Planung gesondert klären.

## N108 · Vier Sommer, vier Lose

**Behauptung.** Gleiche Chancen garantieren jedem Kind einen Platz. Vier Kinder sind vier Sommer lang dabei. Jedes Jahr gewinnt eines von ihnen. Es pausiert für die nächsten $x$ Sommer.

| Pause | Zahl aller Folgen | Folgen mit vier verschiedenen Kindern | Mindestens ein Kind ohne Platz |
| --- | --- | --- | --- |
| 0 | 4 × 4 × 4 × 4 = 256 | 24 | 232 |
| 1 | 4 × 3 × 3 × 3 = 108 | 24 | 84 |
| 2 | 4 × 3 × 2 × 2 = 48 | 24 | 24 |
| 3 | 4 × 3 × 2 × 1 = 24 | 24 | 0 |

Innerhalb einer Zeile ist jede Folge gleich wahrscheinlich. Die Zahl der jeweils zugelassenen Kinder hängt nur vom Sommer und der Pause ab. Für vier unterschiedliche Gewinner gibt es stets $4!=24$ Reihenfolgen. Ohne Pause gewinnt ein Kind durchschnittlich einmal. Eine Garantie erhält es erst bei drei Sommern Pause. Das Los schützt gleiche Chancen unter den zugelassenen Kindern. Wer zugelassen sein sollte, bleibt eine eigene Frage.

## N132 · Das übergangene Haus

**Behauptung.** 90 Prozent Zustimmung unter den Befragten sichern die Mehrheit im Viertel. Das kann sogar ohne Annahmen über die fehlenden Stimmen stimmen.

18 von 20 Befragten stimmen zu. In einem ausgelassenen Haus wohnen $x$ weitere Menschen. Der mögliche Anteil der Zustimmung liegt zwischen $18/(20+x)$ und $(18+x)/(20+x)$. Bei 15 fehlenden Stimmen ist selbst die Untergrenze größer als die Hälfte. Bei 16 ist ein Gleichstand möglich. Diese Grenzen unterstellen den Abwesenden keine Position. Auch eine sichere Mehrheit würde ihre Mitsprache nicht ersetzen.

## N169 · Eine Minute am Mikrofon

**Behauptung.** Gleiche Redezeit lässt beide denselben Antrag vollständig vortragen. Ein Zeitlimit kann verhindern, dass Einzelne die ganze Sitzung beanspruchen.

Der Antrag besteht aus vier Sätzen. Für die erste Person reichen 40 Sekunden. Wer für jeden Satz am Gerät $x$ Sekunden braucht, schafft in einer Minute $\min(4,\lfloor60/x\rfloor)$ vollständige Sätze. Bei 16 Sekunden fehlen vier Sekunden. Bei 15 geht es genau auf. Das Modell nimmt konstante Zeiten an und misst keine Überzeugungskraft.

## N180 · Zwei Vorspiele, ein Platz

**Behauptung.** Einigkeit bei allen Einzelnoten legt die Rangfolge fest. Das gilt bei einer zusätzlichen Vereinbarung über die Gewichtung.

Für Präzision zählen $x$ Zehntel, für Zusammenspiel die restlichen. Mira erreicht $(9x+5(10-x))/10$, Noor $(6x+8(10-x))/10$. Die Differenz ist $(6x-30)/10$. Bei vier Zehnteln führt Noor mit 7,2 zu 6,6. Bei fünf gibt es ein Unentschieden. Bei sechs führt Mira mit 7,4 zu 6,8. Beide Kriterien zählen in allen drei Fällen. Die Rechnung zeigt genau, worüber sich die Jury noch verständigen muss.

## N228 · Die leere Fehlerliste

**Behauptung.** Mehr gemeldete Fehldrucke belegen mehr tatsächliche Fehldrucke. Bei vollständigen und vergleichbaren Meldungen trägt der Schluss.

Die vollständige Nachprüfung bei je 100 Aufträgen findet acht Fehler bei A und zwölf bei B. A hat alle gemeldet, B hat $x$ gemeldet. Bei drei Meldungen steht B besser da, bei acht entsteht Gleichstand. Erst oberhalb von acht stimmt die Reihenfolge, bei zwölf auch die genaue Zahl. Aus der Differenz $12-x$ folgt kein Grund für das Ausbleiben einer Meldung.

## Nine checks you can reproduce

These nine fictional scenarios test specific inferences suggested by questions in the catalogue. Together with the [first three checks](GEGENPROBEN.md), they make twelve. Each slider changes a single assumption. The control demonstrates a change in outcome. The numbers leave the underlying ethical choices open.

| Question | Inference under test | Calculation and control | What remains open |
| --- | --- | --- | --- |
| N004 | If all new questions fit, every objection can be heard too. | Eight five-minute slots accommodate $\min(4,8-x)$ objections after $x$ questions. Five questions leave room for three objections. Four allow all four. | An urgent question may deserve priority. Who gets to decide? |
| N012 | Equal grants buy equal numbers of books per pupil. | Each class has ten children and 100 euros. Paying $x$ euros for a shelf leaves room for $\lfloor(100-x)/10\rfloor$ books. Twenty euros means eight books. A free shelf allows ten. | A shelf may serve children for years beyond this purchase. |
| N036 | A fall in one colleague’s output means the team produces less. | Ada and Bo complete $10-x$ and $6+2x$ orders. One hour of joint work reduces Ada’s tally by one and raises the total from 16 to 17. | The effect of help is assumed. The figures leave quality and credit open. |
| N060 | A fall in total travel time means nobody gets home later. | A thousand riders save a minute each. With two minutes to change buses, ten others lose an hour each. Net savings are 400 minutes. Three minutes restore the transfer and all 1,000 minutes. | Whether the walk home is possible or acceptable needs a separate check. |
| N108 | Equal chances guarantee one camp place each. | Four children draw one place each summer. Waiting periods of 0, 1, 2 and 3 summers give 256, 108, 48 and 24 equally likely sequences respectively. In each case exactly 24 give everyone a turn. | Fair draws among eligible children leave the choice of eligibility open. |
| N132 | 90 percent approval among respondents guarantees a local majority. | With 18 supporters among 20 respondents and $x$ missing residents, support lies between $18/(20+x)$ and $(18+x)/(20+x)$. A majority holds for 15 missing residents. A tie becomes possible at 16. | The bounds leave residents’ actual views unknown. |
| N169 | Equal speaking time suffices for both speakers to finish the same motion. | In one minute the second speaker completes $\min(4,\lfloor60/x\rfloor)$ sentences. At 16 seconds per sentence the speaker needs four more seconds. At 15 the motion fits. | Fixed timings say little about clarity or influence. |
| N180 | Agreement on all marks determines the winner. | With $x$ tenths for precision, Mira’s lead is $(6x-30)/10$. Noor leads at four, both tie at five and Mira leads at six. | The judges still have to justify the weights. |
| N228 | More reported errors mean more actual errors. | A full review of 100 orders per shop finds eight errors at A and twelve at B. A reported all eight. B reported $x$. Three reverses the order, eight ties and twelve restores the real counts. | The gap cannot explain why a report was missing. |

## Tests

`labor.js` stellt die Funktionen über `labor('de')` und `labor('en')` bereit. Der Test prüft jede ganzzahlige Reglerposition in beiden Sprachen. Die vier Verlosungen werden vollständig durchgezählt. Eine zweite Rechnung vergleicht die Zahl der Folgen mit der Anzahl der Möglichkeiten pro Jahr.

The test checks every integer slider setting in both languages and compares the complete lottery enumeration with an independent count of the choices available each year.

```sh
node --test labor.test.mjs
```
