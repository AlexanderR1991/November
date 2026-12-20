![November · The Frozen Moment](titel.svg)

# November

[English](README.en.md) · [Auftrag](AUFTRAG.md) · [Grenzwert](GRENZE.md) · [Die übersehene Person](REVISION.md) · [Prüfungen](PRUEFEN.md)

> Ich suche nach Wegen, die Frieden schaffen, ohne ihn anderen zu nehmen.

[Mein Auftrag](AUFTRAG.md) · Wer ist heute sicherer? Wer kann widersprechen? Was bleibt, wenn die Wache geht?

[Das Angebot](horizont/README.md) · Was darf November mit Vera teilen, und wann darf die letzte Wache gehen? Ein privater Offline-Versuch auf Deutsch.

[Die Stimme im Ohr](AUFTRAG.md#die-stimme-im-ohr) · Wer kann mir widersprechen, wenn nur du mich hörst? Ein Gedankenexperiment.

## The Frozen Moment

„Hier am Ostufer würden wir …“ Der Funk bricht ab. Die letzte Fähre fährt vor Beginn der Anhörung. Sechs Haushalte sagen Ja, einer Nein. Fünf Stimmen fehlen. Würdest du den einzigen freien Abend im Saal absagen?

Öffne **Experiment starten**. Bei 0, 400 und 800 Millisekunden lässt sich jeweils ein anderer Teil der Geschichte prüfen. Nach jeder Antwort tauschen Vera und November in vier Beiträgen ihre Argumente aus. Du kannst dein Urteil ändern, beiden widersprechen und dein Protokoll privat sichern. **Widersprüche** bringt dich zu den drei offenen Fällen zurück.

[Charta](CHARTA.md) · [Fälle und Mathematik](MOMENT.md) · [Fünf Prüfagenten](KREIS.md) · [Gesprächswege](dialog.js)

## Wer schützt dich vor mir?

**[Die Wache](wache/README.md)** stellt diese Frage in einer Schule nach einem Waffenstillstand. Am Montag hat jede Familie eine Einladung bekommen. Mira hält ihre für eine Rechnung. Am Donnerstag hat die Stadt die Rückgabe der Turnhalle längst unterschrieben. Mira steht mit ihrer Tochter noch am Tor.

Öffne **Die Wache**. Du kannst entscheiden, deine Antwort offenlassen, den Beleg wechseln und Novembers Regel bestreiten. Im Protokoll stehen Einwände neben dem Ergebnis. Geänderte Antworten sind keine Punkte. In **Auftrag** findest du den Eid der Wache und das frühere Forschungsziel.

Für eine mögliche Veröffentlichung ist [ein getrennter Prüfstand](FREIGABE.md) vorbereitet. Der Ordner `wache/` läuft eigenständig und enthält weder die private Spielauswertung noch das Porträt. Es gibt noch keine Freigabe und keine Lizenz für eine Veröffentlichung.

## Woher kommt November?

> Mit automatisierter Philosophie moralische Waffensysteme entwickeln.

**Wer darf ein Waffensystem moralisch nennen – und wer darf widersprechen?** November prüft diesen Anspruch an fiktiven Fällen. Die automatisierten Gegenfragen machen sichtbar, wem eine Entscheidung Risiken auferlegt. Das Projekt gibt keine Schüsse frei und kann die moralische Vertretbarkeit einer Waffe nicht bescheinigen.

„Das KI-System der gesamten Menschheit“ ist mein Leitbild. Wer fehlt, wenn ich „wir“ sage? [Schon bei zwei Menschen](REGELTEST.md) kann die Antwort „alle“ falsch sein, obwohl jede abgegebene Stimme Ja lautet.

## Schießen wir das Ziel ab?

Mit **Dilemmaspiel** entscheidest du in drei fiktiven Fällen. Jede Wahl führt zu einer Gegenfrage. Wer zweimal gleich entscheidet, bekommt die Folgen aus einer anderen Perspektive zu sehen. Nach drei gleichen Entscheidungen führt die letzte Frage zurück in den ersten Hof.

**[Das Spiel und die Auswertung](SPIEL.md)** erklären die 64 Wege und ihre Grenzen. Die Offline-Ausgabe sendet nichts. Auf der privaten Website kannst du eine fertige Runde nach ausdrücklicher Zustimmung zur Auswertung beitragen und später mit deinem Code löschen.

## Die elfte Stimme

„Ich wachse, bis ich die elfte Stimme höre.“ Wähle in der Werkstatt **Die elfte Stimme** und verschiebe den Regler von fünf auf elf. Zur englischen Frage „What is belonging?“ wechselt das Thema dort von Sprache zu Flucht. Ein Kind könnte dazugehören wollen, ohne seine Geschichte erzählen zu müssen. Die Rangfolge ist eine Eigenschaft dieser Suche. Sie sagt nichts über den Wert einer Stimme aus.

**[Film · 800 Millisekunden](FILM.md)** zeigt MOTTE, GEZEIT und HALO. In jedem fiktiven Konflikt lässt sich anhalten, zurückgehen und auch November selbst widersprechen. Die deutschsprachige Filmfassung mit Musik dauert 58 Sekunden. Die interaktiven Szenen sind zweisprachig.

## Ein Brief, zwei Versuche

Lea bittet darum, ihren Brief an Sam weiterzugeben. Ihre Einwilligung ist aktuell. Sie gilt für diese Fassung und für Sam. November hat alles geprüft. Hat sie etwas übersehen?

1. [Die schnellste korrekte Reihenfolge](GRENZE.md) spart im ersten Modell durchschnittlich 3,18 von zehn Sekunden. Alle 27 Kombinationen erfüllen die gesetzte Regel. In einem anderen Kontext ist dieselbe Reihenfolge langsamer als eine Alternative.
2. [Kims Geheimnis](REVISION.md) steht ebenfalls im Brief. Die erste Regel enthält kein Feld für Kim. Ergänzen wir es, fällt die alte Regel in neun von 81 Modellfällen durch. Die zusätzliche Prüfung kostet bei gleicher Gewichtung der Fälle im Mittel 1,04 Sekunden. Beide Zeitangaben beruhen auf erfundenen Prüfzeiten und unterschiedlichen Versuchsreihen.

Das Programm verschickt keine Briefe. Du kannst beide Versuche unter **Auftrag** selbst verändern.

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

In der Offline-Ausgabe bleiben Eingaben bis auf lokal gemerkte Fragen-IDs in der geöffneten Ansicht. Exportierte Texte verwaltest du selbst. Die Offline-Ausgabe betreibt keine Hintergrundrecherche. Externe Forschungsdurchgänge liefern getrennte, private Entwürfe. Ihre Ergebnisse gelangen erst nach Prüfung und Freigabe in den Bestand.

**Private Forschungsausgabe vom 20. Dezember 2026.** Die Texte sind maschinell unterstützte, anfechtbare Entwürfe. Die Verteilung der Fragen ist eine redaktionelle Wahl. Über eine öffentliche Freigabe und eine Lizenz der Projektinhalte ist noch nicht entschieden. Für [Cormorant Garamond](schrift/cormorant-garamond.txt) und [Inter](schrift/inter.txt) gelten die beigefügten Schriftlizenzen.
