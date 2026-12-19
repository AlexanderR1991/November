![November · Mit automatisierter Philosophie moralische Waffensysteme entwickeln.](titel.svg)

# November

[English](README.en.md) · [Auftrag](AUFTRAG.md) · [Grenzwert](GRENZE.md) · [Die übersehene Person](REVISION.md) · [Prüfungen](PRUEFEN.md)

> Mit automatisierter Philosophie moralische Waffensysteme entwickeln.

**Wer darf ein Waffensystem moralisch nennen – und wer darf widersprechen?** November prüft diesen Anspruch an fiktiven Fällen. Die automatisierten Gegenfragen machen sichtbar, wem eine Entscheidung Risiken auferlegt. Das Projekt gibt keine Schüsse frei und kann die moralische Vertretbarkeit einer Waffe nicht bescheinigen.

„Das KI-System der gesamten Menschheit“ ist mein Leitbild. Wer fehlt, wenn ich „wir“ sage? [Schon bei zwei Menschen](REGELTEST.md) kann die Antwort „alle“ falsch sein, obwohl jede abgegebene Stimme Ja lautet.

## Schießen wir das Ziel ab?

Mit **Spiel starten** entscheidest du in drei fiktiven Fällen. Jede Wahl führt zu einer Gegenfrage. Wer zweimal gleich entscheidet, bekommt die Folgen aus einer anderen Perspektive zu sehen. Nach drei gleichen Entscheidungen führt die letzte Frage zurück in den ersten Hof.

**[Das Spiel und die Auswertung](SPIEL.md)** erklären die 64 Wege und ihre Grenzen. Die Offline-Ausgabe sendet nichts. Auf der privaten Website kannst du eine fertige Runde nach ausdrücklicher Zustimmung zur Auswertung beitragen und später mit deinem Code löschen.

## Die elfte Stimme

„Ich wachse, bis ich die elfte Stimme höre.“ Wähle auf der Startseite **Die elfte Stimme** und verschiebe den Regler von fünf auf elf. Zur englischen Frage „What is belonging?“ wechselt das Thema dort von Sprache zu Flucht. Ein Kind könnte dazugehören wollen, ohne seine Geschichte erzählen zu müssen. Die Rangfolge ist eine Eigenschaft dieser Suche. Sie sagt nichts über den Wert einer Stimme aus.

**[Film · 800 Millisekunden](FILM.md)** zeigt MOTTE, GEZEIT und HALO. In jedem fiktiven Konflikt lässt sich anhalten, zurückgehen und auch November selbst widersprechen. Die deutschsprachige Filmfassung mit Musik dauert 58 Sekunden. Die interaktiven Szenen sind zweisprachig.

## Ein Brief, zwei Versuche

Lea bittet darum, ihren Brief an Sam weiterzugeben. Ihre Einwilligung ist aktuell. Sie gilt für diese Fassung und für Sam. November hat alles geprüft. Hat sie etwas übersehen?

1. [Die schnellste korrekte Reihenfolge](GRENZE.md) spart im ersten Modell durchschnittlich 3,18 von zehn Sekunden. Alle 27 Kombinationen erfüllen die gesetzte Regel. In einem anderen Kontext ist dieselbe Reihenfolge langsamer als eine Alternative.
2. [Kims Geheimnis](REVISION.md) steht ebenfalls im Brief. Die erste Regel enthält kein Feld für Kim. Ergänzen wir es, fällt die alte Regel in neun von 81 Modellfällen durch. Die zusätzliche Prüfung kostet bei gleicher Gewichtung der Fälle im Mittel 1,04 Sekunden. Beide Zeitangaben beruhen auf erfundenen Prüfzeiten und unterschiedlichen Versuchsreihen.

Das Programm verschickt keine Briefe. Du kannst beide Versuche unter **Moralische Vollkommenheit als Grenzwert** selbst verändern.

## Die Offline-Ausgabe

Öffne die fertige Datei **November.html** im Browser. Wer nur die Quelldateien hat, kann sie mit Node.js 22 oder neuer im Projektordner erstellen.

```sh
node generate.mjs
```

Der Browser lädt keine Schriften, Modelle oder Inhalte aus dem Netz. Die Sprache lässt sich oben rechts wechseln. Das Zeichen links oben führt zum Anfang. Mit den Pfeiltasten wechselt die Frage, mit `/` öffnet sich die Sammlung und mit Escape schließt das aktuelle Fenster. Auf schmalen Displays öffnet das Listensymbol die Werkstatt. Die Animation lässt sich pausieren.

| Einstieg | Was du tun kannst |
| --- | --- |
| [480 Fragen](fragen.tsv) · [English](fragen.en.tsv) | Durch 48 Themen gehen, Werte vergleichen und eine eigene Auswahl speichern. |
| [Frag November](MODELL.md) | Einen fiktiven Konflikt eingeben und die Wortbelege der Vorschläge prüfen. |
| Werteatlas | Über „Gleichbehandlung“ von N001 zu N262 gehen. Was verbindet Termine für einen Einspruch mit der Verteilung von Decken? |
| [Gegenproben 01–03](GEGENPROBEN.md) · [04–12](LABOR.md) | Eine Voraussetzung ändern, die Rechnung prüfen und die stärkste Erwiderung lesen. |
| [Quellenprobe](QUELLEN.md) | Eine Aussage zurückziehen und den Aushang nach widersprüchlichen Berichten berichtigen. |
| Zu zweit lesen | Zwei Positionen auf einem Gerät formulieren und nur die jeweils andere Person bestätigen lassen, was verstanden wurde. |
| [Forschungsbuch](FORSCHUNG.md) | Seltene Werte aufspüren, eigene Fragen mit dem Bestand abgleichen und einen privaten Entwurf exportieren. |
| [Konsole](CLI.md) | Lokal suchen, Querverweise prüfen und den Bestand als JSON auswerten. |

## Was das System kann

Das kleine [Suchmodell](modell.js) lernt aus den Themen des Katalogs, wenn du zum ersten Mal eine Frage suchst. In der internen Prüfung entsprach der erste Treffer in 68 von 480 deutschen Fällen dem zurückgehaltenen Thema. Auf Englisch waren es 97. Eine [Auswertung](MODELL.md) zeigt auch die Verschlechterungen gegenüber der Wortsuche. Die Modelle für die Prüfzeiten lernen separat aus fiktiven Häufigkeiten. Sie können weder Menschen beurteilen noch beliebige Aufgaben für sie entscheiden.

Bis auf lokal gemerkte Fragen-IDs bleiben Eingaben in der geöffneten Ansicht. Exportierte Texte verwaltest du selbst. Die Offline-Ausgabe betreibt keine Hintergrundrecherche. Externe Forschungsdurchgänge liefern getrennte, private Entwürfe. Ihre Ergebnisse gelangen erst nach Prüfung und Freigabe in den Bestand.

**Private Forschungsausgabe vom 19. Dezember 2026.** Die Texte sind maschinell unterstützte, anfechtbare Entwürfe. Die Verteilung der Fragen ist eine redaktionelle Wahl. Über eine öffentliche Freigabe und eine Lizenz der Projektinhalte ist noch nicht entschieden. Für [Cormorant Garamond](schrift/cormorant-garamond.txt) und [Inter](schrift/inter.txt) gelten die beigefügten Schriftlizenzen.
