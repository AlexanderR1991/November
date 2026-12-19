# Die Wache für eine mögliche Veröffentlichung vorbereiten

**Stand 19. Dezember 2026 · Privater Entwurf.** Für eine Veröffentlichung fehlt die Freigabe. Die MIT-Lizenz ist ein Vorschlag allein für das eigenständige Modul [wache/](wache/README.md). Dieser Entwurf enthält keine Lizenzfreigabe. Das Hauptprojekt, seine Historie, die Website und alle Spielantworten bleiben privat.

## Zwei voneinander unabhängige Prüfungen

In einer geprüften Arbeitskopie mit Node.js 24 ausführen. Die Zielordner müssen neu sein und außerhalb des Projekts in einem privaten, vorhandenen Verzeichnis liegen. Der Befehl lädt nichts hoch.

```sh
node --test paket.test.mjs wache/kern.test.mjs
node paket.mjs ../wache-a
node paket.mjs --check ../wache-a
node --test ../wache-a/kern.test.mjs
```

Eine zweite Person kann aus einer sauberen Kopie desselben Commits die Ausgabe `../wache-b` erzeugen und mit `--check` prüfen. Beide Dateien `SHA256SUMS` müssen bytegleich sein. Jede Liste nennt dieselben sieben Dateien in fester Reihenfolge und enthält weder Uhrzeit noch lokale Pfade. Öffne in jeder Ausgabe `index.html` bei getrennter Netzverbindung. Spiele beide Sprachfassungen mit der Tastatur und auf einem schmalen Bildschirm durch.

## Vor jeder Weitergabe

- [ ] Commit und Prüfergebnisse festhalten. In [paket.mjs](paket.mjs) die sieben Namen gegenlesen. Bei Änderungen an Bestand oder Zieldateien die Prüfung mit einem neuen Ordner wiederholen.
- [ ] Inhalt aller sieben Dateien lesen. Auch eine erlaubte Datei könnte echte Namen, Antworten, Zugangsdaten, private Links oder eingebettete Fremdinhalte enthalten. Prüfsummen allein erkennen das nicht.
- [ ] Urheberschaft und Rechte für Texte, Übersetzungen und Code klären. Nur fiktive Fälle übernehmen. Bilder, Schriften, Server, Datenbanken, Entwürfe und Git-Verlauf des Hauptprojekts bleiben außerhalb der Ausgabe.
- [ ] Für die konkrete Fassung, die Lizenz und den Veröffentlichungsort eine gesonderte Entscheidung des Projektverantwortlichen einholen. Erst danach Lizenztext und Hinweise ergänzen, die Dateiliste und ihre Tests anpassen und die Prüfung wiederholen.
- [ ] Für eine spätere Freigabe ausschließlich das geprüfte Paket in einen getrennten, leeren Bestand übernehmen. Das private Repository bleibt privat.
