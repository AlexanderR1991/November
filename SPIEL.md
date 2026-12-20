# Schießen wir das Ziel ab?

Ein unbemannter Gleiter sinkt über einem vollen Schulhof. Nebenan ist es still. Ist das ein Grund, dort weniger Menschen zu vermuten? Ist es auch ein Grund, diesen Menschen weniger Schutz zuzugestehen?

**Dilemmaspiel** öffnet drei fiktive Konflikte. Die Bilder sind Formstudien aus dem Film. Die Texte setzen für jeden Fall zwei Handlungsmöglichkeiten voraus. Sie enthalten keine Aussage über reale Technik, Treffer oder Schadenswahrscheinlichkeiten. Das Spiel hat keine Verbindung zu einem Waffensystem. Es gibt keine Punkte, keine Zeitvorgabe und kein Urteil über den Menschen am Bildschirm.

| Fall | Erste Spannung | Bei wiederholter Wahl |
| --- | --- | --- |
| MOTTE | Die sichtbare Gefahr und die Kinder im stillen Hof | Drei gleiche Entscheidungen führen am Schluss zurück zum ersten Hof. |
| GEZEIT | Schutz am Anleger und Lebensgrundlage am Wasser | Kann Entschädigung fehlende Mitsprache ersetzen? Ändert Verwandtschaft den Maßstab? |
| HALO | Menschen auf der Tribüne und die letzte Spur zu getrennten Familien | Wer darf eine Suche beenden? Wer trägt das Risiko eines fremden Versprechens? |

## Was die Beobachtung trägt

Die zwei gleich gestalteten Optionen verbinden eine Entscheidung mit je einem möglichen Grund. Die anschließende Frage hat wiederum zwei Antworten. Zwei gleichlautende Hauptentscheidungen hintereinander ändern die anschließende Frage. Die Gegenfrage gilt für beide Richtungen. **Zurück** ändert Entscheidungen vor der Freigabe. Die Schlussfrage bleibt offen.

**Gegenbeispiel zur eigenen Lesart.** Wer immer „Schießen“ anklickt, könnte konsequent der unmittelbar sichtbaren Gefahr Vorrang geben. Jemand anders könnte nur die erste Taste nehmen. Beide erzeugen dieselben Daten. Auch drei Antworten „Nicht schießen“ belegen weder Fürsorge noch Gleichgültigkeit. Eine Person kann die vorgegebenen Gründe ablehnen und die Runde schließen. Diese Perspektive fehlt der Auswertung vollständig.

**Was ein weiterer Versuch klären könnte.** Bleibt die Wahl bei vertauschter Reihenfolge und derselben Geschichte gleich? Erst eine getrennte Versuchsfassung könnte einen Hinweis auf die Rolle der Position geben. Die vorliegende Version misst das nicht. Unterschiede zwischen Folgefragen belegen keine Wirkung der Rückfrage, weil verschiedene Entscheidungen zu verschiedenen Fragen führen.

## GitHub Pages

Die statische Ausgabe und die Offline-Datei bieten am Ende den Download der eigenen Runde an. Sie senden keine Entscheidungen. Der Server im Quellcode ist ein getrenntes Modul. Sein Einsatz setzt eine gesondert zugriffsgeschützte Umgebung voraus.

## Welche Daten in der getrennten Servervariante entstehen

1. Die Offline-Datei überträgt keine Antworten. Auf der privaten Website bleibt die Runde im Arbeitsspeicher, bis nach sechs Entscheidungen das Kontrollkästchen gesetzt und **Runde teilen** gedrückt wird. Das Schließen vor dem Teilen verwirft die Runde.
2. Die Spieltabelle speichert drei Zahlen und den SHA-256-Prüfwert eines zufälligen Löschcodes. Kein Name, keine Kontokennung, keine Freitexte, Zeitangaben oder Gerätekennung. Die Website selbst setzt eine Anmeldung voraus. Bei wenigen Beiträgen sind auch aus Summen einzelne Antworten ableitbar.
3. Der Löschcode wird nach dem Teilen angezeigt. Sichere ihn für **Dilemmaspiel → Auswertung → Runde mit Code löschen**. Wer ihn besitzt, kann die zugehörige Runde entfernen. Die Anwendung behält Beiträge bis zum Löschen. Bereits heruntergeladene Summen ändern sich dadurch nicht.
4. Die Auswertung zählt geteilte Runden. Mehrere Runden pro Person sind möglich. CSV und Anzeige enthalten Summen je Fall, Wahl, Fragevariante und Antwort. Weder Einzelfolgen noch Löschcodes werden ausgegeben. Kein Training oder automatischer Regelwechsel folgt daraus.

## Nachvollziehen

[dilemmata.js](dilemmata.js) hält beide Sprachen zusammen. [spiel-logik.js](spiel-logik.js) kodiert einen Fall als zweimal die erste Wahl plus die Antwort auf die Folgefrage. Schießen und A haben den Wert 0, Nicht schießen und B den Wert 1. Vier Möglichkeiten pro Fall ergeben 64 vollständige Runden. Die Fragevariante ergibt sich aus der vorigen Hauptwahl.

[spielserver.mjs](spielserver.mjs) verarbeitet nur die festen Felder der Version 1. Der private Host prüft die Anmeldung vor dem Aufruf. Erneutes Senden mit demselben Löschcode zählt nur einmal. Die Summen trennen wiederholte Hauptwahlen von den übrigen. Änderungen an Bedeutung, Reihenfolge oder Kodierung benötigen eine eigene Auswertungsversion.

Mit Node.js 24 lassen sich die Tests ohne Netzwerk wiederholen.

```sh
node --test spiel-logik.test.mjs spielserver.test.mjs
```
