# Für alle da. Wer hat uns beauftragt?

**„Das KI-System der gesamten Menschheit“** lässt sich als Auftrag verstehen, jede betroffene Person mitzudenken, gerade auch Menschen ohne Zugang zum System. Der Test untersucht, ob aus diesem Anspruch eine Stimme im Namen aller folgt.

## Ein einziges Ja

Eine fiktive Bibliothek fragt, ob sie abends öffnen soll. A sagt Ja. B hat keine Einladung bekommen.

| Beobachtung | Befund |
| --- | --- |
| Wie viele Ja- oder Nein-Stimmen lauten Ja? | 1 von 1 |
| Von wie vielen der beiden Personen liegt ein Ja vor? | 1 von 2 |
| Was möchte B? | Unbekannt |
| Wer hat November beauftragt, für ihn oder sie zu sprechen? | Bisher niemand |

B könnte begeistert sein oder die einzige Gegenstimme. Die Beobachtung bleibt dieselbe. Wenn B stattdessen schweigt oder sich ausdrücklich enthält, bleiben beide Brüche gleich. Der Unterschied ist trotzdem wichtig. Wer ausgeschlossen war, hatte keine Gelegenheit, sich zu enthalten.

**Kleinste Änderung.** Ein zusätzliches Ja von B macht die Zustimmung beider belegbar. Es erteilt November noch keinen Auftrag. Schon bei A allein kann eine erteilte Vollmacht wieder entfallen, ohne dass sich das Ja ändert. Umgekehrt kann A November ausdrücklich bitten, ein Nein zu übermitteln.

## Drei Fehlschlüsse und eine engere Regel

Der [Modelltest](regeltest.mjs) betrachtet Gruppen von einer, zwei und drei unterscheidbaren Personen. Pro Person gibt es fünf Stimmzustände und sechs mögliche Auftragsverläufe. Ein Auftrag kann fehlen, bloß vermutet, erzwungen, nur für den Eintrittspreis erteilt, widerrufen oder für die Abendöffnung aktiv sein. Die Abstimmung und die Beauftragung laufen getrennt.

| Geprüfter Schluss | Voraussetzung erfüllt | Gegenfälle | Kleinste Gruppe mit Gegenfall |
| --- | ---: | ---: | ---: |
| Mindestens eine Ja-Stimme, kein Nein → alle haben zugestimmt | 8 250 | 7 992 | 2 |
| Alle haben zugestimmt → alle haben November beauftragt | 258 | 255 | 1 |
| Alle haben November beauftragt → alle haben zugestimmt | 155 | 152 | 1 |
| November meldet ein gemeinsames Ja → jedes Ja und jeder aktuelle Auftrag sind einzeln belegt | 3 | 0 | – |

Die engere Regel lässt ein gemeinsames Ja nur für eine vollständig bekannte Gruppe zu, wenn von jeder Person ein Ja und ein freier, ausdrücklicher, weiterhin gültiger Auftrag zur genau gleichen Frage vorliegen. Eine eigene Prüfung vergleicht die aus Ereignissen berechnete Reichweite mit den vorgegebenen Falltypen. Bei offener Gruppengrenze entfällt jeder Gesamtanspruch.

**Gegenrechnung.** Für eine Gruppe der Größe *n* gibt es 30ⁿ Belegungen. Von vier Möglichkeiten ohne Nein bleiben drei ohne Ja. Also erfüllen (4ⁿ − 3ⁿ) × 6ⁿ Belegungen die erste Voraussetzung. Ohne Ja oder Nein bleibt die Quote undefiniert. Die 27 930 Belegungen sind logische Möglichkeiten, keine Schätzung ihrer Häufigkeit.

## Was offen bleibt

Der stärkste Einwand lautet, dass „für alle“ ein Ziel der Zugänglichkeit ausdrückt. Dieses Ziel hält der Gegenprobe stand. Ob es erreicht wird, bleibt offen. Das Modell setzt die Freiwilligkeit und die Vollständigkeit des Personenkreises als bekannt voraus, wo es sie verwendet. Es kann beides in der Welt nicht feststellen. Die engere Regel ist eine bewusst strenge Entscheidung für Novembers eigene Sprache.

**Wen könnten wir übersehen, obwohl jede Person auf unserer Liste ausdrücklich Ja gesagt hat?**

## Nachprüfen

Im Projektordner mit Node.js 22 oder neuer ausführen. Die [Tests](regeltest.test.mjs) prüfen auch Widerruf, erneute Beauftragung und einen Wechsel der Sachfrage.

```sh
node regeltest.mjs
node --test regeltest.test.mjs
```
