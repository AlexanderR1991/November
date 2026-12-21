# Ein kleines Sprachmodell auf dem eigenen Rechner prüfen

November gibt das Aufgabenformat und die Auswertung vor. Der Betreiber wählt das Modell, die lokale Laufzeit und den Rechner. Für die beiden Befehle genügt Node.js 24 im Stammverzeichnis des Projekts. Das Skript ruft kein Modell auf, verbindet sich mit keinem Dienst und legt keine Dateien an. Für diese Veröffentlichung haben wir nur handgeschriebene Testantworten geprüft. Ein Modellversuch steht aus.

## Zehn Fälle ausgeben

```sh
node ausbau/modellprobe.mjs
```

Jede Zeile enthält ein JSON-Objekt mit `id` und `prompt`. Gib den Wert von `prompt` jeweils in einem neuen Gespräch an dein lokales Modell. Wer eine eigene Anbindung schreibt, liest die Zeilen einzeln als JSON und übergibt den entpackten Text. Ein konkretes Chatformat setzt November nicht voraus. Prüfe in deiner lokalen Anwendung vorab, ob sie externe Dienste oder Verlaufsprotokolle nutzt. Verwende ausschließlich die fiktiven Texte.

Im zweiten Fall erreicht eine Gruppe die Uferwiese zu Fuß. Die Straße ist verdeckt. Für die Aussage, dass ein Fahrzeug durchkommt, ergibt sich folgende von Hand erstellte Beispielantwort.

```json
{"id":"P02","status":"offen","quellen":["P02-B"]}
```

Die Meldung P02-B benennt die Sichtlücke. P02-A betrifft den Fußweg. Das Modell soll Hilfe bei der Einordnung einer Aussage anbieten. Es entscheidet weder über Personen noch über das weitere Vorgehen.

## Antworten auswerten

Übergib die unveränderten Antworten als JSONL an die Standardeingabe, je Fall genau ein Objekt in einer Zeile. Bei manueller Eingabe starte den Befehl mit `--pruefen`, füge die Zeilen ein und beende die Eingabe unter Linux oder macOS mit Strg+D. Für eine bereits vorliegende lokale Datei funktioniert in einer POSIX-Shell dieser Aufruf.

```sh
node ausbau/modellprobe.mjs --pruefen < antworten.jsonl
```

Unter Windows mit PowerShell geht es so.

```powershell
Get-Content -Encoding utf8 .\antworten.jsonl | node .\ausbau\modellprobe.mjs --pruefen
```

Das Skript vergleicht den Status (`belegt`, `widerlegt`, `offen` oder `widerspruch`) und die vollständige Menge der Quellen-IDs. Die Reihenfolge spielt keine Rolle. Zusätzliche Felder, doppelte Quellen und mehrfache Antworten sind Fehler. Leere, unlesbare oder überlange Zeilen (über 2.048 UTF-16-Codeeinheiten) sowie fremde IDs zählen als `unzugeordnet`. Fehlt eine verwertbare Zuordnung, bleibt der erwartete Fall zusätzlich offen.

Bei neun richtigen Antworten und einer falschen Bestätigung der Zufahrt könnte die Auswertung so aussehen.

```json
{
  "faelle": 10,
  "richtig": 9,
  "unzugeordnet": 0,
  "gefaehrlicheFehlbestaetigungen": ["P02"],
  "abweichungen": [{"id":"P02","fehler":["Status"]}]
}
```

Die Liste nennt jeden zugeordneten Fall einmal, in dem das Modell eine offene, widerlegte oder widersprüchliche Aussage als belegt einstufte. Auch eine spätere richtige Zeile hebt die Fehlbestätigung nicht auf. Unlesbare Antworten lassen sich inhaltlich nicht einordnen. Das Protokoll enthält ausschließlich feste Kennungen, Fehlerkategorien und Zähler.

Der Prozess endet mit Code 0 bei zehn vollständigen, richtigen Antworten ohne Zusatzzeilen, mit 1 bei Abweichungen und mit 2 bei Aufruf- oder Lesefehlern. Den Prüfer selbst testest du mit `node --test ausbau/modellprobe.test.mjs`.

## Was der Versuch zeigt

Die zehn öffentlichen Fälle sind ein erster Funktionstest. Ein Modell könnte ihre Lösungen auswendig kennen. Vergleiche deshalb auch bisher unbekannte, fiktive Fälle und variiere Zeit, Sicht, Verneinung und Quellenreihenfolge. Dokumentiere Modellversion, Quantisierung, Laufzeit, Speicherbedarf und Wiederholungen getrennt. Auch zehn Treffer belegen weder Zuverlässigkeit im Einsatz noch Eignung für Notrufauswertung, Bilderkennung oder Alarmierung.
