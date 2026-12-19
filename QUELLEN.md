# Q-01 · Drei Meldungen, ein Ursprung

**Hat der Rat am Montag die Schließung der Bücherei beschlossen?** In dieser erfundenen Gemeinde berichtet Mira von der Sitzung. Das Radio stützt sich auf ihren Text. Die Schulzeitung zitiert das Radio. Die Schriftführerin hat unabhängig davon festgehalten, dass der Rat den Antrag nur beraten hat.

## Gegenprobe

Die drei Meldungen belegen, dass die Nachricht mehrere Redaktionen erreichte. Wer daraus drei unabhängige Bestätigungen ableitet, zählt zwei Abschriften als Beobachtungen. Die kleinste Änderung ist eine weitere Abschrift. Die Zahl der Texte steigt, die Zahl der Ursprünge bleibt gleich.

Öffne das Protokoll und berichtige den fiktiven Aushang. Lass Mira danach den Sitzungstag zurücknehmen. Was bleibt von der ersten Berichtigung übrig? Beginne erneut und versuche es in der anderen Reihenfolge.

| Geprüfte Hinweise | Dafür | Dagegen | Stand der Behauptung |
| --- | ---: | ---: | --- |
| A → B → C | 1 | 0 | Ein Ursprung stützt sie |
| Zusätzlich Protokoll D | 1 | 1 | Strittig |
| A widerrufen, D ungelesen | 0 | 0 | Offen |
| A widerrufen, D gelesen | 0 | 1 | Nur der Gegenbeleg bleibt |

Die Zahlen zählen aktive Ursprünge. D könnte selbst falsch sein. Die Unabhängigkeit von A und D ist eine Annahme der Übung. Die Gegenprobe trifft das Zählen von Wiederholungen als unabhängige Belege. Ob der Beschluss fiel, bleibt außerhalb des Modells.

Eine Korrektur aktualisiert nur den simulierten Aushang. Die bisherige Fassung bleibt im Verlauf rekonstruierbar. Radio und Schulzeitung erhalten keine Nachricht. **Wem schulden wir noch eine Berichtigung, wenn die ersten Leser längst weitergegangen sind?**

## Q-01 · Three reports, one origin

**Did the council vote on Monday to close the library?** In this fictional town, Mira reports a vote. The radio repeats her report and the school paper quotes the radio. An independent record by the clerk says the council only discussed the proposal.

Read the minutes, correct the notice, then let Mira retract her claim about the date. Try reversing the order. The three reports show how far the story travelled. Another copy adds a text without adding a witness. Once Mira retracts, both copies lose their evidential basis. Until someone checks the minutes, the question remains open. After that, only the contrary evidence remains.

The exercise assumes independent origins for the minutes and Mira’s report. The clerk could be mistaken too. Counting sources cannot settle what happened. Updating the simulated notice leaves the earlier entries in the log and tells neither the radio nor the school paper. **Who still deserves a correction once the first readers have moved on?**

## Modell und Tests · Model and tests

[quellen.js](quellen.js) · [quellen.test.mjs](quellen.test.mjs)

`quellenModell(aktionen)` rekonstruiert den Stand aus der lokalen Folge von Handlungen. Die Ansicht beginnt bei jedem Öffnen neu. Es werden keine Nachrichten versandt.

The model replays actions locally. Reopening the exercise starts a new log. No messages are sent.

| Aktion | Action |
| --- | --- |
| `pruefen` | Read the independent minutes |
| `widerrufen` | Withdraw A and invalidate its copies |
| `berichtigen` | Update the simulated notice and preserve the log |

```sh
node --test quellen.test.mjs
```
